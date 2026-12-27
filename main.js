const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const crypto = require('crypto');
const { spawn } = require('child_process');
const http = require('http');

const ROOT = path.resolve(__dirname, '..', '..');
const MC = path.join(ROOT, '.minecraft');
const VERSION = '1.20.1-forge-47.4.20';
const SERVER = 'your-server.example.com';
const PORT = 25565;
const GAME_HOST = 'your-entry.example.com';
const GAME_PORT = 31415;
const GAME_LINES = [31415, 27182, 16180, 14142, 17320];
const UPDATE_BASES = ['http://your-server.example.com:8080', 'http://your-entry.example.com:18080'];
const UPDATE_BASE = UPDATE_BASES[0];

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 960, minHeight: 540,
    frame: false, transparent: true, backgroundColor: '#00000000',
    resizable: true, autoHideMenuBar: true, title: '鲸落星洲',
    icon: path.join(__dirname, 'logo.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile(path.join(__dirname, 'index.html'));
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());

function offlineUUID(name) {
  const hash = crypto.createHash('md5').update('OfflinePlayer:' + name).digest();
  hash[6] = (hash[6] & 0x0f) | 0x30;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const h = hash.toString('hex');
  return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;
}

function ruleOk(rules) {
  if (!rules) return true;
  let ok = false;
  for (const r of rules) {
    let match = true;
    if (r.os) {
      if (r.os.name && r.os.name !== 'windows') match = false;
      if (r.os.arch && r.os.arch !== 'x86_64') match = false;
    }
    if (r.features) match = false;
    if (match) ok = (r.action === 'allow');
  }
  return ok;
}

function buildCommand(username, memoryMB, useSocks, gamePort, gameHost) {
  const forge = JSON.parse(fs.readFileSync(path.join(MC, 'versions', VERSION, VERSION + '.json'), 'utf8'));
  const vanilla = JSON.parse(fs.readFileSync(path.join(MC, 'versions', '1.20.1', '1.20.1.json'), 'utf8'));
  const libDir = path.join(MC, 'libraries');
  const natives = path.join(MC, 'versions', VERSION, 'natives');
  const cp = [];
  for (const lib of [...vanilla.libraries, ...forge.libraries]) {
    if (!ruleOk(lib.rules)) continue;
    if (lib.name && lib.name.includes(':natives-')) continue;
    const art = lib.downloads && lib.downloads.artifact;
    if (art && art.path) cp.push(path.join(libDir, art.path));
  }
  cp.push(path.join(MC, 'versions', VERSION, VERSION + '.jar'));
  const vars = {
    auth_player_name: username,
    version_name: VERSION,
    game_directory: MC,
    assets_root: path.join(MC, 'assets'),
    assets_index_name: vanilla.assetIndex.id,
    auth_uuid: offlineUUID(username),
    auth_access_token: '0',
    clientid: '0',
    auth_xuid: '0',
    user_type: 'legacy',
    version_type: 'release',
    natives_directory: natives,
    launcher_name: 'dafeiyu-launcher',
    launcher_version: '1.0.0',
    classpath: cp.join(';'),
    classpath_separator: ';',
    library_directory: libDir,
    resolution_width: '1280',
    resolution_height: '720'
  };
  const fill = s => s.replace(/\$\{([^}]+)\}/g, (_, k) => vars[k] !== undefined ? vars[k] : '');
  const args = [`-Xmx${memoryMB}M`, '-Xms2G', '-XX:+UseShenandoahGC', '-XX:ShenandoahGCHeuristics=adaptive', '-Dfile.encoding=UTF-8'];
  for (const a of [...vanilla.arguments.jvm, ...forge.arguments.jvm]) {
    if (typeof a === 'string') args.push(fill(a));
    else if (ruleOk(a.rules)) (Array.isArray(a.value) ? a.value : [a.value]).forEach(v => args.push(fill(v)));
  }
  args.push(forge.mainClass);
  for (const a of [...vanilla.arguments.game, ...forge.arguments.game]) {
    if (typeof a === 'string') args.push(fill(a));
    else if (ruleOk(a.rules)) (Array.isArray(a.value) ? a.value : [a.value]).forEach(v => args.push(fill(v)));
  }
  args.push('--quickPlayMultiplayer', `${gameHost || GAME_HOST}:${gamePort || GAME_PORT}`);
  const java = path.join(ROOT, 'runtime', 'jdk-17.0.21.1+2-jre', 'bin', 'javaw.exe');
  return { java, args };
}

