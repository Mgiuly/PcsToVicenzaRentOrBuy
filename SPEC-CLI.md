# SPEC-CLI — Progetto 11 «PCS to Vicenza: Rent or Buy?»

Specifica per la CLI Perplexity, scritta da Muse il 27 dicembre 2026.
**Versione 2, corretta il 27 dicembre 2026 dopo il blocco S3 sollevato
dalla CLI**: la premessa della versione 1 era sbagliata. L'OHA spetta
anche a chi compra casa, come affitto equivalente pari al prezzo
d'acquisto diviso 120 entro il tetto del grado (fonte primaria DTMO,
§ 3). La versione 1, che negava l'OHA ai proprietari, è superata in
ogni sua parte: motore, avvisi, casi attesi ed esiti sono quelli di
questa versione. Studio approvato da Marco il 27 dicembre 2026; le tre
decisioni del § 1.2 sono state prese da Muse al riscontro del blocco
e sono sottoposte a Marco insieme a questa versione.
Cartella di lavoro: `11-pcs-rent-or-buy`.
Repository previsto: `Mgiuly/PcsToVicenzaRentOrBuy` (pubblico, nome da
confermare da Marco alla sosta S4, prima della pubblicazione).
File unico previsto: `pcs-rent-or-buy.html`, pubblicazione via GitHack
con hash completo del commit, solo dopo OK esplicito di Marco.
Lingua del prodotto: **solo inglese**. Comunicazioni con Marco: in
italiano. Design: DESIGN-COMUNE.md v2 — sfondo #2C3E50, pannello
#0D1F31, risultati su foglio bianco, primario #0F766E, accento #32D296,
Montserrat/Open Sans, contenitore 960px, classe `embedded` con
postMessage `{source:'gb-calcolatore', type:'height', height}`.
Costruzione via CLI Perplexity sul Mac di Marco. Tetto crediti: 4.000
(PIANO-CREDITI.md, da aggiornare con la sosta aggiuntiva S2-bis).

## 1. Scopo, premessa corretta e decisioni

### 1.1 La premessa corretta

Lo strumento risponde, per un **service member** americano in arrivo a
Vicenza con un PCS, a una sola domanda: «For the length of my tour, is
it cheaper out of pocket to rent or to buy?».

L'OHA ha due facce, ed entrambe entrano nel confronto:

- Chi **affitta** riceve l'affitto effettivo entro il tetto del grado:
  la parte di tetto non usata si perde, e la parte di canone sopra il
  tetto è di tasca propria.
- Chi **compra** riceve un affitto equivalente pari al prezzo
  d'acquisto diviso 120, sempre entro il tetto del grado, più la stessa
  indennità per le utenze che spetta a chi affitta. Su un tour di tre
  anni l'affitto equivalente vale fino a 36/120 del prezzo: è la voce
  che la versione 1 ometteva e che rovescia i risultati.

Il confronto onesto è quindi tra il costo vivo dell'affitto e il costo
netto dell'acquisto **dopo** l'OHA da proprietario, e non può fermarsi
lì: con l'OHA nel conto, l'acquisto risulta spesso in attivo prima del
costo del denaro, ed è il costo del denaro — interessi se si finanzia,
capitale immobilizzato se si paga in contanti — a decidere i casi
vicini. Lo strumento mostra quindi sempre tre piani: prima del costo
del denaro, con il costo del capitale in contanti, e con gli interessi
di un finanziamento-tipo (§ 4.4). Non dichiara mai un vincitore senza
dire su quale piano.

### 1.2 Le tre decisioni (Muse, al riscontro del blocco S3)

1. **L'OHA da proprietario entra nel motore.** Senza, lo strumento
   sarebbe fuorviante proprio verso il pubblico di Caserma Ederle, e il
   progetto andrebbe fermato, come la CLI stessa ha raccomandato.
2. **Il costo del denaro entra come due scenari dichiarati**, non come
   input e non come numero nascosto: contanti con costo opportunità
   del capitale al 3% annuo semplice, e finanziamento-tipo con mutuo
   all'80% del prezzo, tasso fisso 3,5%, durata 25 anni, di cui si
   contano gli interessi pagati nei mesi del tour e il costo
   opportunità su tutto il contante iniziale in entrambi gli
   scenari, come corretto al riscontro S2-bis (§ 4.4). Le due
   percentuali sono ipotesi di pianificazione dichiarate in pagina,
   accanto ai risultati, e l'esito segue la scala del § 4.5.
