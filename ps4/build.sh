
#!/usr/bin/env bash

# ==================================================
# RELATORIO DE SERVICO - BUILD PS4
# OpenOrbis PS4 Toolchain
# ==================================================

set -Eeuo pipefail

export DOTNET_SYSTEM_GLOBALIZATION_INVARIANT=1
export DOTNET_ROLL_FORWARD=Major
export DOTNET_EnableWriteXorExecute=0
export DOTNET_CLI_TELEMETRY_OPTOUT=1

# Localizar raiz do projeto automaticamente
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$ROOT"

# Verificar Toolchain
: "${OO_PS4_TOOLCHAIN:?ERRO: OO_PS4_TOOLCHAIN nao definido}"

TC="$OO_PS4_TOOLCHAIN"
BIN="$TC/bin/linux"

# Configurações do aplicativo
TITLE="Relatorio de Servico"
TITLE_ID="RELS00001"
CONTENT_ID="IV0000-RELS00001_00-RELATORIOSERVICO"
VERSION="05.20"

OUT="$ROOT/ps4/out"
PKGDIR="$OUT/pkgroot"
LOG="$OUT/build-internal.log"

mkdir -p "$OUT"

# ==================================================
# DIAGNOSTICO DE ERROS
# ==================================================

on_error() {
    local code=$?
    local line="$1"
    local command="$2"

    trap - ERR

    echo ""
    echo "=========================================="
    echo "ERRO NA COMPILACAO DO PS4"
    echo "Codigo: $code"
    echo "Linha: $line"
    echo "Comando: $command"
    echo "=========================================="

    echo ""
    echo "Arquivos encontrados:"

    if [ -d "$PKGDIR" ]; then
        find "$PKGDIR" -type f -print
    fi

    echo ""
    echo "Versao do .NET:"

    dotnet --info > "$OUT/dotnet-error-info.txt" 2>&1 || true
    cat "$OUT/dotnet-error-info.txt" || true

    echo ""
    echo "Ferramentas:"

    file "$BIN/PkgTool.Core" 2>&1 || true
    file "$BIN/create-fself" 2>&1 || true
    file "$BIN/create-gp4" 2>&1 || true

    echo ""
    echo "Fim do diagnostico."

    exit "$code"
}

trap 'on_error "$LINENO" "$BASH_COMMAND"' ERR

# ==================================================
# FUNCOES
# ==================================================

need() {
    if [ ! -s "$1" ]; then
        echo "ERRO: arquivo ausente ou vazio: $1"
        return 1
    fi
}

step() {
    echo ""
    echo "=========================================="
    echo "$1"
    echo "=========================================="
}

# ==================================================
# 1. VERIFICAR FERRAMENTAS
# ==================================================

step "1/7 - Verificando OpenOrbis"

need "$TC/link.x"
need "$TC/lib/crt1.o"
need "$BIN/PkgTool.Core"
need "$BIN/create-fself"
need "$BIN/create-gp4"

chmod +x "$BIN/PkgTool.Core"
chmod +x "$BIN/create-fself"
chmod +x "$BIN/create-gp4"

echo "Toolchain: $TC"

echo "Verificando .NET..."
dotnet --info > "$OUT/dotnet-info.txt" 2>&1
cat "$OUT/dotnet-info.txt"

# ==================================================
# 2. PREPARAR DIRETORIOS
# ==================================================

step "2/7 - Preparando diretorios"

rm -rf "$OUT"

mkdir -p \
    "$PKGDIR/sce_sys" \
    "$PKGDIR/assets/app" \
    "$PKGDIR/sce_sys/about" \
    "$PKGDIR/sce_module" \
    "$OUT/obj"

# ==================================================
# 3. COMPILAR EBOOT
# ==================================================

step "3/7 - Compilando EBOOT"

need "$ROOT/ps4/src/main.c"

CFLAGS=(
    --target=x86_64-pc-freebsd12-elf
    -fPIC
    -funwind-tables
    -c
    -isysroot "$TC"
    -isystem "$TC/include"
)

clang "${CFLAGS[@]}" \
    -o "$OUT/obj/main.o" \
    "$ROOT/ps4/src/main.c"

need "$OUT/obj/main.o"

echo "Compilando ELF..."

ld.lld \
    -m elf_x86_64 \
    -pie \
    --script "$TC/link.x" \
    --eh-frame-hdr \
    -o "$OUT/obj/app.elf" \
    -L"$TC/lib" \
    -lc \
    -lkernel \
    "$TC/lib/crt1.o" \
    "$OUT/obj/main.o"

