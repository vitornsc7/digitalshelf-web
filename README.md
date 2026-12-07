# DigitalShelf Web

Versão web do DigitalShelf (1.0.0): estante e estatísticas no navegador, lidas e salvas na mesma pasta do OneDrive usada pelo app Android. Também publica o APK do app para download.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Configuração no Azure

1. Em **Registros de aplicativo** (Microsoft Entra), use o registro do app Android ou crie um que aceite contas pessoais da Microsoft.
2. Em **Autenticação**, adicione a plataforma **Aplicativo de página única (SPA)** com o endereço do site como URI de redirecionamento:
   - `https://vitornsc7.github.io/digitalshelf-web/`
   - `http://localhost:5173/` para desenvolvimento
3. No site, abra **Ajustes**, cole o ID do aplicativo (cliente), conecte a conta e escolha a pasta das obras.

O ID, a sessão e a pasta ficam salvos só no navegador. Pela regra da Microsoft, a sessão de um SPA dura 24 horas; depois disso o site tenta entrar de novo sozinho e, se não conseguir, pede um clique em **Entrar de novo**.

## APK

```bash
npm run apk
```

Copia o APK de `../digitalshelf/android/app/build/outputs/apk/release/app-release.apk` para `public/DigitalShelf.apk` e gera `public/apk.json` com versão e tamanho. Outro caminho pode ser passado como argumento. Faça o commit dos dois arquivos para publicar.

## Publicação

Cada push na `main` publica o site no GitHub Pages pelo workflow `.github/workflows/deploy.yml`. Em **Settings › Pages** do repositório, escolha **GitHub Actions** como fonte.