3. **I civili escono dal pubblico dello strumento.** I tetti OHA per
   grado non valgono per loro: i dipendenti civili ricevono la LQA
   (Living Quarters Allowance, regole DSSR), che copre anche la casa di
   proprietà con un tetto diverso (fino al 10% annuo del prezzo, per
   non più di 10 anni). La pagina si dichiara «for service members» e
   porta una riga esplicita che rimanda i civili al CPAC per la LQA.
   Nessun calcolo LQA entra in questo progetto.

### 1.3 Limite locale dichiarato

Le regole OHA qui sopra sono federali e verificate alle fonti del § 3.
Non è stata trovata una conferma specifica per Vicenza dell'applicazione
ai proprietari, e USAG Italy applica una politica di assegnazione
obbligatoria degli alloggi per parte del personale accompagnato. La
pagina non afferma quindi nessuna prassi locale: prescrive di
confermare la propria posizione con l'Housing Office e con l'ufficio
Finance prima di decidere (§ 6). Questo limite sta in FONTI.md e in
pagina, non solo in questa specifica.

## 2. Input — quattro gruppi, nessun altro

1. **Rank**: selettore per fascia di grado, con interruttore
   with/without dependents nello stesso gruppo.
   Fasce: E1–E4 · E5–E8 / W1–W2 / O1–O3 (incl. O1E–O2E) ·
   E9 / W3–W4 / O4 / O3E · W5 / O5+.
   Gli ufficiali con servizio precedente da arruolati stanno nelle
   etichette (decisione S1): O1E e O2E hanno il tetto della fascia
   O1–O3, O3E quello della fascia E9/W3–W4/O4. In S3 l'etichetta deve
   restare leggibile a 375 pixel.
2. **Tour length**: anni interi da 1 a 6, predefinito 3.
   Il motore lavora in mesi: `T = anni × 12`.
3. **Purchase price**: prezzo dell'immobile considerato, in euro.
4. **Typical rent**: canone mensile dell'alternativa in affitto, in euro.

Nessun altro input e nessun dato personale. Il calcolo è interamente
nel browser. Valori vuoti, zero o negativi in prezzo o canone non
producono nessun numero e mostrano un messaggio in linguaggio piano
accanto al campo. Il risultato si aggiorna a ogni modifica.

## 3. Dati e regole di fonte

Tetti OHA Vicenza IT073 (incl. Longare), fonte DTMO OHA Rate Lookup,
efficacia 16 dicembre 2026, cambio 0,9079, climate code 2 — verificati
in S1 su tutti i 27 gradi, con e senza familiari, e invariati rispetto
al Progetto 1 (`01-oha-fit-checker/dati-oha-verificati.md`):

- With dependents: E1–E4 €1.450 · E5–E8/W1/W2/O1–O3/O1E/O2E €1.600 ·
  E9/W3/W4/O4/O3E €2.000 · W5/O5+ €2.200.
- Without dependents: il 90% — €1.305 · €1.440 · €1.800 · €1.980.
- Utility allowance: €1.404/mese with, €1.053/mese without. MIHA €688.

Regola proprietari, verificata da Muse il 27 dicembre 2026 sulla
fonte primaria DTMO (pagina FAQ OHA, travel.dod.mil: alla domanda
sull'acquisto di casa la risposta è «Yes» e «the pay system will
calculate your "equivalent rent" amount as the purchase price divided
by 120») e riscontrata sul briefing PDTATAC dell'OHA Briefing Sheet e
sul DoD FMR Volume 7A, capitolo 26, citati dalla CLI in
PUNTO-APERTO-OHA.md:

- Affitto equivalente: prezzo d'acquisto originario diviso 120,
  **esclusi** costi di chiusura, imposte e spese simili. L'importo
  riconosciuto è il minore tra affitto equivalente e tetto del grado.
- Al proprietario spetta anche l'indennità utenze e manutenzione
  ricorrente. Poiché la stessa indennità, allo stesso importo, spetta
  a chi affitta, nel confronto si elide da entrambi i lati: il motore
  non la accredita e non la addebita a nessuno dei due scenari, e la
  pagina dichiara questa elisione tra le ipotesi. La MIHA non è
  conteggiata in nessuno dei due scenari, con la stessa dichiarazione.
