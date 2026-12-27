# Sosta S3 — controlli dell'interfaccia (27/12/2026)

**Accettata da Muse e approvata da Marco il 27/12/2026. Nessun punto aperto.** I valori della sensibilità in forma piena coincidono al centesimo con la tabella di controllo del § 5 della `SPEC-CLI.md`.

| Caso | Scenario | BuyNet | BuyNetCash | BuyNetMort | Gradino |
|---|---|---|---|---|---|
| A e H | Ingresso 7% | −28.100,00 | −4.025,00 | −1.818,92 | 1 |
| A e H | Ingresso 13% | −13.100,00 | 12.325,00 | 14.531,08 | 3 |
| A e H | Prezzi +2%/anno | −37.942,94 | −13.417,94 | −11.211,86 | 1 |
| D | Ingresso 7% | −15.840,00 | −4.284,00 | −3.091,48 | 1 |
| D | Ingresso 13% | −5.040,00 | 7.164,00 | 8.356,52 | 3 |
| D | Prezzi +2%/anno | −19.293,84 | −7.521,84 | −6.329,32 | 1 |

Con i prezzi a +2% interessi e costo opportunità restano quelli base. A schermo ogni riga mostra le tre cifre e l'esito, con l'etichetta «Result changes» quando il gradino cambia rispetto al risultato principale.

File: `src/pagina.html`, `src/ui.js`, `src/stile.css`, `src/stile-comune.css` (copia invariata dal Progetto 8), `src/calcolo.js`, `src/dati.js`; compilati in `pcs-rent-or-buy.html` (file unico, circa 49 KB, solo i font Google come risorsa esterna).
Ripetere tutto: `verifica/controlla.sh`. Esiti in `verifica/s3/rapporto.json`, schermate e PDF in `verifica/s3/`.

## Casi e testi

- [x] 27 prove superate su 27 (casi A–H, sensibilità, parità, testi).
- [x] Casi A, B, C, D, F, G, H a schermo: esito, quattro cifre, OHA, mese di pareggio e sensibilità uguali al motore. Il caso E (tetti e gradi) è coperto dalle prove.
- [x] Quattro avvisi e testo dei limiti identici al § 6, verificato da una prova automatica; sempre visibili, anche prima del calcolo e in stampa.
- [x] Date e percentuali scritte nei limiti coincidono con `dati.js`.
- [x] Il file compilato rifiuta «free valuation» e la frase falsa sull'OHA della versione 1.
- [x] Numeri accettati: 250,000 · 250.000 · 250000 · 250,000.50 · 250.000,50 · 1500,50.

## Design e larghezze

- [x] DESIGN-COMUNE v2: pannello scuro, foglio bianco, Montserrat e Open Sans, icone SVG in linea.
- [x] 375, 768, 1024, 1440 px (e 320): 0 tagli, 0 tabelle con scorrimento, 0 importi spezzati. Sotto i 700 px circa la sensibilità diventa un blocco per scenario.
- [x] Etichette dei gradi leggibili a 375 px: opzioni a scelta invece di un menu.
- [x] Cursore `pointer` su ogni comando: 0 eccezioni.

## Accessibilità (axe e regole Vercel)

- [x] axe-core, WCAG 2.0, 2.1 e 2.2 A/AA e best practice: 0 violazioni e 0 controlli incompleti in 11 stati (vuoto, 7 casi, 375, 768, errori).
- [x] Tastiera: Tab nell'ordine di lettura, frecce nei gruppi, fuoco sempre visibile; esito annunciato in una regione di stato.
- [x] Errori accanto al campo, con `aria-invalid`; nessun importo con dati mancanti o non validi. Il messaggio distingue i campi da correggere da quelli da completare.
- [x] Nessun cookie, nessuna memoria locale, nessun invio: in rete solo i font Google.
- [ ] Non applicati: titoli e pulsanti in Title Case (decisione sotto), stato nell'indirizzo (non previsto e contrario a «nessun dato salvato»), link per saltare al contenuto (nessuna navigazione).

## Animazioni (review-animations, Emil Kowalski)

- [x] Entrata del foglio: 280 ms, ease-out forte, solo `opacity` e `transform`, una volta quando il risultato compare, non a ogni tasto.
- [x] Pulsanti: sollevamento solo con puntatore fine, pressione `scale(.97)` a 160 ms.
- [x] Movimento ridotto: dissolvenza di 200 ms senza spostamento, transizioni dei campi a 0.
- [x] Nessun `transition: all`, `ease-in` o `scale(0)`.

## Iframe e stampa

- [x] Ospite di prova a 768 px: classe `embedded`, eyebrow e H1 nascosti, sottotitolo visibile; altezza inviata 2289 px all'apertura e 4762 con il risultato, pari al corpo; link con `target="_top"`.
- [x] A4, 2 pagine per tutti i sette casi: data, dati inseriti, risultati, ipotesi, avvisi e limiti per intero, fonti, contatti.

## Conflitto fra regole, deciso

La guida Vercel chiede il Title Case per titoli e pulsanti in inglese («Break-Even Month»). Decisione: restano le minuscole, «Break-even month», in coerenza con il Progetto 1.

## Testi aggiunti alla specifica, approvati

1. Seconda riga di sottotitolo: «For the length of your tour, is it cheaper out of pocket to rent or to buy? Everything is calculated in your browser: nothing you enter is saved or sent.»
2. Titoli: «Your rank», «Your tour and the two homes», «Your OHA if you buy», «Break-even month», «Where the buying figures come from», «How sensitive is this result?», «Assumptions behind the numbers», «Before you decide», «Limits of this estimate».
3. Suggerimenti: «The home you are considering, without taxes and fees.», «What you would pay for a similar home if you rented.»
4. Errori: «Use numbers only, for example 250,000.», «Enter a purchase price above zero.», «Enter a monthly rent above zero.»; messaggi «To compare renting and buying, add …» e «To see the result, correct …, then add …».
5. Sotto l'esito: «If you pay cash, buying costs €1,425 more than renting. If you finance, it costs €3,631 more than renting.»
6. Segno meno: «A minus sign means your OHA as an owner is higher than the costs counted here, if you resell at the price you paid. It is not a guaranteed gain, and before the cost of money it leaves out what your cash or your mortgage costs you.»
7. Affitto: «Your rent of €1,500 is within your €1,600 monthly cap, so OHA covers it. The part of the cap you do not use is not paid to you. If your agency fee is not reimbursed, add €1,830 to the cost of renting.»
8. Pareggio: «From that month, buying and reselling at the price you paid costs less than renting.» e «This does not change the result above: once the cost of money is counted, renting is ahead at the end of your tour.»
9. Sensibilità: «Buying ahead, even after the cost of money», «How you pay decides it», «Buying ahead only before the cost of money; renting ahead after it», «Renting ahead», «Result changes», «so treat it as a close call».
10. Ipotesi, compresa «Left out of both sides: the utility allowance and the Move-In Housing Allowance (MIHA). A rental deposit is refundable, so it is not a cost here.»
11. Arrotondamenti: «Two figures look equal because they are rounded to whole euros. The result compares them to the cent.»
12. Invito: «Want to go through your own case, for a rental or a purchase? Talk to Giuliato&Battistin, the real estate agency in Vicenza that made this tool.» Pulsanti: «Talk to us about your case» (pagina contatti inglese) e «Print or save the summary».

Scelte: grado e familiari non preselezionati; durata predefinita 3 anni; importi a schermo in euro interi, calcolo al centesimo.
