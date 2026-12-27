<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

Lanceur dédié de serveur Minecraft fait pour des amis · Un clic pour jouer, zéro configuration

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Télécharger**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ Qu'est-ce que c'est ?

Jingluo Xingzhou est un petit serveur Minecraft entre amis. Le plus pénible : faire installer Java, Forge et les mods à chacun. Ce lanceur fait tout : **double-clic, votre nom, jouer.**

## 🚀 Fonctionnalités

- **Un clic** — fichiers, Forge et mods automatiques
- **Synchronisation incrémentale** — manifest + SHA-256
- **Auto-mise à jour** du lanceur
- **Aperçu 3D des skins**
- **Connexion hors ligne** (liste blanche)
- **Optimisation réseau** et multi-routes

## ⬇️ Démarrage rapide

1. Téléchargez le paquet Windows depuis [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)
2. Extrayez-le dans un dossier (évitez les caractères spéciaux dans le chemin)
3. Double-cliquez sur `JingluoXingzhouLauncher.exe`
4. Entrez votre nom en jeu et cliquez jouer — le premier lancement synchronise tout

> Serveur sur liste blanche uniquement. Contactez le propriétaire.

## 🧭 Fonctionnement

```mermaid
flowchart LR
    A[Lanceur<br/>Electron] -->|manifest.json| B[Serveur de mise à jour]
    B -->|téléchargement incrémental| A
    A -->|lance| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. Au démarrage, récupère `manifest.json` et compare le SHA-256 de chaque fichier
2. Ne télécharge que les fichiers manquants ou modifiés, avec sources de secours
3. Assemble les paramètres (mémoire, JVM, dossier) et lance le jeu
4. Le lanceur se met à jour via `launcher-manifest.json`

## 🛠 Technique

| Composant | Rôle |
|---|---|
| Electron | Coquille bureau |
| Node.js | Synchronisation, vérification, processus |
| skinview3d | Rendu 3D des skins |
| sing-box / WARP | Tunnel réseau |

## 📦 Auto-hébergement

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

Pointez `SERVER` et `UPDATE_BASES` dans `main.js` vers votre serveur. Jeu, mods et skins non inclus.

## ❓ FAQ

<details>
<summary><b>Combien de temps pour le premier téléchargement ?</b></summary>

Selon la connexion. Une seule fois ; ensuite seuls les changements se synchronisent, en quelques secondes.
</details>

<details>
<summary><b>L'antivirus alerte ?</b></summary>

Non signé, faux positifs possibles. Ajoutez une exception ; le code est ouvert et auditable.
</details>

## 🗺 Feuille de route

- [x] Un clic et synchronisation incrémentale
- [x] Auto-mise à jour
- [x] Aperçu 3D des skins
- [ ] Installateur NSIS
- [ ] Captures et sauvegarde des mondes
- [ ] Plusieurs serveurs