let gameProc = null;
function enforceYsmConfig() {
  const cfg = path.join(MC, 'config', 'yes_steve_model-client.toml');
  try {
    let t = fs.existsSync(cfg) ? fs.readFileSync(cfg, 'utf8') : '[general]\n\n[extra_player_render]\n';
    const setIn = (section, k, v) => {
      const secRe = new RegExp('\\[' + section + '\\][\\s\\S]*?(?=\\n\\[|$)');
      const m = t.match(secRe);
      const line = '\t' + k + ' = ' + v;
      if (!m) { t += '\n[' + section + ']\n' + line + '\n'; return; }
      let body = m[0];
      const keyRe = new RegExp('^\\s*' + k + '\\s*=.*$', 'm');
      body = keyRe.test(body) ? body.replace(keyRe, line) : body.replace(/\n?$/, '\n' + line + '\n');
      t = t.replace(secRe, body);
    };
    setIn('general', 'DisableSelfModel', 'true');
    setIn('general', 'DisableSelfHands', 'true');
    setIn('general', 'DisableOtherModel', 'false');
    setIn('general', 'DisclaimerShow', 'false');
    setIn('extra_player_render', 'DisablePlayerRender', 'true');
    fs.mkdirSync(path.dirname(cfg), { recursive: true });
    fs.writeFileSync(cfg, t);
  } catch (e) {}
}

