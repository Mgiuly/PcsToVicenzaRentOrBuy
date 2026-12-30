(function () {
  var $ = function (id) { return document.getElementById(id); };
  var fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
  var fmt2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  // Centesimi → euro interi. Segno meno tipografico; cifra e valuta non si separano.
  var arr = function (c) { return Math.round(Math.abs(c) / 100); };
  var testoEur = function (c) { return (c < 0 && arr(c) ? '−' : '') + '€' + fmt.format(arr(c)); };
  var eur = function (c) { return '<span class="nw">' + testoEur(c) + '</span>'; };
  // Differenze: sotto i 50 centesimi «€0» sarebbe falso.
  var diff = function (c) { return c !== 0 && arr(c) === 0 ? 'less than €1' : eur(Math.abs(c)); };
  var pct = function (bp) { return String(bp / 100) + '%'; };
  var data = function (iso, opz) { return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso + 'T00:00:00Z')); };
  var I = IPOTESI, toccati = {};

  $('fasce').innerHTML = OHA.fasce.map(function (f) {
    return '<label class="choice"><input type="radio" name="fascia" value="' + f.id + '"> <span>' + f.etichetta + '</span></label>';
  }).join('');
  for (var y = I.durataMinAnni; y <= I.durataMaxAnni; y++)
    $('anni').add(new Option(y + (y === 1 ? ' year' : ' years'), y, y === I.durataPredefinitaAnni, y === I.durataPredefinitaAnni));

  // Accetta «250,000», «250000», «250,000.50» e la forma italiana «250.000», «250.000,50», «1500,50».
  function numero(raw) {
    var s = String(raw).replace(/[\s€]/g, '');
    if (s === '') return null;
    if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^\d+,\d{1,2}$/.test(s)) s = s.replace(',', '.');
    return /^-?\d+(\.\d{1,2})?$/.test(s) ? Number(s) : NaN;
  }
  function campo(id, vuoto, esempio) {
    var el = $(id), v = numero(el.value), msg = '';
    if (v === null) msg = vuoto;
    else if (isNaN(v)) msg = 'Use numbers only, for example ' + esempio + '.';
    else if (v <= 0) msg = vuoto;
    else if (v > 1e9) msg = 'This amount is too large. Check the number of zeros.';
    var mostra = !!msg && (toccati[id] || v !== null);
    el.setAttribute('aria-invalid', mostra ? 'true' : 'false');
    $('e-' + id).hidden = !mostra;
    if ($('e-' + id).textContent !== (mostra ? msg : '')) $('e-' + id).textContent = mostra ? msg : '';
    return msg ? null : v;
  }
  var radio = function (n) { var r = document.querySelector('input[name=' + n + ']:checked'); return r ? r.value : null; };

  var ESITO = {
    1: function (v) { return 'Buying comes out ahead on these numbers, even after an estimated cost of money — by ' + diff(v.contanti) + ' if you pay cash, by ' + diff(v.finanziato) + ' if you finance.'; },
    2: function () { return 'Buying is ahead before the cost of your money — how you pay decides it.'; },
    3: function () { return 'Buying is ahead only before the cost of your money. Once you count what your cash costs you, renting comes out ahead on these numbers.'; },
    4: function () { return 'Renting comes out ahead on these numbers.'; }
  };
  var BREVE = {
    1: 'Buying ahead, even after the cost of money', 2: 'How you pay decides it',
    3: 'Buying ahead only before the cost of money; renting ahead after it', 4: 'Renting ahead'
  };
  var confronto = function (v) { return v === 0 ? 'costs the same as renting' : 'costs ' + diff(v) + (v > 0 ? ' less' : ' more') + ' than renting'; };

  function risultato(r, i, fascia) {
    var a = r.affitto, b = r.acquisto, d = r.denaro, v = r.vantaggio, s = r.sensibilita, h = [];
    var anni = i.anni + '-year', dip = (i.conFamiliari ? 'with' : 'without') + ' dependents';
    var mesiT = r.mesi + ' months';

    h.push('<div class="print-only riepilogo"><strong>Summary, ' + new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(new Date()) + '.</strong> You entered: ' + fascia.etichetta + ', ' + dip +
      ' · ' + anni + ' tour · purchase price €' + fmt2.format(r.prezzo / 100) + ' · typical rent €' + fmt2.format(r.canone / 100) + ' a month.</div>');

    // Esito
    h.push('<p class="kicker">Your ' + anni + ' tour, estimate</p><h2 class="esito">' + ESITO[r.gradino](v) + '</h2>');
    if (r.gradino === 2 || r.gradino === 3) h.push('<p class="sotto">If you pay cash, buying ' + confronto(v.contanti) + '. If you finance, it ' + confronto(v.finanziato) + '.</p>');
    if (r.gradino === 4) h.push('<p class="sotto">' + (v.primaDelDenaro === 0 ? 'Before the cost of money the two cost the same. After it, buying' : 'Buying costs ' + diff(v.primaDelDenaro) + ' more than renting before the cost of money. After it, buying') +
      ' costs ' + diff(v.contanti) + ' more if you pay cash and ' + diff(v.finanziato) + ' more if you finance.</p>');

    // Cifre del tour
    var cifra = function (t, c, cl) { return '<div class="cifra' + (cl || '') + '"><dt>' + t + '</dt><dd>' + eur(c) + '</dd></div>'; };
    h.push('<dl class="cifre">' + cifra('Renting', a.totale, ' affitto') + cifra('Buying, before the cost of money', b.netto) +
      cifra('Buying with cash', d.contanti.netto) + cifra('Buying with a mortgage', d.finanziato.netto) + '</dl>');
    h.push('<p class="sheet-note">Out-of-pocket cost over ' + mesiT + ', after OHA.' +
      (Math.min(b.netto, d.contanti.netto, d.finanziato.netto) < 0 ? ' A minus sign means your OHA as an owner is higher than the costs counted here, if you resell at the price you paid. It is not a guaranteed gain, and before the cost of money it leaves out what your cash or your mortgage costs you.' : '') + '</p>');
    if ([d.contanti.netto, d.finanziato.netto, b.netto].some(function (x) { return x !== a.totale && testoEur(x) === testoEur(a.totale); }))
      h.push('<p class="sheet-note">Two figures look equal because they are rounded to whole euros. The result compares them to the cent.</p>');
    h.push('<p class="sheet-note">' + (a.entroTetto
      ? 'Your rent of ' + eur(r.canone) + ' is within your ' + eur(a.tetto) + ' monthly cap, so OHA covers it. The part of the cap you do not use is not paid to you.'
      : 'Your rent of ' + eur(r.canone) + ' is above your ' + eur(a.tetto) + ' monthly cap: ' + eur(a.costoMensile) + ' a month comes out of your pocket.') +
      ' If your agency fee is not reimbursed, add ' + eur(a.provvigioneSeNonRimborsata) + ' to the cost of renting.</p>');

    // OHA da proprietario
    h.push('<div class="oha"><h2>Your OHA if you buy</h2><p class="grande"><span class="nw oha-mese">' + testoEur(b.ohaMensile) + '</span> a month, ' + eur(b.ohaTotale) + ' over your tour</p><p>' + eur(r.prezzo) + ' divided by ' + REGOLE_OHA.divisoreProprietario + ' is ' + eur(b.affittoEquivalente) + ' a month' +
      (b.ohaAlTetto ? ', paid up to your ' + eur(a.tetto) + ' cap.' : ', within your ' + eur(a.tetto) + ' cap.') + '</p></div>');

    // Pareggio
    h.push('<div class="sezione"><h2>Break-even month</h2><p>' + (!r.pareggio.esiste ? '<strong>No break-even on these numbers.</strong>'
      : r.pareggio.dentroTour ? '<strong>Month ' + r.pareggio.mese + ' of ' + r.mesi + ', before the cost of money.</strong> From that month, buying and reselling at the price you paid costs less than renting.'
      : '<strong>Month ' + fmt.format(r.pareggio.mese) + ', beyond your ' + r.mesi + '-month tour, before the cost of money.</strong>') + '</p>' +
      (r.pareggio.dentroTour && r.gradino === 3 ? '<p>This does not change the result above: once the cost of money is counted, renting is ahead at the end of your tour.</p>' : '') + '</div>');

    // Costruzione delle cifre
    var riga = function (t, sm, x, y, cl) { return '<tr' + (cl ? ' class="strong"' : '') + '><td>' + t + (sm ? '<small>' + sm + '</small>' : '') + '</td><td class="v">' + x + '</td><td class="v">' + y + '</td></tr>'; };
    var due = function (t, sm, c, cl) { return riga(t, sm, eur(c), eur(c), cl); };
    h.push('<div class="sezione"><h2>Where the buying figures come from</h2><div class="tbl-wrap"><table><thead><tr><th scope="col">Item</th><th scope="col" class="v">Cash</th><th scope="col" class="v">Mortgage</th></tr></thead><tbody>' +
      due('Buying costs', pct(I.costiIngressoBp) + ' of the price: taxes, notary (the public official who signs the deed), agency and fees', b.ingresso) +
      due('Running costs', eur(b.proprietaMensile) + ' a month: ' + pct(I.proprietaAnnuaBp) + ' of the price a year for upkeep, condo fees and insurance', b.proprieta) +
      due('Selling costs', pct(I.costiRivenditaBp) + ' of the price, reselling at what you paid', b.rivendita) +
      due('Your OHA as an owner', eur(b.ohaMensile) + ' × ' + mesiT, -b.ohaTotale) +
      due('Before the cost of money', '', b.netto, true) +
      riga('Mortgage interest', 'On ' + eur(d.finanziato.debito) + ' over ' + mesiT, '—', eur(d.finanziato.interessi)) +
      riga('What your cash could earn elsewhere', pct(I.costoCapitaleAnnuoBp) + ' a year on ' + eur(d.contanti.iniziale) + ' (cash) or ' + eur(d.finanziato.iniziale) + ' (down payment and buying costs)', eur(d.contanti.opportunita), eur(d.finanziato.opportunita)) +
      riga('After the cost of money', '', eur(d.contanti.netto), eur(d.finanziato.netto), true) + '</tbody></table></div></div>');

    // Sensibilità
    var rs = function (t, x, base) {
      return '<tr role="row"><th role="rowheader" scope="row">' + t + '</th><td role="cell" class="v" data-l="Before the cost of money">' + eur(x.netto) + '</td><td role="cell" class="v" data-l="With cash">' + eur(x.denaro.contanti.netto) +
        '</td><td role="cell" class="v" data-l="With a mortgage">' + eur(x.denaro.finanziato.netto) + '</td><td role="cell"><div>' + BREVE[x.gradino] + (!base && x.gradino !== r.gradino ? '<br> <span class="cambia">Result changes</span>' : '') + '</div></td></tr>';
    };
    var tab = function (nome, righe) {
      return '<div class="tbl-wrap"><table class="sens" role="table" aria-label="' + nome + '"><thead role="rowgroup"><tr role="row"><th role="columnheader" scope="col">Scenario</th><th role="columnheader" scope="col" class="v">Before the<br>cost of money</th><th role="columnheader" scope="col" class="v">With<br>cash</th><th role="columnheader" scope="col" class="v">With a<br>mortgage</th><th role="columnheader" scope="col">Result</th></tr></thead><tbody role="rowgroup">' + righe + '</tbody></table></div>';
    };
    var base = { netto: b.netto, denaro: d, gradino: r.gradino };
    var tutti = s.ingresso.concat([s.apprezzamento]), cambi = tutti.filter(function (x) { return x.gradino !== r.gradino; }).length;
    h.push('<div class="sezione"><h2>How sensitive is this result?</h2><p>' + (cambi ? 'The result changes in ' + cambi + ' of the ' + tutti.length + ' scenarios below, so treat it as a close call.' : 'The result stays the same in the ' + tutti.length + ' scenarios below.') +
      ' Renting costs ' + eur(a.totale) + ' in all of them.</p>' +
      tab('What if buying costs are lower or higher', rs('Buying costs at ' + pct(I.costiIngressoBp) + ', as above', base, true) + s.ingresso.map(function (x) { return rs('Buying costs at ' + pct(x.bp), x); }).join('')) +
      '<p><strong>What if prices rise ' + pct(I.apprezzamentoAnnuoBp) + ' a year — a scenario, not a forecast</strong></p>' +
      tab('What if prices rise', rs('Resale at ' + eur(s.apprezzamento.valoreRivendita), s.apprezzamento)) + '</div>');

    // Ipotesi
    h.push('<div class="sezione"><h2>Assumptions behind the numbers</h2><ul class="ipotesi">' +
      '<li>All percentages are planning assumptions, not quotes or official rates.</li>' +
      '<li>Mortgage: ' + pct(I.mutuoQuotaBp) + ' of the price at ' + pct(I.mutuoTassoAnnuoBp) + ' fixed over ' + I.mutuoRate / 12 + ' years. Only the interest paid during your tour is counted.</li>' +
      '<li>You buy at the start of your tour and resell at its end, at the price you paid.</li>' +
      '<li>Left out of both sides: the utility allowance and the Move-In Housing Allowance (MIHA). A rental deposit is refundable, so it is not a cost here.</li>' +
      '<li>Figures are shown in whole euros and calculated to the cent.</li></ul></div>');
    return h.join('');
  }

  var ultimo = null, prima = true, timer, mostrati = [];
  function annuncia(t) { clearTimeout(timer); timer = setTimeout(function () { if ($('stato').textContent !== t) $('stato').textContent = t; }, 700); }
  function render() {
    var prezzo = campo('prezzo', 'Enter a purchase price above zero.', '250,000');
    var canone = campo('canone', 'Enter a monthly rent above zero.', '1,500');
    var fasciaId = radio('fascia'), fam = radio('fam'), i, r, html, testo;
    if (prezzo === null || canone === null || !fasciaId || !fam) {
      var elenco = function (v) { return (v.length > 1 ? v.slice(0, -1).join(', ') + ' and ' : '') + v[v.length - 1]; };
      var errato = function (id) { return $(id).getAttribute('aria-invalid') === 'true'; };
      var correggi = [errato('prezzo') && 'the purchase price', errato('canone') && 'the typical rent'].filter(Boolean);
      var manca = [!fasciaId && 'your pay grade', !fam && 'your dependents status', prezzo === null && !errato('prezzo') && 'the purchase price', canone === null && !errato('canone') && 'the typical rent'].filter(Boolean);
      testo = correggi.length ? 'To see the result, correct ' + elenco(correggi) + (manca.length ? ', then add ' + elenco(manca) : '') + '.' : 'To compare renting and buying, add ' + elenco(manca) + '.';
      html = '<p class="invito">' + testo + '</p>';
      prima = true; $('res').classList.remove('reveal'); $('btn-print').hidden = true;
    } else {
      i = { fasciaId: fasciaId, conFamiliari: fam === 'con', anni: Number($('anni').value), prezzo: prezzo, canone: canone };
      r = calcola(i, OHA, IPOTESI, REGOLE_OHA);
      html = risultato(r, i, OHA.fasce.find(function (f) { return f.id === fasciaId; }));
      $('btn-print').hidden = false;
    }
    if (html === ultimo) return;
    var primoAvvio = ultimo === null;
    ultimo = html; $('res').innerHTML = html;
    // Motion kit: le quattro cifre del confronto e l'OHA mensile scorrono dal valore mostrato prima; il valore finale resta testoEur().
    var celle = r ? [].slice.call($('res').querySelectorAll('.cifre dd .nw')).concat([$('res').querySelector('.oha-mese')]) : [];
    var fini = r ? [r.affitto.totale, r.acquisto.netto, r.denaro.contanti.netto, r.denaro.finanziato.netto, r.acquisto.ohaMensile] : [];
    for (var k = 0; k < celle.length && window.GBMotion; k++) (function (k) {
      var da = typeof mostrati[k] === 'number' ? mostrati[k] : 0;
      celle[k].textContent = testoEur(da); mostrati[k] = da;
      GBMotion.animateNumber(celle[k], fini[k], { from: da, format: function (v) { mostrati[k] = v; return testoEur(Math.round(v)); } });
    })(k);
    if (r && prima) { $('res').classList.add('reveal'); prima = false; }
    if (!primoAvvio) annuncia(r ? $('res').querySelector('.esito').textContent : testo);
  }
  $('fonte').innerHTML = 'OHA rates: <a href="https://www.travel.dod.mil/Allowances/Overseas-Housing-Allowance/OHA-Rate-Lookup/" target="_blank" rel="noopener">DTMO OHA Rate Lookup</a>, Vicenza including Longare (' + OHA.localita + '), effective ' + data(OHA.efficacia) + ', checked ' + data(OHA.verifica) + ', exchange rate ' + OHA.cambio +
    '. OHA for owners: <a href="https://www.travel.dod.mil/Support/ALL-FAQs/Article/2906550/overseas-housing-allowance/" target="_blank" rel="noopener">DTMO OHA questions and answers</a>; <a href="https://comptroller.war.gov/Portals/45/Documents/fmr/current/07a/07a_26.pdf" target="_blank" rel="noopener">DoD Financial Management Regulation, Volume 7A, Chapter 26</a>.';

  $('f').addEventListener('input', render);
  $('f').addEventListener('change', render);
  $('f').addEventListener('focusout', function (e) { if (e.target.type === 'text') { toccati[e.target.id] = true; render(); } });
  $('f').addEventListener('submit', function (e) { e.preventDefault(); });
  $('btn-print').addEventListener('click', function () { window.print(); });
  render();

  // Altezza dinamica nell'iframe — stesso protocollo delle utility pubblicate
  (function () {
    if (window.parent === window) return;
    var last = 0;
    var send = function () {
      var height = Math.ceil(document.body.getBoundingClientRect().height);
      if (height && height !== last) { last = height; window.parent.postMessage({ source: 'gb-calcolatore', type: 'height', height: height }, '*'); }
    };
    if ('ResizeObserver' in window) new ResizeObserver(send).observe(document.body);
    window.addEventListener('load', send); send();
  })();
})();