- Prassi USAG Italy (fonte Progetto 1, non riverificata in questo
  progetto): approvazione dell'Housing Office prima della firma del
  contratto d'affitto; provvigione d'agenzia di norma un mese di canone
  + IVA 22%, rimborsabile per i militari; deposito di norma un mese,
  rimborsabile e quindi mai un costo in questo motore.

In S2-bis la CLI registra in FONTI.md le fonti di questo paragrafo con
gli indirizzi completi già presenti in PUNTO-APERTO-OHA.md, senza
nuove ricerche: la verifica primaria è di Muse e del riscontro CLI.

## 4. Motore v2 — formule vincolanti

Notazione: `C` = tetto OHA mensile; `R` = canone inserito; `P` =
prezzo inserito; `T` = mesi del tour. Arrotondamento al centesimo per
riga (per eccesso sui mezzi centesimi), come nei Progetti 6, 7 e 8;
per i costi correnti si arrotonda la rata mensile e il totale è rata
arrotondata per mesi (decisione S2). Visualizzazione in euro interi.

### 4.1 Scenario affitto (invariato)

- Costo vivo mensile: `r = max(0, R − C)`.
- Costo vivo totale: `RentTotal = r × T`.
- Deposito e provvigione: mai nel totale; la provvigione compare solo
  nella riga separata «If your agency fee is not reimbursed, add €…»
  pari a `R × 1,22`.

### 4.2 Scenario acquisto, prima del costo del denaro

- OHA da proprietario, mensile: `EqRent = P / 120` arrotondato al
  centesimo; `OwnerOHA = min(EqRent, C)`. Totale sul tour:
  `OwnerOHATotal = OwnerOHA × T`.
- Costi fissi di ingresso, stima di pianificazione dichiarata:
  `BuyClosing = 9% × P` (imposte, notaio, agenzia e spese in un'unica
  percentuale-ipotesi, costruita sulle regole del Progetto 3; nessun
  importo di provvigione rigido in pagina).
- Costi correnti: `OwnMonthly = P × 0,006 / 12` arrotondato al
  centesimo; totale `OwnMonthly × T`.
- Rivendita a fine tour a prezzo invariato (ipotesi base dichiarata):
  `SellClosing = 3% × P`.
- Costo netto prima del costo del denaro:
  `BuyNet = BuyClosing + OwnMonthly × T + SellClosing − OwnerOHATotal`.
  Un valore negativo è possibile e va mostrato com'è, con la sua
  spiegazione: significa che, prima del costo del denaro, l'OHA da
  proprietario supera i costi conteggiati e il prezzo si recupera
  alla rivendita. Mai presentare un BuyNet negativo come «guadagno»
  senza la frase sul costo del denaro del § 4.4.
- Vantaggio prima del costo del denaro: `Adv = RentTotal − BuyNet`.

### 4.3 Punto di pareggio, prima del costo del denaro

Costo cumulato dell'acquisto al mese m, come se si rivendesse a quel
mese a prezzo invariato:
`BuyCum(m) = BuyClosing + SellClosing + (OwnMonthly − OwnerOHA) × m`.
Costo cumulato dell'affitto: `RentCum(m) = r × m`.

- Il mese di pareggio è il primo mese intero con `BuyCum(m)` 
  **strettamente minore** di `RentCum(m)`: in formula
  `floor((BuyClosing + SellClosing) / (r + OwnerOHA − OwnMonthly)) + 1`,
  solo se il denominatore è positivo; se è zero o negativo, il
  pareggio non esiste e la riga lo dichiara.
- A parità esatta non c'è pareggio: se al mese m i cumulati sono
  uguali, l'acquisto diventa più economico dal mese successivo
  (caso G del § 5).
- La riga del pareggio è distinta dall'esito: mostra il mese, o il
  mese con la dicitura che cade oltre il tour, o «No break-even on
  these numbers». Questa frase non è mai l'esito principale.

### 4.4 Costo del denaro — i due scenari dichiarati

