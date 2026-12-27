<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

Специальный лаунчер Minecraft-сервера для друзей · Один клик — и в игре, без настройки

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Скачать**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ Что это?

Jingluo Xingzhou — небольшой Minecraft-сервер для друзей. Самое сложное — заставить каждого установить Java, Forge, моды и настроить память. Этот лаунчер делает всё сам: **двойной клик, имя, играть.**

## 🚀 Возможности

- **Один клик** — файлы, Forge и моды автоматически
- **Инкрементная синхронизация** — manifest + SHA-256
- **Самообновление** лаунчера
- **3D-предпросмотр скинов**
- **Оффлайн-вход** (белый список)
- **Оптимизация сети** и мульмаршруты

## ⬇️ Быстрый старт

1. Скачайте Windows-пакет из [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)
2. Распакуйте в любую папку (избегайте спецсимволов в пути)
3. Двойной клик по `JingluoXingzhouLauncher.exe`
4. Введите игровое имя и нажмите играть — первый запуск всё синхронизирует сам

> Сервер только по белому списку. Обратитесь к владельцу.

## 🧭 Как это работает

```mermaid
flowchart LR
    A[Лаунчер<br/>Electron] -->|manifest.json| B[Сервер обновлений]
    B -->|инкрементная загрузка| A
    A -->|запускает| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. При запуске скачивает `manifest.json` и сверяет SHA-256 каждого файла
2. Качает только отсутствующие или изменённые файлы, с резервными источниками
3. Собирает параметры (память, JVM, папка) и запускает игру
4. Лаунчер обновляет сам себя через `launcher-manifest.json`

## 🛠 Технологии

| Компонент | Назначение |
|---|---|
| Electron | Десктопная оболочка |
| Node.js | Синхронизация, проверка, процессы |
| skinview3d | 3D-рендер скинов |
| sing-box / WARP | Сетевой туннель |

## 📦 Самостоятельный хостинг

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

Укажите свой сервер в `SERVER` и `UPDATE_BASES` в `main.js`. Игра, моды и скины в репозиторий не входят.

## ❓ Вопросы

<details>
<summary><b>Сколько качается первый раз?</b></summary>

Зависит от сети. Только первый раз; дальше обновления синхронизируют лишь изменения, за секунды.
</details>

<details>
<summary><b>Антивирус ругается?</b></summary>

Нет подписи, возможны ложные срабатывания. Добавьте исключение; код открыт для аудита.
</details>

## 🗺 Планы

- [x] Один клик и инкрементная синхронизация
- [x] Самообновление
- [x] 3D-предпросмотр скинов
- [ ] Установщик NSIS
- [ ] Скриншоты и бэкап миров
- [ ] Несколько серверов
