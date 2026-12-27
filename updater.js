'use strict';
/**
 * Update subsystem for the 鲸落星洲 launcher.
 *
 * One responsibility per class, no Electron imports, fully unit-testable:
 *   MirrorPool     - ordered list of update servers, rotates on failure
 *   HttpClient     - GET with gzip, keep-alive, timeout, mirror failover
 *   HashCache      - persistent "this file was verified" cache (size+mtime)
 *   Downloader     - resumable download with streaming SHA-256 verification
 *   UpdateService  - check / apply a manifest (game or launcher)
 *
 * Manifest format (served at <mirror>/update/<name>.json):
 *   { version?: string,
 *     files:  [{ path, sha256, size }],
 *     delete?: [path] }              // removed after downloads succeed
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const crypto = require('crypto');

const MANIFESTS = { diff: 'manifest.json', launcher: 'launcher-manifest.json' };
const sleep = ms => new Promise(r => setTimeout(r, ms));

class UpdateError extends Error {
  constructor(code, message) { super(message); this.code = code; }
}

class MirrorPool {
  constructor(bases) {
    if (!bases || !bases.length) throw new UpdateError('config', 'no update mirrors configured');
    this.bases = bases.map(b => b.replace(/\/$/, ''));
  }
  /** URL for attempt n (0-based): mirrors rotate so a dead mirror is skipped. */
  url(pathname, attempt = 0) {
    return this.bases[attempt % this.bases.length] + pathname;
  }
}

class HttpClient {
  constructor(mirrors, { timeoutMs = 30000, maxSockets = 8 } = {}) {
    this.mirrors = mirrors;
    this.timeoutMs = timeoutMs;
    this.agent = new http.Agent({ keepAlive: true, maxSockets });
  }

  /** Raw GET stream for one attempt. Rejects on non-2xx. */
  get(pathname, attempt, headers = {}) {
    return new Promise((resolve, reject) => {
      const req = http.get(this.mirrors.url(pathname, attempt),
        { agent: this.agent, headers }, res => {
          if (res.statusCode !== 200 && res.statusCode !== 206) {
            res.resume();
            reject(new UpdateError('http', `HTTP ${res.statusCode} for ${pathname}`));
            return;
          }
          resolve(res);
        });
      req.setTimeout(this.timeoutMs, () => req.destroy(new UpdateError('timeout', `timeout: ${pathname}`)));
      req.on('error', reject);
    });
  }

  /** GET JSON with mirror failover and gzip support. */
  async getJSON(pathname, tries = 6) {
    let lastErr;
    for (let attempt = 0; attempt < tries; attempt++) {
      try {
        const res = await this.get(pathname, attempt, { 'Accept-Encoding': 'gzip' });
        const stream = res.headers['content-encoding'] === 'gzip' ? res.pipe(zlib.createGunzip()) : res;
        const chunks = [];
        for await (const c of stream) chunks.push(c);
        return JSON.parse(Buffer.concat(chunks).toString('utf8'));
      } catch (e) {
        lastErr = e;
        if (attempt + 1 < tries) await sleep(500 * (attempt + 1));
      }
    }
    throw new UpdateError('manifest', `cannot fetch ${pathname}: ${lastErr && lastErr.message}`);
  }
}

function sha256File(file) {
  return new Promise(resolve => {
    const h = crypto.createHash('sha256');
    fs.createReadStream(file)
      .on('data', c => h.update(c))
      .on('end', () => resolve(h.digest('hex')))
      .on('error', () => resolve(null));
  });
}

/**
 * Remembers verified files across launches so update checks don't re-hash
 * hundreds of MB every time. A file counts as verified only while both its
 * size and mtime are unchanged since verification.
 */