Ipotesi fisse, dichiarate in pagina accanto ai risultati, mai input.
Regola corretta al riscontro S2-bis di Muse del 27 dicembre 2026,
sul punto aperto 2 della CLI: il costo opportunità si applica a
**tutto il contante versato all'inizio**, non al solo prezzo, perché
anche i costi di ingresso sono denaro che esce al primo giorno e che
altrimenti resterebbe disponibile. Senza questa voce, proprio nel
caso tipico la pagina direbbe che comprare conviene solo perché manca
un costo.

- **Contanti**: il contante iniziale è `P + BuyClosing`. Costo
  opportunità al 3% annuo semplice per la durata del tour:
  `OppCost = (P + BuyClosing) × 3% × (T / 12)`.
  `BuyNetCash = BuyNet + OppCost`.
- **Finanziamento-tipo**: mutuo pari all'80% di `P`, tasso fisso
  annuo 3,5%, durata 25 anni (300 rate). Rata mensile con la formula
  standard di ammortamento alla francese; `InterestT` = somma delle
  rate dei primi T mesi meno il capitale rimborsato negli stessi mesi
  (differenza tra debito iniziale e debito residuo al mese T).
  Il contante iniziale in questo scenario è l'anticipo del 20% più i
  costi di ingresso, `Upfront = 20% × P + BuyClosing`, e riceve lo
  stesso costo opportunità del 3% annuo semplice:
  `OppUpfront = Upfront × 3% × (T / 12)`.
  `BuyNetMort = BuyNet + InterestT + OppUpfront`.
  La versione 2 di questa specifica escludeva il costo opportunità
  sull'anticipo dichiarandolo a favore dell'acquisto: quella
  esclusione è revocata, perché nel caso tipico decideva l'esito.

### 4.5 Esito — scala a quattro gradini, mai altre forme

Scala corretta al riscontro S2-bis di Muse del 27 dicembre 2026,
sul punto aperto 1 della CLI: la versione precedente applicava
«how you pay decides it» anche quando l'affitto vinceva in entrambi
gli scenari del denaro, e in quel caso la frase è falsa. I gradini
sono mutuamente esclusivi e si applicano in questo ordine:

- **Primo gradino** — `BuyNetCash < RentTotal` **e**
  `BuyNetMort < RentTotal`: «Buying comes out ahead on these
  numbers, even after an estimated cost of money — by €X if you pay
  cash, by €Y if you finance», con X e Y pari alle differenze sui
  due scenari.
- **Secondo gradino** — `BuyNet < RentTotal` e **uno solo** dei due
  scenari del denaro resta sotto RentTotal: «Buying is ahead before
  the cost of your money — how you pay decides it». Mai un vincitore
  secco in questo gradino.
- **Terzo gradino** — `BuyNet < RentTotal` ma **entrambi** gli
  scenari del denaro sono pari o sopra RentTotal: «Buying is ahead
  only before the cost of your money. Once you count what your cash
  costs you, renting comes out ahead on these numbers». È il gradino
  del caso tipico A con le regole del § 4.4.
- **Quarto gradino** — `BuyNet ≥ RentTotal`: «Renting comes out
  ahead on these numbers», con la differenza dichiarata.
- In tutti i gradini la pagina mostra le cifre del tour — RentTotal,
  BuyNet, e i due totali dopo il costo del denaro — così il lettore
  vede da dove nasce l'esito.

### 4.6 Sensibilità — secondarie, mai nel totale principale

- Ingresso al 7% e al 13%: BuyNet ricalcolato con la sola percentuale
  di ingresso variata, prima del costo del denaro.
- Apprezzamento +2%/anno: `Resale = P × 1,02^(T/12)`, costi di
  rivendita al 3% della rivendita, OHA da proprietario invariata
  perché nasce dal prezzo d'acquisto originario:
  `BuyNetAlt = P + BuyClosing + OwnMonthly × T − Resale +
  SellClosing(Resale) − OwnerOHATotal`. Etichetta: «What if prices
  rise 2% a year — a scenario, not a forecast».
