# CASI-S2 — Progetto 11, motore v2 e casi A–H

Sosta S2-ter, 27 dicembre 2026, su SPEC-CLI.md versione 2 con le correzioni ai §§ 4.4, 4.5 e 5. Dati in `src/dati.js`, motore in `src/calcolo.js`, test con `node --test tests/*.test.mjs`.
Chiusa e accettata da Muse senza riserve. Interfaccia: `verifica/CHECKLIST-S3.md`.

**Scostamenti dai valori attesi del § 5: nessuno. Punti aperti che cambiano il motore: nessuno.**

## Che cosa è cambiato rispetto alla S2-bis

1. Il costo opportunità del 3% si applica a tutto il contante iniziale: prezzo più costi di ingresso in contanti, anticipo del 20% più costi di ingresso con il mutuo.
2. L'esito ha quattro gradini. Il caso A passa dal primo al terzo.
3. Aggiunto il caso H, di secondo gradino.

## Sensibilità in forma piena (punto chiuso, applicato in S3)

Decisione di Muse: ogni riga mostra BuyNet, BuyNetCash, BuyNetMort e gradino ricalcolati. Ora è nel motore e nelle prove. Sotto resta l'analisi che ha portato alla decisione.

Il § 4.6 precedente mostrava la sensibilità solo prima del costo del denaro. Letta così, nel caso A comprare sembra avanti in ogni riga (−28.100, −13.100, −37.942,94), mentre l'esito principale dice che vince l'affitto. Dopo il costo del denaro il gradino invece cambia con le ipotesi:

| Caso | Affitto | Ingresso 7%: contanti / mutuo | Base 9%: contanti / mutuo | Ingresso 13%: contanti / mutuo | Prezzi +2%/anno: contanti / mutuo | Gradino 7% / 9% / 13% / +2% |
|---|---|---|---|---|---|---|
| A | 0 | −4.025 / −1.819 | 1.425 / 3.631 | 12.325 / 14.531 | −13.418 / −11.212 | 1 / 3 / 3 / 1 |
| B | 14.400 | −20.280 / −17.206 | −13.560 / −10.486 | −120 / 2.954 | −37.548 / −34.474 | 1 / 1 / 1 / 1 |
| C | 36.000 | −14.740 / −12.975 | −10.380 / −8.615 | −1.660 / 105 | −22.254 / −20.489 | 1 / 1 / 1 / 1 |
| D | 2.400 | −4.284 / −3.091 | −468 / 725 | 7.164 / 8.357 | −7.522 / −6.329 | 1 / 1 / 3 / 1 |
| F | 0 | 70.920 / 74.895 | 83.640 / 87.615 | 109.080 / 113.055 | 60.127 / 64.102 | 4 / 4 / 4 / 4 |
| G | 9.360 | −10.284 / −9.225 | −7.668 / −6.609 | −2.436 / −1.377 | −14.793 / −13.734 | 1 / 1 / 1 / 1 |
| H | 3.600 | −4.025 / −1.819 | 1.425 / 3.631 | 12.325 / 14.531 | −13.418 / −11.212 | 1 / 2 / 3 / 1 |

Importi in euro interi, calcolati con le regole dei §§ 4.4 e 4.5; ora sono nel motore. Con prezzi in crescita del 2% annuo l'interesse e il costo opportunità restano quelli base.

- Nei casi A e H il risultato va dal primo al terzo gradino solo variando i costi di ingresso tra 7% e 13%. Anche il caso D passa dal primo al terzo con il 13%.

## Scelte del motore da confermare

- **Parità dopo il costo del denaro:** se uno scenario pareggia esattamente l'affitto, conta come vinto dall'affitto, secondo il «pari o sopra» del § 4.5. Provato con P = 200.000, 1 anno, canone 2.645: margine in contanti 0,00, terzo gradino.
- **Interessi:** la rata del mutuo non è arrotondata; si arrotonda il totale degli interessi, e a parte il costo opportunità.

## Regole del motore