class HashCache {
  constructor(cacheFile) {
    this.cacheFile = cacheFile;
    this.entries = null;      // lazily loaded
    this.saveTimer = null;
  }
  load() {
    if (this.entries) return this.entries;
    try { this.entries = JSON.parse(fs.readFileSync(this.cacheFile, 'utf8')); }
    catch { this.entries = {}; }
    return this.entries;
  }
  saveSoon() {
    clearTimeout(this.saveTimer);
    this.saveTimer = setTimeout(() => {
      try { fs.writeFileSync(this.cacheFile, JSON.stringify(this.load())); } catch { /* cache is best-effort */ }
    }, 200);
  }
  record(file, sha256) {
    try {
      const st = fs.statSync(file);
      this.load()[file] = { size: st.size, mtimeMs: st.mtimeMs, sha256 };
      this.saveSoon();
    } catch { /* file vanished; nothing to record */ }
  }
  /** SHA-256 of file, from cache when size+mtime prove it unchanged. */
  async hashOf(file) {
    let st;
    try { st = fs.statSync(file); } catch { return null; }
    const hit = this.load()[file];
    if (hit && hit.size === st.size && hit.mtimeMs === st.mtimeMs) return hit.sha256;
    const hash = await sha256File(file);
    if (hash) this.record(file, hash);
    return hash;
  }
}

/**
 * Downloads one manifest file: resumes from a leftover .tmp via Range,
 * verifies SHA-256 while streaming (no second read), rotates mirrors and
 * retries with backoff. Only a verified file is moved into place.
 */
class Downloader {
  constructor(httpClient, hashCache, { tries = 12 } = {}) {
    this.http = httpClient;
    this.hashCache = hashCache;
    this.tries = tries;
  }

  async download(pathname, dest, expect, onBytes = () => {}) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const tmp = dest + '.tmp';
    let lastErr;
    for (let attempt = 0; attempt < this.tries; attempt++) {
      try {
        await this.attemptOnce(pathname, dest, tmp, expect, attempt, onBytes);
        this.hashCache.record(dest, expect.sha256);
        return;
      } catch (e) {
        lastErr = e;
        if (e.code === 'hash') { try { fs.unlinkSync(tmp); } catch { /* already gone */ } }
        if (attempt + 1 < this.tries) await sleep(Math.min(500 * (attempt + 1), 3000));
      }
    }
    throw new UpdateError('download', `${path.basename(dest)}: ${lastErr && lastErr.message}`);
  }

  async attemptOnce(pathname, dest, tmp, expect, attempt, onBytes) {
    const have = fs.existsSync(tmp) ? fs.statSync(tmp).size : 0;
    if (have > expect.size) { fs.unlinkSync(tmp); throw new UpdateError('size', 'partial file larger than expected'); }
    const headers = have ? { Range: `bytes=${have}-` } : {};
    const res = await this.http.get(pathname, attempt, headers);
    if (have && res.statusCode === 200) {           // server ignored Range: start over
      res.resume();
      fs.unlinkSync(tmp);
      throw new UpdateError('range', 'server does not support resume');
    }
    const hasher = crypto.createHash('sha256');
    if (have) await new Promise((resolve, reject) => {
      fs.createReadStream(tmp)
        .on('data', c => hasher.update(c)).on('end', resolve).on('error', reject);
    });
    await new Promise((resolve, reject) => {
      const out = fs.createWriteStream(tmp, { flags: have ? 'a' : 'w' });
      res.on('data', c => { hasher.update(c); onBytes(c.length); });
      res.on('error', reject);
      out.on('error', reject);
      out.on('finish', resolve);
      res.pipe(out);
    });
    const size = fs.statSync(tmp).size;
    if (size !== expect.size) throw new UpdateError('size', `got ${size} of ${expect.size} bytes`);
    if (hasher.digest('hex') !== expect.sha256) throw new UpdateError('hash', 'SHA-256 mismatch');
    try { fs.renameSync(tmp, dest); }
    catch { fs.copyFileSync(tmp, dest); fs.unlinkSync(tmp); }   // dest locked by running game
  }
}

/** Runs fn over items with bounded concurrency, preserving no order. */
async function pool(items, limit, fn) {
  const queue = [...items];
  const workers = Array.from({ length: Math.min(limit, queue.length) }, async () => {
    while (queue.length) await fn(queue.shift());
  });
  await Promise.all(workers);
}

class UpdateService {
  constructor({ root, mirrors, hashCacheFile }) {
    this.root = root;
    this.http = new HttpClient(new MirrorPool(mirrors));
    this.hashCache = new HashCache(hashCacheFile || path.join(root, '.update-cache.json'));
    this.downloader = new Downloader(this.http, this.hashCache);
  }

