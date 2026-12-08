# DigitalShelf Web

Versão web do DigitalShelf (1.0.0): estante e estatísticas no navegador, lidas e salvas na mesma pasta do OneDrive usada pelo app Android. Também publica o APK do app para download.

## Desenvolvimento

```bash
npm install
npm run dev
```

## Configuração no Azure

O ID do aplicativo fica fixo em `src/lib/onedrive.js` (`CLIENT_ID`), o mesmo do app Android. No registro do app (Microsoft Entra), a plataforma **Aplicativo de página única (SPA)** precisa ter estes URIs de redirecionamento:

- `https://www.digitalshelf.app.br/`
- `http://localhost:5173/` para desenvolvimento

O login, a sessão e a pasta ficam salvos só no navegador. Pela regra da Microsoft, a sessão de um SPA dura 24 horas; depois disso o site tenta entrar de novo sozinho e, se não conseguir, pede um clique em **Entrar de novo**.

## Estante de teste

```bash
npm run dev:mock
```

Abre o site com uma conta falsa e as obras de `src/dev/estante.json`. As mudanças ficam só no navegador e esses dados não entram no build de produção. `npm run fixture` gera o JSON de novo.

## Privacidade

A política fica em `/privacidade` (`src/pages/PrivacyPage.jsx`). Atualize `UPDATED_AT` ao mudar o texto.

## APK

```bash
npm run apk
```

Copia o APK de `../digitalshelf/android/app/build/outputs/apk/release/app-release.apk` para `public/DigitalShelf.apk` e gera `public/apk.json` com versão e tamanho. Outro caminho pode ser passado como argumento. Faça o commit dos dois arquivos para publicar.

## Publicação

O site é hospedado no Azure Static Web Apps. Cada push na `main` dispara o workflow que o Azure criou em `.github/workflows/`, com `app_location: "/"` e `output_location: "dist"`. As regras de MIME e cache do APK ficam em `public/staticwebapp.config.json`.