ipcMain.handle('launch', async (event, username, memoryMB, accel) => {
  enforceYsmConfig();
  if (gameProc) return gameProc.pid;
  let useSocks = false;
  if (false && accel) { // CF 加速已回滚停用 (2026-12-13), 游戏直连大阪
    try {
      event.sender.send('download-progress', { percent: 30, text: '正在启动 CF 优先线路加速…' });
      if (warpProc) { try { warpProc.kill(); } catch (e) {} warpProc = null; await new Promise(r => setTimeout(r, 800)); }
      await startWarp();
      let [direct, warpRaw] = await Promise.all([pingOnce(), socksSlpPing()]);
      let warp = warpRaw >= 9999 ? 9999 : Math.round(warpRaw / 3);
      for (let attempt = 0; warp >= 9999 && attempt < 4; attempt++) {
        event.sender.send('download-progress', { percent: 40 + attempt * 10, text: `CF 通道不通，换端点重试（${attempt + 1}/4）…` });
        await restartWarp();
        warpRaw = await socksSlpPing(); warp = warpRaw >= 9999 ? 9999 : Math.round(warpRaw / 3);
      }
      if (warp >= 9999) {
        event.sender.send('download-progress', { percent: 85, text: 'CF 账号可能失效，重新注册再试…' });
        await reregisterWarp();
        warpRaw = await socksSlpPing(); warp = warpRaw >= 9999 ? 9999 : Math.round(warpRaw / 3);
        for (let attempt = 0; warp >= 9999 && attempt < 3; attempt++) {
          await restartWarp();
          warpRaw = await socksSlpPing(); warp = warpRaw >= 9999 ? 9999 : Math.round(warpRaw / 3);
        }
      }
      const directMs = direct.online ? direct.latency : 9999;
      if (warp >= 9999) {
        event.sender.send('download-progress', { percent: 100, text: `CF 通道没通，已自动关闭加速走直连（${directMs} ms）` });
        useSocks = false;
      } else {
        event.sender.send('download-progress', { percent: 100,
          text: warp < directMs ? `CF 加速生效：${warp} ms（直连 ${directMs} ms）` : `直连更快：${directMs} ms（CF ${warp} ms），走直连` });
        useSocks = warp < directMs;
      }
    } catch (e) {
      event.sender.send('download-progress', { percent: 100, text: 'CF 加速启动失败，走直连：' + e.message });
    }
  }
  if (useSocks) {
    const fwdOk = await new Promise(resolve => {
      const s = net.createConnection(25566, '127.0.0.1');
      s.setTimeout(3000);
      s.on('connect', () => { s.destroy(); resolve(true); });
      s.on('timeout', () => { s.destroy(); resolve(false); });
      s.on('error', () => resolve(false));
    });
    if (!fwdOk) {
      useSocks = false;
      event.sender.send('download-progress', { percent: 100, text: 'CF 本地转发没起来，已切直连进游戏' });
    }
  }
  // 探线升级（2026-12-14 老大批准报告第二点）：五条专用线路 + 直连大阪，
  // 全部用 SLP ping 同口径测速（TCP 建连口径不一致：线路在入口就完成握手、
  // 直连要握到大阪，没法比）。每条测 2 次取中位，六条并行。
  const probe = async (host, port) => {
    const samples = [];
    for (let i = 0; i < 2; i++) {
      const r = await pingOnce(host, port, 2500);
      if (r.online) samples.push(r.latency);
    }
    if (!samples.length) return 0;
    samples.sort((a, b) => a - b);
    return Math.round(samples[Math.floor(samples.length / 2)]);
  };
  const candidates = [
    ...GAME_LINES.map(port => ({ host: GAME_HOST, port, label: `专用线路 ${port}` })),
    { host: SERVER, port: PORT, label: '直连大阪' },
  ];
  event.sender.send('download-progress', { percent: 100, text: '正在测速五条专用线路和直连…' });
  const results = await Promise.all(candidates.map(async c => ({ ...c, ms: await probe(c.host, c.port) })));
  const alive = results.filter(r => r.ms > 0).sort((a, b) => a.ms - b.ms);
  const bestLine = alive.find(r => r.host === GAME_HOST);
  const direct = alive.find(r => r.host === SERVER);
  // 直连要比最快线路快 10ms 以上才选它，避免噪声里来回跳、丢掉线路的稳定性
  const best = (direct && (!bestLine || direct.ms + 10 < bestLine.ms)) ? direct
    : (bestLine || alive[0] || candidates[0]);
  let chosenPort = best.port;
  event.sender.send('download-progress', { percent: 100, text: `已选${best.label}，延迟 ${best.ms || '?'} ms` });
  const { java, args } = buildCommand(username, memoryMB, useSocks, chosenPort, best.host);
  gameProc = spawn(java, args, { cwd: MC, stdio: 'ignore' });
  const launchTime = Date.now();
  gameProc.on('exit', async (code) => {
    gameProc = null;
    if (!event.sender.isDestroyed()) event.sender.send('game-exit');
    // 崩溃检测: 非0退出码,或60秒内退出且有新崩溃报告,才算崩溃
    const runtimeMs = Date.now() - launchTime;
    try {
      const fs2 = require('fs');
      const crashDir = path.join(MC, 'crash-reports');
      let report = '', reportName = '';
      if (fs2.existsSync(crashDir)) {
        const fresh = fs2.readdirSync(crashDir)
          .map(f => ({ f, t: fs2.statSync(path.join(crashDir, f)).mtimeMs }))
          .filter(x => x.t >= launchTime - 5000).sort((a, b) => b.t - a.t);
        if (fresh[0]) { reportName = fresh[0].f; const raw = fs2.readFileSync(path.join(crashDir, reportName), 'utf8');
          report = raw.length > 24000 ? raw.slice(0, 12000) + '\n...[truncated]...\n' + raw.slice(-12000) : raw; }
      }
      const crashed = code !== 0 || (runtimeMs < 60000 && report);
      if (crashed) {
        const logPath = path.join(MC, 'logs', 'latest.log');
        const logRaw = fs2.existsSync(logPath) ? fs2.readFileSync(logPath, 'utf8') : '';
        const logTail = logRaw.length > 24000 ? logRaw.slice(0, 8000) + '\n...[truncated]...\n' + logRaw.slice(-16000) : logRaw;
        const payload = JSON.stringify({ user: username, code, runtimeMs, reportName, report, logTail, time: new Date().toISOString() });
        let sent = false;
        for (const base of UPDATE_BASES) {
          try { const r = await fetch(`${base}/crash-report`, { method: 'POST', headers: {'Content-Type':'application/json'}, body: payload, signal: AbortSignal.timeout(15000) });
            if (r.ok) { sent = true; break; } } catch (e) {}
        }
        if (!sent) fs2.writeFileSync(path.join(ROOT, 'pending-crash-report.json'), payload); // 下次启动重试
        if (!event.sender.isDestroyed()) event.sender.send('download-progress', { percent: 100,
          text: sent ? '检测到崩溃，日志已自动上传给大肥鱼' : '检测到崩溃，日志已存本地，下次启动自动补传' });
      }
    } catch (e) {}
  });
  gameProc.on('error', () => {
    gameProc = null;
    if (!event.sender.isDestroyed()) event.sender.send('game-exit');
  });
  return gameProc.pid;
});