- **Ogni riga di sensibilità porta la scala completa** (decisione al
  riscontro S2-ter di Muse del 27 dicembre 2026): per ciascuno
  scenario la tabella mostra BuyNet prima del denaro, BuyNetCash,
  BuyNetMort e il gradino del § 4.5 che ne risulta, ricalcolati con
  le regole del § 4.4 sullo scenario variato — quindi con il costo
  opportunità ricalcolato sul contante iniziale dello scenario,
  perché al 7% o al 13% di ingresso cambia anche l'anticipo su cui
  il 3% si applica. Una tabella di sensibilità ferma prima del costo
  del denaro è vietata: nel caso A darebbe l'acquisto vincente in
  tutte le righe mentre l'esito principale dichiara vincente
  l'affitto, e la pagina non può contraddirsi. Valori di controllo
  già verificati da Muse e dalla CLI alla S2-ter: caso A, gradini
  1° al 7%, 3° al 9%, 3° al 13%, 1° con apprezzamento; caso D, 1°,
  1°, 3° al 13%, 1°; caso H, 1° al 7%, 2° al 9%, 3° al 13%, 1°.

## 5. Casi di prova per la S2-bis — valori attesi di Muse

Valori ricalcolati da Muse il 27 dicembre 2026 con il motore v2.
Interessi del finanziamento-tipo calcolati con ammortamento standard
alle ipotesi del § 4.4 e arrotondati al centesimo.

- **A) Il caso tipico Ederle.** C = €1.600 (E5–E8 with); R = €1.500;
  P = €250.000; T = 36. Affitto: r = €0, RentTotal = **€0**. Acquisto:
  EqRent = €2.083,33, OwnerOHA = €1.600 (tetto), totale €57.600;
  BuyClosing €22.500, SellClosing €7.500, OwnMonthly €125 (totale
  €4.500); BuyNet = **−€23.100**. Pareggio: mese **21** (al mese 20 il
  cumulato acquisto è €500 contro €0 di affitto; al mese 21 è −€975).
  Costo del denaro con le regole corrette del § 4.4: contanti,
  opportunità su €272.500 pari a €24.525, BuyNetCash = **+€1.425**;
  finanziamento, interessi €20.206,08 più opportunità sull'anticipo
  di €72.500 pari a €6.525, BuyNetMort = **+€3.631,08**. Esito:
  **terzo gradino** — l'acquisto è avanti solo prima del costo del
  denaro e l'affitto vince in entrambi gli scenari. È la correzione
  che rovescia il caso tipico rispetto alla consegna S2-bis, ed è il
  motivo per cui la regola del § 4.4 non è negoziabile.
- **B) Canone sopra il tetto, tour lungo.** C = €2.000 (O4 with);
  R = €2.300; P = €300.000; T = 48. RentTotal = **€14.400**. Acquisto:
  EqRent €2.500, OwnerOHA €2.000, totale €96.000; BuyClosing €27.000,
  SellClosing €9.000, OwnMonthly €150 (totale €7.200);
  BuyNet = **−€52.800**. Pareggio: mese **17**. Contanti,
  opportunità su €327.000 pari a €39.240, BuyNetCash = **−€13.560**;
  finanziamento, interessi €31.873,80 più opportunità sull'anticipo
  di €87.000 pari a €10.440, BuyNetMort = **−€10.486,20**.
  Esito: primo gradino, con margini di €27.960 in contanti e di
  €24.886,20 finanziato rispetto ai €14.400 dell'affitto.
- **C) Canone molto sopra il tetto.** C = €1.600; R = €2.600;
  P = €200.000; T = 36. RentTotal = **€36.000**. Acquisto: EqRent
  €1.666,67, OwnerOHA €1.600, totale €57.600; BuyClosing €18.000,
  SellClosing €6.000, OwnMonthly €100 (totale €3.600);
  BuyNet = **−€30.000**. Pareggio: mese **10**. Contanti,
  opportunità su €218.000 pari a €19.620, BuyNetCash = **−€10.380**;
  finanziamento, interessi €16.164,86 più opportunità sull'anticipo
  di €58.000 pari a €5.220, BuyNetMort = **−€8.615,14**.
  Esito: primo gradino.
