#!/bin/bash
# Compila, prova, controlla in Chrome e prepara le immagini della stampa.
cd "$(dirname "$0")/.." || exit 1
node build.mjs && node --test tests/*.test.mjs | grep -E "✖|ℹ (pass|fail)"
rm -f verifica/s3/stampa-*; node verifica/cdp.mjs > /dev/null || echo "ERRORE nel controllo Chrome"
for f in verifica/s3/stampa-*.pdf; do sips -s format png -Z 1500 "$f" --out "${f%.pdf}.png" >/dev/null; rm "$f"; done
sips -c 1500 375 --cropOffset 0 0 verifica/s3/pagina-375.png --out /tmp/m1.png >/dev/null
sips -c 1700 375 --cropOffset 2300 0 verifica/s3/pagina-375.png --out /tmp/m2.png >/dev/null
node -e 'const r=JSON.parse(require("fs").readFileSync("verifica/s3/rapporto.json"));console.log("casi",Object.values(r.casi).every(x=>x.ok),"axe",Object.keys(r.axe).length,Object.values(r.axe).every(x=>!x.violazioni.length&&!x.incomplete.length),"tagli",Object.values(r.larghezze).flat().length,"pagine",r.pagineStampa,"iframe",JSON.stringify(r.iframe))'