function pingOnce(host = GAME_HOST, port = GAME_PORT, timeoutMs = 4000) {
  return new Promise(resolve => {
    const started = Date.now();
    const sock = net.createConnection(port, host);
    sock.setTimeout(timeoutMs);
    let buf = Buffer.alloc(0);
    let phase = 'status';
    const varint = n => { const b = []; do { let t = n & 0x7f; n >>>= 7; if (n) t |= 0x80; b.push(t); } while (n); return Buffer.from(b); };
    const str = s => Buffer.concat([varint(Buffer.byteLength(s)), Buffer.from(s)]);
    sock.on('connect', () => {
      const hs = Buffer.concat([varint(0), varint(763), str(host), Buffer.from([port >> 8, port & 0xff]), varint(1)]);
      sock.write(Buffer.concat([varint(hs.length), hs, varint(1), varint(0)]));
    });
    sock.on('data', d => {
      buf = Buffer.concat([buf, d]);
      try {
        let i = 0;
        const readVar = () => { let r = 0, s = 0; while (true) { const b = buf[i++]; r |= (b & 0x7f) << s; if (!(b & 0x80)) break; s += 7; } return r; };
        const total = readVar();
        if (buf.length < i + total) { i = 0; return; }
        const id = readVar();
        if (phase === 'status' && id === 0) {
          const len = readVar();
          const json = JSON.parse(buf.slice(i, i + len).toString());
          phase = 'ping';
          buf = Buffer.alloc(0);
          sock._pingStart = Date.now();
          const payload = Buffer.alloc(8);
          payload.writeBigInt64BE(BigInt(Date.now()));
          const pkt = Buffer.concat([varint(1), payload]);
          sock.write(Buffer.concat([varint(pkt.length), pkt]));
          sock._json = json;
        } else if (phase === 'ping' && id === 1) {
          const latency = Date.now() - (sock._pingStart || started);
          const json = sock._json || {};
          sock.destroy();
          resolve({ online: true, latency, players: json.players ? json.players.online : 0, max: json.players ? json.players.max : 20 });
        }
      } catch (e) { /* wait for more */ }
    });
    sock.on('timeout', () => { sock.destroy(); resolve({ online: false }); });
    sock.on('error', () => resolve({ online: false }));
  });
}

ipcMain.handle('server-status', async (event, accel) => {
  if (accel) {
    try {
      await startWarp();
      const [direct, warpRaw] = await Promise.all([
        (async () => { const r = await pingOnce(); return r; })(),
        socksSlpPing()
      ]);
      const warp = warpRaw >= 9999 ? 9999 : Math.round(warpRaw / 3);
      if (direct.online && warp < 9999) {
        const latency = Math.min(warp, direct.latency);
        let grade, label;
        if (latency < 100) { grade = 'S'; label = '极佳'; }
        else if (latency < 180) { grade = 'A'; label = '优秀'; }
        else if (latency < 280) { grade = 'B'; label = '良好'; }
        else if (latency < 420) { grade = 'C'; label = '一般'; }
        else { grade = 'D'; label = '较差'; }
        return { online: true, players: direct.players, max: direct.max, latency,
                 jitter: 0, loss: 0, grade, label, via: warp < direct.latency ? 'CF加速' : '直连' };
      }
    } catch (e) { /* fall through to direct */ }
  }
  const samples = [];
  let last = { online: false };
  for (let i = 0; i < 3; i++) {
    const r = await pingOnce();
    last = r;
    if (r.online) samples.push(r.latency);
  }
  if (!samples.length) return { online: false };
  samples.sort((a, b) => a - b);
  const latency = samples[Math.floor(samples.length / 2)];
  const jitter = samples[samples.length - 1] - samples[0];
  const loss = Math.round((3 - samples.length) / 3 * 100);
  let grade, label;
  if (latency < 100 && jitter < 20 && loss === 0) { grade = 'S'; label = '极佳'; }
  else if (latency < 180 && jitter < 40 && loss === 0) { grade = 'A'; label = '优秀'; }
  else if (latency < 280 && loss < 34) { grade = 'B'; label = '良好'; }
  else if (latency < 420) { grade = 'C'; label = '一般'; }
  else { grade = 'D'; label = '较差'; }
  return { online: true, players: last.players, max: last.max, latency, jitter, loss, grade, label };
});

