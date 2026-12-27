// DATI — Progetto 11 «PCS to Vicenza: Rent or Buy?»
// Due blocchi: OHA (generato dal Progetto 1) e IPOTESI (stime dichiarate nella specifica).

// <OHA> Blocco generato da strumenti/importa-oha.mjs: non modificare a mano.
export const OHA = {
  "localita": "IT073",
  "fonte": "DTMO OHA Rate Lookup, travel.dod.mil",
  "efficacia": "2026-12-16",
  "verifica": "2026-12-27",
  "cambio": 0.9079,
  "utility": {
    "con": 1404,
    "senza": 1053
  },
  "miha": 688,
  "fasce": [
    {
      "id": "E1-E4",
      "etichetta": "E1–E4",
      "gradi": [
        "E-1",
        "E-2",
        "E-3",
        "E-4"
      ],
      "tetto": {
        "con": 1450,
        "senza": 1305
      }
    },
    {
      "id": "E5-O3",
      "etichetta": "E5–E8 / W1–W2 / O1–O3 (incl. O1E–O2E)",
      "gradi": [
        "E-5",
        "E-6",
        "E-7",
        "E-8",
        "W-1",
        "W-2",
        "O-1",
        "O-2",
        "O-3",
        "O1E",
        "O2E"
      ],
      "tetto": {
        "con": 1600,
        "senza": 1440
      }
    },
    {
      "id": "E9-O4",
      "etichetta": "E9 / W3–W4 / O4 / O3E",
      "gradi": [
        "E-9",
        "W-3",
        "W-4",
        "O-4",
        "O3E"
      ],
      "tetto": {
        "con": 2000,
        "senza": 1800
      }
    },
    {
      "id": "W5-O5",
      "etichetta": "W5 / O5+",
      "gradi": [
        "W-5",
        "O-5",
        "O-6",
        "O-7",
        "O-8",
        "O-9",
        "O-10"
      ],
      "tetto": {
        "con": 2200,
        "senza": 1980
      }
    }
  ]
};
// </OHA>

// Regola di fonte (non un'ipotesi): affitto equivalente del proprietario = prezzo / 120, entro il tetto.
// Fonte: DTMO, FAQ OHA; DoD FMR Vol. 7A cap. 26 § 6.2.5.1 (FONTI.md).
export const REGOLE_OHA = { divisoreProprietario: 120 };

// Ipotesi di pianificazione: STIME dichiarate in SPEC-CLI.md v2, non dati di fonte.
// Percentuali in punti base (100 = 1%).
export const IPOTESI = {
  costiIngressoBp: 900,             // stima § 4.2: 9% del prezzo
  proprietaAnnuaBp: 60,             // stima § 4.2: 0,6% del prezzo all'anno
  costiRivenditaBp: 300,            // stima § 4.2: 3% del prezzo di rivendita
  costoCapitaleAnnuoBp: 300,        // scenario § 4.4: 3% annuo semplice su tutto il contante iniziale
  mutuoQuotaBp: 8000,               // scenario § 4.4: mutuo all'80% del prezzo
  mutuoTassoAnnuoBp: 350,           // scenario § 4.4: tasso fisso 3,5%
  mutuoRate: 300,                   // scenario § 4.4: 25 anni
  apprezzamentoAnnuoBp: 200,        // scenario § 4.6: +2% l'anno, non una previsione
  costiIngressoSensibilitaBp: [700, 1300], // forchetta § 4.6: 7% e 13%
  // Prassi USAG Italy (Progetto 1): un mese di canone + IVA 22%.
  provvigioneAffittoBp: 12200,
  durataMinAnni: 1,                 // § 2
  durataMaxAnni: 6,                 // § 2
  durataPredefinitaAnni: 3          // § 2
};