1. T = anni × 12. C = tetto della fascia, con o senza familiari.
2. Affitto: r = max(0, R − C); RentTotal = r × T.
3. OHA da proprietario: EqRent = P / 120; OwnerOHA = min(EqRent, C); totale OwnerOHA × T.
4. BuyNet = 9% × P + (P × 0,006 / 12) × T + 3% × P − OwnerOHA × T.
5. Pareggio, prima del costo del denaro: floor((BuyClosing + SellClosing) / (r + OwnerOHA − OwnMonthly)) + 1, solo con denominatore positivo.
6. Contanti: BuyNetCash = BuyNet + (P + BuyClosing) × 3% × anni.
7. Mutuo: 80% di P, 3,5% fisso, 300 rate. InterestT = rate pagate − (debito iniziale − debito residuo). BuyNetMort = BuyNet + InterestT + (20% × P + BuyClosing) × 3% × anni.
8. Esito, confronti stretti sui centesimi: quarto gradino se BuyNet ≥ RentTotal; altrimenti primo, secondo o terzo se l'acquisto vince in due, uno o nessuno dei due scenari del denaro.
9. Importi in centesimi interi, ogni riga arrotondata al centesimo prima della somma, mezzi centesimi per eccesso.
10. Input vuoti, zero, negativi, non numerici o durata fuori da 1–6 anni: solo l'errore del campo, nessun numero.

## Caso A — Il caso tipico Ederle

E5–E8 with dependents, C = 1.600; R = 1.500; P = 250.000; T = 3 × 12 = 36.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 1.500 − 1.600) | 0,00 | 0,00, OK |
| RentTotal | 0 × 36 | **0,00** | 0,00, OK |
| EqRent | 250.000 / 120 | 2.083,33 | 2.083,33, OK |
| OwnerOHA al mese | min(2.083,33; 1.600) | 1.600,00 | 1.600,00, OK |
| OwnerOHA sul tour | 1.600 × 36 | 57.600,00 | 57.600,00, OK |
| BuyClosing | 9% × 250.000 | 22.500,00 | 22.500,00, OK |
| OwnMonthly | 250.000 × 0,006 / 12 | 125,00 | 125,00, OK |
| Costi correnti sul tour | 125 × 36 | 4.500,00 | 4.500,00, OK |
| SellClosing | 3% × 250.000 | 7.500,00 | 7.500,00, OK |
| BuyNet | 22.500 + 4.500 + 7.500 − 57.600 | **−23.100,00** | −23.100,00, OK |
| Adv | 0 − (−23.100) | 23.100,00 | non scritto nel § 5 |
| Pareggio | floor(30.000 / (0 + 1.600 − 125)) + 1 = floor(20,34) + 1 | mese 21, dentro il tour | 21, OK |
| Contante iniziale, contanti | 250.000 + 22.500 | 272.500,00 | vedi OppCost |
| OppCost | 272.500 × 3% × 3 | 24.525,00 | 24.525,00, OK |
| BuyNetCash | (−23.100) + 24.525 | **1.425,00** | 1.425,00, OK |
| InterestT | mutuo 200.000, primi 36 mesi | 20.206,08 | 20.206,08, OK |
| Upfront | 20% × 250.000 + 22.500 | 72.500,00 | vedi OppUpfront |
| OppUpfront | 72.500 × 3% × 3 | 6.525,00 | 6.525,00, OK |
| BuyNetMort | (−23.100) + 20.206,08 + 6.525 | **3.631,08** | 3.631,08, OK |
| Margine in contanti | 0 − 1.425 | −1.425,00 | non scritto nel § 5 |
| Margine con mutuo | 0 − 3.631,08 | −3.631,08 | non scritto nel § 5 |
| Esito | scala del § 4.5 | 3° gradino: Buying is ahead only before the cost of your money | 3°, OK |

Cumulati: al mese 20 acquisto 30.000 − 1.475 × 20 = 500 contro affitto 0; al mese 21 acquisto 30.000 − 1.475 × 21 = −975 contro 0. OK.

## Caso B — Canone sopra il tetto, tour lungo

