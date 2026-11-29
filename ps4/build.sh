#!/usr/bin/env bash
# Gera o .pkg de PS4 (homebrew, para console com jailbreak) usando o OpenOrbis.
# Uso: OO_PS4_TOOLCHAIN=/caminho/do/toolchain ps4/build.sh
# Rode a partir da raiz do projeto.
set -euo pipefail

: "${OO_PS4_TOOLCHAIN:?defina OO_PS4_TOOLCHAIN}"
TC="$OO_PS4_TOOLCHAIN"
BIN="$TC/bin/linux"

TITLE="Relatorio de Servico"
TITLE_ID="RELS00001"
CONTENT_ID="IV0000-RELS00001_00-RELATORIOSERVICO"
VERSION="05.20"

ROOT="$PWD"
OUT="$ROOT/ps4/out"
PKGDIR="$OUT/pkgroot"
rm -rf "$OUT"
mkdir -p "$PKGDIR/sce_sys" "$PKGDIR/assets/app" "$OUT/obj"

# 1) Compilar o programa nativo -> eboot.bin
CFLAGS="--target=x86_64-pc-freebsd12-elf -fPIC -funwind-tables -c -isysroot $TC -isystem $TC/include"
clang $CFLAGS -o "$OUT/obj/main.o" ps4/src/main.c
ld.lld -m elf_x86_64 -pie --script "$TC/link.x" --eh-frame-hdr \
  -o "$OUT/obj/app.elf" -L"$TC/lib" -lc -lkernel "$TC/lib/crt1.o" "$OUT/obj/main.o"
"$BIN/create-fself" -in "$OUT/obj/app.elf" --out "$OUT/obj/app.oelf" \
  --eboot "$PKGDIR/eboot.bin" --paid 0x3800000000000011

# 2) Copiar a pasta do app web para dentro do pacote
cp -R index.html css js libs "$PKGDIR/assets/app/"

# 3) Arquivos de apoio que o OpenOrbis espera (vem do exemplo hello_world)
SAMPLE="$(find "$TC" -type d -name hello_world | head -n 1 || true)"
if [ -z "$SAMPLE" ]; then
  echo "ERRO: exemplo hello_world nao encontrado no toolchain" >&2
  exit 1
fi
mkdir -p "$PKGDIR/sce_sys/about" "$PKGDIR/sce_module"
cp "$SAMPLE/sce_sys/about/right.sprx" "$PKGDIR/sce_sys/about/"
cp "$SAMPLE"/sce_module/*.prx "$PKGDIR/sce_module/"

# 4) Icone (reaproveita o icone do app Android)
convert android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png \
  -background '#0f172a' -alpha remove -resize 512x512 \
  -gravity center -extent 512x512 "$PKGDIR/sce_sys/icon0.png"

# 5) param.sfo
cd "$PKGDIR"
PKGTOOL="$BIN/PkgTool.Core"
SFO=sce_sys/param.sfo
"$PKGTOOL" sfo_new "$SFO"
"$PKGTOOL" sfo_setentry "$SFO" APP_TYPE --type Integer --maxsize 4 --value 0
"$PKGTOOL" sfo_setentry "$SFO" APP_VER --type Utf8 --maxsize 8 --value "$VERSION"
"$PKGTOOL" sfo_setentry "$SFO" ATTRIBUTE --type Integer --maxsize 4 --value 0
"$PKGTOOL" sfo_setentry "$SFO" CATEGORY --type Utf8 --maxsize 4 --value 'gd'
"$PKGTOOL" sfo_setentry "$SFO" CONTENT_ID --type Utf8 --maxsize 48 --value "$CONTENT_ID"
"$PKGTOOL" sfo_setentry "$SFO" DOWNLOAD_DATA_SIZE --type Integer --maxsize 4 --value 0
"$PKGTOOL" sfo_setentry "$SFO" SYSTEM_VER --type Integer --maxsize 4 --value 0
"$PKGTOOL" sfo_setentry "$SFO" TITLE --type Utf8 --maxsize 128 --value "$TITLE"
"$PKGTOOL" sfo_setentry "$SFO" TITLE_ID --type Utf8 --maxsize 12 --value "$TITLE_ID"
"$PKGTOOL" sfo_setentry "$SFO" VERSION --type Utf8 --maxsize 8 --value "$VERSION"

# 6) GP4 + PKG
FILES="$(find eboot.bin sce_sys sce_module assets -type f | sort | tr '\n' ' ')"
"$BIN/create-gp4" -out pkg.gp4 --content-id="$CONTENT_ID" --files "$FILES"
"$PKGTOOL" pkg_build pkg.gp4 .

PKG="$(ls ./*.pkg | head -n 1)"
mv "$PKG" "$OUT/RelatorioServico-PS4.pkg"
echo "PKG gerado: $OUT/RelatorioServico-PS4.pkg"
