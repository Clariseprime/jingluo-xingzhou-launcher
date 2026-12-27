<div align="center">

<img src="assets/logo.png" width="120" />

# 🐳 Jingluo Xingzhou Launcher

Launcher dedicado de servidor Minecraft feito para amigos · Um clique para jogar, zero configuração

[简体中文](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.md#readme) · [English](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.en.md#readme) · [Español](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.es.md#readme) · [Português](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.pt.md#readme) · [Русский](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ru.md#readme) · [Deutsch](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.de.md#readme) · [日本語](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.ja.md#readme) · [Français](https://github.com/Clariseprime/jingluo-xingzhou-launcher/blob/main/README.fr.md#readme)

[**⬇️ Baixar**](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)

</div>

---

## ✨ O que é isto?

Jingluo Xingzhou é um pequeno servidor Minecraft para amigos. O mais chato é cada amigo instalar Java, Forge, mods e ajustar a memória. Este launcher faz tudo: **clique duplo, seu nome, jogar.**

## 🚀 Recursos

- **Um clique** — arquivos, Forge e mods automáticos
- **Sincronização incremental** — manifest + SHA-256
- **Auto-atualização** do launcher
- **Prévia de skins** em 3D
- **Login offline** (whitelist)
- **Otimização de rede** e multi-rota

## ⬇️ Início rápido

1. Baixe o pacote Windows em [Releases](https://github.com/Clariseprime/jingluo-xingzhou-launcher/releases/latest)
2. Extraia em qualquer pasta (evite caminhos com caracteres especiais)
3. Clique duplo em `JingluoXingzhouLauncher.exe`
4. Digite seu nome no jogo e clique em jogar — na primeira vez sincroniza tudo automaticamente

> O servidor é só por whitelist. Fale com o dono para acessar.

## 🧭 Como funciona

```mermaid
flowchart LR
    A[Launcher<br/>Electron] -->|manifest.json| B[Servidor de atualização]
    B -->|download incremental| A
    A -->|inicia| C[Minecraft 1.20.1<br/>Forge 47.4.20]
```

1. Ao iniciar, baixa `manifest.json` e compara o SHA-256 de cada arquivo local
2. Só baixa arquivos faltantes ou alterados, com múltiplas fontes
3. Monta os parâmetros (memória, JVM, pasta) e inicia o jogo
4. O launcher se atualiza sozinho via `launcher-manifest.json`

## 🛠 Tecnologia

| Componente | Uso |
|---|---|
| Electron | Shell desktop |
| Node.js | Sincronização, verificação, processos |
| skinview3d | Render 3D de skins |
| sing-box / WARP | Túnel de rede |

## 📦 Auto-hospedagem

```bash
git clone https://github.com/Clariseprime/jingluo-xingzhou-launcher.git
cd jingluo-xingzhou-launcher
npm install
npm start
```

Aponte `SERVER` e `UPDATE_BASES` em `main.js` para seu servidor. Este repo não inclui jogo, mods nem skins.

## ❓ Perguntas frequentes

<details>
<summary><b>Quanto demora o primeiro download?</b></summary>

Depende da conexão. Só na primeira vez; depois cada atualização sincroniza só as mudanças, em segundos.
</details>

<details>
<summary><b>O antivírus acusa?</b></summary>

Não é assinado, alguns antivírus dão falso positivo. Adicione exceção; o código é aberto e auditável.
</details>

## 🗺 Roteiro

- [x] Um clique e sincronização incremental
- [x] Auto-atualização
- [x] Prévia de skins 3D
- [ ] Instalador NSIS
- [ ] Capturas e backup de mundos
- [ ] Múltiplos servidores