O4 with dependents, C = 2.000; R = 2.300; P = 300.000; T = 4 × 12 = 48.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 2.300 − 2.000) | 300,00 | non scritto nel § 5 |
| RentTotal | 300 × 48 | **14.400,00** | 14.400,00, OK |
| EqRent | 300.000 / 120 | 2.500,00 | 2.500,00, OK |
| OwnerOHA al mese | min(2.500; 2.000) | 2.000,00 | 2.000,00, OK |
| OwnerOHA sul tour | 2.000 × 48 | 96.000,00 | 96.000,00, OK |
| BuyClosing | 9% × 300.000 | 27.000,00 | 27.000,00, OK |
| OwnMonthly | 300.000 × 0,006 / 12 | 150,00 | 150,00, OK |
| Costi correnti sul tour | 150 × 48 | 7.200,00 | 7.200,00, OK |
| SellClosing | 3% × 300.000 | 9.000,00 | 9.000,00, OK |
| BuyNet | 27.000 + 7.200 + 9.000 − 96.000 | **−52.800,00** | −52.800,00, OK |
| Adv | 14.400 − (−52.800) | 67.200,00 | non scritto nel § 5 |
| Pareggio | floor(36.000 / (300 + 2.000 − 150)) + 1 = floor(16,74) + 1 | mese 17, dentro il tour | 17, OK |
| Contante iniziale, contanti | 300.000 + 27.000 | 327.000,00 | vedi OppCost |
| OppCost | 327.000 × 3% × 4 | 39.240,00 | 39.240,00, OK |
| BuyNetCash | (−52.800) + 39.240 | **−13.560,00** | −13.560,00, OK |
| InterestT | mutuo 240.000, primi 48 mesi | 31.873,80 | 31.873,80, OK |
| Upfront | 20% × 300.000 + 27.000 | 87.000,00 | vedi OppUpfront |
| OppUpfront | 87.000 × 3% × 4 | 10.440,00 | 10.440,00, OK |
| BuyNetMort | (−52.800) + 31.873,80 + 10.440 | **−10.486,20** | −10.486,20, OK |
| Margine in contanti | 14.400 − (−13.560) | 27.960,00 | 27.960,00, OK |
| Margine con mutuo | 14.400 − (−10.486,20) | 24.886,20 | 24.886,20, OK |
| Esito | scala del § 4.5 | 1° gradino: Buying comes out ahead, even after an estimated cost of money | 1°, OK |

## Caso C — Canone molto sopra il tetto

E5–E8 with dependents, C = 1.600; R = 2.600; P = 200.000; T = 3 × 12 = 36.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 2.600 − 1.600) | 1.000,00 | non scritto nel § 5 |
| RentTotal | 1.000 × 36 | **36.000,00** | 36.000,00, OK |
| EqRent | 200.000 / 120 | 1.666,67 | 1.666,67, OK |
| OwnerOHA al mese | min(1.666,67; 1.600) | 1.600,00 | 1.600,00, OK |
| OwnerOHA sul tour | 1.600 × 36 | 57.600,00 | 57.600,00, OK |
| BuyClosing | 9% × 200.000 | 18.000,00 | 18.000,00, OK |
| OwnMonthly | 200.000 × 0,006 / 12 | 100,00 | 100,00, OK |
| Costi correnti sul tour | 100 × 36 | 3.600,00 | 3.600,00, OK |
| SellClosing | 3% × 200.000 | 6.000,00 | 6.000,00, OK |
| BuyNet | 18.000 + 3.600 + 6.000 − 57.600 | **−30.000,00** | −30.000,00, OK |
| Adv | 36.000 − (−30.000) | 66.000,00 | non scritto nel § 5 |
| Pareggio | floor(24.000 / (1.000 + 1.600 − 100)) + 1 = floor(9,60) + 1 | mese 10, dentro il tour | 10, OK |
| Contante iniziale, contanti | 200.000 + 18.000 | 218.000,00 | vedi OppCost |
| OppCost | 218.000 × 3% × 3 | 19.620,00 | 19.620,00, OK |
| BuyNetCash | (−30.000) + 19.620 | **−10.380,00** | −10.380,00, OK |
| InterestT | mutuo 160.000, primi 36 mesi | 16.164,86 | 16.164,86, OK |
| Upfront | 20% × 200.000 + 18.000 | 58.000,00 | vedi OppUpfront |
| OppUpfront | 58.000 × 3% × 3 | 5.220,00 | 5.220,00, OK |
| BuyNetMort | (−30.000) + 16.164,86 + 5.220 | **−8.615,14** | −8.615,14, OK |
| Margine in contanti | 36.000 − (−10.380) | 46.380,00 | non scritto nel § 5 |
| Margine con mutuo | 36.000 − (−8.615,14) | 44.615,14 | non scritto nel § 5 |
| Esito | scala del § 4.5 | 1° gradino: Buying comes out ahead, even after an estimated cost of money | 1°, OK |

## Caso D — Without dependents, affitto equivalente sotto il tetto