- **D) Without dependents, affitto equivalente sotto il tetto.**
  C = €1.800 (E9/W3–W4/O4 without); R = €1.900; P = €180.000; T = 24.
  RentTotal = **€2.400**. Acquisto: EqRent €1.500, sotto il tetto,
  OwnerOHA €1.500, totale €36.000; BuyClosing €16.200, SellClosing
  €5.400, OwnMonthly €90 (totale €2.160); BuyNet = **−€12.240**.
  Pareggio: mese **15**. Contanti, opportunità su €196.200 pari a
  €11.772, BuyNetCash = **−€468**; finanziamento, interessi
  €9.832,52 più opportunità sull'anticipo di €52.200 pari a €3.132,
  BuyNetMort = **+€724,52**, comunque sotto i €2.400 dell'affitto.
  Esito: primo gradino, ma la pagina mostra che nello scenario
  finanziato l'acquisto non è in attivo in sé: costa €724,52, e
  vince solo perché l'alternativa in affitto costa di più.
- **E) Copertura tetti e mappa gradi.** Come nella versione 1: tutte
  le fasce with €1.450 / €1.600 / €2.000 / €2.200 e without €1.305 /
  €1.440 / €1.800 / €1.980; utility €1.404 / €1.053; MIHA €688; O1E e
  O2E nella fascia da €1.600/€1.440, O3E in quella da €2.000/€1.800.
  In più: per ogni fascia, OwnerOHA non supera mai il tetto anche con
  prezzi altissimi (test con P = €1.000.000).
- **F) Il caso in cui vince l'affitto.** C = €1.450 (E1–E4 with);
  R = €1.400; P = €600.000; T = 24. RentTotal = **€0**. Acquisto:
  EqRent €5.000, OwnerOHA €1.450, totale €34.800; BuyClosing €54.000,
  SellClosing €18.000, OwnMonthly €300 (totale €7.200);
  BuyNet = **+€44.400**. Pareggio in formula al mese 63, oltre il
  tour, e comunque irrilevante perché il BuyNet resta positivo.
  Contanti, opportunità su €654.000 pari a €39.240, BuyNetCash =
  **€83.640**; finanziamento, interessi €32.775,05 più opportunità
  sull'anticipo di €174.000 pari a €10.440, BuyNetMort =
  **€87.615,05**. Esito: quarto gradino, vince l'affitto.
  È il caso che impedisce allo strumento di sembrare costruito per
  vendere case: prezzo alto e grado basso non si ripagano in un tour.
- **G) Parità esatta.** C = €2.200 (W5/O5+ with); R = €2.460;
  P = €120.000; T = 36. r = €260, RentTotal = €9.360. EqRent €1.000,
  OwnerOHA €1.000; BuyClosing €10.800, SellClosing €3.600, OwnMonthly
  €60. Al mese 12 i cumulati sono pari, €3.120 contro €3.120: il
  pareggio corretto è il mese **13**, non il 12. BuyNet sul tour =
  **−€19.440**. Scenari del denaro, ricalcolati da Muse al
  riscontro S2-bis: contanti, opportunità su €130.800 pari a
  €11.772, BuyNetCash = **−€7.668**; finanziamento, interessi
  €9.698,92 più opportunità sull'anticipo di €34.800 pari a €3.132,
  BuyNetMort = **−€6.609,08**. Esito: primo gradino.
- **H) Il secondo gradino esiste davvero.** C = €1.600 (E5–E8 with);
  R = €1.700; P = €250.000; T = 36. r = €100, RentTotal = **€3.600**.
  Acquisto identico al caso A: BuyNet = **−€23.100**, pareggio al
  mese **20** (denominatore €1.575, rapporto 19,05). Scenari del
  denaro come nel caso A: BuyNetCash = **+€1.425**, sotto i €3.600
  dell'affitto, con un margine di €2.175; BuyNetMort =
  **+€3.631,08**, sopra i €3.600 dell'affitto per soli €31,08.
  Esito: **secondo gradino** — «how you pay decides it», ed è
  l'unico caso della serie in cui quella frase è corretta. Il
  margine finanziato è volutamente sottilissimo: il test deve
  verificare il confronto stretto sui centesimi, non sugli euro
  arrotondati in visualizzazione.

Sensibilità attese (BuyNet prima del costo del denaro):

| Caso | Ingresso 7% | Ingresso 13% | Apprezzamento +2%/anno |
|---|---|---|---|
| A | −€28.100 | −€13.100 | −€37.942,94 |
| B | −€58.800 | −€40.800 | −€76.787,76 |
| C | −€34.000 | −€22.000 | −€41.874,35 |
| D | −€15.840 | −€5.040 | −€19.293,84 |
| F | non richiesto | non richiesto | €20.887,20 |

