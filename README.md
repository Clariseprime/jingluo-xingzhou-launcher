<div align="center">

# 🐳 鲸落星洲启动器

**Jingluo Xingzhou Launcher**

为朋友而做的 Minecraft 服务器专属启动器 · 一键进服，零配置

![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?style=flat-square&logo=electron&logoColor=white)
![Minecraft](https://img.shields.io/badge/Minecraft-1.20.1-62B47A?style=flat-square&logo=minecraft&logoColor=white)
![Forge](https://img.shields.io/badge/Forge-47.4.20-1E2D4D?style=flat-square)
![Platform](https://img.shields.io/badge/Platform-Windows-0078D6?style=flat-square&logo=windows&logoColor=white)

</div>

---

## ✨ 这是什么

《鲸落星洲》是一个朋友小服。传统开服最劝退的一步，是让每个朋友手动装 Java、装 Forge、对模组版本、改内存参数——任何一步错了就进不去。

这个启动器把所有这些都吞掉了：**双击打开，填游戏名，点进服。** 剩下的交给它。

## 🚀 功能

| 功能 | 说明 |
|---|---|
| **一键进服** | 自动补齐游戏文件、Forge 与全部模组，无需手动安装任何东西 |
| **增量同步** | manifest + SHA-256 校验，只下载变化的文件，整合包更新秒级完成 |
| **启动器自更新** | 启动器本体同样走 manifest 热更新，朋友永远用最新版 |
| **皮肤预览** | 内置 skinview3d 3D 预览，选皮肤所见即所得 |
| **离线登录** | 免正版验证，填游戏名即可（白名单制） |
| **网络优化** | 内置 WARP 隧道转发，改善国内直连海外服务器的延迟与丢包 |

## 🧭 工作原理

```
┌─────────────┐   manifest.json    ┌──────────────┐
│   启动器     │ ─────────────────▶ │  更新服务器    │
│  (Electron) │ ◀───────────────── │  文件 + 校验和 │
└──────┬──────┘   增量下载缺失文件   └──────────────┘
       │ 校验通过后拉起游戏
       ▼
┌─────────────┐
│  Minecraft  │  1.20.1 · Forge 47.4.20 · 整合包模组
└─────────────┘
```

1. 启动时拉取 `manifest.json`，与本地文件逐个比对 SHA-256
2. 只下载缺失或变化的文件，支持断点续传与多源 fallback
3. 同步完成后自动组装启动参数（内存、JVM 参数、游戏目录）并拉起游戏
4. 启动器自身通过 `launcher-manifest.json` 同步更新，无需重新分发安装包

## 🛠 技术栈

- **Electron** — 桌面壳与系统集成
- **Node.js** — 文件同步、校验、进程管理
- **skinview3d** — 皮肤 3D 渲染
- **sing-box / WARP** — 网络隧道转发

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

## 🎮 关于鲸落星洲

鲸落星洲是一个和平模式的朋友小服，JJThunder 壮丽地形 + Distant Horizons 远景渲染。进服需白名单，请联系服主。

<div align="center">

*鲸落于海，星沉于洲。愿每一次登录，都像回家。* 🐳

</div>