E9 / W3–W4 / O4 without dependents, C = 1.800; R = 1.900; P = 180.000; T = 2 × 12 = 24.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 1.900 − 1.800) | 100,00 | non scritto nel § 5 |
| RentTotal | 100 × 24 | **2.400,00** | 2.400,00, OK |
| EqRent | 180.000 / 120 | 1.500,00 | 1.500,00, OK |
| OwnerOHA al mese | min(1.500; 1.800) | 1.500,00 | 1.500,00, OK |
| OwnerOHA sul tour | 1.500 × 24 | 36.000,00 | 36.000,00, OK |
| BuyClosing | 9% × 180.000 | 16.200,00 | 16.200,00, OK |
| OwnMonthly | 180.000 × 0,006 / 12 | 90,00 | 90,00, OK |
| Costi correnti sul tour | 90 × 24 | 2.160,00 | 2.160,00, OK |
| SellClosing | 3% × 180.000 | 5.400,00 | 5.400,00, OK |
| BuyNet | 16.200 + 2.160 + 5.400 − 36.000 | **−12.240,00** | −12.240,00, OK |
| Adv | 2.400 − (−12.240) | 14.640,00 | non scritto nel § 5 |
| Pareggio | floor(21.600 / (100 + 1.500 − 90)) + 1 = floor(14,30) + 1 | mese 15, dentro il tour | 15, OK |
| Contante iniziale, contanti | 180.000 + 16.200 | 196.200,00 | vedi OppCost |
| OppCost | 196.200 × 3% × 2 | 11.772,00 | 11.772,00, OK |
| BuyNetCash | (−12.240) + 11.772 | **−468,00** | −468,00, OK |
| InterestT | mutuo 144.000, primi 24 mesi | 9.832,52 | 9.832,52, OK |
| Upfront | 20% × 180.000 + 16.200 | 52.200,00 | vedi OppUpfront |
| OppUpfront | 52.200 × 3% × 2 | 3.132,00 | 3.132,00, OK |
| BuyNetMort | (−12.240) + 9.832,52 + 3.132 | **724,52** | 724,52, OK |
| Margine in contanti | 2.400 − (−468) | 2.868,00 | non scritto nel § 5 |
| Margine con mutuo | 2.400 − 724,52 | 1.675,48 | non scritto nel § 5 |
| Esito | scala del § 4.5 | 1° gradino: Buying comes out ahead, even after an estimated cost of money | 1°, OK |

## Caso F — Il caso in cui vince l'affitto

E1–E4 with dependents, C = 1.450; R = 1.400; P = 600.000; T = 2 × 12 = 24.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 1.400 − 1.450) | 0,00 | non scritto nel § 5 |
| RentTotal | 0 × 24 | **0,00** | 0,00, OK |
| EqRent | 600.000 / 120 | 5.000,00 | 5.000,00, OK |
| OwnerOHA al mese | min(5.000; 1.450) | 1.450,00 | 1.450,00, OK |
| OwnerOHA sul tour | 1.450 × 24 | 34.800,00 | 34.800,00, OK |
| BuyClosing | 9% × 600.000 | 54.000,00 | 54.000,00, OK |
| OwnMonthly | 600.000 × 0,006 / 12 | 300,00 | 300,00, OK |
| Costi correnti sul tour | 300 × 24 | 7.200,00 | 7.200,00, OK |
| SellClosing | 3% × 600.000 | 18.000,00 | 18.000,00, OK |
| BuyNet | 54.000 + 7.200 + 18.000 − 34.800 | **44.400,00** | 44.400,00, OK |
| Adv | 0 − 44.400 | −44.400,00 | non scritto nel § 5 |
| Pareggio | floor(72.000 / (0 + 1.450 − 300)) + 1 = floor(62,61) + 1 | mese 63, oltre il tour | 63, OK |
| Contante iniziale, contanti | 600.000 + 54.000 | 654.000,00 | vedi OppCost |
| OppCost | 654.000 × 3% × 2 | 39.240,00 | 39.240,00, OK |
| BuyNetCash | 44.400 + 39.240 | **83.640,00** | 83.640,00, OK |
| InterestT | mutuo 480.000, primi 24 mesi | 32.775,05 | 32.775,05, OK |
| Upfront | 20% × 600.000 + 54.000 | 174.000,00 | vedi OppUpfront |
| OppUpfront | 174.000 × 3% × 2 | 10.440,00 | 10.440,00, OK |
| BuyNetMort | 44.400 + 32.775,05 + 10.440 | **87.615,05** | 87.615,05, OK |
| Margine in contanti | 0 − 83.640 | −83.640,00 | non scritto nel § 5 |
| Margine con mutuo | 0 − 87.615,05 | −87.615,05 | non scritto nel § 5 |
| Esito | scala del § 4.5 | 4° gradino: Renting comes out ahead | 4°, OK |