Valori numerici di controllo per le tabelle di sensibilità con scala
completa (§ 4.6), verificati da Muse e dalla CLI alla S3 del
27 dicembre 2026 e coincidenti al centesimo:

| Caso | Scenario | BuyNet | BuyNetCash | BuyNetMort | Gradino |
|---|---|---|---|---|---|
| A e H | Ingresso 7% | −€28.100,00 | −€4.025,00 | −€1.818,92 | 1° |
| A e H | Ingresso 13% | −€13.100,00 | €12.325,00 | €14.531,08 | 3° |
| A e H | Prezzi +2%/anno | −€37.942,94 | −€13.417,94 | −€11.211,86 | 1° |
| D | Ingresso 7% | −€15.840,00 | −€4.284,00 | −€3.091,48 | 1° |
| D | Ingresso 13% | −€5.040,00 | €7.164,00 | €8.356,52 | 3° |
| D | Prezzi +2%/anno | −€19.293,84 | −€7.521,84 | −€6.329,32 | 1° |

I casi A e H condividono i totali dell'acquisto perché hanno lo
stesso prezzo e lo stesso tetto: cambia solo il canone, e quindi
l'affitto di confronto e, nello scenario base al 9%, il gradino
(3° per A, 2° per H).

Nota sulle vecchie correzioni S2: con il motore v2 i pareggi dei casi
B e D della versione 1 (240 e 2.160 mesi) non esistono più, e con
essi la correzione a 241 e 2.161 segnalata dalla CLI: erano valori
del motore superato. Restano valide le tre regole formali della S2
(arrotondamento della rata, esito distinto dalla riga del pareggio,
pareggio solo con risparmio strettamente positivo), ora assorbite nei
§§ 4.3 e 4.5.

## 6. Testi fissi — in inglese, approvati, non modificare

Avvisi, sempre visibili, mai in nota piccola. **L'avviso della
versione 1 («OHA pays rent, not a purchase») è falso e non deve
comparire in nessuna forma.**

> **If you buy, OHA does not stop.** Your rental allowance is based
> on an "equivalent rent": your purchase price divided by 120, paid
> up to your rank's cap — the same cap that applies to renters. The
> utility allowance is paid to owners and renters alike, so this
> tool leaves it out of both sides.

> **VA loans cannot be used to buy a home in Italy.** If you buy,
> you will need cash or an Italian mortgage. The financing figures
> on this page use the stated planning assumptions, not a quote.

> **Confirm your position before you decide.** OHA rules are
> federal, but housing assignment policies are local: in the
> Vicenza area, some accompanied service members are assigned
> government housing. Check with the Housing Office and your
> Finance office whether buying or renting on the local economy is
> authorized in your case, and how OHA would apply to you.

> **DoD civilians are not covered by this tool.** Civilians receive
> a Living Quarters Allowance (LQA) under different rules, which
> can also cover an owned home. Ask your CPAC office for your LQA
> rates before using any figure on this page.

Limiti, per intero sopra le azioni di contatto:

> This tool gives a planning estimate on the assumptions shown, at
> today's OHA rates for Vicenza (IT073, DTMO, effective 16 December
> 2026). OHA rates change with DTMO updates and with the euro–dollar
> exchange rate, and your Finance office confirms the allowance that
> applies to you. Buying costs are a planning estimate; your notary
> (notaio) confirms the exact taxes and fees on your deed. The cost
> of money is shown only through the two stated scenarios — an
> assumed 3% a year on all the cash you pay up front, and, if you
> finance, interest on an assumed mortgage of 80% of the price at
> 3.5% fixed over 25 years plus the same 3% on your down payment
> and buying costs — and your real financing can cost more or less. A negative buying figure is not a
> guaranteed gain: it assumes you can resell at the purchase price
> at the end of your tour, and PCS orders can change and shorten a
> tour. This is not legal, tax or financial advice.

