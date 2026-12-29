(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { /* memoria non disponibile */ } } };
  let G = store.get('katia-lang') === 'en' ? 1 : 0;
  const L = (it, en) => G ? en : it, l = a => a[G], img = n => `assets/img/${n}.webp`;
  const euro = n => (G ? '€' : '') + n.toLocaleString(G ? 'en' : 'it', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' }) + (G ? '' : ' €');
  const ICO = {
    luna: '<path d="M30 4a16 16 0 1 0 7 25A15 15 0 0 1 30 4z"/>', sole: '<circle cx="20" cy="20" r="8"/><path d="m20 0 3 9h-6zM20 40l3-9h-6zM0 20l9-3v6zM40 20l-9-3v6zM6 6l8 4-4 4zM34 34l-8-4 4-4zM34 6l-4 8-4-4zM6 34l4-8 4 4z"/>',
    pesce: '<path fill-rule="evenodd" d="M1 20Q13 5 28 17l11-8-4 11 4 11-11-8Q13 35 1 20zm9-3a2 2 0 1 0 .1 0z"/>', torre: '<path d="M20 0 9 12h3v24H5v4h30v-4h-7V12h3zm-3 15h6v7h-6z" fill-rule="evenodd"/>', stella: '<path d="m20 1 5.600 12.500L39 15l-10 9 3 14-12-7-12 7 3-14L1 15l13.400-1.500z"/>'
  };
  const ico = n => `<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">${ICO[n]}</svg>`;
  const day = d => new Date(d + 'T12:00'), iso = d => d.toLocaleDateString('sv'), fmt = d => day(d).toLocaleDateString(G ? 'en-GB' : 'it', { day: 'numeric', month: 'long' });
  const S = { from: '2027-06-12', to: '2027-06-19', a: 2, k: [], board: 'full', room: 'matrimoniale', pack: 'no', car: 0, name: '', note: '' };
  const per = i => `${LISTINO[i][1]}–${LISTINO[i][2]} ${MESI[G][LISTINO[i][0] - 1]}`;
  const opt = (a, b, v) => Array.from({ length: b - a + 1 }, (_, i) => `<option ${i + a === v ? 'selected' : ''}>${i + a}</option>`).join('');
  const dates = () => `<label>${L('Arrivo', 'Arrival')}<input type="date" name="from" min="2027-04-01" max="2027-09-14" value="${S.from}"></label><label>${L('Partenza', 'Departure')}<input type="date" name="to" min="2027-04-02" max="2027-09-15" value="${S.to}"></label>`;

  /* conto del soggiorno secondo il listino */
  function conto() {
    if (!S.from || !S.to) return { err: L('Scegliete arrivo e partenza.', 'Choose arrival and departure.') };
    const N = Math.round((day(S.to) - day(S.from)) / 864e5);
    if (N < 1) return { err: L('La partenza deve essere dopo l’arrivo.', 'Departure must be after arrival.') };
    const nights = [], D = day(S.from);
    for (let i = 0; i < N && i < 200; i++) { const y = D.getFullYear(), m = D.getMonth() + 1, g = D.getDate(), p = LISTINO.find(x => x[0] === m && g >= x[1] && g <= x[2]); nights.push(y === 2027 && p ? { p: p[3], top: p[3] === 94 } : null); D.setDate(g + 1); }
    if (nights.includes(null)) return { err: L('L’hotel ha pubblicato i prezzi dal 1 aprile al 14 settembre 2027. Per altre date chiedete direttamente.', 'The hotel has published prices from 1 April to 14 September 2027. For other dates, please ask.') };
    if (N < 3) return { err: L('Il listino vale da 3 giorni. Per 1 o 2 giorni chiedete il prezzo all’hotel.', 'The price list applies from 3 days. For 1 or 2 days, please ask the hotel.') };
    const cut = S.board === 'half' ? EXTRA.mezza : 0, base = nights.reduce((s, x) => s + x.p - cut, 0), rows = [], notes = [];
    rows.push([`${S.a} ${S.a > 1 ? L('adulti', 'adults') : L('adulto', 'adult')}, ${N} ${L('giorni', 'days')}`, base * S.a]);
    S.k.forEach(e => {
      const n = L('Bambino', 'Child') + ', ' + (e === 0 ? L('meno di 1 anno', 'under 1') : `${e} ${e === 1 ? L('anno', 'year') : L('anni', 'years')}`);
      if (S.a < 2 || e > 8) return rows.push([n, base]);
      if (e < 3) { const hi = nights.some(x => x.top); if (hi) notes.push(L('Dal 7 al 22 agosto la gratuità fino a 2 anni non vale: il prezzo lo dice l’hotel e qui non è compreso.', 'From 7 to 22 August children up to 2 are not free: the hotel will quote it, and it is not included here.')); return rows.push([n, hi ? null : 0]); }
      rows.push([n + (e < 5 ? ' (−70%)' : ' (−50%)'), base * (e < 5 ? .3 : .5)]);
    });
    if (S.a === 1 && !S.k.length) S.room === 'singola' ? rows.push([L('Camera singola', 'Single room'), EXTRA.singola * N]) : rows.push([L('Matrimoniale uso singola (+50%)', 'Double for one (+50%)'), base * .5]);
    if (S.pack === 'beach') rows.push([L('Ombrellone e 2 lettini', 'Umbrella and 2 loungers'), EXTRA.spiaggia * S.a * N]);
    if (S.pack === 'ai') rows.push(['All inclusive', EXTRA.ai * S.a * N]);
    if (S.car) rows.push([L('Parcheggio', 'Parking'), EXTRA.auto * S.car * N]);
    rows.push([L('Tassa di soggiorno', 'Tourist tax'), EXTRA.tassa * Math.min(N, 7) * (S.a + S.k.filter(e => e > 14).length)]);
    if (S.k.length) notes.push(L('Gli sconti per i bambini valgono con 2 adulti in camera e si concordano in base al periodo.', 'Child discounts apply with 2 adults in the room and are agreed according to the period.'));
    return { N, rows, notes: [...new Set(notes)], tot: rows.reduce((s, r) => s + (r[1] || 0), 0) };
  }
  const messaggio = c => [L('Buongiorno,', 'Hello,'), L('vorrei un preventivo per l’Hotel Katia.', 'I would like a quote for Hotel Katia.'), '',
    `${L('Arrivo', 'Arrival')}: ${S.from ? fmt(S.from) + ' 2027' : '-'}`, `${L('Partenza', 'Departure')}: ${S.to ? fmt(S.to) + ' 2027' : '-'}`,
    `${L('Adulti', 'Adults')}: ${S.a}${S.k.length ? `, ${L('bambini', 'children')}: ${S.k.map(e => e + ' ' + L('anni', 'y')).join(', ')}` : ''}`,
    `${S.board === 'full' ? L('Pensione completa', 'Full board') : L('Mezza pensione', 'Half board')}, ${L('camera', 'room')}: ${S.room === 'singola' ? L('singola', 'single') : l(CAMERE.find(x => x[0] === S.room)[1]).toLowerCase()}`,
    S.pack === 'ai' ? L('Con pacchetto all inclusive', 'With all inclusive package') : S.pack === 'beach' ? L('Con pacchetto spiaggia', 'With beach package') : '', S.car ? `${L('Auto da parcheggiare', 'Cars to park')}: ${S.car}` : '',
    c.tot ? `${L('Totale indicato dal sito', 'Total shown on the site')}: ${euro(c.tot)}` : '', S.note, '', S.name].filter((x, i, a) => x || (x === '' && a[i - 1])).join('\n').trim();

  /* ---------- pagine ---------- */
  const NAV = [['camere', 'Camere', 'Rooms'], ['cucina', 'Cucina', 'Food'], ['spiaggia', 'Mare e servizi', 'Beach and services'], ['cesenatico', 'Cesenatico', 'Cesenatico'], ['contatti', 'Contatti', 'Contact']];
  const gal = A => `<div class="gal">${A.map(([n, a, b, c]) => `<button type="button" data-z="${n}" data-t="${L(a, b)}"><img src="${img(n)}" alt="${c ? L(a, b) : ''}" loading="lazy">${c ? '' : `<span>${L(a, b)}</span>`}</button>`).join('')}</div>`;
  const head = (c, h, p, i, a) => `<section class="ph ${c}"><div><h1>${h}</h1><p class="lead">${p}</p></div><img src="${img(i)}" alt="${a}"></section>`;
  const P = {
    '': () => `<section class="hero"><div class="h-t"><h1>${L('Cinquant’anni di estati a Cesenatico', 'Fifty years of summers in Cesenatico')}</h1><p>${L('Tre stelle nel verde, a pochi passi dal mare, dal centro e da viale Carducci. Colazione, pranzo e cena li prepariamo noi.', 'Three stars among the trees, a few steps from the sea, the centre and viale Carducci. We take care of breakfast, lunch and dinner.')}</p></div>
      <nav class="fleet" aria-label="${L('Le vele dell’hotel', 'The hotel’s sails')}">${VELE.map(([r, n, c, i, f], k) => `<a class="boat ${c}" href="#/${r}" style="--h:${[80, 92, 99, 88, 78][k]}%;--d:${-k * 1.7}s"><span class="sail"><img src="${img(f)}" alt=""><i>${ico(i)}</i></span><span class="hull">${l(n)}</span></a>`).join('')}</nav>
      <form class="quick" data-f><p>${L('Quanto costa la vostra settimana?', 'What will your week cost?')}</p>${dates()}<label class="s">${L('Adulti', 'Adults')}<select name="a">${opt(1, 6, S.a)}</select></label><button class="btn">${L('Calcola il prezzo', 'Get the price')}</button></form></section>
      <section class="band casa"><div><h2>${L('Un’accoglienza romagnola, sincera', 'A warm Romagna welcome')}</h2><p class="lead">${L('L’Hotel Katia sta in una zona tranquilla, con un cortile fiorito e una terrazza all’ombra. Al mare si va a piedi o con le nostre biciclette.', 'Hotel Katia is in a quiet area, with a courtyard full of flowers and a shady terrace. Walk to the sea, or take one of our bicycles.')}</p>
        <dl class="facts"><div><dt>${L('Pensione completa', 'Full board')}</dt><dd>${L('con acqua ai pasti', 'water included with meals')}</dd></div><div><dt>${L('Biciclette', 'Bicycles')}</dt><dd>${L('gratis per gli ospiti', 'free for guests')}</dd></div><div><dt>Wi-Fi</dt><dd>${L('in fibra, in camera e ovunque', 'fibre, in rooms and everywhere')}</dd></div><div><dt>${L('Energia pulita', 'Clean energy')}</dt><dd>${L('pannelli solari e fotovoltaici', 'solar thermal and photovoltaic panels')}</dd></div></dl></div><img src="${img('giardino')}" alt="${L('Il cortile dell’hotel con gerani, ombrellone e scala blu', 'The hotel courtyard with geraniums, umbrella and blue stairs')}" loading="lazy"></section>
      ${stagione()}
      <section class="band off"><div><h2>9 Colli 2027</h2><p>${L('Per chi corre e per chi fa il tifo: colazione rinforzata prima della gara, pensione completa e acqua ai pasti.', 'For riders and their fans: a bigger breakfast before the race, full board and water with meals.')}</p><ul><li>${L('2 giorni, per adulto', '2 days, per adult')}<b>${euro(140)}</b></li><li>${L('3 giorni, per adulto', '3 days, per adult')}<b>${euro(200)}</b></li></ul></div><div><h2>${L('Prenota prima', 'Book early')}</h2><p>${L('Prenotando almeno 20 giorni prima si ha uno sconto. Quanto, ve lo dice l’hotel al telefono. Le offerte non si sommano.', 'Book at least 20 days ahead for a discount. Call the hotel to find out how much. Offers cannot be combined.')}</p><a class="btn" href="tel:${HOTEL.celh}">${L('Chiama', 'Call')} ${HOTEL.cel}</a></div></section>
      <section class="motto"><p>${L('L’eleganza non è farsi notare, ma farsi ricordare.', 'Elegance is not about being noticed, but about being remembered.')}</p><img src="${img('vele')}" alt="" loading="lazy"></section>`,
    camere: () => head('o', L('Camere fresche, vicino al mare', 'Cool rooms near the sea'), L('Aria condizionata, bagno con finestra e, in quasi tutte, un balcone.', 'Air conditioning, a bathroom with a window and, in almost all of them, a balcony.'), 'balcone', L('Camera matrimoniale con balcone', 'Double room with balcony')) +
      `<section class="band three">${CAMERE.map(([k, n, d, f, p]) => `<article class="room"><button class="z" type="button" data-z="${f}" data-t="${l(n)}"><img src="${img(f)}" alt="${L('Apri la foto', 'Open photo')}: ${l(n)}"></button><h3>${l(n)}</h3><p>${l(d)}</p><p class="pr">${l(p)}</p><button class="btn" type="button" data-room="${k}">${L('Calcola il prezzo', 'Get the price')}<span class="vh">: ${l(n)}</span></button></article>`).join('')}</section>
      <section class="band dot"><h2>${L('In ogni camera', 'In the rooms')}</h2><ul>${DOTAZIONI.map(x => `<li>${l(x)}</li>`).join('')}</ul></section>
      <section class="band"><h2>${L('Guardatele bene', 'Take a closer look')}</h2>${gal([['letti-rossi', 'Matrimoniale', 'Double'], ['matrimoniale2', 'Armadio e scrivania', 'Wardrobe and desk'], ['bagno', 'Bagno con doccia', 'Bathroom with shower'], ['vista', 'Dal balcone', 'From the balcony']])}</section>`,
    cucina: () => head('r', L('A tavola, come in Romagna', 'At the table, Romagna style'), L('Carne o pesce, si sceglie dal menù. La sala è ampia, rinnovata e climatizzata.', 'Meat or fish, you choose from the menu. The dining room is large, renovated and air conditioned.'), 'griglia', L('Spiedini e scampi alla griglia', 'Grilled skewers and langoustines')) +
      `<section class="band tav">${TAVOLA.map(([f, n, d]) => `<article><img src="${img(f)}" alt=""><h3>${l(n)}</h3><p>${l(d)}</p></article>`).join('')}</section>
      <section class="band dot"><h2>${L('Dalla nostra cucina', 'From our kitchen')}</h2>${gal(PIATTI)}</section>
      <section class="band duo"><div><h2>${L('La sala', 'The dining room')}</h2><p class="lead">${L('Pensione completa con acqua inclusa. Con la mezza pensione il prezzo scende di 6 € al giorno a persona.', 'Full board with water included. Half board takes €6 a day off the price per person.')}</p><p style="margin-top:1.2rem"><a class="btn" href="#/prezzi">${L('Calcola il prezzo', 'Get the price')}</a></p></div><img src="${img('sala')}" alt="${L('Sala ristorante dell’Hotel Katia', 'Hotel Katia dining room')}" loading="lazy"></section>`,
    spiaggia: () => head('o', L('Al mare in bici, a pranzo in hotel', 'Cycle to the sea, back for lunch'), L('Tre bagni convenzionati, biciclette gratis e un cortile dove non fare niente.', 'Three partner beach clubs, free bicycles and a courtyard for doing nothing at all.'), 'spiaggia', L('Ombrelloni gialli e lettini in riva al mare', 'Yellow umbrellas and loungers by the sea')) +
      `<section class="band serv">${SERVIZI.map(([n, A]) => `<div><h2>${l(n)}</h2><ul>${A.map(x => `<li>${l(x)}</li>`).join('')}</ul></div>`).join('')}</section>
      <section class="band dot duo"><div><h2>All inclusive, ${euro(13)}</h2><p class="lead">${L('Al giorno per adulto, da 3 giorni. Comprende bevande ai pasti, ombrellone, due lettini e aria condizionata.', 'A day per adult, from 3 days. It covers drinks with meals, umbrella, two loungers and air conditioning.')}</p><p style="margin-top:1.2rem"><button class="btn" type="button" data-pack="ai">${L('Aggiungi al preventivo', 'Add to my quote')}</button></p></div><img src="${img('bici')}" alt="${L('Due biciclette sotto i pini', 'Two bicycles under the pines')}" style="object-position:50% 78%" loading="lazy"></section>
      <section class="band"><h2>${L('L’hotel in foto', 'The hotel in pictures')}</h2>${gal([['terrazza', 'Terrazza', 'Terrace'], ['cortile', 'Cortile', 'Courtyard'], ['ingresso', 'Ingresso', 'Entrance'], ['reception', 'Reception', 'Reception'], ['pingpong', 'Ping-pong', 'Table tennis'], ['giochi', 'Saletta giochi', 'Games room'], ['bimbi', 'Angolo dei bimbi', 'Children’s corner'], ['esterno', 'L’hotel dal giardino', 'The hotel from the garden']])}</section>`,
    cesenatico: () => head('r', L('Il porto con le vele dipinte', 'The harbour with painted sails'), L('I pescatori riconoscevano la barca di casa dal colore della vela. Quelle barche sono ancora qui, nel canale.', 'Fishing families recognised their own boat by the colour of its sail. Those boats are still here, in the canal.'), 'canale', L('Il porto canale di Cesenatico dall’alto', 'Cesenatico canal harbour from above')) +
      `<section class="band duo"><div><h2>Porto Canale</h2><p class="lead">${L('Lo ridisegnò Leonardo da Vinci. Era il porto dei pescatori, oggi ci si passeggia tra negozi, ristoranti e le barche d’epoca del Museo della Marineria.', 'Leonardo da Vinci redesigned it. Once the fishermen’s harbour, today it is a place to stroll among shops, restaurants and the historic boats of the Maritime Museum.')}</p></div><img src="${img('storica')}" alt="${L('Barche a vela nel porto canale, foto storica', 'Sailing boats in the canal harbour, historic photo')}" loading="lazy"></section>
      <section class="band duo rev"><div><h2>Giardini al Mare</h2><p class="lead">${L('Subito dietro la spiaggia: piste ciclabili, fontane, panchine e giochi per i bambini, lontano dal rumore della sera.', 'Right behind the beach: cycle paths, fountains, benches and playgrounds, away from the evening noise.')}</p></div><img src="${img('giardini-mare')}" alt="${L('Fontane nei Giardini al Mare', 'Fountains in the Giardini al Mare')}" loading="lazy"></section>
      <section class="band dot"><h2>${L('Dal mattino a notte', 'From morning to night')}</h2>${gal([['costa', 'La spiaggia', 'The beach'], ['porto', 'Il porto di giorno', 'The harbour by day'], ['ponte', 'Il ponte colorato', 'The colourful bridge'], ['porto-sera', 'Il porto al tramonto', 'The harbour at sunset'], ['tramonto', 'Il mare la sera', 'The sea at dusk'], ['fuochi', 'Fuochi sul mare', 'Fireworks by the sea'], ['piadina2', 'La piadina', 'Making piadina'], ['bici', 'In bici sotto i pini', 'Cycling under the pines']])}</section>`,
    prezzi: () => `<section class="calc"><form id="calc" data-f novalidate><h1>${L('Il vostro soggiorno, il prezzo subito', 'Your stay, priced right away')}</h1>${dates()}<label>${L('Adulti', 'Adults')}<select name="a">${opt(1, 6, S.a)}</select></label><label>${L('Bambini', 'Children')}<select name="kn">${opt(0, 4, S.k.length)}</select></label>
        <div id="kids" class="w4"></div>
        ${seg('board', L('Pasti', 'Meals'), [['full', L('Pensione completa', 'Full board')], ['half', L('Mezza pensione', 'Half board')]])}
        ${seg('room', L('Camera', 'Room'), CAMERE.map(x => [x[0], x[0] === 'singola' ? L('Singola', 'Single') : l(x[1])]))}
        ${seg('pack', L('Spiaggia', 'Beach'), [['no', L('Senza', 'None')], ['beach', L('Ombrellone, + 8 €', 'Umbrella, + €8')], ['ai', L('All inclusive, + 13 €', 'All inclusive, + €13')]])}
        <label class="w2">${L('Auto da parcheggiare', 'Cars to park')}<select name="car">${opt(0, 3, S.car)}</select></label><label class="w2">${L('Il vostro nome', 'Your name')}<input name="name" autocomplete="name"></label>
        <label class="w4">${L('Altro da dire all’hotel', 'Anything else for the hotel')}<textarea name="note" rows="2"></textarea></label></form>
      <div class="sum" id="sum" aria-live="polite"></div></section>${stagione()}
      <section class="band rules"><div><h2>${L('Bambini', 'Children')}</h2><p>${L('In camera con almeno 2 adulti. Da concordare in base al periodo.', 'In a room with at least 2 adults. To be agreed according to the period.')}</p><ul><li>${L('0–2 anni, non dal 7 al 22 agosto', '0–2 years, not 7–22 August')}<b>${L('gratis', 'free')}</b></li><li>${L('3–4 anni', '3–4 years')}<b>−70%</b></li><li>${L('5–8 anni', '5–8 years')}<b>−50%</b></li></ul></div>
        <div><h2>${L('Supplementi', 'Extras')}</h2><ul><li>${L('Singola, al giorno', 'Single room, per day')}<b>+ ${euro(13)}</b></li><li>${L('Matrimoniale uso singola', 'Double for single use')}<b>+ 50%</b></li><li>${L('Mezza pensione, al giorno', 'Half board, per day')}<b>− ${euro(6)}</b></li><li>${L('Parcheggio, al giorno', 'Parking, per day')}<b>${euro(3)}</b></li><li>${L('Parcheggio per 1 o 2 giorni', 'Parking for 1 or 2 days')}<b>${euro(5)}</b></li></ul></div>
        <div><h2>${L('Da sapere', 'Good to know')}</h2><p>${L('I prezzi sono a persona al giorno in pensione completa, con acqua ai pasti e aria condizionata, per almeno 3 giorni. La tassa di soggiorno è di 2 € al giorno sopra i 14 anni, per 7 giorni al massimo.', 'Prices are per person per day on full board, with water at meals and air conditioning, for at least 3 days. Tourist tax is €2 a day over the age of 14, for 7 days at most.')}</p></div></section>`,
    contatti: () => head('o', L('Vi aspettiamo in viale Milano', 'Find us in viale Milano'), `${HOTEL.addr}<br><a href="https://www.openstreetmap.org/search?query=viale%20Milano%2033%2C%20Cesenatico" rel="noopener">${L('Apri la mappa', 'Open the map')}</a>`, 'ingresso', L('L’ingresso dell’hotel', 'The hotel entrance')) +
      `<section class="band three"><div><h2>${L('Telefono', 'Telephone')}</h2><p class="lead"><a href="tel:${HOTEL.telh}">${HOTEL.tel}</a><br><a href="tel:${HOTEL.celh}">${HOTEL.cel}</a></p></div><div><h2>Email</h2><p class="lead"><a href="mailto:${HOTEL.mail}" style="overflow-wrap:anywhere">${HOTEL.mail}</a></p></div><div><h2>${L('Preventivo', 'Quote')}</h2><p class="lead">${L('Scegliete le date: il prezzo appare subito.', 'Choose your dates and see the price right away.')}</p><p style="margin-top:.9rem"><a class="btn" href="#/prezzi">${L('Calcola il prezzo', 'Get the price')}</a></p></div></section>`
  };
  function seg(n, t, A) { return `<fieldset class="w4"><legend>${t}</legend><div class="seg">${A.map(([v, x]) => `<label><input type="radio" name="${n}" value="${v}" ${S[n] === v ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`; }
  function stagione() {
    return `<section class="band stag"><div class="st-h"><h2>${L('La stagione 2027', 'The 2027 season')}</h2><p>${L('Prezzo al giorno a persona, in pensione completa. Toccate una vela per calcolare 7 giorni in quel periodo.', 'Price per person per day, full board. Tap a sail to price 7 days in that period.')}</p></div><div class="bars">${LISTINO.map((x, i) => `<button type="button" data-per="${i}" style="--p:${x[3]}"><b>${euro(x[3])}</b><span></span><small>${per(i)}</small></button>`).join('')}</div></section>`;
  }

  /* ---------- preventivo ---------- */
  function kids() { const k = $('#kids'); if (k) k.innerHTML = S.k.map((e, i) => `<label>${L('Età', 'Age')} ${i + 1}<select data-k="${i}">${opt(0, 17, e)}</select></label>`).join(''); }
  function sum() {
    const o = $('#sum'); if (!o) return; const c = conto(), m = messaggio(c);
    o.innerHTML = `<h2>${c.err ? L('Manca qualcosa', 'Not quite there') : L('Totale indicativo', 'Estimated total')}</h2>${c.err ? `<p class="lead">${c.err}</p>` : `<p class="tot">${euro(c.tot)}</p><dl>${c.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b === null ? L('da chiedere', 'on request') : b ? euro(b) : L('gratis', 'free')}</dd></div>`).join('')}</dl>`}
      <p class="n">${c.err ? '' : (c.notes.join(' ') + ' ').trimStart() + L('Conferma e disponibilità le dà l’hotel. ', 'The hotel confirms price and availability. ')}</p><div class="acts"><a class="btn" id="mail">${L('Prepara l’email', 'Prepare the email')}</a><button class="btn g" type="button" id="copy">${L('Copia il testo', 'Copy the text')}</button><a class="btn g" href="tel:${HOTEL.telh}">${L('Chiama', 'Call')}</a></div><p class="n" id="done" role="status"></p>`;
    $('#mail').href = `mailto:${HOTEL.mail}?subject=${encodeURIComponent(L('Richiesta di preventivo', 'Quote request'))}&body=${encodeURIComponent(m)}`;
    $('#copy').onclick = async () => { try { await navigator.clipboard.writeText(m); $('#done').textContent = L('Testo copiato.', 'Text copied.'); } catch { $('#done').textContent = m; } };
  }
  document.addEventListener('input', e => {
    const f = e.target.closest('[data-f]'); if (!f) return; const t = e.target;
    if (t.dataset.k) S.k[+t.dataset.k] = +t.value;
    else if (t.name === 'kn') { const n = +t.value; S.k = Array.from({ length: n }, (_, i) => S.k[i] ?? 6); kids(); }
    else S[t.name] = ['a', 'car'].includes(t.name) ? +t.value : t.value;
    if (t.name === 'from' && S.from && S.to <= S.from) { const d = day(S.from); d.setDate(d.getDate() + 7); S.to = iso(d) > '2027-09-15' ? '2027-09-15' : iso(d); f.elements.to.value = S.to; }
    if (t.name === 'a' && S.a > 1 && S.room === 'singola') { S.room = 'matrimoniale'; const r = $('[name=room][value=matrimoniale]'); if (r) r.checked = true; }
    if (t.name === 'room' && S.room === 'singola' && S.a > 1) { S.a = 1; f.elements.a.value = 1; }
    sum();
  });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.classList.contains('quick')) location.hash = '#/prezzi'; });

  /* ---------- clic ---------- */
  let Z = [], z = 0; const lb = $('#lb');
  const foto = n => { z = (n + Z.length) % Z.length; $('img', lb).src = img(Z[z].dataset.z); $('img', lb).alt = $('p', lb).textContent = Z[z].dataset.t; };
  const vai = r => { if (location.hash === '#/' + r) { draw(); } else location.hash = '#/' + r; };
  document.addEventListener('click', e => {
    const t = e.target.closest('button,a'); if (!t) return;
    if (t.id === 'lang') { G = 1 - G; store.set('katia-lang', G ? 'en' : 'it'); draw(1); $('#lang').focus(); }
    if (t.id === 'burger') { const o = $('#top').classList.toggle('open'); t.setAttribute('aria-expanded', o); }
    if (t.id === 'skip') { e.preventDefault(); $('#main').focus(); }
    if (t.dataset.room) { S.room = t.dataset.room; if (S.room === 'singola') { S.a = 1; S.k = []; } else if (S.a < 2) S.a = 2; vai('prezzi'); }
    if (t.dataset.pack) { S.pack = t.dataset.pack; vai('prezzi'); }
    if (t.dataset.per) { const x = LISTINO[t.dataset.per], p = n => String(n).padStart(2, '0'), d = day(`2027-${p(x[0])}-${p(x[1])}`); S.from = iso(d); d.setDate(d.getDate() + 7); S.to = iso(d); vai('prezzi'); }
    if (t.dataset.z) { Z = $$('[data-z]', t.closest('section')); lb.innerHTML = `<img alt=""><div><button data-s="-1">${L('Indietro', 'Back')}</button><p role="status"></p><button data-s="1">${L('Avanti', 'Next')}</button><button data-s="0">${L('Chiudi', 'Close')}</button></div>`; foto(Z.indexOf(t)); lb.showModal(); }
    if (t.dataset.s) +t.dataset.s ? foto(z + +t.dataset.s) : lb.close();
  });
  lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', e => { if (e.key === 'ArrowRight') foto(z + 1); if (e.key === 'ArrowLeft') foto(z - 1); });

  function draw(stay) {
    const r = location.hash.replace(/^#\/?/, ''), k = P[r] ? r : '', y = scrollY;
    document.documentElement.lang = G ? 'en' : 'it';
    $('#skip').textContent = L('Vai al contenuto', 'Skip to content');
    $('#top').className = '';
    $('#top').innerHTML = `<div class="bar"><a class="logo" href="#/" aria-label="Hotel Katia, ${L('inizio', 'home')}"><svg viewBox="0 0 40 46" aria-hidden="true"><path fill="#bf371d" d="M2 16Q17 9 32 0q6 23 8 43-20 3-40 2Q3 30 2 16z"/><path fill="#fff" d="M12 20l6-3 1 9 7-12 6-2-8 12 11 14h-7l-8-10 1 11h-6z"/></svg><span>Hotel Katia<small>${L('tre stelle a Cesenatico', 'three stars in Cesenatico')}</small></span></a>
      <nav aria-label="Menu">${NAV.map(([a, b, c]) => `<a href="#/${a}" ${a === k ? 'aria-current="page"' : ''}>${L(b, c)}</a>`).join('')}</nav><button class="lang" id="lang" type="button" lang="${G ? 'it' : 'en'}">${G ? 'Italiano' : 'English'}</button><a class="btn" href="#/prezzi">${L('Preventivo', 'Get a quote')}</a><button class="burger" id="burger" type="button" aria-expanded="false">Menu</button></div>`;
    $('#main').innerHTML = P[k]();
    $('#foot').innerHTML = `<div><h2>${L('Ci vediamo al mare', 'See you by the sea')}</h2><a class="btn" href="#/prezzi">${L('Calcola il prezzo', 'Get the price')}</a></div><div><a class="big" href="tel:${HOTEL.telh}">${HOTEL.tel}</a><a class="big" href="tel:${HOTEL.celh}">${HOTEL.cel}</a><a href="mailto:${HOTEL.mail}">${HOTEL.mail}</a></div><p>Hotel Katia<br>${HOTEL.addr.replace(', ', '<br>')}</p><small>Denisilvia snc, P. IVA ${HOTEL.piva}. CIN ${HOTEL.cin}. ${L('Bozza di design, non è il sito ufficiale dell’hotel. Le foto delle barche in mare, della spiaggia e delle biciclette sono generate; alcune foto dell’hotel sono state migliorate nella nitidezza.', 'Design draft, not the hotel’s official website. The photos of boats at sea, the beach and the bicycles are generated; some hotel photos have been sharpened.')}</small>`;
    document.title = (k ? (k === 'prezzi' ? L('Prezzi 2027', 'Prices 2027') : L(...NAV.find(x => x[0] === k).slice(1))) + ', ' : '') + 'Hotel Katia' + (k ? '' : ', Cesenatico');
    const f = $('#calc'); if (f) { f.elements.name.value = S.name; f.elements.note.value = S.note; kids(); sum(); }
    scrollTo({ top: stay ? y : 0, behavior: 'instant' });
  }
  addEventListener('hashchange', () => { if (lb.open) lb.close(); draw(); $('#main').focus({ preventScroll: true }); });
  draw();
})();
