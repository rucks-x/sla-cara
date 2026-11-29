# Relatório de Serviço — projeto em pastas

- `index.html` — tela do app (abre direto no navegador)
- `css/style.css` — estilos
- `js/app.js` — lógica do app
- `js/template.js` — modelo da planilha embutido (base64)
- `libs/` — coloque aqui o `exceljs.min.js` (veja LEIA-ME.txt)
- `android/` — projeto Android original (Gradle), gera o APK pelo GitHub Actions

Ordem dos scripts no index.html: exceljs → template.js → app.js.
O app usa localStorage e IndexedDB (dados ficam no navegador) e,
fora do Android, salva o .xlsx por download do navegador.