ipcMain.handle('installed', () => fs.existsSync(path.join(MC, 'versions', VERSION, VERSION + '.json')));

ipcMain.handle('download-game', async (event) => {
  const url = `${UPDATE_BASE}/game-data.zip`;
  const zipPath = path.join(ROOT, 'game-data.zip');
  const head = await new Promise((resolve, reject) => {
    http.request(url, { method: 'HEAD' }, res => resolve(parseInt(res.headers['content-length']))).on('error', reject).end();
  });
  const CHUNKS = 8;
  const chunkSize = Math.ceil(head / CHUNKS);
  let downloaded = 0;
  const started = Date.now();
  const sendProgress = () => {
    const secs = (Date.now() - started) / 1000;
    event.sender.send('download-progress', {
      percent: Math.min(100, downloaded / head * 100),
      speedMB: secs > 0 ? downloaded / secs / 1048576 : 0,
      doneMB: Math.min(downloaded, head) / 1048576, totalMB: head / 1048576
    });
  };
  const timer = setInterval(sendProgress, 500);
  try {
    const downloadChunk = (i, tries = 10) => new Promise((resolve, reject) => {
      const start0 = i * chunkSize;
      const end = Math.min(head - 1, start0 + chunkSize - 1);
      const part = `${zipPath}.part${i}`;
      const attempt = n => {
        const have = fs.existsSync(part) ? fs.statSync(part).size : 0;
        if (start0 + have > end) return resolve();
        const out = fs.createWriteStream(part, { flags: have ? 'a' : 'w' });
        const req = http.get(url, { headers: { Range: `bytes=${start0 + have}-${end}` } }, res => {
          if (res.statusCode !== 206) { res.resume(); out.close(); return n < tries ? setTimeout(() => attempt(n + 1), 1000) : reject(new Error('服务器不支持分片下载')); }
          res.on('data', d => { downloaded += d.length; });
          res.pipe(out);
          out.on('finish', () => out.close(() => {
            const size = fs.existsSync(part) ? fs.statSync(part).size : 0;
            if (start0 + size <= end && n < tries) return setTimeout(() => attempt(n + 1), 500);
            resolve();
          }));
          res.on('error', () => { out.close(); n < tries ? setTimeout(() => attempt(n + 1), 1000) : reject(new Error('分片下载中断')); });
        });
        req.setTimeout(30000, () => req.destroy(new Error('timeout')));
        req.on('error', e => { out.close(); n < tries ? setTimeout(() => attempt(n + 1), 1000) : reject(e); });
      };
      attempt(1);
    });
    await Promise.all(Array.from({ length: CHUNKS }, (_, i) => downloadChunk(i)));
    const out = fs.createWriteStream(zipPath);
    for (let i = 0; i < CHUNKS; i++) {
      await new Promise((resolve, reject) => {
        const rs = fs.createReadStream(`${zipPath}.part${i}`);
        rs.on('error', reject); rs.on('end', resolve); rs.pipe(out, { end: false });
      });
      fs.unlinkSync(`${zipPath}.part${i}`);
    }
    await new Promise(r => out.end(r));
    const AdmZip = require('adm-zip');
    const zip = new AdmZip(zipPath);
    const entries = zip.getEntries();
    const totalBytes = entries.reduce((a, e) => a + (e.header.size || 0), 0);
    let doneBytes = 0;
    let lastSent = 0;
    for (const entry of entries) {
      zip.extractEntryTo(entry, ROOT, true, true);
      doneBytes += entry.header.size || 0;
      const now = Date.now();
      if (now - lastSent > 200 || doneBytes >= totalBytes) {
        lastSent = now;
        event.sender.send('download-progress', {
          percent: totalBytes ? doneBytes / totalBytes * 100 : 100,
          text: `正在解压安装 ${(doneBytes / 1048576).toFixed(0)} / ${(totalBytes / 1048576).toFixed(0)} MB · ${(doneBytes / totalBytes * 100).toFixed(1)}%`
        });
        await new Promise(r => setImmediate(r));
      }
    }
    fs.unlinkSync(zipPath);
    return true;
  } finally {
    clearInterval(timer);
  }
});

