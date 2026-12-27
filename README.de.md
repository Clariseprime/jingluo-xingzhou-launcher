<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

Dedizierter Minecraft-Server-Launcher für Freunde · Ein Klick zum Spielen, null Konfiguration

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Herunterladen**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ Was ist das?

Jingluo Xingzhou ist ein kleiner Minecraft-Server für Freunde. Das Mühsamste ist, jeden Java, Forge und Mods installieren zu lassen. Dieser Launcher erledigt alles: **Doppelklick, Name, spielen.**

## 🚀 Funktionen

- **Ein Klick** — Dateien, Forge und Mods automatisch
- **Inkrementelle Synchronisierung** — Manifest + SHA-256
- **Selbst-Update** des Launchers
- **3D-Skin-Vorschau**
- **Offline-Login** (Whitelist)
- **Netzwerkoptimierung** und Multi-Route

## ⬇️ Schnellstart

1. Windows-Paket von [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest) herunterladen
2. In einen beliebigen Ordner entpacken (Sonderzeichen im Pfad vermeiden)
3. Doppelklick auf `JingluoXingzhouLauncher.exe`
4. Spielernamen eingeben und spielen — der erste Start synchronisiert alles automatisch

> Der Server ist Whitelist-only. Bitte den Besitzer kontaktieren.

## 🧭 Funktionsweise

```mermaid
flowchart LR
    A[Launcher<br/>Electron] -->|manifest.json| B[Update-Server]
    B -->|inkrementeller Download| A
    A -->|startet| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. Beim Start `manifest.json` laden und SHA-256 jeder Datei vergleichen
2. Nur fehlende oder geänderte Dateien laden, mit Fallback-Quellen
3. Startparameter (Speicher, JVM, Ordner) zusammenstellen und Spiel starten
4. Der Launcher aktualisiert sich selbst über `launcher-manifest.json`

## 🛠 Technik

| Komponente | Zweck |
|---|---|
| Electron | Desktop-Shell |
| Node.js | Synchronisierung, Prüfung, Prozesse |
| skinview3d | 3D-Skin-Rendering |
| sing-box / WARP | Netzwerktunnel |

## 📦 Selbst hosten

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

`SERVER` und `UPDATE_BASES` in `main.js` auf den eigenen Server zeigen lassen. Spiel, Mods und Skins sind nicht enthalten.

## ❓ FAQ

<details>
<summary><b>Wie lange dauert der erste Download?</b></summary>

Hängt von der Verbindung ab. Nur beim ersten Mal; danach werden nur Änderungen in Sekunden synchronisiert.
</details>

<details>
<summary><b>Virenscanner meckert?</b></summary>

Nicht signiert, Fehlalarme möglich. Ausnahme hinzufügen; der Code ist offen und prüfbar.
</details>

## 🗺 Roadmap

- [x] Ein Klick und inkrementelle Synchronisierung
- [x] Selbst-Update
- [x] 3D-Skin-Vorschau
- [ ] NSIS-Installer
- [ ] Screenshots und Welt-Backups
- [ ] Mehrere Server
