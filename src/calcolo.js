// MOTORE v2 — Progetto 11 (SPEC-CLI.md v2, § 4). Funzioni pure: tetti, regole e percentuali arrivano da src/dati.js.
// Importi in centesimi interi; ogni riga è arrotondata al centesimo, mezzi centesimi per eccesso (§ 4).

// num/den arrotondato all'intero, mezzi per eccesso (valori non negativi, calcolo esatto).
const dividi = (num, den) => Number((2n * num + den) / (2n * den));
const quota = (cent, bp) => dividi(BigInt(cent) * BigInt(bp), 10000n);
const inCentesimi = (euro) => Math.round(Number(euro) * 100);
const parteIntera = (num, den) => (num - (num % den)) / den;

export function cercaFascia(oha, grado) {
  return oha.fasce.find((f) => f.gradi.includes(grado)) || null;
}

// Codici di errore per campo; i testi per l'utente appartengono all'interfaccia.
export function valida({ fasciaId, anni, prezzo, canone }, oha, ip) {
  const errori = {};
  const importo = (v) => {
    if (v === null || v === undefined || String(v).trim() === '') return 'vuoto';
    const n = Number(v);
    if (!Number.isFinite(n) || !Number.isSafeInteger(Math.round(n * 100))) return 'nonNumerico';
    return inCentesimi(n) > 0 ? null : 'nonPositivo';
  };
  const p = importo(prezzo), r = importo(canone);
  if (p) errori.prezzo = p;
  if (r) errori.canone = r;
  if (!Number.isInteger(anni) || anni < ip.durataMinAnni || anni > ip.durataMaxAnni) errori.anni = 'fuoriIntervallo';
  if (!oha.fasce.some((f) => f.id === fasciaId)) errori.fascia = 'sconosciuta';
  return errori;
}

// Interessi pagati nei primi `mesi` mesi, ammortamento alla francese (§ 4.4), in centesimi.
// Rata non arrotondata; si arrotonda solo il risultato: rate pagate meno capitale rimborsato.
export function interessi(debito, tassoAnnuoBp, rate, mesi) {
  const i = tassoAnnuoBp / 10000 / 12;
  const rata = debito * i / (1 - (1 + i) ** -rate);
  const residuo = debito * (1 + i) ** mesi - rata * ((1 + i) ** mesi - 1) / i;
  return Math.round(rata * mesi - (debito - residuo));
}

// Costi cumulati al mese m, prima del costo del denaro (§ 4.3).
export const cumulatoAffitto = (e, m) => e.affitto.costoMensile * m;
export const cumulatoAcquisto = (e, m) =>
  e.acquisto.ingresso + e.acquisto.rivendita + (e.acquisto.proprietaMensile - e.acquisto.ohaMensile) * m;