// ---- updates: all logic lives in updater.js (unit-tested, no Electron) ----
const { UpdateService } = require('./updater');
const updater = new UpdateService({ root: ROOT, mirrors: UPDATE_BASES });
(async () => { try { const pf = path.join(ROOT, 'pending-crash-report.json');
  if (fs.existsSync(pf)) { const payload = fs.readFileSync(pf, 'utf8');
    for (const base of UPDATE_BASES) { try { const r = await fetch(`${base}/crash-report`, { method:'POST', headers:{'Content-Type':'application/json'}, body: payload, signal: AbortSignal.timeout(15000) });
      if (r.ok) { fs.unlinkSync(pf); break; } } catch (e) {} } } } catch (e) {} })();

ipcMain.handle('update', async (event, kind) => {
  const result = await updater.apply(kind,
    p => event.sender.send('download-progress', p));
  if (result.restart) {
    event.sender.send('download-progress', { percent: 100, text: '启动器已更新，正在自动重启…' });
    setTimeout(() => { app.relaunch(); app.exit(0); }, 800);
  }
  return result.message;
});

ipcMain.handle('check-updates', async () => {
  try { return await updater.checkAll(); }
  catch (e) { return { diff: false, diffSize: 0, diffVersion: null, launcher: false, launcherSize: 0 }; }
});


ipcMain.handle('restart', () => { app.relaunch(); app.exit(0); });


ipcMain.handle('win-control', (event, action) => {
  const win = require('electron').BrowserWindow.fromWebContents(event.sender);
  if (!win) return;
  if (action === 'minimize') win.minimize();
  else if (action === 'close') win.close();
  else if (action === 'maximize') win.isMaximized() ? win.unmaximize() : win.maximize();
});

// ---- CF WARP accelerator (embedded sing-box + wgcf) ----
const { execFile } = require('child_process');
let warpProc = null;
const WARP_ENDPOINTS = [
  ['162.159.192.1', 2408], ['162.159.193.1', 2408],
  ['162.159.192.1', 500], ['162.159.192.1', 1701], ['162.159.192.1', 4500],
  ['162.159.193.1', 500], ['162.159.193.1', 1701], ['162.159.193.1', 4500],
];
let warpEpIdx = 0;

function runTool(file, args, cwd) {
  return new Promise((resolve, reject) => {
    execFile(file, args, { cwd, windowsHide: true }, (err, stdout, stderr) => {
      if (err) reject(new Error((stderr || err.message || '').toString().slice(0, 200)));
      else resolve(stdout);
    });
  });
}

async function startWarp() {
  if (warpProc) return;
  const tools = path.join(ROOT, 'tools');
  const warpDir = path.join(ROOT, 'warp');
  fs.mkdirSync(warpDir, { recursive: true });
  const profile = path.join(warpDir, 'wgcf-profile.conf');
  if (!fs.existsSync(profile)) {
    await runTool(path.join(tools, 'wgcf.exe'), ['register', '--accept-tos'], warpDir);
    await runTool(path.join(tools, 'wgcf.exe'), ['generate'], warpDir);
  }
  const conf = fs.readFileSync(profile, 'utf8');
  const priv = conf.match(/PrivateKey = (\S+)/)[1];
  const addr = conf.match(/Address = ([0-9.]+)\/32/)[1] + '/32';
  const cfg = {
    log: { level: 'debug', output: path.join(warpDir, 'sing-box.log'), timestamp: true },
    inbounds: [
      { type: 'socks', tag: 'socks-in', listen: '127.0.0.1', listen_port: 17890 },
      { type: 'direct', tag: 'mc-forward', listen: '127.0.0.1', listen_port: 25566, override_address: SERVER, override_port: PORT }
    ],
    endpoints: [{
      type: 'wireguard', tag: 'warp', mtu: 1280, address: [addr], private_key: priv,
      peers: [{ address: WARP_ENDPOINTS[warpEpIdx][0], port: WARP_ENDPOINTS[warpEpIdx][1],
        public_key: 'bmXOC+F1FxEMF9dyiK2H5/1SUtzH0JuVo51h2wPfgyo=',
        allowed_ips: ['0.0.0.0/0'], reserved: [0, 0, 0], persistent_keepalive_interval: 25 }]
    }],
    outbounds: [{ type: 'direct', tag: 'direct' }],
    route: { final: 'warp' }
  };
  const cfgPath = path.join(warpDir, 'sing-box.json');
  fs.writeFileSync(cfgPath, JSON.stringify(cfg, null, 2));
  warpProc = spawn(path.join(tools, 'sing-box.exe'), ['run', '-c', cfgPath], { cwd: warpDir, windowsHide: true, stdio: 'ignore' });
  warpProc.on('exit', () => { warpProc = null; });
  await new Promise(r => setTimeout(r, 2500));
}