## Caso G — Parità esatta

W5 / O5+ with dependents, C = 2.200; R = 2.460; P = 120.000; T = 3 × 12 = 36.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 2.460 − 2.200) | 260,00 | 260,00, OK |
| RentTotal | 260 × 36 | **9.360,00** | 9.360,00, OK |
| EqRent | 120.000 / 120 | 1.000,00 | 1.000,00, OK |
| OwnerOHA al mese | min(1.000; 2.200) | 1.000,00 | 1.000,00, OK |
| OwnerOHA sul tour | 1.000 × 36 | 36.000,00 | non scritto nel § 5 |
| BuyClosing | 9% × 120.000 | 10.800,00 | 10.800,00, OK |
| OwnMonthly | 120.000 × 0,006 / 12 | 60,00 | 60,00, OK |
| Costi correnti sul tour | 60 × 36 | 2.160,00 | non scritto nel § 5 |
| SellClosing | 3% × 120.000 | 3.600,00 | 3.600,00, OK |
| BuyNet | 10.800 + 2.160 + 3.600 − 36.000 | **−19.440,00** | −19.440,00, OK |
| Adv | 9.360 − (−19.440) | 28.800,00 | non scritto nel § 5 |
| Pareggio | floor(14.400 / (260 + 1.000 − 60)) + 1 = floor(12,00) + 1 | mese 13, dentro il tour | 13, OK |
| Contante iniziale, contanti | 120.000 + 10.800 | 130.800,00 | vedi OppCost |
| OppCost | 130.800 × 3% × 3 | 11.772,00 | 11.772,00, OK |
| BuyNetCash | (−19.440) + 11.772 | **−7.668,00** | −7.668,00, OK |
| InterestT | mutuo 96.000, primi 36 mesi | 9.698,92 | 9.698,92, OK |
| Upfront | 20% × 120.000 + 10.800 | 34.800,00 | vedi OppUpfront |
| OppUpfront | 34.800 × 3% × 3 | 3.132,00 | 3.132,00, OK |
| BuyNetMort | (−19.440) + 9.698,92 + 3.132 | **−6.609,08** | −6.609,08, OK |
| Margine in contanti | 9.360 − (−7.668) | 17.028,00 | non scritto nel § 5 |
| Margine con mutuo | 9.360 − (−6.609,08) | 15.969,08 | non scritto nel § 5 |
| Esito | scala del § 4.5 | 1° gradino: Buying comes out ahead, even after an estimated cost of money | 1°, OK |

Parità al mese 12: affitto 260 × 12 = 3.120; acquisto 14.400 − 940 × 12 = 3.120. OK: il pareggio scatta al mese 13.

## Caso H — Il secondo gradino esiste davvero

E5–E8 with dependents, C = 1.600; R = 1.700; P = 250.000; T = 3 × 12 = 36.

| Riga | Passaggio | Motore | Atteso |
|---|---|---|---|
| r | max(0, 1.700 − 1.600) | 100,00 | 100,00, OK |
| RentTotal | 100 × 36 | **3.600,00** | 3.600,00, OK |
| EqRent | 250.000 / 120 | 2.083,33 | non scritto nel § 5 |
| OwnerOHA al mese | min(2.083,33; 1.600) | 1.600,00 | non scritto nel § 5 |
| OwnerOHA sul tour | 1.600 × 36 | 57.600,00 | non scritto nel § 5 |
| BuyClosing | 9% × 250.000 | 22.500,00 | non scritto nel § 5 |
| OwnMonthly | 250.000 × 0,006 / 12 | 125,00 | non scritto nel § 5 |
| Costi correnti sul tour | 125 × 36 | 4.500,00 | non scritto nel § 5 |
| SellClosing | 3% × 250.000 | 7.500,00 | non scritto nel § 5 |
| BuyNet | 22.500 + 4.500 + 7.500 − 57.600 | **−23.100,00** | −23.100,00, OK |
| Adv | 3.600 − (−23.100) | 26.700,00 | non scritto nel § 5 |
| Pareggio | floor(30.000 / (100 + 1.600 − 125)) + 1 = floor(19,05) + 1 | mese 20, dentro il tour | 20, OK |
| Contante iniziale, contanti | 250.000 + 22.500 | 272.500,00 | vedi OppCost |
| OppCost | 272.500 × 3% × 3 | 24.525,00 | non scritto nel § 5 |
| BuyNetCash | (−23.100) + 24.525 | **1.425,00** | 1.425,00, OK |
| InterestT | mutuo 200.000, primi 36 mesi | 20.206,08 | non scritto nel § 5 |
| Upfront | 20% × 250.000 + 22.500 | 72.500,00 | vedi OppUpfront |
| OppUpfront | 72.500 × 3% × 3 | 6.525,00 | non scritto nel § 5 |
| BuyNetMort | (−23.100) + 20.206,08 + 6.525 | **3.631,08** | 3.631,08, OK |
| Margine in contanti | 3.600 − 1.425 | 2.175,00 | 2.175,00, OK |
| Margine con mutuo | 3.600 − 3.631,08 | −31,08 | −31,08, OK |
| Esito | scala del § 4.5 | 2° gradino: how you pay decides it | 2°, OK |