export function calcola(input, oha, ip, regole) {
  const errori = valida(input, oha, ip);
  if (Object.keys(errori).length) return { valido: false, errori };

  const { fasciaId, conFamiliari, anni } = input;
  const mesi = anni * 12;
  const fascia = oha.fasce.find((f) => f.id === fasciaId);
  const C = inCentesimi(fascia.tetto[conFamiliari ? 'con' : 'senza']);
  const R = inCentesimi(input.canone);
  const P = inCentesimi(input.prezzo);

  // § 4.1 Affitto
  const costoMensile = Math.max(0, R - C);
  const affitto = {
    tetto: C, costoMensile, totale: costoMensile * mesi, entroTetto: R <= C,
    provvigioneSeNonRimborsata: quota(R, ip.provvigioneAffittoBp) // riga separata, mai sommata
  };

  // § 4.2 Acquisto prima del costo del denaro, rivendita a prezzo invariato
  const affittoEquivalente = dividi(BigInt(P), BigInt(regole.divisoreProprietario));
  const ohaMensile = Math.min(affittoEquivalente, C);
  const ohaTotale = ohaMensile * mesi;
  const ingresso = quota(P, ip.costiIngressoBp);
  const proprietaMensile = dividi(BigInt(P) * BigInt(ip.proprietaAnnuaBp), 120000n);
  const proprieta = proprietaMensile * mesi;
  const rivendita = quota(P, ip.costiRivenditaBp);
  const netto = ingresso + proprieta + rivendita - ohaTotale;
  const acquisto = {
    affittoEquivalente, ohaMensile, ohaTotale, ohaAlTetto: affittoEquivalente > C,
    ingresso, proprietaMensile, proprieta, rivendita, netto
  };

  // § 4.3 Pareggio prima del costo del denaro: primo mese con acquisto strettamente minore.
  const margine = costoMensile + ohaMensile - proprietaMensile;
  const esiste = margine > 0;
  const mese = esiste ? parteIntera(ingresso + rivendita, margine) + 1 : null;
  const pareggio = { esiste, mese, margine, dentroTour: esiste && mese <= mesi };

  // § 4.4 Costo del denaro: opportunità su tutto il contante versato all'inizio, in entrambi gli scenari
  const opportunita = (contante) => dividi(BigInt(contante) * BigInt(ip.costoCapitaleAnnuoBp) * BigInt(anni), 10000n);
  const mutuo = quota(P, ip.mutuoQuotaBp);
  const interessiTour = interessi(mutuo, ip.mutuoTassoAnnuoBp, ip.mutuoRate, mesi);
  // Dato un costo netto prima del denaro e i costi di ingresso: i due scenari, i vantaggi e il gradino.
  const conDenaro = (nettoPrima, costiIngresso) => {
    const inizialeContanti = P + costiIngresso;
    const inizialeMutuo = P - mutuo + costiIngresso; // anticipo più costi di ingresso
    const oppContanti = opportunita(inizialeContanti);
    const oppMutuo = opportunita(inizialeMutuo);
    const denaro = {
      contanti: { iniziale: inizialeContanti, opportunita: oppContanti, netto: nettoPrima + oppContanti },
      finanziato: {
        debito: mutuo, iniziale: inizialeMutuo, interessi: interessiTour, opportunita: oppMutuo,
        netto: nettoPrima + interessiTour + oppMutuo
      }
    };
    // Vantaggi dell'acquisto sull'affitto: positivi se l'acquisto costa meno.
    const vantaggio = {
      primaDelDenaro: affitto.totale - nettoPrima,
      contanti: affitto.totale - denaro.contanti.netto,
      finanziato: affitto.totale - denaro.finanziato.netto
    };
    // § 4.5 Quattro gradini, confronti stretti sui centesimi: a parità vince l'affitto
    const scenariVinti = (vantaggio.contanti > 0) + (vantaggio.finanziato > 0);
    const gradino = vantaggio.primaDelDenaro <= 0 ? 4 : [3, 2, 1][scenariVinti];
    return { netto: nettoPrima, denaro, vantaggio, gradino };
  };
  const { denaro, vantaggio, gradino } = conDenaro(netto, ingresso);

  // § 4.6 Sensibilità in forma piena: ogni riga ricalcola netto, due scenari del denaro e gradino.
  const valoreRivendita = dividi(
    BigInt(P) * BigInt(10000 + ip.apprezzamentoAnnuoBp) ** BigInt(anni), 10000n ** BigInt(anni));
  const rivenditaAlt = quota(valoreRivendita, ip.costiRivenditaBp);
  const sensibilita = {
    ingresso: ip.costiIngressoSensibilitaBp.map((bp) => {
      const v = quota(P, bp);
      return { bp, ingresso: v, ...conDenaro(v + proprieta + rivendita - ohaTotale, v) };
    }),
    // Il contante iniziale e il mutuo nascono dal prezzo d'acquisto: il costo del denaro resta quello base.
    apprezzamento: {
      valoreRivendita, rivendita: rivenditaAlt,
      ...conDenaro(P + ingresso + proprieta - valoreRivendita + rivenditaAlt - ohaTotale, ingresso)
    }
  };

  return { valido: true, mesi, prezzo: P, canone: R, affitto, acquisto, pareggio, denaro, vantaggio, gradino, sensibilita };
}