async function reregisterWarp() {
  if (warpProc) { try { warpProc.kill(); } catch (e) {} warpProc = null; }
  const warpDir = path.join(ROOT, 'warp');
  for (const f of ['wgcf-profile.conf', 'wgcf-account.toml', 'sing-box.json']) {
    try { fs.unlinkSync(path.join(warpDir, f)); } catch (e) {}
  }
  warpEpIdx = 0;
  await new Promise(r => setTimeout(r, 800));
  await startWarp();
}

async function restartWarp() {
  if (warpProc) { try { warpProc.kill(); } catch (e) {} warpProc = null; }
  warpEpIdx = (warpEpIdx + 1) % WARP_ENDPOINTS.length;
  await new Promise(r => setTimeout(r, 800));
  await startWarp();
}

// Real end-to-end test: MC status ping through the SOCKS tunnel.
// Resolves latency ms, or 9999 if the tunnel does not actually carry traffic.
function socksSlpPing() {
  return new Promise(resolve => {
    const started = Date.now();
    const sock = net.createConnection(17890, '127.0.0.1');
    sock.setTimeout(6000);
    let stage = 0, buf = Buffer.alloc(0);
    const done = v => { try { sock.destroy(); } catch (e) {} resolve(v); };
    sock.on('connect', () => sock.write(Buffer.from([5, 1, 0])));
    sock.on('data', d => {
      if (stage === 0) {
        stage = 1;
        const ip = SERVER.split('.').map(Number);
        sock.write(Buffer.from([5, 1, 0, 1, ...ip, PORT >> 8, PORT & 0xff]));
      } else if (stage === 1) {
        if (d[1] !== 0) return done(9999);
        stage = 2;
        // handshake + status request
        const host = Buffer.from(SERVER);
        const hs = Buffer.concat([Buffer.from([0x00, 0xff, 0xff, 0xff, 0xff, 0x0f, host.length]), host,
          Buffer.from([PORT >> 8, PORT & 0xff, 0x01])]);
        const pkt = Buffer.concat([Buffer.from([hs.length]), hs, Buffer.from([0x01, 0x00])]);
        sock.write(pkt);
      } else {
        buf = Buffer.concat([buf, d]);
        if (buf.length > 5) done(Date.now() - started);
      }
    });
    sock.on('timeout', () => done(9999));
    sock.on('error', () => done(9999));
  });
}

function socksTcpLatency() {
  return new Promise(resolve => {
    const started = Date.now();
    const sock = net.createConnection(17890, '127.0.0.1');
    sock.setTimeout(8000);
    let stage = 0;
    sock.on('connect', () => sock.write(Buffer.from([5, 1, 0])));
    sock.on('data', d => {
      if (stage === 0) {
        stage = 1;
        const ip = SERVER.split('.').map(Number);
        sock.write(Buffer.from([5, 1, 0, 1, ...ip, PORT >> 8, PORT & 0xff]));
      } else {
        sock.destroy();
        resolve(d[1] === 0 ? Date.now() - started : 9999);
      }
    });
    sock.on('timeout', () => { sock.destroy(); resolve(9999); });
    sock.on('error', () => resolve(9999));
  });
}

ipcMain.handle('apply-skin', (event, skinName, username) => {
  const src = path.join(__dirname, 'skins', skinName + '.png');
  const destDir = path.join(MC, 'CustomSkinLoader', 'LocalSkin', 'skins');
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(src, path.join(destDir, username + '.png'));
  return true;
});