  manifestPath(kind) {
    const name = MANIFESTS[kind];
    if (!name) throw new UpdateError('kind', `unknown update kind: ${kind}`);
    return `/update/${name}`;
  }

  /** What would change if we applied this manifest right now. No writes. */
  async check(kind) {
    const manifest = await this.http.getJSON(this.manifestPath(kind));
    const changed = [];
    await pool(manifest.files, 16, async f => {
      const local = path.join(this.root, f.path);
      let ok = false;
      try {
        ok = fs.statSync(local).size === f.size && await this.hashCache.hashOf(local) === f.sha256;
      } catch { ok = false; }
      if (!ok) changed.push(f);
    });
    const deletePending = (manifest.delete || [])
      .filter(p => fs.existsSync(path.join(this.root, p)));
    return {
      kind,
      version: manifest.version || null,
      changed,
      totalBytes: changed.reduce((a, f) => a + f.size, 0),
      deletePending,
      get upToDate() { return changed.length === 0 && deletePending.length === 0; },
    };
  }

  /**
   * Download changed files, then process the delete list.
   * Deletes run even when nothing downloaded: a previous update may have
   * failed to delete a file the game had locked, and retrying must finish it.
   * onProgress({percent, text}) is throttled to ~5/s.
   */
  async apply(kind, onProgress = () => {}) {
    const plan = await this.check(kind);
    const { changed, totalBytes } = plan;
    let doneFiles = 0, doneBytes = 0, lastSent = 0;
    const started = Date.now();
    const report = name => {
      const now = Date.now();
      if (now - lastSent < 200 && doneBytes < totalBytes) return;
      lastSent = now;
      const mb = b => (b / 1048576).toFixed(1);
      const speed = doneBytes / Math.max((now - started) / 1000, 0.1) / 1048576;
      const eta = speed > 0 && doneBytes < totalBytes
        ? ` · 约剩 ${Math.ceil((totalBytes - doneBytes) / 1048576 / speed)} 秒` : '';
      onProgress({
        percent: totalBytes ? Math.min(doneBytes / totalBytes * 100, 100) : 100,
        text: `正在更新 ${doneFiles}/${changed.length}：${name} · ${mb(doneBytes)}/${mb(totalBytes)} MB · ${speed.toFixed(1)} MB/s${eta}`,
      });
    };
    // Largest first so the long pole starts immediately.
    await pool([...changed].sort((a, b) => b.size - a.size), 6, async f => {
      let fileBytes = 0;
      const pathname = '/update/files/' + f.path.split('/').map(encodeURIComponent).join('/');
      await this.downloader.download(pathname, path.join(this.root, f.path), f,
        n => { doneBytes += n; fileBytes += n; report(path.basename(f.path)); });
      if (fileBytes < f.size) doneBytes += f.size - fileBytes;   // resumed bytes
      doneFiles++;
      report(path.basename(f.path));
    });

    const deleteFailed = [];
    for (const p of plan.deletePending) {
      try { fs.unlinkSync(path.join(this.root, p)); }
      catch { deleteFailed.push(path.basename(p)); }
    }
    if (deleteFailed.length) {
      return { ok: false, updated: changed.length,
        message: `更新完成，但 ${deleteFailed.join('、')} 删不掉，请关闭游戏后重试` };
    }
    if (!changed.length) return { ok: true, updated: 0, message: '已经是最新版本，无需更新' };
    return { ok: true, updated: changed.length, restart: kind === 'launcher',
      message: `更新完成，共更新 ${changed.length} 个文件` };
  }

  /** Status for both manifests, for the update button / auto-update. */
  async checkAll() {
    const [diff, launcher] = await Promise.all([this.check('diff'), this.check('launcher')]);
    return {
      diff: !diff.upToDate, diffSize: diff.totalBytes, diffVersion: diff.version,
      launcher: !launcher.upToDate, launcherSize: launcher.totalBytes,
    };
  }
}

module.exports = { UpdateService, UpdateError, MirrorPool, HttpClient, HashCache, Downloader, pool };
