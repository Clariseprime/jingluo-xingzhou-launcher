<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

Lanzador dedicado de servidor Minecraft hecho para amigos · Un clic para jugar, cero configuración

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Descargar**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ ¿Qué es esto?

Jingluo Xingzhou es un pequeño servidor Minecraft para amigos. Lo más pesado es que cada amigo instale Java, Forge, mods y ajuste la memoria. Este lanzador lo hace todo: **doble clic, tu nombre, jugar.**

## 🚀 Funciones

- **Un clic** — archivos, Forge y mods automáticos
- **Sincronización incremental** — manifest + SHA-256
- **Auto-actualización** del propio lanzador
- **Vista previa de skins** en 3D
- **Login offline** (lista blanca)
- **Optimización de red** y multi-ruta

## ⬇️ Inicio rápido

1. Descarga el paquete Windows desde [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)
2. Extráelo en cualquier carpeta (evita rutas con caracteres especiales)
3. Doble clic en `JingluoXingzhouLauncher.exe`
4. Escribe tu nombre en el juego y pulsa jugar — la primera vez sincroniza todo automáticamente

> El servidor es solo por lista blanca. Contacta al dueño para acceder.

## 🧭 Cómo funciona

```mermaid
flowchart LR
    A[Lanzador<br/>Electron] -->|manifest.json| B[Servidor de actualización]
    B -->|descarga incremental| A
    A -->|inicia| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. Al iniciar, descarga `manifest.json` y compara SHA-256 de cada archivo local
2. Solo baja archivos faltantes o cambiados, con múltiples fuentes de respaldo
3. Arma los parámetros de inicio (memoria, JVM, carpeta) y lanza el juego
4. El lanzador se actualiza solo vía `launcher-manifest.json`

## 🛠 Tecnología

| Componente | Uso |
|---|---|
| Electron | Shell de escritorio |
| Node.js | Sincronización, verificación, procesos |
| skinview3d | Render 3D de skins |
| sing-box / WARP | Túnel de red |

## 📦 Autoalojamiento

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

Apunta `SERVER` y `UPDATE_BASES` en `main.js` a tu servidor. Este repo no incluye el juego, mods ni skins.

## ❓ Preguntas frecuentes

<details>
<summary><b>¿Cuánto tarda la primera descarga?</b></summary>

Depende de tu conexión. Solo la primera vez; después cada actualización sincroniza solo los cambios, en segundos.
</details>

<details>
<summary><b>¿El antivirus lo marca?</b></summary>

No está firmado, algunos antivirus dan falso positivo. Añade una excepción; el código es abierto y auditable.
</details>

## 🗺 Hoja de ruta

- [x] Un clic e sincronización incremental
- [x] Auto-actualización
- [x] Vista previa de skins 3D
- [ ] Instalador NSIS
- [ ] Capturas y copias de mundos
- [ ] Múltiples servidores