need "$OUT/obj/app.elf"

echo "Gerando EBOOT..."

"$BIN/create-fself" \
    -in "$OUT/obj/app.elf" \
    --out "$OUT/obj/app.oelf" \
    --eboot "$PKGDIR/eboot.bin" \
    --paid 0x3800000000000011

need "$PKGDIR/eboot.bin"

# ==================================================
# 4. COPIAR APLICACAO WEB
# ==================================================

step "4/7 - Copiando arquivos do aplicativo"

need "$ROOT/index.html"

for item in css js libs; do
    if [ ! -d "$ROOT/$item" ]; then
        echo "ERRO: pasta nao encontrada: $ROOT/$item"
        exit 1
    fi
done

cp -R \
    "$ROOT/index.html" \
    "$ROOT/css" \
    "$ROOT/js" \
    "$ROOT/libs" \
    "$PKGDIR/assets/app/"

echo "Aplicativo copiado!"

# ==================================================
# 5. ARQUIVOS OPENORBIS
# ==================================================

step "5/7 - Copiando arquivos de suporte"

SAMPLE="$TC/samples/hello_world"

if [ ! -d "$SAMPLE" ]; then
    SAMPLE="$(find "$TC" -type d -name hello_world -print -quit)"
fi

if [ -n "$SAMPLE" ] && [ -d "$SAMPLE" ]; then

    echo "Exemplo encontrado: $SAMPLE"

    if [ -f "$SAMPLE/sce_sys/about/right.sprx" ]; then
        cp "$SAMPLE/sce_sys/about/right.sprx" \
            "$PKGDIR/sce_sys/about/"
    fi

    if compgen -G "$SAMPLE/sce_module/*.prx" > /dev/null; then
        cp "$SAMPLE"/sce_module/*.prx \
            "$PKGDIR/sce_module/"
    fi

else
    echo "AVISO: exemplo hello_world nao encontrado."
fi

# ==================================================
# 6. ICONE E PARAM.SFO
# ==================================================

step "6/7 - Gerando metadados"

ICON="$ROOT/android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png"

need "$ICON"

convert "$ICON" \
    -background '#0f172a' \
    -alpha remove \
    -resize 512x512 \
    -gravity center \
    -extent 512x512 \
    "$PKGDIR/sce_sys/icon0.png"

need "$PKGDIR/sce_sys/icon0.png"

cd "$PKGDIR"

PKGTOOL="$BIN/PkgTool.Core"
SFO="sce_sys/param.sfo"

echo "Criando param.sfo..."

"$PKGTOOL" sfo_new "$SFO"

need "$SFO"

echo "Configurando param.sfo..."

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

need "$SFO"

cd "$PKGDIR"

# ==================================================
# 7. GERAR GP4 E PKG
# ==================================================

step "7/7 - Gerando pacote PKG"

FILES_FILE="$OUT/files-list.txt"

find eboot.bin sce_sys sce_module assets \
    -type f -print | sort > "$FILES_FILE"

if [ ! -s "$FILES_FILE" ]; then
    echo "ERRO: nenhum arquivo encontrado para o pacote."
    exit 1
fi

echo "Arquivos incluidos:"
cat "$FILES_FILE"

echo "Verificando arquivos..."

while IFS= read -r f; do
    need "$f"
done < "$FILES_FILE"

echo "Gerando GP4..."

"$BIN/create-gp4" \
    -out pkg.gp4 \
    --content-id="$CONTENT_ID" \
    --files "$(tr '\n' ' ' < "$FILES_FILE")"

need pkg.gp4

echo "GP4 gerado!"

echo "Iniciando empacotamento..."

"$PKGTOOL" pkg_build pkg.gp4 .

echo "Procurando PKG..."

PKG="$(find "$PKGDIR" -maxdepth 2 -type f -name '*.pkg' -print -quit)"

if [ -z "$PKG" ]; then
    echo "ERRO: PkgTool terminou sem gerar arquivo PKG."
    exit 1
fi

mkdir -p "$OUT"

mv "$PKG" "$OUT/RelatorioServico-PS4.pkg"

need "$OUT/RelatorioServico-PS4.pkg"

# ==================================================
# FINALIZACAO
# ==================================================

step "BUILD CONCLUIDO"

echo "Arquivo gerado:"
echo "$OUT/RelatorioServico-PS4.pkg"

ls -lh "$OUT/RelatorioServico-PS4.pkg"

echo ""
echo "COMPILACAO FINALIZADA COM SUCESSO!"
