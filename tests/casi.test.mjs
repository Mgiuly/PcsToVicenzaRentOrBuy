import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { OHA, IPOTESI, REGOLE_OHA } from '../src/dati.js';
import { calcola, cercaFascia, cumulatoAffitto, cumulatoAcquisto } from '../src/calcolo.js';
import { CASI, TETTI, UTILITY, MIHA, ottenuti } from './attesi.mjs';
import { PROGETTO_1, leggiProgetto1, componi } from '../strumenti/importa-oha.mjs';

const run = (i) => calcola(i, OHA, IPOTESI, REGOLE_OHA);
const caso = (id) => CASI.find((c) => c.id === id);
const cumulati = (e, m) => [cumulatoAffitto(e, m), cumulatoAcquisto(e, m)];

for (const c of CASI) test(`Caso ${c.id}: ${c.titolo}`, () => {
  const o = ottenuti(run(c.input));
  for (const [k, v] of Object.entries(c.attesi)) assert.equal(o[k], v, k);
});
test('Caso A: cumulati al mese 20 e 21', () => {
  const e = run(caso('A').input);
  assert.deepEqual([...cumulati(e, 20), ...cumulati(e, 21)], [0, 50000, 0, -97500]);
});
test('Caso G: parità a 3.120 al mese 12', () => {
  assert.deepEqual(cumulati(run(caso('G').input), 12), [312000, 312000]);
});
test('Caso E: tetti e fascia di ogni grado, utility, MIHA', () => {
  assert.equal(TETTI.flatMap((t) => t.gradi).length, 27);
  assert.deepEqual(OHA.fasce.flatMap((f) => f.gradi).sort(), TETTI.flatMap((t) => t.gradi).sort());
  TETTI.forEach((t, i) => t.gradi.forEach((g) => {
    assert.equal(cercaFascia(OHA, g), OHA.fasce[i], g);
    assert.deepEqual(OHA.fasce[i].tetto, { con: t.con, senza: t.senza }, g);
  }));
  assert.deepEqual(OHA.utility, UTILITY);
  assert.equal(OHA.miha, MIHA);
});
test('Caso E: con prezzo 1.000.000 l\'OHA da proprietario è pari al tetto', () => {
  TETTI.forEach((t, i) => { for (const con of [true, false]) {
    const e = run({ fasciaId: OHA.fasce[i].id, conFamiliari: con, anni: 3, prezzo: 1000000, canone: 1000 });
    assert.equal(e.acquisto.ohaMensile, (con ? t.con : t.senza) * 100);
    assert.equal(e.affitto.tetto, (con ? t.con : t.senza) * 100);
  } });
});
test('Caso E: gradi O1E, O2E, O3E', () => {
  assert.equal(cercaFascia(OHA, 'O1E'), cercaFascia(OHA, 'O-1'));
  assert.equal(cercaFascia(OHA, 'O2E'), cercaFascia(OHA, 'O-2'));
  assert.equal(cercaFascia(OHA, 'O3E'), cercaFascia(OHA, 'O-4'));
  assert.notEqual(cercaFascia(OHA, 'O3E'), cercaFascia(OHA, 'O-3'));
});
test('Caso E: dati.js uguale al Progetto 1, grado per grado', { skip: !existsSync(PROGETTO_1) && 'Progetto 1 non presente accanto' }, () => {
  // Confronto per valori: il Progetto 1 elenca le fasce una per una, qui sono riunite in quattro gruppi.
  const p1 = leggiProgetto1(), norma = (g) => g.replace(/-/g, '');
  const qui = {}, la = {};
  for (const f of OHA.fasce) for (const g of f.gradi) qui[norma(g)] = { con: f.tetto.con, senza: f.tetto.senza };
  for (const b of p1.bands) for (const g of b.grades) la[norma(g)] = { con: b.rent.with, senza: b.rent.without };
  assert.deepEqual(Object.keys(qui).sort(), Object.keys(la).sort(), 'stessi gradi nei due progetti');
  for (const g of Object.keys(la)) assert.deepEqual(qui[g], la[g], 'tetto del grado ' + g);
  assert.deepEqual([OHA.utility.con, OHA.utility.senza, OHA.miha, OHA.cambio, OHA.efficacia, OHA.localita],
    [p1.utility.with, p1.utility.without, p1.miha, p1.roe, p1.effectiveDate, p1.locality]);
  assert.equal(OHA.verifica, componi(p1).verifica);
});
test('Caso H: margini 2.175,00 e −31,08 al centesimo', () => {
  const e = run(caso('H').input);
  assert.deepEqual([e.vantaggio.contanti, e.vantaggio.finanziato, e.gradino], [217500, -3108, 2]);
});
test('Soglia al centesimo tra primo e secondo gradino', () => {
  // Costo con mutuo 3.631,08. Canone 1.700,86: affitto 3.630,96. Canone 1.700,87: affitto 3.631,32.
  const sotto = run({ ...caso('H').input, canone: 1700.86 }), sopra = run({ ...caso('H').input, canone: 1700.87 });
  assert.deepEqual([sotto.vantaggio.finanziato, sotto.gradino], [-12, 2]);
  assert.deepEqual([sopra.vantaggio.finanziato, sopra.gradino], [24, 1]);
});
test('Parità esatta dopo il costo del denaro: non vince l\'acquisto', () => {
  const b = { fasciaId: 'E5-O3', conFamiliari: true, anni: 1, prezzo: 200000 };
  const pari = run({ ...b, canone: 2645 }), oltre = run({ ...b, canone: 2645.01 });
  assert.deepEqual([pari.vantaggio.contanti, pari.gradino], [0, 3]);
  assert.deepEqual([oltre.vantaggio.contanti, oltre.gradino], [12, 2]);
});
test('Sensibilità in forma piena: casi A, D e H', () => {
  // [BuyNet, BuyNetCash, BuyNetMort, gradino] per ingresso 7%, 13%, prezzi +2%
  const A7 = [-28100, -4025, -1818.92], A13 = [-13100, 12325, 14531.08], A2 = [-37942.94, -13417.94, -11211.86];
  const attesi = {
    A: [[...A7, 1], [...A13, 3], [...A2, 1]],
    H: [[...A7, 1], [...A13, 3], [...A2, 1]],
    D: [[-15840, -4284, -3091.48, 1], [-5040, 7164, 8356.52, 3], [-19293.84, -7521.84, -6329.32, 1]]
  };
  for (const [id, righe] of Object.entries(attesi)) {
    const s = run(caso(id).input).sensibilita;
    assert.deepEqual([...s.ingresso, s.apprezzamento].map((x) => [x.netto / 100, x.denaro.contanti.netto / 100, x.denaro.finanziato.netto / 100, x.gradino]), righe, id);
  }
});
test('Sensibilità: identica a un ricalcolo completo con la percentuale variata', () => {
  for (const c of CASI) run(c.input).sensibilita.ingresso.forEach((s) => {
    const e = calcola(c.input, OHA, { ...IPOTESI, costiIngressoBp: s.bp }, REGOLE_OHA);
    assert.deepEqual([s.netto, s.denaro, s.gradino], [e.acquisto.netto, e.denaro, e.gradino]);
  });
});
test('Pareggio inesistente: OHA e canone non coprono i costi correnti', () => {
  const e = run({ ...caso('A').input, prezzo: 4000000 });
  assert.deepEqual([e.pareggio.esiste, e.pareggio.mese, e.gradino], [false, null, 4]);
});
test('Input non validi: nessun numero', () => {
  const b = caso('A').input;
  for (const v of ['', null, undefined, 0, -5, 'abc', NaN, 0.001]) for (const k of ['prezzo', 'canone']) {
    const e = run({ ...b, [k]: v });
    assert.deepEqual([e.valido, Object.keys(e)], [false, ['valido', 'errori']]);
    assert.ok(e.errori[k]);
  }
  for (const anni of [0, 7, 2.5]) assert.ok(run({ ...b, anni }).errori.anni);
});
test('Mezzo centesimo per eccesso', () => {
  assert.equal(run({ ...caso('A').input, prezzo: 10 }).acquisto.proprietaMensile, 1); // 0,5 centesimi
  assert.equal(run({ ...caso('A').input, prezzo: 0.5 }).acquisto.ingresso, 5);        // 4,5 centesimi
  assert.equal(run({ ...caso('A').input, prezzo: 0.6 }).acquisto.affittoEquivalente, 1); // 0,5 centesimi
});
test('5.000 casi: pareggio, gradino e interessi contro un calcolo mese per mese', () => {
  let s = 11; const rnd = (n) => (s = (s * 48271) % 2147483647) % n;
  const visti = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (let k = 0; k < 5000; k++) {
    const e = run({ fasciaId: OHA.fasce[rnd(4)].id, conFamiliari: !!rnd(2), anni: 1 + rnd(6), prezzo: (3000000 + rnd(70000000)) / 100, canone: (50000 + rnd(300000)) / 100 });
    let primo = null;
    for (let m = 1; m <= e.mesi && !primo; m++) if (cumulatoAcquisto(e, m) < cumulatoAffitto(e, m)) primo = m;
    assert.equal(e.pareggio.dentroTour ? e.pareggio.mese : null, primo);
    assert.equal(cumulatoAcquisto(e, e.mesi), e.acquisto.netto);
    // ammortamento simulato rata per rata
    const i = 0.035 / 12; let debito = e.prezzo * 0.8, tot = 0; const rata = debito * i / (1 - (1 + i) ** -300);
    for (let m = 0; m < e.mesi; m++) { const q = debito * i; tot += q; debito -= rata - q; }
    assert.ok(Math.abs(tot - e.denaro.finanziato.interessi) <= 0.51 + 0.21);
    const R = e.affitto.totale, vince = (n) => n < R;
    const a = vince(e.denaro.contanti.netto), b = vince(e.denaro.finanziato.netto);
    assert.equal(e.gradino, a && b ? 1 : a || b ? 2 : vince(e.acquisto.netto) ? 3 : 4);
    visti[e.gradino]++;
  }
  assert.ok(Math.min(...Object.values(visti)) > 50, JSON.stringify(visti));
});
test('calcolo.js non contiene tetti, regole né percentuali', () => {
  const src = readFileSync(new URL('../src/calcolo.js', import.meta.url), 'utf8').replace(/\/\/.*/g, '');
  assert.doesNotMatch(src, /\b(1450|1305|1600|1440|2000|1800|2200|1980|1404|1053|688|900|60|300|350|8000|120|200|700|1300|12200)\b|0\.\d|1\.\d/);
});
