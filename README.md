# PCS to Vicenza: Rent or Buy?

Utility di Giuliato&Battistin per i militari in arrivo a Vicenza: confronta affitto e acquisto per la durata dell'incarico, OHA inclusa. Pagina HTML statica in inglese, calcolo nel browser, nessun dato raccolto.

- `node build.mjs` → `pcs-rent-or-buy.html` (file unico)
- `node --test tests/*.test.mjs` → casi A–H, sensibilità, testi fissi
- `verifica/controlla.sh` → tutto quanto sopra, più schermo, axe, tastiera, iframe e stampa in Chrome

Fonti: `FONTI.md`. Casi: `CASI-S2.md`. Controlli: `verifica/CHECKLIST-S3.md`. Specifica: `SPEC-CLI.md`.

Manutenzione: riverificare i tetti OHA IT073 a ogni aggiornamento DTMO.
