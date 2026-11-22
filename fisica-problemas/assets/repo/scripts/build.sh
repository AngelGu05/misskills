#!/usr/bin/env bash
# Envuelve app.html (la misma fuente que se publica como Artifact en claude.ai)
# en un documento HTML completo para Vercel.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p _site
{
  printf '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
  # Vercel Web Analytics (se activa en el panel del proyecto). Solo en Vercel: el Artifact de claude.ai no carga este script.
  printf '<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>\n'
  printf '<script defer src="/_vercel/insights/script.js"></script>\n'
  printf '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%%}[hidden]{display:none!important}</style></head><body>\n'
  cat app.html
  printf '\n</body></html>\n'
} > _site/index.html
echo "Generado _site/index.html"