Chiamata all'azione, una sola: contatto con l'agenzia per parlare del
caso concreto e, dove pertinente, «private valuation». Mai «free
valuation». Nessun importo di provvigione rigido in pagina; se un
testo di contorno la menziona, solo la formula approvata «terms agreed
in advance, together and in writing». Divieti di tono: mai un
vincitore secco fuori dalla scala del § 4.5, mai l'apprezzamento come
previsione, mai urgenza o superlativi, mai un BuyNet negativo
presentato come guadagno garantito.

## 7. Interfaccia e accessibilità

Vale il DESIGN-COMUNE.md v2 senza eccezioni, con le regole dei
Progetti 6, 7 e 8: icone solo SVG inline, `cursor-pointer`, contrasto
almeno 4,5:1 (accento #32D296 come testo solo sul pannello scuro;
sul foglio bianco il colore attivo è il primario #0F766E), focus
visibili, `prefers-reduced-motion`, responsive a 375, 768, 1024 e
1440 pixel, errori testuali accanto al campo, controlli veri da
tastiera con etichetta associata, axe a zero violazioni e checklist
compilata allegata alla S3.
Ordine del risultato sul foglio bianco: esito secondo la scala del
§ 4.5; le tre cifre del tour (affitto, acquisto prima del denaro,
acquisto nei due scenari del denaro); OHA da proprietario mensile e
totale, in evidenza perché è la voce che il lettore non si aspetta;
mese di pareggio o sua assenza; sensibilità; avvisi e limiti;
contatto. Riepilogo stampabile con data, input, ipotesi, risultati,
avvisi e limiti per intero e contatti dell'agenzia. Sottotitolo della
pagina: «For service members PCSing to Vicenza» — la limitazione ai
militari si vede dall'intestazione, non solo dall'avviso sui civili.

## 8. Struttura e soste

Struttura come negli altri progetti: `FONTI.md`; `src/dati.js`;
`src/calcolo.js`; `src/pagina.html`; `build.mjs`; test in Node;
`README.md`; `PIANO-CREDITI.md`.

- **S1 Dati**: chiusa e riscontrata (tetti invariati, gradi E).
- **S2 Motore v1**: chiusa sul motore poi superato dalla correzione
  OHA; le sue regole formali restano valide e sono assorbite qui.
- **S2-bis Motore v2 (STOP)**: consegnata e riscontrata; i valori
  prima del costo del denaro e i pareggi tornano tutti.
- **S2-ter Correzioni al motore (STOP)**: chiusa e riscontrata il
  27 dicembre 2026; casi A–H e gradini tutti confermati da Muse.
  La regola sulle tabelle di sensibilità con scala completa (§ 4.6)
  si applica direttamente in S3, senza una nuova sosta sul motore,
  perché riusa le stesse funzioni già verificate.
- **S3 Interfaccia (STOP prima della pubblicazione)**: pagina
  completa secondo i §§ 2, 6 e 7, controlli alle quattro larghezze,
  iframe `embedded`, stampa, checklist e axe a zero. Testi sottoposti
  a Marco in questa sosta.
- **S4 Pubblicazione (solo dopo OK esplicito di Marco)**: repository
  con nome confermato, commit, indirizzo GitHack con hash completo
  verificato da Muse dal vivo, voci nel Registro URL e nel Registro
  di manutenzione (cadenza: riverifica tetti OHA a ogni aggiornamento
  DTMO, ereditata dal Progetto 1). La pagina del sito con l'iframe
  segue la procedura sito di Marco e non è lavoro della CLI.

## 9. Regole permanenti

- Nessun dato inventato: ogni numero o ha una fonte in FONTI.md o è
  un'ipotesi dichiarata come stima in questa specifica, o non entra.
- Lessico: «private valuation», mai «free valuation». Nessun importo
  di provvigione formalizzato in modo rigido in pagina.
- Nessun dato personale richiesto, raccolto, salvato o inviato dal
  calcolatore; il calcolo è interamente nel browser.
- Nessuna pubblicazione, spesa o invio senza OK di Marco. Le soste
  sono fermate vere: la CLI consegna e aspetta il riscontro di Muse
  e l'OK di Marco.
- A ogni consegna, la CLI dichiara: sosta raggiunta, file prodotti,
  esito dei test, crediti consumati e punti aperti. Un punto aperto
  che cambia il motore si segnala in testa alla consegna, non in
  nota — come la CLI ha fatto con il blocco OHA, che è il
  comportamento atteso e va mantenuto.
