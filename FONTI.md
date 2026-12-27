# FONTI — Progetto 11 «PCS to Vicenza: Rent or Buy?»

Dati verificati nella sosta S1; decisione sui gradi E registrata in S2.

## Esito della riverifica

**Nessun valore cambiato.** I tetti OHA, l'utility e la MIHA letti alla fonte DTMO il 27 dicembre 2026 coincidono, grado per grado, con i dati del Progetto 1 (`01-oha-fit-checker/dati-oha-verificati.md` e blocco `OHA_DATA` di `oha-fit-checker.html`).

## Parametri della fonte

| Voce | Valore |
|---|---|
| Fonte | DTMO, Defense Travel Management Office — OHA Rate Lookup |
| Pagina dello strumento | https://www.travel.dod.mil/Allowances/Overseas-Housing-Allowance/OHA-Rate-Lookup/ |
| Report interrogato | https://www.defensetravel.dod.mil/neorates/report/index.php?report=oha&locode=IT073&rank=…&depend=YES/NO&year=2026&month=12&day=16 |
| Località | ITALY – VICENZA (INCL LONGARE) – IT073 |
| Periodo di paga | 16 dicembre 2026, il più recente offerto dallo strumento alla data di verifica |
| Data di efficacia | 16 dicembre 2026 (report: «Effective: 20261216») |
| Tasso di cambio (ROE) | 0,9079 (report: «0.90790000000012 / ROE Effective: 20261216») |
| Climate code | 2 |
| Data di verifica | 27 dicembre 2026 |
| Metodo | lettura del report DTMO nel browser di Marco, per ciascuno dei 27 gradi, con e senza familiari (54 interrogazioni) |

## Valori verificati (euro al mese, salvo MIHA)

| Fascia del progetto | Gradi interrogati | With dependents | Without dependents |
|---|---|---|---|
| E1–E4 | E-1, E-2, E-3, E-4 | 1.450 | 1.305 |
| E5–E8 / W1–W2 / O1–O3 | E-5…E-8, W-1, W-2, O-1…O-3, O1E, O2E | 1.600 | 1.440 |
| E9 / W3–W4 / O4 | E-9, W-3, W-4, O-4, O3E | 2.000 | 1.800 |
| W5 / O5+ | W-5, O-5…O-10 | 2.200 | 1.980 |

- Utility/Recurring Maintenance Allowance: 1.404 €/mese with dependents, 1.053 €/mese without, uguale per tutti i gradi.
- MIHA (Move-In Housing Allowance): 688 € una tantum, uguale per tutti i gradi e le condizioni familiari.
- Il tetto without dependents è il 90% del valore with dependents in tutte le fasce, come nel Progetto 1.

## Importazione nel progetto

`src/dati.js` riceve i valori dal blocco `OHA_DATA` del Progetto 1 con `strumenti/importa-oha.mjs`, senza ricopiatura a mano. Il test E li confronta con questa tabella e con il Progetto 1.

## Gradi O1E, O2E, O3E (punto aperto della S1, chiuso)

Sono gli ufficiali con oltre 4 anni di servizio da arruolati. Sono presenti sullo strumento DTMO ma non nel Progetto 1. O1E e O2E hanno il tetto della fascia E5–E8/O1–O3; **O3E ha quello di E9/W3–W4/O4 (2.000 / 1.800)**, non quello di O-3. Decisione di Muse del 27 dicembre 2026: entrano nelle etichette, O1E e O2E nella fascia O1–O3, O3E nella fascia E9/W3–W4/O4. Il caso E prova la mappa.

## Prassi USAG Italy

Le regole d'uso (approvazione dell'Housing Office prima della firma, provvigione di norma pari a un mese di canone più IVA 22% e rimborsabile per i militari, verifica con il CPAC per i civili, deposito di norma pari a un mese di canone) restano quelle verificate nel Progetto 1. Fonte: pagina Private Rental di USAG Italy, ultima modifica 7 giugno 2025. In S1 non sono state riverificate, come prevede la specifica.

## Regola OHA per chi compra casa (S2-bis, § 3 della specifica v2)

Registrata il 27 dicembre 2026 secondo le indicazioni di Muse al riscontro S2-bis, senza nuove ricerche.

| Regola usata | Fonte | Chi l'ha letta |
|---|---|---|
| Chi compra ha diritto all'OHA; affitto equivalente = prezzo d'acquisto / 120 | DTMO, FAQ Overseas Housing Allowance: https://www.travel.dod.mil/Support/ALL-FAQs/Article/2906550/overseas-housing-allowance/ | Muse e CLI |
| Prezzo effettivo, non di stima; esclusi costi di chiusura, ricerche sul titolo e altre spese legali (§ 6.2.5.1). Utility allowance anche al proprietario (§ 6.3.1) | DoD FMR 7000.14-R, Vol. 7A, cap. 26, settembre 2026: https://comptroller.war.gov/Portals/45/Documents/fmr/current/07a/07a_26.pdf | CLI, negli estratti della ricerca. **Accesso rifiutato dal lato di Muse** |
| Riscontro della regola proprietari | PDTATAC, «OHA Briefing Sheet». Registrato per titolo ed emittente, senza indirizzo | Muse. La CLI non l'ha letto |
| Civili: LQA e non OHA; casa di proprietà fino al 10% annuo del prezzo, massimo 10 anni. Fuori dal calcolo, solo avviso | DSSR § 136: https://aoprals.state.gov/content/documents/DSSRMaster20240716-Interim.docx | CLI, negli estratti della ricerca |

### Limite locale dichiarato

Non è stata trovata una conferma specifica per Vicenza dell'OHA ai proprietari. USAG Italy applica una politica di assegnazione obbligatoria degli alloggi governativi: https://home.army.mil/italy/about/Garrison/directorate-public-works-1/housing/accompanied-service-members-family-home. La pagina rimanda all'Housing Office e all'ufficio Finance.

## Ipotesi dichiarate, senza fonte

Sono stime di pianificazione fissate dalla specifica v2, non dati: ingresso 9% (forchetta 7–13%), costi correnti 0,6% annuo, rivendita 3%, costo opportunità 3% annuo semplice su tutto il contante iniziale, mutuo all'80% al 3,5% fisso su 25 anni, apprezzamento 2% annuo.
