<div align="center">

<img src="assets/logo.png" width="120" alt="Jingluo Xingzhou Launcher" />

# Jingluo Xingzhou Launcher

**鲸落星洲启动器**

A dedicated Minecraft server launcher built for friends · One click to play, zero configuration

[![Release](https://img.shields.io/github/v/release/Clariseprime/jingluo-xingzhou-launcher?style=flat-square&color=2ea44f)](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases)
[![Downloads](https://img.shields.io/github/downloads/Clariseprime/jingluo-xingzhou-launcher/total?style=flat-square&color=blue)](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?style=flat-square&logo=electron&logoColor=white)
![Minecraft](https://img.shields.io/badge/Minecraft-1.20.1-62B47A?style=flat-square&logo=minecraft&logoColor=white)
![Forge](https://img.shields.io/badge/Forge-47.4.20-1E2D4D?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white)

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Download Latest**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest) · [Changelog](CHANGELOG.md) · [Report an Issue](https://github.com/Clariseprime/jingluo-xingzhou-launcher/issues)

<img src="assets/banner.jpg" width="100%" alt="Jingluo Xingzhou" />

</div>

---

## ✨ What is this?

Jingluo Xingzhou is a small Minecraft server for friends. The most painful part of running one
is getting every friend to install Java, install Forge, match mod versions and tweak memory settings.

This launcher swallows all of that: **double-click, enter your name, click play.**

## ⬇️ Quick Start

1. Download the Windows package from [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)
2. Extract it anywhere (avoid non-ASCII paths)
3. Double-click `JingluoXingzhouLauncher.exe`
4. Enter your in-game name and click play — first launch syncs all game files automatically

> The server is whitelist-only. Please contact the owner for access.

## 🚀 Features

| Feature | Description |
|---|---|
| **One-click play** | Game files, Forge and all mods are fetched automatically |
| **Incremental sync** | Manifest + SHA-256 checks; only changed files are downloaded |
| **Self-update** | The launcher updates itself via manifest hot-update |
| **Skin preview** | Built-in skinview3d 3D preview |
| **Offline login** | No premium account needed (whitelist-based) |
| **Network optimization** | Built-in tunnel forwarding for better latency |
| **Multi-route** | Multiple game routes with automatic speed testing |

## 🧭 How it works

```mermaid
flowchart LR
    A[Launcher<br/>Electron] -->|fetch manifest.json| B[Update Server]
    B -->|incremental download| A
    A -->|launch| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

## 📦 Self-hosting

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

Point `SERVER` and `UPDATE_BASES` in `main.js` to your own server.
This repo does not include game files, mods or skin assets.

<div align="center">

*Where the whale falls, the stars settle. May every login feel like coming home.* 🐳

</div>
