<div align="center">

<img src="assets/logo.png" width="120" alt="鲸落星洲启动器" />

# 鲸落星洲启动器

**Jingluo Xingzhou Launcher**

为朋友而做的 Minecraft 服务器专属启动器 · 一键进服，零配置

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[![Release](https://img.shields.io/github/v/release/Clariseprime/jingluo-xingzhou-launcher?style=flat-square&color=2ea44f)](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases)
[![Downloads](https://img.shields.io/github/downloads/Clariseprime/jingluo-xingzhou-launcher/total?style=flat-square&color=blue)](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases)
![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?style=flat-square&logo=electron&logoColor=white)
![Minecraft](https://img.shields.io/badge/Minecraft-1.20.1-62B47A?style=flat-square&logo=minecraft&logoColor=white)
![Forge](https://img.shields.io/badge/Forge-47.4.20-1E2D4D?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

[**⬇️ 下载最新版**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest) · [更新日志](CHANGELOG.md) · [报告问题](https://github.com/Clariseprime/jingluo-xingzhou-launcher/issues)

<img src="assets/banner.jpg" width="100%" alt="鲸落星洲" />

</div>

---

[功能](#-功能) · [工作原理](#-工作原理) · [技术栈](#-技术栈) · [自行部署](#-自行部署) · [常见问题](#-常见问题) · [路线图](#-路线图) · [参与贡献](#-参与贡献)

## ✨ 这是什么

《鲸落星洲》是一个朋友小服。传统开服最劝退的一步，是让每个朋友手动装 Java、装 Forge、对模组版本、改内存参数——任何一步错了就进不去。

这个启动器把所有这些都吞掉了：**双击打开，填游戏名，点进服。** 剩下的交给它。

## ⬇️ 快速开始

1. 前往 [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest) 下载 Windows 版压缩包
2. 解压到任意目录（路径尽量不要带中文）
3. 双击 `JingluoXingzhouLauncher.exe`
4. 填入游戏名，点击进服——首次启动会自动同步全部游戏文件

> 进服需白名单，请先联系服主开通。

## 🚀 功能

| 功能 | 说明 |
|---|---|
| **一键进服** | 自动补齐游戏文件、Forge 与全部模组，无需手动安装任何东西 |
| **增量同步** | manifest + SHA-256 校验，只下载变化的文件，整合包更新秒级完成 |
| **启动器自更新** | 启动器本体同样走 manifest 热更新，朋友永远用最新版 |
| **皮肤预览** | 内置 skinview3d 3D 预览，选皮肤所见即所得 |
| **离线登录** | 免正版验证，填游戏名即可（白名单制） |
| **网络优化** | 内置隧道转发，改善国内直连海外服务器的延迟与丢包 |
| **多线路切换** | 多条游戏线路自动测速、择优连接 |

## 🧭 工作原理

```mermaid
flowchart LR
    A[启动器<br/>Electron] -->|拉取 manifest.json| B[更新服务器]
    B -->|增量下载缺失文件| A
    A -->|校验通过后拉起| C[Minecraft 1.20.1<br/>Forge 47.4.20]
    A -.->|launcher-manifest.json| A
```

1. 启动时拉取 `manifest.json`，与本地文件逐个比对 SHA-256
2. 只下载缺失或变化的文件，支持多源 fallback
3. 同步完成后自动组装启动参数（内存、JVM 参数、游戏目录）并拉起游戏
4. 启动器自身通过 `launcher-manifest.json` 同步更新，无需重新分发安装包

## 🛠 技术栈

| 组件 | 用途 |
|---|---|
| [Electron](https://www.electronjs.org/) | 桌面壳与系统集成 |
| Node.js | 文件同步、校验、进程管理 |
| [skinview3d](https://github.com/bs-community/skinview3d) | 皮肤 3D 渲染 |
| sing-box / WARP | 网络隧道转发 |

## 📦 自行部署

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

部署到自己的服务器时，修改 `main.js` 顶部的配置：

```js
const SERVER = 'your-server.example.com';      // 游戏服务器地址
const UPDATE_BASES = ['http://your-server.example.com:8080'];  // 更新源
```

> 本仓库不包含游戏本体、模组与皮肤素材文件；更新服务器需自行搭建 manifest 分发。

## ❓ 常见问题

<details>
<summary><b>首次启动要下载多久？</b></summary>

取决于网速。整合包文件只下载一次，之后每次更新只同步变化的部分，通常几秒完成。
</details>

<details>
<summary><b>杀毒软件报毒怎么办？</b></summary>

启动器未做代码签名，部分杀毒软件可能误报。添加信任/白名单即可；源码完全公开，可自行审查与构建。
</details>

<details>
<summary><b>进不去服务器？</b></summary>

先确认游戏名已加入白名单；再尝试切换线路；仍不行请到 [Issues](https://github.com/Clariseprime/jingluo-xingzhou-launcher/issues) 附上截图反馈。
</details>

## 🗺 路线图

- [x] 一键进服与增量同步
- [x] 启动器自更新
- [x] 皮肤 3D 预览
- [ ] 安装包形式分发（NSIS）
- [ ] 游戏内截图与存档备份
- [ ] 多服务器配置切换

## 🤝 参与贡献

欢迎提交 Issue 与 Pull Request，详见 [贡献指南](CONTRIBUTING.md)。

## 🎮 关于鲸落星洲

鲸落星洲是一个和平模式的朋友小服，JJThunder 壮丽地形 + Distant Horizons 远景渲染。进服需白名单，请联系服主。

<div align="center">

*鲸落于海，星沉于洲。愿每一次登录，都像回家。* 🐳

</div>
