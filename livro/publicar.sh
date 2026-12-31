#!/usr/bin/env bash
# Gera o site com o Quarto e copia o resultado para a raiz do repositório,
# que é a pasta publicada pelo GitHub Pages.
# Uso: na raiz do repositório, rode   bash livro/publicar.sh
set -euo pipefail
cd "$(dirname "$0")"
quarto render
cd ..
rm -rf site_libs interativos search.json ./*.html
cp -r livro/_book/. .
touch .nojekyll
echo "Site gerado na raiz. Faça o commit e o push."
