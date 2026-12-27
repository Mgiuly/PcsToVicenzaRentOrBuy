// Importa OHA_DATA dal Progetto 1 e riscrive il blocco <OHA> di src/dati.js.
// Uso: node strumenti/importa-oha.mjs [percorso di oha-fit-checker.html]
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const qui = (p) => fileURLToPath(new URL(p, import.meta.url));
export const PROGETTO_1 = qui('../../01-oha-fit-checker/oha-fit-checker.html');

export function leggiProgetto1(file = PROGETTO_1) {
  const html = readFileSync(file, 'utf8');
  const m = html.match(/const OHA_DATA = (\{[\s\S]*?\n\});/);
  if (!m) throw new Error('Blocco OHA_DATA non trovato nel Progetto 1');
  return vm.runInNewContext(`(${m[1]})`);
}

// Fasce della specifica: quali fasce del Progetto 1 riuniscono e quali gradi E aggiungono.
// O1E, O2E, O3E non sono nel Progetto 1: letti su DTMO in S1 (FONTI.md), decisione di Muse sulla S1.
const FASCE = [
  { id: 'E1-E4', etichetta: 'E1–E4', da: ['E1-E4'], extra: [] },
  { id: 'E5-O3', etichetta: 'E5–E8 / W1–W2 / O1–O3 (incl. O1E–O2E)', da: ['E5-E8', 'W1', 'W2', 'O1-O3'], extra: ['O1E', 'O2E'] },
  { id: 'E9-O4', etichetta: 'E9 / W3–W4 / O4 / O3E', da: ['E9', 'W3', 'W4', 'O4'], extra: ['O3E'] },
  { id: 'W5-O5', etichetta: 'W5 / O5+', da: ['W5', 'O5+'], extra: [] }
];

export function componi(p1) {
  const usate = FASCE.flatMap((f) => f.da);
  const ignote = p1.bands.filter((b) => !usate.includes(b.id));
  if (ignote.length) throw new Error('Fasce del Progetto 1 non mappate: ' + ignote.map((b) => b.id));
  return {
    localita: p1.locality,
    fonte: 'DTMO OHA Rate Lookup, travel.dod.mil',
    efficacia: p1.effectiveDate,
    verifica: '2026-12-27', // riverifica S1 del Progetto 11, vedi FONTI.md
    cambio: p1.roe,
    utility: { con: p1.utility.with, senza: p1.utility.without },
    miha: p1.miha,
    fasce: FASCE.map((f) => {
      const b = f.da.map((id) => {
        const x = p1.bands.find((y) => y.id === id);
        if (!x || !x.verified) throw new Error(`Fascia ${id} assente o non verificata nel Progetto 1`);
        return x;
      });
      if (b.some((x) => x.rent.with !== b[0].rent.with || x.rent.without !== b[0].rent.without))
        throw new Error(`Tetti diversi dentro la fascia ${f.id}: la fascia va divisa`);
      return {
        id: f.id, etichetta: f.etichetta,
        gradi: [...b.flatMap((x) => [...x.grades]), ...f.extra],
        tetto: { con: b[0].rent.with, senza: b[0].rent.without }
      };
    })
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = qui('../src/dati.js');
  const blocco = '// <OHA> Blocco generato da strumenti/importa-oha.mjs: non modificare a mano.\n'
    + 'export const OHA = ' + JSON.stringify(componi(leggiProgetto1(process.argv[2])), null, 2) + ';\n// </OHA>';
  writeFileSync(file, readFileSync(file, 'utf8').replace(/\/\/ <OHA>[\s\S]*?\/\/ <\/OHA>/, () => blocco));
  console.log('Blocco OHA aggiornato in src/dati.js');
}
