// Valori attesi del § 5 di SPEC-CLI.md v2, trascritti dalla specifica (calcolati da Muse). In euro.
// Dove il § 5 non scrive un valore, il campo manca: il motore lo calcola ma non è un atteso.
export const CASI = [
  { id: 'A', titolo: 'Il caso tipico Ederle', profilo: 'E5–E8 with dependents',
    input: { fasciaId: 'E5-O3', conFamiliari: true, anni: 3, prezzo: 250000, canone: 1500 },
    attesi: { tetto: 1600, r: 0, affitto: 0, equivalente: 2083.33, ohaMese: 1600, ohaTour: 57600, ingresso: 22500, rivendita: 7500, mensile: 125, proprieta: 4500, netto: -23100, mese: 21, oppContanti: 24525, contanti: 1425, interessi: 20206.08, oppMutuo: 6525, finanziato: 3631.08, gradino: 3, sens7: -28100, sens13: -13100, sensPrezzi: -37942.94 } },
  { id: 'B', titolo: 'Canone sopra il tetto, tour lungo', profilo: 'O4 with dependents',
    input: { fasciaId: 'E9-O4', conFamiliari: true, anni: 4, prezzo: 300000, canone: 2300 },
    attesi: { tetto: 2000, affitto: 14400, equivalente: 2500, ohaMese: 2000, ohaTour: 96000, ingresso: 27000, rivendita: 9000, mensile: 150, proprieta: 7200, netto: -52800, mese: 17, oppContanti: 39240, contanti: -13560, interessi: 31873.8, oppMutuo: 10440, finanziato: -10486.2, gradino: 1, sens7: -58800, sens13: -40800, sensPrezzi: -76787.76 } },
  { id: 'C', titolo: 'Canone molto sopra il tetto', profilo: 'E5–E8 with dependents',
    input: { fasciaId: 'E5-O3', conFamiliari: true, anni: 3, prezzo: 200000, canone: 2600 },
    attesi: { tetto: 1600, affitto: 36000, equivalente: 1666.67, ohaMese: 1600, ohaTour: 57600, ingresso: 18000, rivendita: 6000, mensile: 100, proprieta: 3600, netto: -30000, mese: 10, oppContanti: 19620, contanti: -10380, interessi: 16164.86, oppMutuo: 5220, finanziato: -8615.14, gradino: 1, sens7: -34000, sens13: -22000, sensPrezzi: -41874.35 } },
  { id: 'D', titolo: 'Without dependents, affitto equivalente sotto il tetto', profilo: 'E9 / W3–W4 / O4 without dependents',
    input: { fasciaId: 'E9-O4', conFamiliari: false, anni: 2, prezzo: 180000, canone: 1900 },
    attesi: { tetto: 1800, affitto: 2400, equivalente: 1500, ohaMese: 1500, ohaTour: 36000, ingresso: 16200, rivendita: 5400, mensile: 90, proprieta: 2160, netto: -12240, mese: 15, oppContanti: 11772, contanti: -468, interessi: 9832.52, oppMutuo: 3132, finanziato: 724.52, gradino: 1, sens7: -15840, sens13: -5040, sensPrezzi: -19293.84 } },
  { id: 'F', titolo: "Il caso in cui vince l'affitto", profilo: 'E1–E4 with dependents',
    input: { fasciaId: 'E1-E4', conFamiliari: true, anni: 2, prezzo: 600000, canone: 1400 },
    attesi: { tetto: 1450, affitto: 0, equivalente: 5000, ohaMese: 1450, ohaTour: 34800, ingresso: 54000, rivendita: 18000, mensile: 300, proprieta: 7200, netto: 44400, mese: 63, oppContanti: 39240, contanti: 83640, interessi: 32775.05, oppMutuo: 10440, finanziato: 87615.05, gradino: 4, sensPrezzi: 20887.2 } },
  { id: 'G', titolo: 'Parità esatta', profilo: 'W5 / O5+ with dependents',
    input: { fasciaId: 'W5-O5', conFamiliari: true, anni: 3, prezzo: 120000, canone: 2460 },
    attesi: { tetto: 2200, r: 260, affitto: 9360, equivalente: 1000, ohaMese: 1000, ingresso: 10800, rivendita: 3600, mensile: 60, netto: -19440, mese: 13, oppContanti: 11772, contanti: -7668, interessi: 9698.92, oppMutuo: 3132, finanziato: -6609.08, gradino: 1 } },
  { id: 'H', titolo: 'Il secondo gradino esiste davvero', profilo: 'E5–E8 with dependents',
    input: { fasciaId: 'E5-O3', conFamiliari: true, anni: 3, prezzo: 250000, canone: 1700 },
    attesi: { tetto: 1600, r: 100, affitto: 3600, netto: -23100, mese: 20, contanti: 1425, finanziato: 3631.08, gradino: 2 } }
];
// Caso E: tetti per ogni grado (tabella DTMO letta in S1, FONTI.md), gradi O1E–O3E compresi.
export const TETTI = [
  { gradi: ['E-1', 'E-2', 'E-3', 'E-4'], con: 1450, senza: 1305 },
  { gradi: ['E-5', 'E-6', 'E-7', 'E-8', 'W-1', 'W-2', 'O-1', 'O-2', 'O-3', 'O1E', 'O2E'], con: 1600, senza: 1440 },
  { gradi: ['E-9', 'W-3', 'W-4', 'O-4', 'O3E'], con: 2000, senza: 1800 },
  { gradi: ['W-5', 'O-5', 'O-6', 'O-7', 'O-8', 'O-9', 'O-10'], con: 2200, senza: 1980 }
];
export const UTILITY = { con: 1404, senza: 1053 };
export const MIHA = 688;
// Risultati del motore, in euro, con gli stessi nomi dei valori attesi.
export const ottenuti = (e) => ({
  tetto: e.affitto.tetto / 100, r: e.affitto.costoMensile / 100, affitto: e.affitto.totale / 100,
  equivalente: e.acquisto.affittoEquivalente / 100, ohaMese: e.acquisto.ohaMensile / 100, ohaTour: e.acquisto.ohaTotale / 100,
  ingresso: e.acquisto.ingresso / 100, rivendita: e.acquisto.rivendita / 100,
  mensile: e.acquisto.proprietaMensile / 100, proprieta: e.acquisto.proprieta / 100, netto: e.acquisto.netto / 100,
  mese: e.pareggio.mese, oppContanti: e.denaro.contanti.opportunita / 100, contanti: e.denaro.contanti.netto / 100,
  interessi: e.denaro.finanziato.interessi / 100, oppMutuo: e.denaro.finanziato.opportunita / 100, finanziato: e.denaro.finanziato.netto / 100, gradino: e.gradino,
  sens7: e.sensibilita.ingresso[0].netto / 100, sens13: e.sensibilita.ingresso[1].netto / 100, sensPrezzi: e.sensibilita.apprezzamento.netto / 100
});
