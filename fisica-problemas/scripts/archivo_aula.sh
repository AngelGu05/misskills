#!/usr/bin/env bash
# Arma el archivo HTML completo para subir al Aula de Ciencias (Panel → Lecciones → Lección (HTML)).
# Uso: bash archivo_aula.sh app.html salida.html
# No incluye el contador de Vercel (dentro del Aula no sirve; el Aula tiene su propio registro de accesos).
set -euo pipefail
src="${1:?Uso: bash archivo_aula.sh app.html salida.html}"
out="${2:?Uso: bash archivo_aula.sh app.html salida.html}"
{
  printf '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>[hidden]{display:none!important}body{margin:0}</style></head><body>\n'
  cat "$src"
  printf '\n</body></html>\n'
} > "$out"
kb=$(( $(wc -c < "$out") / 1024 ))
echo "Generado $out (${kb} KB)"
if [ "$kb" -gt 3800 ]; then echo "✗ Pesa más de 3.8 MB: el Aula no lo acepta. Reduce imágenes incrustadas."; exit 1; fi