### Verifica al centesimo intorno al caso H

Costo dell'acquisto con mutuo: 3.631,08.

| Canone | Affitto sul tour | Margine con mutuo | Gradino |
|---|---|---|---|
| 1.700,00 | 3.600,00 | −31,08 | 2° |
| 1.700,86 | 3.630,96 | −0,12 | 2° |
| 1.700,87 | 3.631,32 | 0,24 | 1° |

A 1.700,86 i due costi, arrotondati all'euro, sono entrambi 3.631: il confronto sui centesimi li distingue. In S3 la pagina mostra euro interi, quindi quando i due importi visualizzati coincidono serve una nota.

## Caso E — Tetti e mappa dei gradi

| Fascia | Gradi provati | With | Without | OwnerOHA con P = 1.000.000 | Esito |
|---|---|---|---|---|---|
| E1–E4 | E-1…E-4 | 1.450 | 1.305 | 1.450 / 1.305 | OK |
| E5–E8 / W1–W2 / O1–O3 (incl. O1E–O2E) | E-5…E-8, W-1, W-2, O-1…O-3, **O1E, O2E** | 1.600 | 1.440 | 1.600 / 1.440 | OK |
| E9 / W3–W4 / O4 / O3E | E-9, W-3, W-4, O-4, **O3E** | 2.000 | 1.800 | 2.000 / 1.800 | OK |
| W5 / O5+ | W-5, O-5…O-10 | 2.200 | 1.980 | 2.200 / 1.980 | OK |

- Con P = 1.000.000 l'affitto equivalente è 8.333,33: l'OHA da proprietario si ferma sempre al tetto.
- Provati tutti i 27 gradi, ciascuno in una sola fascia. Utility 1.404 / 1.053 e MIHA 688: OK.
- `src/dati.js` è confrontato a ogni test con il blocco `OHA_DATA` del Progetto 1.

## Sensibilità — BuyNet prima del costo del denaro

| Caso | Ingresso 7% | Ingresso 13% | Rivendita a +2%/anno | Costi di rivendita | BuyNetAlt | Atteso |
|---|---|---|---|---|---|---|
| A | −28.100,00 | −13.100,00 | 265.302,00 | 7.959,06 | −37.942,94 | tre valori, OK |
| B | −58.800,00 | −40.800,00 | 324.729,65 | 9.741,89 | −76.787,76 | tre valori, OK |
| C | −34.000,00 | −22.000,00 | 212.241,60 | 6.367,25 | −41.874,35 | tre valori, OK |
| D | −15.840,00 | −5.040,00 | 187.272,00 | 5.618,16 | −19.293,84 | tre valori, OK |
| F | 32.400,00 | 68.400,00 | 624.240,00 | 18.727,20 | 20.887,20 | apprezzamento, OK |
| G | −21.840,00 | −14.640,00 | 127.344,96 | 3.820,35 | −26.564,61 | non richiesto |
| H | −28.100,00 | −13.100,00 | 265.302,00 | 7.959,06 | −37.942,94 | non richiesto |

## Controlli

- 21 test su 21 superati.
- 5.000 combinazioni di prova: pareggio, gradino e interessi coincidono con un calcolo separato mese per mese, e ogni gradino compare più di 50 volte.
- `src/calcolo.js` non contiene tetti, regole né percentuali: arrivano da `src/dati.js`.
