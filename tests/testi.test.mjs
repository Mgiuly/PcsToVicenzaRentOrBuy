import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OHA, IPOTESI } from '../src/dati.js';
const leggi = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const piano = (s) => s.replace(/<[^>]+>/g, '').replace(/\*\*/g, '').replace(/&amp;/g, '&').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim();
const spec = leggi('SPEC-CLI.md'), pagina = piano(leggi('src/pagina.html')), ui = leggi('src/ui.js');

test('Avvisi e limiti identici al § 6 della specifica', () => {
  const sez = spec.slice(spec.indexOf('\n## 6.'), spec.indexOf('\n## 7.'));
  const blocchi = sez.split(/\n(?!>)/).filter((b) => b.startsWith('>')).map((b) => piano(b.replace(/^> ?/gm, '')));
  const citati = blocchi.length ? blocchi : [...sez.matchAll(/(?:^>.*\n?)+/gm)].map((m) => piano(m[0].replace(/^> ?/gm, '')));
  assert.equal(citati.length, 5);
  for (const b of citati) assert.ok(pagina.includes(b), b.slice(0, 60));
});
test('Frasi dell\'esito identiche al § 4.5', () => {
  for (const f of ['Buying comes out ahead on these numbers, even after an estimated cost of money — by ', ' if you pay cash, by ', ' if you finance', 'Buying is ahead before the cost of your money — how you pay decides it',
    'Buying is ahead only before the cost of your money. Once you count what your cash costs you, renting comes out ahead on these numbers', 'Renting comes out ahead on these numbers', 'No break-even on these numbers']) assert.ok(ui.includes(f), f);
});
test('I numeri scritti nel testo dei limiti coincidono con dati.js', () => {
  const data = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(OHA.efficacia));
  for (const f of [`effective ${data}`, `assumed ${IPOTESI.costoCapitaleAnnuoBp / 100}% a year`, `${IPOTESI.mutuoQuotaBp / 100}% of the price at ${IPOTESI.mutuoTassoAnnuoBp / 100}% fixed over ${IPOTESI.mutuoRate / 12} years`]) assert.ok(pagina.includes(f), f);
});
test('La pagina compilata è aggiornata rispetto a src/', () => {
  const html = leggi('pcs-rent-or-buy.html');
  for (const f of ['src/stile.css', 'src/ui.js']) assert.ok(html.includes(leggi(f)), f);
  assert.ok(html.includes(leggi('src/calcolo.js').replace(/^export /gm, '')));
});
