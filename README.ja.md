<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

友達のために作った Minecraft サーバー専用ランチャー · ワンクリックでプレイ、設定不要

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ ダウンロード**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ これは何？

Jingluo Xingzhou は友達同士の小さな Minecraft サーバーです。一番大変なのは全員に Java、Forge、MOD を入れてもらうこと。このランチャーが全部やります：**ダブルクリック、名前入力、プレイ。**

## 🚀 機能

- **ワンクリック** — ファイル・Forge・MOD を自動取得
- **差分同期** — manifest + SHA-256
- **ランチャー自己更新**
- **スキン 3D プレビュー**
- **オフラインログイン**（ホワイトリスト）
- **ネットワーク最適化**・マルチルート

## ⬇️ クイックスタート

1. [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest) から Windows パッケージをダウンロード
2. 任意のフォルダに展開（パスに特殊文字を避ける）
3. `JingluoXingzhouLauncher.exe` をダブルクリック
4. ゲーム名を入力してプレイ — 初回は全ファイルを自動同期

> サーバーはホワイトリスト制です。オーナーに連絡してください。

## 🧭 仕組み

```mermaid
flowchart LR
    A[ランチャー<br/>Electron] -->|manifest.json| B[アップデートサーバー]
    B -->|差分ダウンロード| A
    A -->|起動| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. 起動時に `manifest.json` を取得し各ファイルの SHA-256 を照合
2. 不足・変更ファイルだけをダウンロード（複数ソース対応）
3. 起動パラメータ（メモリ、JVM、フォルダ）を組み立ててゲーム起動
4. ランチャー自身も `launcher-manifest.json` で自己更新

## 🛠 技術スタック

| コンポーネント | 用途 |
|---|---|
| Electron | デスクトップシェル |
| Node.js | 同期・検証・プロセス管理 |
| skinview3d | スキン 3D レンダリング |
| sing-box / WARP | ネットワークトンネル |

## 📦 セルフホスト

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

`main.js` の `SERVER` と `UPDATE_BASES` を自分のサーバーに向けてください。ゲーム・MOD・スキンは含まれません。

## ❓ よくある質問

<details>
<summary><b>初回ダウンロードはどれくらい？</b></summary>

回線次第です。初回のみで、以降は変更分だけ数秒で同期します。
</details>

<details>
<summary><b>ウイルス対策ソフトが警告する？</b></summary>

未署名のため誤検知する場合があります。例外に追加してください。ソースは公開・監査可能です。
</details>

## 🗺 ロードマップ

- [x] ワンクリックと差分同期
- [x] 自己更新
- [x] スキン 3D プレビュー
- [ ] NSIS インストーラー
- [ ] スクリーンショットとワールドバックアップ
- [ ] 複数サーバー切替
