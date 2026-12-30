// verifica/cdp.mjs — controlli S3 con Chrome headless via DevTools Protocol (nessuna dipendenza oltre axe.min.js).
import { spawn } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGINA = 'file://' + path.resolve('pcs-rent-or-buy.html'); const OSPITE = 'file://' + path.resolve('verifica/ospite.html');
const OUT = 'verifica/s3'; const AXE = fs.readFileSync('verifica/axe.min.js', 'utf8');
const ch = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9341', '--user-data-dir=' + fs.mkdtempSync('/tmp/cdp-'), '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
let ws; for (let i = 0; i < 50; i++) { try { const l = await (await fetch('http://127.0.0.1:9341/json/list')).json(); const p = l.find((x) => x.type === 'page'); if (p) { ws = p.webSocketDebuggerUrl; break; } } catch {} await new Promise((r) => setTimeout(r, 200)); }
const sock = new WebSocket(ws); await new Promise((r) => sock.addEventListener('open', r));
let id = 0; const pend = new Map(); sock.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); sock.send(JSON.stringify({ id: i, method, params })); }).then((d) => { if (d.error) throw new Error(method + ': ' + d.error.message); return d.result; });
const ev = async (expr) => { const r = await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails)); return r.result.value; };
const attesa = (ms) => new Promise((r) => setTimeout(r, ms));
await cmd('Page.enable'); await cmd('Runtime.enable');
const vai = async (url) => { await cmd('Page.navigate', { url }); await attesa(900); await ev('document.fonts.ready.then(()=>1)'); };
const vp = (w, h = 900) => cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 600 });
const scatta = async (nome, w) => { const h = await ev('Math.ceil(document.documentElement.scrollHeight)'); await vp(w, h); await attesa(200);
  const { data } = await cmd('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true }); fs.writeFileSync(`${OUT}/${nome}.png`, Buffer.from(data, 'base64')); };
import { CASI, ottenuti } from '../tests/attesi.mjs'; import { calcola } from '../src/calcolo.js'; import { OHA, IPOTESI, REGOLE_OHA } from '../src/dati.js';
const compila = (o) => `(()=>{const o=${JSON.stringify(o)};for(const [k,v] of [['prezzo',o.prezzo],['canone',o.canone]]){const f=document.getElementById(k);f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))}
const a=document.getElementById('anni');a.value=o.anni;a.dispatchEvent(new Event('change',{bubbles:true}));
for(const [n,v] of [['fascia',o.fasciaId],['fam',o.conFamiliari?'con':'senza']]){const r=document.querySelector('input[name='+n+'][value="'+v+'"]');r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}return 1})()`;
const caso = (id) => CASI.find((c) => c.id === id).input;
const E = (c) => { const n = Math.round(Math.abs(c) / 100); return (c < 0 && n ? '−' : '') + '€' + n.toLocaleString('en-US'); };
const INIZIO = { 1: 'Buying comes out ahead on these numbers, even after an estimated cost of money — by €', 2: 'Buying is ahead before the cost of your money — how you pay decides it.', 3: 'Buying is ahead only before the cost of your money. Once you count what your cash costs you, renting comes out ahead on these numbers.', 4: 'Renting comes out ahead on these numbers.' };
const AXERUN = `axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}}).then(r=>({violazioni:r.violations.map(v=>v.id+': '+v.nodes.map(n=>n.target.join(' ')).join(' | ')),incomplete:r.incomplete.map(v=>v.id+': '+v.nodes.length),superate:r.passes.length}))`;
const R = { casi: {}, axe: {}, larghezze: {} };
await vp(1024); await vai(PAGINA);
R.vuota = await ev(`document.getElementById('res').textContent`);
await ev(AXE + ';1'); R.axe.vuota = await ev(AXERUN);
for (const c of CASI) { await ev(compila(c.input)); await attesa(900);
  const e = calcola(c.input, OHA, IPOTESI, REGOLE_OHA);
  const t = await ev(`({esito:document.querySelector('.esito').textContent,sotto:document.querySelector('.sotto')?.textContent,cifre:[...document.querySelectorAll('.cifra dd')].map(x=>x.textContent),oha:document.querySelector('.oha .grande').textContent,pari:document.querySelectorAll('.sezione p')[0].textContent,sens:[...document.querySelectorAll('.sens tbody tr')].map(r=>[...r.querySelectorAll('td')].slice(0,3).map(x=>x.textContent)),cambi:document.querySelectorAll('.cambia').length})`);
  const sens = [...e.sensibilita.ingresso, e.sensibilita.apprezzamento];
  const f = (x) => [x.netto, x.denaro.contanti.netto, x.denaro.finanziato.netto].map(E);
  const ok = t.esito.startsWith(INIZIO[c.attesi.gradino]) && JSON.stringify(t.cifre) === JSON.stringify([e.affitto.totale, e.acquisto.netto, e.denaro.contanti.netto, e.denaro.finanziato.netto].map(E)) &&
    JSON.stringify(t.sens.slice(1)) === JSON.stringify(sens.map(f)) && t.oha.startsWith(E(e.acquisto.ohaMensile) + ' a month, ' + E(e.acquisto.ohaTotale)) && t.pari.includes('Month ' + c.attesi.mese) && t.cambi === sens.filter((x) => x.gradino !== e.gradino).length;
  R.casi[c.id] = { ok, ...t }; R.axe[c.id] = await ev(AXERUN); }
await ev(compila({ ...caso('A'), prezzo: 4000000 })); R.senzaPareggio = await ev(`[document.querySelector('.esito').textContent, document.querySelectorAll('.sezione p')[0].textContent]`);
await ev(compila({ ...caso('H'), canone: 1700.86 })); R.sogliaH = await ev(`[document.querySelector('.esito').textContent, document.querySelector('.sotto').textContent, [...document.querySelectorAll('.sheet-note')].map(x=>x.textContent).find(x=>x.startsWith('Two'))]`);
R.formati = await ev(`['250,000','250000','250.000','250,000.50','250.000,50','1500,50','€ 250 000','abc','-5','0','1.5.2','250,00,0'].map(v=>{const f=document.getElementById('prezzo');f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}));const r=document.querySelector('.riepilogo');return v+' → '+(r?r.textContent.match(/purchase price (€[\\d,.]+\\d)/)[1]:document.getElementById('e-prezzo').textContent)})`);
const TAGLI = `(()=>{const out=[];const W=document.documentElement.clientWidth;if(document.documentElement.scrollWidth>W+1)out.push('pagina più larga: '+document.documentElement.scrollWidth);
document.querySelectorAll('body *').forEach(e=>{const s=getComputedStyle(e);if(s.display==='none'||!e.offsetParent||e.closest('.sr-titolo'))return;const th=e.closest('.sens thead');if(th&&getComputedStyle(th).position==='absolute')return;const r=e.getBoundingClientRect();if(!r.width)return;
if(r.right>W+1)out.push('fuori a destra: '+e.tagName+'.'+e.className);if(e.scrollWidth>e.clientWidth+1&&e.children.length===0&&s.overflowX==='visible'&&e.clientWidth>0)out.push('tagliato: '+e.textContent.slice(0,30))});
document.querySelectorAll('.tbl-wrap').forEach(t=>{if(t.scrollWidth>t.clientWidth+1)out.push('tabella con scorrimento')});document.querySelectorAll('.nw').forEach(n=>{if(n.getClientRects().length>1)out.push('importo spezzato: '+n.textContent)});return out})()`;
for (const w of [375, 768, 1024, 1440]) for (const id of ['A', 'B', 'F']) { await vp(w); await vai(PAGINA); await ev(compila(caso(id))); await attesa(900); R.larghezze[w + id] = await ev(TAGLI); if (id === 'A') { await scatta(`pagina-${w}`, w);
  if (w === 375 || w === 768) { await ev(AXE + ';1'); R.axe['A' + w] = await ev(AXERUN); } } }
await vp(320); await vai(PAGINA); await ev(compila(caso('F'))); await attesa(400); R.larghezze['320F'] = await ev(TAGLI);
// errori e stato vuoto
await vp(375); await vai(PAGINA); await scatta('vuota-375', 375); await vp(375);
await ev(`(()=>{for(const [k,v] of [['prezzo','abc'],['canone','0']]){const f=document.getElementById(k);f.value=v;f.dispatchEvent(new Event('input',{bubbles:true}))}return 1})()`);
R.errori = await ev(`[document.getElementById('e-prezzo').textContent, document.getElementById('e-canone').textContent, document.getElementById('prezzo').getAttribute('aria-invalid'), document.getElementById('res').textContent]`);
await ev(AXE + ';1'); R.axe.errori = await ev(AXERUN); await scatta('errori-375', 375);
// tastiera
await vp(1024); await vai(PAGINA); await ev(compila(caso('A'))); await ev(`document.activeElement.blur();window.scrollTo(0,0);1`);
const tasto = async (key, code, k) => { await cmd('Input.dispatchKeyEvent', { type: 'keyDown', key, code, windowsVirtualKeyCode: k }); await cmd('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: k }); };
R.tab = [];
for (let i = 0; i < 11; i++) { await tasto('Tab', 'Tab', 9);
  R.tab.push(await ev(`(()=>{const a=document.activeElement;const l=a.closest('label');const s=getComputedStyle(a);const sl=l?getComputedStyle(l):null;
  const vis=(s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>0)||s.boxShadow!=='none'||(sl&&sl.outlineStyle!=='none'&&parseFloat(sl.outlineWidth)>0);return (a.id||a.name||a.textContent.slice(0,30)||a.tagName)+(vis?'':' [FUOCO NON VISIBILE]')})()`)); }
await ev(`document.querySelector('input[name=fascia]:checked').focus();1`); await tasto('ArrowDown', 'ArrowDown', 40);
R.frecce = await ev(`[document.activeElement.value, document.querySelector('input[name=fascia]:checked').value, document.querySelector('.cifra dd').textContent]`);
await attesa(800); R.annuncio = await ev(`document.getElementById('stato').textContent`);
// movimento ridotto, cursori
await cmd('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await vai(PAGINA); await ev(compila(caso('A'))); await attesa(50);
R.movimentoRidotto = await ev(`[getComputedStyle(document.getElementById('res')).animationName, getComputedStyle(document.getElementById('prezzo')).transitionDuration]`);
await cmd('Emulation.setEmulatedMedia', { features: [] });
R.senzaPointer = await ev(`[...document.querySelectorAll('label.choice,select,button,a,input[type=radio]')].filter(e=>getComputedStyle(e).cursor!=='pointer').map(e=>e.tagName+'.'+e.className)`);
// richieste di rete e memoria
R.rete = await ev(`[...new Set(performance.getEntriesByType('resource').map(e=>new URL(e.name).host))]`); R.memoria = await ev(`[document.cookie, (()=>{try{return localStorage.length}catch(e){return 'n/d'}})()]`);
// iframe
await vp(768); await vai(OSPITE); await attesa(800); R.iframe = { apertura: await ev('msgs.slice()') };
await ev(`document.getElementById('i').contentWindow.eval(${JSON.stringify(compila(caso('A')))})`); await attesa(900);
R.iframe.dopo = await ev(`(()=>{const f=document.getElementById('i'),d=f.contentDocument;return {ultimo:msgs.slice(-1)[0],altezza:f.style.height,classe:d.documentElement.className,h1:getComputedStyle(d.querySelector('h1')).display,brand:getComputedStyle(d.querySelector('.brand')).display,sottotitolo:getComputedStyle(d.querySelector('.subtitle')).display,corpo:Math.ceil(d.body.getBoundingClientRect().height),scorre:d.documentElement.scrollHeight>f.clientHeight+1,target:d.querySelector('.btn-link').target}})()`);
await scatta('iframe-768', 768);
// stampa
await vp(1024); await vai(PAGINA); await ev(compila(caso('A'))); await attesa(400);
const { data } = await cmd('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 });
fs.writeFileSync(`${OUT}/stampa.pdf`, Buffer.from(data, 'base64')); R.pagineStampa = (Buffer.from(data, 'base64').toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length;
for (let p = 1; p <= R.pagineStampa; p++) { const x = await cmd('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69, pageRanges: String(p) }); fs.writeFileSync(`${OUT}/stampa-${p}.pdf`, Buffer.from(x.data, 'base64')); }
R.pagineStampaCasi = {};
for (const c of CASI) { await ev(compila(c.input)); await attesa(350); const x = await cmd('Page.printToPDF', { printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 }); R.pagineStampaCasi[c.id] = (Buffer.from(x.data, 'base64').toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length; }
fs.writeFileSync(`${OUT}/rapporto.json`, JSON.stringify(R, null, 2)); console.log(JSON.stringify(R, null, 1)); ch.kill(); process.exit(0);
