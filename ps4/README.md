# PKG para PS4 (homebrew)

Gera `RelatorioServico-PS4.pkg` com o toolchain OpenOrbis, para consoles com jailbreak
(instale com GoldHEN/Package Installer ou Remote Package Installer).

- `src/main.c`: programa nativo mínimo (casca do pacote).
- `build.sh`: compila, monta o pacote e roda o PkgTool do OpenOrbis.
- A pasta do app web (index.html, css, js, libs) vai dentro do pacote, em `/app0/assets/app`.

IMPORTANTE: o PS4 não abre esse app web sozinho. O pacote instala e abre uma tela vazia;
a interface do Relatório não roda no console.

Workflow: `.github/workflows/build-ps4-pkg.yml` (aba Actions > Build PS4 PKG > Run workflow).
