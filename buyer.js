/* Buyer side: landing, search + map, listing, booking, showings, insights, dashboard */
(function () {
  'use strict';
  const { D, Art, S, UI, V, A, F, I, C, M, after, ticks, FEE, SLOTS, BUYER, SELLER, TXSTEPS, ICON, esc, $, $$, money, kmoney, iso, today, plus, pd, fdate, ftime, ago, uid, avatar, pill, L, hood, mine, sellerName, toast, notify, log, touchLead, setReq, acceptOffer, sellerBusy, buyerBusy, lineChart, barChart, go, render, modal, done, save } = N;

  /* ---------- matching: what the buyer looks at decides what they see next ---------- */
  const TM = { 'first-time': l => l.price < 300000, walkable: l => hood(l.hood).walk >= 75, schools: l => hood(l.hood).schools >= 8.5, waterfront: l => l.hood === 'Lakeshore', character: l => l.year < 1960, 'low-maintenance': l => ['Condo', 'Townhome', 'Loft'].includes(l.type) };
  function score(l) {
    const p = S.profile; let s = (p.types[l.type] || 0) * 1.5 + (p.hoods[l.hood] || 0) * 1.5 + (p.beds[l.beds] || 0);
    if (p.prices.length) { const avg = p.prices.reduce((a, b) => a + b, 0) / p.prices.length; s += Math.max(0, 3 - Math.abs(l.price - avg) / avg * 6); }
    for (const t in p.topics) if (TM[t] && TM[t](l)) s += 2 * p.topics[t];
    return s;
  }
  function why(l) {
    if (!S.personalize) return '';
    const p = S.profile, t = S.follow.find(id => TM[id] && TM[id](l));
    if (t) return 'You follow ' + D.topics.find(x => x.id === t).name.toLowerCase();
    if ((p.hoods[l.hood] || 0) >= 2) return 'You keep looking in ' + l.hood;
    if ((p.types[l.type] || 0) >= 2) return 'Similar to ' + l.type.toLowerCase() + 's you viewed';
    if ((p.beds[l.beds] || 0) >= 2) return 'Matches your ' + l.beds + '-bedroom searches';
    return '';
  }
  const topScore = () => { const a = S.listings.map(score).sort((x, y) => y - x); return a[Math.min(3, a.length - 1)] || 0; };
  const isMatch = l => S.personalize && score(l) >= topScore() && score(l) > 0;
  function ranked() { const a = S.listings.filter(l => l.status === 'Active'); return S.personalize ? a.sort((x, y) => score(y) - score(x)) : a.sort((x, y) => x.listed - y.listed); }
  function bump(o, k, n) { o[k] = (o[k] || 0) + (n || 1); }
  function trackView(l) {
    if (S.role !== 'buyer' || !l) return;
    bump(S.viewed, l.id); const p = S.profile; bump(p.types, l.type); bump(p.hoods, l.hood); bump(p.beds, l.beds); p.prices.push(l.price); if (p.prices.length > 12) p.prices.shift();
    S.vcount = (S.vcount || 0) + 1;
    if (mine(l)) { const st = S.stats[l.id]; if (st) { st.views[st.views.length - 1]++; bump(st.src, 'noREA search'); } const d = S.leads.find(x => x.listing === l.id && x.buyerId === 'maya'); if (!d || d.events[0].text !== 'Viewed the listing') touchLead(l.id, 'Viewed the listing'); }
    save();
  }
  function templateDesc(l) {
    const h = hood(l.hood), f = (l.feats || []).map(x => x.charAt(0).toLowerCase() + x.slice(1));
    const list = f.length > 1 ? f.slice(0, -1).join(', ') + ' and ' + f[f.length - 1] : f[0] || '';
    return `Set in ${l.hood}, this ${l.year ? l.year + ' ' : ''}${l.type.toLowerCase()} offers ${l.beds} bedrooms and ${l.baths} baths across ${Number(l.sqft).toLocaleString()} square feet.` + (list ? ` Highlights include ${list}.` : '') + ` ${h.blurb} Listed directly by the owner on noREA: showings are booked online and there is no agent commission built into the price.`;
  }
  N.templateDesc = templateDesc; N.score = score;
  const title = l => l.name || l.addr;

  function card(l, o) {
    o = o || {}; const sv = S.saved.includes(l.id), w = o.why === false ? '' : why(l);
    const tag = l.status !== 'Active' ? `<span class="ltag dark">${esc(l.status)}</span>` : l.listed <= 4 ? '<span class="ltag">New listing</span>' : '';
    return `<article class="lc${UI.selPin === l.id && o.search ? ' hot' : ''}" data-pin="${l.id}"><a class="lph" href="#listing-${l.id}" aria-label="${esc(title(l))}">${Art.photo(l, 0)}${tag}</a>
      ${S.role === 'buyer' ? `<button class="heart${sv ? ' on' : ''}" data-a="save" data-id="${l.id}" aria-pressed="${sv}" aria-label="${sv ? 'Remove from saved homes' : 'Save this home'}">${ICON.heart}</button>` : ''}
      <div class="lb"><div class="row between nowrap"><div class="lprice">${money(l.price)}</div><div class="facts"><span>${ICON.bed}${l.beds}</span><span>${ICON.bath}${l.baths}</span></div></div>
        <a class="laddr" href="#listing-${l.id}">${esc(title(l))}</a><div class="lmeta">${esc(l.addr)} · ${esc(l.hood)} · ${Number(l.sqft).toLocaleString()} sqft</div>
        ${w ? `<div class="why" style="margin-top:4px">${ICON.spark}${esc(w)}</div>` : ''}
        ${o.by !== false ? `<div class="lby">${avatar(sellerName(l), 'sm')}<span>Listed by ${esc(sellerName(l))} · Owner</span></div>` : ''}</div></article>`;
  }
  N.card = card;
  A.save = el => { const id = el.dataset.id, i = S.saved.indexOf(id), l = L(id); if (i >= 0) S.saved.splice(i, 1); else { S.saved.push(id); log('Saved ' + title(l)); bump(S.profile.types, l.type); if (mine(l)) { S.stats[id] && S.stats[id].saves++; touchLead(id, 'Saved the listing'); } toast('Saved to your dashboard'); } save(); if (N.route().name === 'search') refreshSearch(); else render(); };

  /* ---------- landing (deck slides 5 to 8) ---------- */
  const calcHTML = () => `<section class="calc" aria-labelledby="calc-h"><div class="stack" style="gap:16px"><span class="eyebrow">What the commission costs</span><h2 id="calc-h">On a <span id="calc-pl" class="num">$340,000</span> home, the seller keeps</h2><div class="kept" id="calc-keep">$17,901</div>
      <label>Sale price<input type="range" id="calc-price" min="150000" max="1200000" step="5000" value="340000" data-i="calc"></label>
      <label style="flex-direction:row;align-items:center;gap:12px">Agent commission <select id="calc-rate" data-c="calc"><option value="5">5%</option><option value="5.5" selected>5.5%</option><option value="6">6%</option></select></label></div>
    <div class="stack" style="gap:16px"><div class="cbar"><span>Agent commission</span><i id="calc-b1" style="width:100%"></i><b id="calc-trad">$18,700</b></div><div class="cbar fee"><span>noREA flat fee</span><i id="calc-b2" style="width:4%"></i><b>$799</b></div>
      <p class="small" style="color:#e1d5ff">A commission is usually priced into the asking number. Take it away and a seller can list lower and still come out ahead, which is how a flat fee turns into a more affordable home.</p></div></section>`;
  function updateCalc() { const p = $('#calc-price'); if (!p) return; const price = +p.value, rate = +$('#calc-rate').value, trad = price * rate / 100; $('#calc-pl').textContent = money(price); $('#calc-trad').textContent = money(trad); $('#calc-keep').textContent = money(trad - FEE); $('#calc-b2').style.width = Math.max(1, FEE / trad * 100) + '%'; }
  I.calc = updateCalc; C.calc = updateCalc; after.home = updateCalc;
  const plans = () => `<div class="grid g3">${[['Essential', '$799', ['Listing on noREA and search engines', 'AI listing description', 'Photo editing tools', 'Showing calendar and offer inbox'], true], ['Plus', '$1,299', ['Everything in Essential', 'Buyer demand insights', 'Featured placement for 14 days', 'Priority support'], false], ['Concierge', '$1,999', ['Everything in Plus', 'Attorney contract review', 'Title and closing coordination', 'Professional photo shoot'], false]]
    .map(([n, p, f, pick]) => `<div class="card plan${pick ? ' pick' : ''}"><div class="row between"><h3>${n}</h3>${pick ? '<span class="chiptag">Most sellers</span>' : ''}</div><div class="price">${p}</div><span class="small muted">Flat, paid at closing</span><ul>${f.map(x => `<li>${ICON.check}${x}</li>`).join('')}</ul></div>`).join('')}</div>`;
  const insightCards = (n) => D.articles.slice(0, n).map(a => `<button class="ac" data-a="article" data-id="${a.id}"><span class="ph">${Art.img(a.img, '')}</span><span class="row" style="gap:10px"><span class="kind">${a.kind}</span><span class="label">${a.date} · ${a.mins} min read</span></span><h3>${esc(a.title)}</h3><span class="muted small">${esc(a.blurb)}</span></button>`).join('');
  V.home = () => {
    const seller = S.role === 'seller', feat = ['f88', 'p4410', 'l27'].map(L).filter(Boolean), picks = ranked().slice(0, 3), hoods = D.hoods.slice().sort((a, b) => b.yoy - a.yoy).slice(0, 3), myL = S.listings.filter(mine);
    return `<section class="hero">${Art.img('hero', 'Glass pavilion home with an infinity pool at dusk')}<div class="hero-in">
      <span class="glass">${ICON.tag}Flat $799 to sell. No 5 to 6% commission.</span><h1>Redefining The Modern Home.</h1>
      <p class="lede">${seller ? `Welcome back, ${SELLER.first}. List your home yourself with tools that write the description, edit the photos and run the calendar.` : `Welcome back, ${BUYER.first}. Tour, offer and close directly with the owner, with every party on one platform.`}</p>
      ${seller ? `<div class="row" style="justify-content:center"><a class="btn primary lg" href="#new-listing">${ICON.plus}List a home for $799</a><a class="btn lg" href="#properties">My properties</a></div>`
        : `<form class="hsearch" data-f="hsearch"><input type="search" name="q" id="hq" placeholder="Neighborhood, street or home type" aria-label="Search homes"><select name="beds" id="hbeds" aria-label="Bedrooms"><option value="0">Any beds</option><option value="2">2+ beds</option><option value="3">3+ beds</option><option value="4">4+ beds</option></select><button class="btn primary">${ICON.search}Search</button></form>`}
    </div></section>
    <div class="wrap feature"><div class="grid g3">${feat.map(l => `<a class="pc" href="#listing-${l.id}"><span class="ph">${Art.photo(l, 0)}</span><span class="eyebrow">${esc(l.style)}</span><h3>${esc(l.name)}</h3><span class="meta">${esc(l.hood)}, Ridgemont · ${money(l.price)}</span></a>`).join('')}</div></div>
    <div class="wrap">
      ${seller ? `<section class="secpad"><div class="grid g4"><div class="stat"><div class="top2"><span class="ic">${ICON.building}</span></div><b>${myL.length}</b><span>Your listings</span></div><div class="stat"><div class="top2"><span class="ic o">${ICON.eye}</span></div><b>${myL.reduce((a, l) => a + (S.stats[l.id] ? S.stats[l.id].views.reduce((x, y) => x + y, 0) : 0), 0)}</b><span>Views in 14 days</span></div><div class="stat"><div class="top2"><span class="ic">${ICON.offer}</span></div><b>${S.offers.filter(o => mine(L(o.listing)) && o.status === 'submitted').length}</b><span>Offers waiting on you</span></div><div class="stat"><div class="top2"><span class="ic gr">${ICON.tag}</span></div><b>${money(myL.reduce((a, l) => a + l.price * .055 - FEE, 0))}</b><span>Commission you are not paying</span></div></div></section>`
        : `<section class="sec secpad"><div class="phead"><div class="stack"><span class="eyebrow">${S.personalize ? 'Picked for you' : 'Newest listings'}</span><h2 class="big">Homes worth a closer look</h2><p>${S.personalize ? 'Ranked by the homes, neighborhoods and topics you have looked at. <a href="#insights">See why</a>.' : 'Personalization is off. <a href="#insights">Turn it on</a> to rank homes by your activity.'}</p></div><a class="btn" href="#search">See all ${S.listings.length} homes</a></div><div class="grid g3">${picks.map(l => card(l)).join('')}</div></section>`}
      <section class="secpad"><div class="trend"><div class="collage"><div class="c1">${Art.img('storefront', 'Brick shopfronts under a cherry tree in Old Foundry')}${Art.img('skyline', 'Downtown Ridgemont at dusk')}</div><div class="c2">${Art.img('balconies', 'Planted balconies in Old Foundry')}${Art.img('townhomes', 'New townhomes in Cedar Row')}</div></div>
        <div class="stack" style="gap:18px"><span class="eyebrow">The cultural pulse</span><h2 class="big">Trending Neighborhoods</h2><p class="muted" style="max-width:48ch">Where prices, demand and new listings are moving fastest across Ridgemont, from sales recorded on noREA this year.</p>
          <div>${hoods.map(h => `<a class="trow" href="#insights" data-a="hoodJump" data-h="${esc(h.name)}"><span><b>${esc(h.name)}</b><small>Ridgemont · +${h.yoy}% annual growth</small></span>${ICON.next}</a>`).join('')}</div></div></div></section>
      <section class="secpad">${calcHTML()}</section>
      <section class="sec center secpad"><div class="stack" style="align-items:center;gap:10px"><span class="eyebrow">Knowledge is power</span><h2 class="big">Market Insights</h2></div><div class="grid g3" style="text-align:left;width:100%">${insightCards(3)}</div><a class="btn" href="#insights">All market insights</a></section>
      <section class="sec secpad" style="padding-bottom:84px"><div class="phead"><div class="stack"><span class="eyebrow">Pricing</span><h2 class="big">One flat fee. Buyers pay nothing.</h2></div></div>${plans()}</section>
    </div>`;
  };
  F.hsearch = (f, d) => { UI.filters.q = d.get('q') || ''; UI.filters.beds = +d.get('beds') || 0; if (UI.filters.beds) bump(S.profile.beds, UI.filters.beds); save(); go('search'); };
  A.hoodJump = el => { UI.openHood = el.dataset.h; go('insights'); };

  /* ---------- search + map (deck slide 9) ---------- */
  function filtered() {
    const f = UI.filters, q = f.q.trim().toLowerCase();
    let a = S.listings.filter(l => (!q || (l.addr + ' ' + l.hood + ' ' + l.type + ' ' + (l.name || '')).toLowerCase().includes(q)) && (!f.max || l.price <= f.max) && (!f.beds || l.beds >= f.beds) && (!f.type || l.type === f.type));
    const by = { match: (x, y) => score(y) - score(x), low: (x, y) => x.price - y.price, high: (x, y) => y.price - x.price, new: (x, y) => x.listed - y.listed };
    return a.sort(by[f.sort === 'match' && !S.personalize ? 'new' : f.sort] || by.match);
  }
  const LBL = { 'Old Foundry': [160, 232], 'Cedar Row': [128, 304], 'Marlow Heights': [522, 72], 'Lakeshore': [392, 264], 'Pine Hollow': [524, 472], 'Westbank': [152, 162] };
  function mapHTML(list) {
    const base = `<rect width="600" height="520" fill="#eef0ea"/><ellipse cx="92" cy="58" rx="74" ry="34" fill="#d3e7c9"/><ellipse cx="398" cy="372" rx="58" ry="30" fill="#d3e7c9"/><path d="M26 428q44-40 92-18t58 58q-62 42-122 20z" fill="#d3e7c9"/><ellipse cx="520" cy="486" rx="90" ry="40" fill="#d3e7c9"/>
      <path d="M528 186q62-22 82 22v170q-52 30-92-12q-32-84 10-180z" fill="#b8d6f1"/><path d="M300-10C342 120 256 214 318 320S386 460 350 532" fill="none" stroke="#b8d6f1" stroke-width="22" stroke-linecap="round"/>
      <g fill="none" stroke-linecap="round"><g stroke="#cfd3dc" stroke-width="9"><path d="M0 206C150 190 420 216 600 184"/><path d="M204 0C194 180 216 360 190 520"/></g><g stroke="#fff" stroke-width="6"><path d="M0 206C150 190 420 216 600 184"/><path d="M204 0C194 180 216 360 190 520"/><path d="M0 442L600 402"/><path d="M432 0C442 150 420 330 452 520"/></g>
      <path d="M0 110L210 96M60 0L96 520M0 320L200 306M210 300L420 330M330 120L600 96M440 260L600 250M120 440L140 520M300 420L440 410M520 400L540 520M340 30L430 60" stroke="#fff" stroke-width="3"/></g>`;
    const labels = D.hoods.map(h => `<text class="maplabel" x="${(LBL[h.name] || [h.x, h.y - 44])[0]}" y="${(LBL[h.name] || [h.x, h.y - 44])[1]}" text-anchor="middle" data-a="hoodq" data-h="${esc(h.name)}" tabindex="0" role="button">${esc(h.name)}</text>`).join('');
    const pins = list.map(l => `<g class="pin${isMatch(l) ? ' match' : ''}${UI.selPin === l.id ? ' sel' : ''}" data-a="pin" data-id="${l.id}" transform="translate(${l.x} ${l.y})" tabindex="0" role="button" aria-label="${esc(title(l))}, ${money(l.price)}"><rect x="-27" y="-29" width="54" height="22" rx="11" filter="url(#ps)"/><text y="-14" text-anchor="middle">${kmoney(l.price)}</text><path d="M-5-8L0-1L5-8Z"/></g>`).join('');
    const sel = UI.selPin && L(UI.selPin);
    return `<div style="position:relative"><svg viewBox="0 0 600 520" role="group" aria-label="Map of Ridgemont listings"><defs><filter id="ps" x="-20%" y="-30%" width="140%" height="180%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".15"/></filter></defs>${base}${labels}${pins}</svg>
      <div class="explore"><span class="label">Exploring</span><b>${UI.filters.q ? esc(UI.filters.q) : 'Ridgemont metro'}</b></div></div>
      <div class="maplegend"><span><i></i>Matches your history</span><span>Select a price to preview. Select a neighborhood name to filter.</span></div>
      ${sel ? `<div class="mappop"><div class="th">${Art.photo(sel, 0)}</div><div class="grow"><b class="num">${money(sel.price)}</b><div class="small">${esc(title(sel))}</div><div class="small muted">${sel.beds} bd · ${sel.baths} ba · ${esc(sel.hood)}</div></div><a class="btn primary sm" href="#listing-${sel.id}">View home</a></div>` : ''}`;
  }
  function refreshSearch() { const a = filtered(), r = $('#results'); if (!r) return; r.innerHTML = `<p class="small muted" style="margin-bottom:12px"><b style="color:var(--ink)">${a.length} ${a.length === 1 ? 'home' : 'homes'}</b>${UI.filters.q ? ' for “' + esc(UI.filters.q) + '”' : ' in Ridgemont'}</p><div class="grid g2">${a.map(l => card(l, { search: true })).join('') || '<div class="card">No homes match these filters. Widen the price or clear the search box.</div>'}</div>`; $('#mapbox').innerHTML = mapHTML(a); }
  V.search = () => {
    const f = UI.filters, o = (v, t, cur) => `<option value="${v}"${String(cur) === String(v) ? ' selected' : ''}>${t}</option>`;
    return `<div class="wrap page"><div class="sbar"><label class="sfield" style="letter-spacing:0;text-transform:none">${ICON.search}<input type="search" id="f-q" name="q" value="${esc(f.q)}" placeholder="Cedar Row, loft, Alder Street" aria-label="Search homes" data-i="filter"></label>
        <select class="fsel" id="f-max" name="max" data-c="filter" aria-label="Price">${o(0, 'Price', f.max)}${[250000, 300000, 350000, 450000, 600000].map(v => o(v, 'Up to ' + kmoney(v), f.max)).join('')}</select>
        <select class="fsel" id="f-beds" name="beds" data-c="filter" aria-label="Bedrooms">${o(0, 'Beds and baths', f.beds)}${o(2, '2+ beds', f.beds)}${o(3, '3+ beds', f.beds)}${o(4, '4+ beds', f.beds)}</select>
        <select class="fsel" id="f-type" name="type" data-c="filter" aria-label="Home type">${o('', 'Home type', f.type)}${['House', 'Townhome', 'Condo', 'Loft'].map(v => o(v, v, f.type)).join('')}</select>
        <select class="fsel" id="f-sort" name="sort" data-c="filter" aria-label="Sort">${o('match', 'Best match for me', f.sort)}${o('new', 'Newest', f.sort)}${o('low', 'Price: low to high', f.sort)}${o('high', 'Price: high to low', f.sort)}</select></div>
      <div class="searchgrid"><div id="results"></div><div class="mapbox" id="mapbox"></div></div></div>`;
  };
  after.search = () => {
    refreshSearch();
    $('#results').addEventListener('mouseover', e => { const c = e.target.closest('[data-pin]'); $$('.pin.hot').forEach(p => p.classList.remove('hot')); if (c) { const p = $('.pin[data-id="' + c.dataset.pin + '"]'); if (p) p.classList.add('hot'); } });
    $('#mapbox').addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const el = e.target.closest('[data-a]'); if (el) { e.preventDefault(); A[el.dataset.a](el); } });
  };
  const setFilter = el => { const k = el.name, v = el.value; UI.filters[k] = k === 'max' || k === 'beds' ? +v : v; if (k === 'beds' && +v) bump(S.profile.beds, +v); if (k === 'type' && v) bump(S.profile.types, v); if (k !== 'q') save(); UI.selPin = null; refreshSearch(); };
  I.filter = setFilter; C.filter = setFilter;
  A.pin = el => { UI.selPin = UI.selPin === el.dataset.id ? null : el.dataset.id; refreshSearch(); };
  A.hoodq = el => { const h = el.dataset.h; UI.filters.q = UI.filters.q === h ? '' : h; bump(S.profile.hoods, h); save(); const q = $('#f-q'); if (q) q.value = UI.filters.q; UI.selPin = null; refreshSearch(); };

  /* ---------- listing detail ---------- */
  V.listing = r => {
    const l = L(r.id); if (!l) return `<div class="wrap page"><div class="card stack"><h2>This listing is no longer available</h2><p class="muted">It may have been removed when the demo was reset.</p><a class="btn" href="#search" style="align-self:flex-start">Back to search</a></div></div>`;
    const h = hood(l.hood), n = Art.count(l), g = Math.min(UI.gal, n - 1), seller = S.role === 'seller', sv = S.saved.includes(l.id), comm = l.price * .055;
    const req = S.reqs.find(x => x.listing === l.id && x.buyerId === 'maya' && ['pending', 'confirmed', 'proposed'].includes(x.status)), off = S.offers.find(x => x.listing === l.id && x.buyerId === 'maya' && ['submitted', 'countered', 'accepted'].includes(x.status));
    const st = S.stats[l.id], similar = S.listings.filter(x => x.id !== l.id && x.status === 'Active' && (x.hood === l.hood || x.type === l.type)).slice(0, 3);
    const side = seller ? (mine(l) ? `<div class="card stack"><span class="eyebrow">Your listing</span><div class="lprice">${money(l.price)}</div>${pill(l.status)}<div class="statgrid"><div class="mini"><b>${st ? st.views.reduce((a, b) => a + b, 0) : 0}</b><span>Views, 14 days</span></div><div class="mini"><b>${S.leads.filter(x => x.listing === l.id).length}</b><span>Leads</span></div></div><a class="btn primary" href="#leads" data-a="leadsFor" data-id="${l.id}">Open leads and offers</a><button class="btn" data-a="priceEdit" data-id="${l.id}">Adjust price</button></div>`
        : `<div class="card stack"><div class="lprice">${money(l.price)}</div><p class="note">${ICON.swap}<span>You are signed in as the seller. Switch to Buyer at the top to book a showing or make an offer.</span></p></div>`)
      : `<div class="card stack" style="gap:16px"><div class="row between"><div><div class="lprice" style="font-size:1.9rem">${money(l.price)}</div><span class="small muted">${money(l.price / l.sqft)} per sqft</span></div>${pill(l.status)}</div>
        <p class="note good">${ICON.tag}<span>Sold by the owner for a flat $799. A 5.5% commission on this home would be <b class="num">${money(comm)}</b>.</span></p>
        ${req ? `<p class="note">${ICON.cal}<span>Showing ${fdate(req.date)} at ${ftime(req.time)} ${pill(req.status)} <a href="#schedule">View</a></span></p>` : ''}${off ? `<p class="note">${ICON.offer}<span>Your offer of ${money(off.amount)} ${pill(off.status)} <a href="#activity">View</a></span></p>` : ''}
        ${l.status === 'Active' ? `<a class="btn primary lg block" href="#book-${l.id}">${ICON.cal}Schedule a showing</a>` : `<button class="btn primary lg block" disabled>Showings closed: ${esc(l.status.toLowerCase())}</button>`}
        <button class="btn dark block" data-a="offerOpen" data-id="${l.id}"${l.status !== 'Active' || off ? ' disabled' : ''}>Make an offer</button>
        <div class="row nowrap"><button class="btn grow" data-a="save" data-id="${l.id}" aria-pressed="${sv}">${ICON.heart}${sv ? 'Saved' : 'Save'}</button><button class="btn grow" data-a="askOpen" data-id="${l.id}">${ICON.chat}Ask a question</button></div>
        <div class="who">${avatar(sellerName(l))}<div><span>Seller</span><b>${esc(sellerName(l))}</b><div class="small muted">Owner. Usually replies within 4 hours.</div></div></div></div>`;
    return `<div class="wrap page"><a class="btn sm" href="#${seller ? 'properties' : 'search'}" style="align-self:flex-start">${ICON.back}${seller ? 'My properties' : 'Back to search'}</a>
      <div class="cols"><div class="stack" style="gap:26px">
        <div class="gal"><div class="gmain">${Art.photo(l, g, false)}</div>${n > 1 ? `<div class="gthumbs">${Array.from({ length: n }, (_, i) => `<button data-a="gal" data-i="${i}" aria-pressed="${i === g}" aria-label="Photo ${i + 1} of ${n}">${Art.photo(l, i)}</button>`).join('')}</div>` : ''}</div>
        <div class="stack" style="gap:8px"><span class="eyebrow">${esc(l.style || l.type)}</span><h1>${esc(title(l))}</h1><p class="row muted" style="gap:6px">${ICON.pin}${esc(l.addr)}, ${esc(l.hood)}, Ridgemont</p></div>
        <div class="bigfacts"><div><span class="ic">${ICON.bed}</span><span><b>${l.beds}</b><span>Bedrooms</span></span></div><div><span class="ic">${ICON.bath}</span><span><b>${l.baths}</b><span>Baths</span></span></div><div><span class="ic">${ICON.ruler}</span><span><b>${Number(l.sqft).toLocaleString()}</b><span>Square feet</span></span></div><div><span class="ic">${ICON.home}</span><span><b>${l.year || 'Not given'}</b><span>Year built</span></span></div><div><span class="ic">${ICON.clock}</span><span><b>${l.listed === 0 ? 'Today' : l.listed + ' days'}</b><span>On noREA</span></span></div></div>
        <section class="stack"><h2>About this home</h2><p style="max-width:68ch;white-space:pre-line;color:var(--ink-2)">${esc(l.desc || templateDesc(l))}</p><ul class="feats">${l.feats.map(f => `<li>${ICON.check}${esc(f)}</li>`).join('')}</ul></section>
        <section class="card stack"><div class="row between"><div class="stack" style="gap:6px"><span class="eyebrow">Neighborhood</span><h2>${esc(l.hood)} at a glance</h2></div><span class="tag">Sample data</span></div><p class="muted">${esc(h.blurb)}</p>
          <div class="statgrid"><div class="mini"><b>${kmoney(h.median)}</b><span>Median sale price</span></div><div class="mini"><b>+${h.yoy}%</b><span>Price change, 1 year</span></div><div class="mini"><b>${h.safety}</b><span>Reported incidents per 1,000 residents</span></div><div class="mini"><b>${h.schools} / 10</b><span>Average school rating</span></div><div class="mini"><b>${h.walk}</b><span>Walk score</span></div><div class="mini"><b>${h.commute} min</b><span>Typical commute downtown</span></div></div>
          <a href="#insights" data-a="hoodJump" data-h="${esc(h.name)}" class="small">Full neighborhood profile</a></section>
        <section class="card stack"><h2>Monthly payment estimate</h2><div class="grid g3"><label>Down payment: <span id="pay-dl">10%</span><input type="range" id="pay-down" min="3" max="30" step="1" value="10" data-i="pay" data-price="${l.price}"></label><label>Interest rate (%)<input type="number" id="pay-rate" min="2" max="12" step="0.125" value="6.375" data-i="pay"></label><label>HOA or other monthly fee ($)<input type="number" id="pay-fee" min="0" step="10" value="${['Condo', 'Loft', 'Townhome'].includes(l.type) ? 240 : 0}" data-i="pay"></label></div>
          <div class="row"><div class="lprice" id="pay-out" style="font-size:1.8rem;color:var(--violet)"></div><span class="muted small" id="pay-sub"></span></div><p class="small muted">Principal and interest on a 30-year fixed loan plus the fee you enter. Taxes and insurance are not included. Rates are illustrative.</p></section>
        ${similar.length ? `<section class="stack"><h2>Similar homes</h2><div class="grid g3">${similar.map(x => card(x, { why: false, by: false })).join('')}</div></section>` : ''}
      </div><div class="sticky">${side}</div></div></div>`;
  };
  function updatePay() { const d = $('#pay-down'); if (!d) return; const price = +d.dataset.price, down = +d.value, rate = (+$('#pay-rate').value || 0) / 1200, fee = +$('#pay-fee').value || 0, P = price * (1 - down / 100), pi = rate ? P * rate / (1 - Math.pow(1 + rate, -360)) : P / 360; $('#pay-dl').textContent = down + '% (' + money(price * down / 100) + ')'; $('#pay-out').textContent = money(pi + fee) + ' / mo'; $('#pay-sub').textContent = 'Loan amount ' + money(P); }
  I.pay = updatePay;
  after.listing = r => { updatePay(); if (UI.trackKey !== r.id) { UI.trackKey = r.id; trackView(L(r.id)); } };
  A.gal = el => { UI.gal = +el.dataset.i; render(); };
  A.offerOpen = el => modal('offer', { id: el.dataset.id });
  A.askOpen = el => modal('ask', { id: el.dataset.id });
  M.offer = m => { const l = L(m.id); return `<span class="chiptag">Offer</span><h2>${esc(title(l))}</h2><p class="muted">Listed at ${money(l.price)}. Your offer goes straight to ${esc(sellerName(l))}, the owner.</p><form class="stack" data-f="offer"><input type="hidden" name="id" value="${l.id}">
    <div class="grid g2"><label>Offer amount ($)<input type="number" name="amount" id="of-amount" required min="1000" step="500" value="${l.price}"></label><label>Financing<select name="fin" id="of-fin"><option>Conventional</option><option>FHA</option><option>VA</option><option>Cash</option></select></label>
    <label>Down payment (%)<input type="number" name="down" id="of-down" min="0" max="100" step="0.5" value="10"></label><label>Closing date<input type="date" name="close" id="of-close" required min="${plus(7)}" value="${plus(35)}"></label></div>
    <div class="row">${['Inspection', 'Financing', 'Appraisal'].map(c => `<label class="check"><input type="checkbox" name="cont" value="${c}" id="of-c-${c}"${c !== 'Appraisal' ? ' checked' : ''}>${c} contingency</label>`).join('')}</div>
    <label>Note to the seller (optional)<textarea name="msg" id="of-msg" placeholder="Anything that makes your offer stronger."></textarea></label>
    <div class="row"><button class="btn primary">Send offer</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>`; };
  F.offer = (f, d) => {
    const l = L(d.get('id')), amount = +d.get('amount'); if (!amount) return;
    S.offers.unshift({ id: uid('o'), listing: l.id, buyerId: 'maya', buyer: BUYER.name, amount, fin: d.get('fin'), down: d.get('fin') === 'Cash' ? 100 : +d.get('down'), close: d.get('close'), cont: d.getAll('cont'), msg: d.get('msg') || '', status: 'submitted', by: 'buyer', round: 0, t: Date.now(), hist: [{ t: Date.now(), text: 'Offer of ' + money(amount) + ' submitted' }] });
    log('Submitted an offer of ' + money(amount) + ' on ' + title(l)); touchLead(l.id, 'Submitted an offer of ' + money(amount), 'Offer'); if (mine(l)) notify('seller', 'New offer on ' + l.addr + ': ' + money(amount), 'leads');
    modal(null); save(); toast('Offer sent to ' + sellerName(l)); go('activity');
  };
  M.ask = m => { const l = L(m.id); return `<span class="chiptag">Ask a question</span><h2>Message ${esc(sellerName(l))}</h2><form class="stack" data-f="ask"><input type="hidden" name="id" value="${l.id}"><label>Your question about ${esc(title(l))}<textarea name="q" id="ask-q" required placeholder="Is there anything specific about the floor plan or the systems you would like to know?"></textarea></label><div class="row"><button class="btn primary">Send question</button><button type="button" class="btn" data-a="close">Cancel</button></div></form>`; };
  F.ask = (f, d) => { const l = L(d.get('id')), q = (d.get('q') || '').trim(); if (!q) return; log('Asked a question about ' + title(l)); touchLead(l.id, 'Asked: ' + q, 'Contacted'); if (mine(l)) notify('seller', BUYER.name + ' asked about ' + l.addr, 'leads'); else S.asks = (S.asks || []).concat({ id: l.id, t: Date.now() }); modal(null); save(); toast('Question sent to ' + sellerName(l)); render(); };

  /* ---------- booking (deck slide 10) ---------- */
  V.book = r => {
    const l = L(r.id); if (!l) return V.listing(r);
    if (UI.book.id !== l.id) UI.book = { id: l.id, m: 0, date: plus(1), time: null };
    const b = UI.book, t0 = today(), first = new Date(t0.getFullYear(), t0.getMonth() + b.m, 1), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), lim = pd(plus(45)), step = b.time ? 3 : 2;
    let cells = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(d => `<div class="dow">${d}</div>`).join('') + '<span></span>'.repeat((first.getDay() + 6) % 7);
    for (let d = 1; d <= days; d++) { const dt = new Date(first.getFullYear(), first.getMonth(), d), s = iso(dt), dis = dt <= t0 || dt > lim; cells += `<button data-a="bookDate" data-d="${s}" ${dis ? 'disabled' : ''} aria-pressed="${b.date === s}" class="${S.appts.some(a => a.who === 'buyer' && a.date === s) ? 'has' : ''}" aria-label="${fdate(s, { weekday: 'long', month: 'long', day: 'numeric' })}">${d}</button>`; }
    const slots = SLOTS.map(t => { const sb = sellerBusy(l, b.date, t), bb = buyerBusy(b.date, t), dup = S.reqs.find(x => x.listing === l.id && x.buyerId === 'maya' && x.date === b.date && x.time === t && x.status === 'pending');
      const why = dup ? 'Requested' : bb ? 'Your conflict' : sb ? 'Booked' : b.time === t ? 'Selected' : 'Available';
      return `<button class="slot${bb ? ' conflict' : ''}" data-a="bookTime" data-t="${t}" ${dup || bb || sb ? 'disabled' : ''} aria-pressed="${b.time === t}" title="${bb ? esc('You have: ' + bb.title) : ''}"><b>${ftime(t)}</b><span>${why}</span></button>`; }).join('');
    return `<div class="wrap page"><a class="btn sm" href="#listing-${l.id}" style="align-self:flex-start">${ICON.back}Back to the home</a><div class="book">
      <div class="stack" style="gap:22px"><span class="chiptag">Booking request</span><h1 style="font-size:clamp(2rem,3.6vw,2.8rem)">${esc(title(l))}</h1><p class="muted" style="max-width:46ch">Pick a time that is open on both calendars. ${esc(sellerName(l))} confirms or declines, and the answer shows up on your Showings page as soon as it is given.</p>
        <div class="bphoto">${Art.photo(l, 0, false)}<div><span>Location</span><b>${esc(l.addr)}, ${esc(l.hood)}</b></div></div><div class="who">${avatar(sellerName(l))}<div><span>Seller</span><b>${esc(sellerName(l))}</b></div></div></div>
      <div class="bcard"><div class="row between"><div class="prog">${[1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><span class="label">Step ${step} of 3</span></div><hr class="sep">
        <div class="row between"><h3 style="font-size:1.2rem">Select a date</h3><div class="row" style="gap:4px"><span class="small muted" style="margin-right:6px">${first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span><button class="iconbtn" data-a="bookMonth" data-n="-1" ${b.m <= 0 ? 'disabled' : ''} aria-label="Previous month">${ICON.back}</button><button class="iconbtn" data-a="bookMonth" data-n="1" ${b.m >= 2 ? 'disabled' : ''} aria-label="Next month">${ICON.next}</button></div></div>
        <div class="cal">${cells}</div>
        <h3 style="font-size:1.2rem">Available times · ${fdate(b.date)}</h3><div class="slots">${slots}</div><hr class="sep">
        <form class="stack" data-f="book" style="gap:16px"><div class="summary"><span class="ib">${ICON.cal}</span><span>${b.time ? `Touring <b>${esc(title(l))}</b> on ${fdate(b.date, { month: 'short', day: 'numeric' })} at ${ftime(b.time)}` : 'Choose a time above to continue'}</span></div>
          <div class="grid g2" style="gap:14px"><label>Full name<input type="text" name="name" id="bk-name" value="${esc(BUYER.name)}" autocomplete="name"></label><label>Email address<input type="email" name="email" id="bk-email" value="maya.torres@example.com" autocomplete="email"></label>
          <label>Phone number<input type="tel" name="phone" id="bk-phone" placeholder="+1 (555) 000-0000" autocomplete="tel"></label><label>Reason for tour<select name="reason" id="bk-reason"><option>Ready to buy within 3 months</option><option>Comparing neighborhoods</option><option>First home</option><option>Relocating for work</option></select></label></div>
          <label>Note for the seller (optional)<textarea name="note" id="bk-note" style="min-height:64px"></textarea></label>
          <button class="btn primary lg block" ${b.time ? '' : 'disabled'}>Request showing</button><p class="tiny muted" style="text-align:center">A confirmation request goes to the owner straight away.</p></form></div></div></div>`;
  };
  function keepBookFields() { const o = {}; ['bk-note', 'bk-phone', 'bk-name', 'bk-email'].forEach(id => { const e = $('#' + id); if (e) o[id] = e.value; }); return () => { for (const k in o) { const e = $('#' + k); if (e) e.value = o[k]; } }; }
  A.bookDate = el => { const k = keepBookFields(); UI.book.date = el.dataset.d; UI.book.time = null; render(); k(); };
  A.bookTime = el => { const k = keepBookFields(); UI.book.time = el.dataset.t; render(); k(); };
  A.bookMonth = el => { const k = keepBookFields(); UI.book.m = Math.max(0, Math.min(2, UI.book.m + +el.dataset.n)); render(); k(); };
  F.book = (f, d) => {
    const b = UI.book, l = L(b.id); if (!b.time) return;
    S.reqs.unshift({ id: uid('r'), listing: l.id, buyerId: 'maya', buyer: BUYER.name, date: b.date, time: b.time, status: 'pending', reason: d.get('reason'), note: d.get('note') || '', t: Date.now(), hist: [{ t: Date.now(), text: 'Request sent' }] });
    log('Requested a showing at ' + title(l)); touchLead(l.id, 'Requested a showing for ' + fdate(b.date) + ' at ' + ftime(b.time), 'Showing'); if (mine(l)) notify('seller', BUYER.name + ' requested a showing at ' + l.addr, 'schedule');
    UI.book = {}; UI.req = S.reqs[0].id; save(); toast('Request sent to ' + sellerName(l)); go('schedule');
  };

  /* ---------- showings (deck slide 11) ---------- */
  function agenda(who) {
    const a = S.appts.filter(x => x.who === who && x.kind !== 'block' && x.date >= iso(today())).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time));
    return a.length ? `<ul class="tl">${a.map(x => `<li class="${x.kind === 'showing' ? '' : 'dim'}"><time>${fdate(x.date)} · ${ftime(x.time)}</time><div class="row between nowrap"><span>${esc(x.title)}</span>${x.kind === 'personal' ? `<button class="btn sm soft" data-a="apptDel" data-id="${x.id}" aria-label="Remove ${esc(x.title)}">Remove</button>` : ''}</div></li>`).join('')}</ul>` : '<p class="muted">Nothing scheduled.</p>';
  }
  const apptForm = () => `<form class="stack" data-f="appt"><h3>Block time on your calendar</h3><label>What<input type="text" name="title" id="ap-title" required placeholder="Lender call, school pickup"></label><div class="grid" style="grid-template-columns:1fr 1fr;gap:10px"><label>Date<input type="date" name="date" id="ap-date" required min="${iso(today())}" value="${plus(1)}"></label><label>Time<select name="time" id="ap-time">${SLOTS.map(t => `<option value="${t}">${ftime(t)}</option>`).join('')}</select></label></div><button class="btn">Add to calendar</button><p class="small muted">The other party only sees that the time is taken, never what it is.</p></form>`;
  N.agenda = agenda; N.apptForm = apptForm;
  F.appt = (f, d) => { const who = S.role, t = (d.get('title') || '').trim(); if (!t) return; if (S.appts.some(a => a.who === who && a.date === d.get('date') && a.time === d.get('time'))) return toast('You already have something at that time'); S.appts.push({ id: uid('ap'), who, date: d.get('date'), time: d.get('time'), title: t, kind: 'personal' }); toast('Added. That time is now blocked for showings.'); done(); };
  A.apptDel = el => { S.appts = S.appts.filter(a => a.id !== el.dataset.id); done(); };
  V.schedule = r => S.role === 'seller' ? V.sellerSchedule(r) : buyerSchedule();
  const refId = id => '#NR-' + String(Math.abs([...id].reduce((h, c) => h * 31 + c.charCodeAt(0) | 0, 7)) % 90000 + 10000);
  function buyerSchedule() {
    const reqs = S.reqs.filter(x => x.buyerId === 'maya').sort((a, b) => b.t - a.t), q = reqs.find(x => x.id === UI.req) || reqs[0];
    if (!q) return `<div class="page"><div class="phead"><div class="stack"><span class="eyebrow">Showings</span><h1>Your tours</h1></div></div><div class="empty"><span class="ib">${ICON.cal}</span><h3>No showings yet</h3><p class="muted">Find a home and pick a time on the owner's calendar.</p><a class="btn primary" href="#search">Find a home</a></div></div>`;
    const l = L(q.listing), live = ['pending', 'confirmed', 'proposed'].includes(q.status), head = { pending: 'Request received', confirmed: 'Showing confirmed', proposed: 'New time proposed', declined: 'Request declined', cancelled: 'Request cancelled' }[q.status];
    const steps = q.hist.map(h => `<li><time>${new Date(h.t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time><b>${esc(h.text)}</b></li>`).join('') + (q.status === 'pending' ? `<li class="dim"><time>Expected soon</time><b style="color:var(--ink-3)">Response expected</b><span class="small muted">Owners usually answer within 4 hours.</span></li>` : '');
    return `<div class="page"><div class="phead"><div class="stack"><span class="eyebrow">Showings</span><h1>Your tours</h1><p>Requests update the moment an owner answers. Your calendar and theirs are checked together so nothing double-books.</p></div><a class="btn primary" href="#search">${ICON.plus}Book another showing</a></div>
      <div class="tabs" role="group" aria-label="Showing requests">${reqs.map(x => { const ll = L(x.listing); return ll ? `<button data-a="reqPick" data-id="${x.id}" aria-pressed="${x === q}">${esc(title(ll))} · ${fdate(x.date, { month: 'short', day: 'numeric' })}</button>` : ''; }).join('')}</div>
      <div class="split s11">
        <div class="card tint stack" style="gap:18px"><div class="row nowrap"><span class="ib" style="width:42px;height:42px;border-radius:50%;background:#fff;color:var(--violet);display:grid;place-items:center">${q.status === 'declined' || q.status === 'cancelled' ? ICON.x : ICON.check}</span><div><h3 style="font-size:1.25rem">${head}</h3><span class="small muted">Reference ${refId(q.id)}</span></div></div>
          <ul class="tl">${steps}</ul><div class="who" style="background:#fff">${avatar(sellerName(l))}<div><span>Seller</span><b>${esc(sellerName(l))}</b></div></div></div>
        <div class="card stack" style="gap:16px"><div class="row nowrap"><a href="#listing-${l.id}" class="th" style="width:110px;aspect-ratio:3/2;border-radius:12px;overflow:hidden;flex:none">${Art.photo(l, 0)}</a><div class="grow"><h3>${esc(title(l))}</h3><div class="num small"><b>${fdate(q.date)} at ${ftime(q.time)}</b></div>${pill(q.status)}</div></div>
          ${q.status === 'proposed' ? `<div class="note warn">${ICON.alert}<div><b>${esc(sellerName(l))} proposed ${fdate(q.prop.date)} at ${ftime(q.prop.time)}.</b>${buyerBusy(q.prop.date, q.prop.time) ? ' You have something else then: ' + esc(buyerBusy(q.prop.date, q.prop.time).title) + '.' : ''}<div class="row" style="margin-top:10px"><button class="btn primary sm" data-a="propYes" data-id="${q.id}">Accept new time</button><button class="btn sm" data-a="propNo" data-id="${q.id}">Decline</button></div></div></div>` : ''}
          ${q.status === 'pending' && mine(l) ? `<p class="note">${ICON.swap}<span>This home belongs to the demo seller account. Switch to <b>Seller</b> at the top to confirm, decline or propose another time.</span></p>` : ''}
          ${live ? `<h3 style="font-size:1.2rem">Refine your request</h3><p class="small muted">Add detail so the owner is ready for your visit.</p>
            <div class="tabs" role="group" aria-label="Inquiry type">${['Ask a question', 'Request a callback', 'Bring a partner'].map((t, i) => `<button type="button" data-a="itype" data-t="${i}" aria-pressed="${(UI.itype || 0) === i}">${t}</button>`).join('')}</div>
            <form class="stack" data-f="refine"><input type="hidden" name="id" value="${q.id}"><label>Your message<textarea name="note" id="rf-note" placeholder="Is there anything specific about the floor plan you would like to know?">${esc(q.note)}</textarea></label>
            <div class="row"><button class="btn primary">Update request</button><button type="button" class="btn redline" data-a="reqCancel" data-id="${q.id}">${q.status === 'confirmed' ? 'Cancel showing' : 'Cancel request'}</button></div><p class="small muted row" style="gap:6px">${ICON.shield}Your details go only to the owner of this home.</p></form>` : `<a class="btn" href="#listing-${l.id}" style="align-self:flex-start">View home</a>`}</div></div>
      <div class="grid g2"><div class="card stack"><h3>My calendar</h3>${agenda('buyer')}</div><div class="card">${apptForm()}</div></div></div>`;
  }
  A.reqPick = el => { UI.req = el.dataset.id; render(); };
  A.itype = el => { UI.itype = +el.dataset.t; $$('[data-a="itype"]').forEach(b => b.setAttribute('aria-pressed', b === el)); };
  F.refine = (f, d) => { const q = S.reqs.find(x => x.id === d.get('id')), l = L(q.listing), note = (d.get('note') || '').trim(), kind = ['Question', 'Callback request', 'Bringing a partner'][UI.itype || 0]; q.note = note; q.hist.push({ t: Date.now(), text: kind + ' added' + (note ? ': ' + note : '') }); touchLead(l.id, kind + (note ? ': ' + note : '')); if (mine(l)) notify('seller', BUYER.name + ' updated the request for ' + l.addr, 'schedule'); toast('Request updated'); done(); };
  A.reqCancel = el => { const q = S.reqs.find(x => x.id === el.dataset.id), l = L(q.listing); setReq(q, 'cancelled', 'Cancelled by ' + BUYER.name); if (mine(l)) notify('seller', BUYER.name + ' cancelled the showing at ' + l.addr, 'schedule'); done(); };
  A.propYes = el => { const q = S.reqs.find(x => x.id === el.dataset.id), l = L(q.listing); if (buyerBusy(q.prop.date, q.prop.time)) return toast('That time clashes with your calendar. Remove the other item first or decline.'); q.date = q.prop.date; q.time = q.prop.time; setReq(q, 'confirmed', 'New time accepted by ' + BUYER.name); if (mine(l)) notify('seller', BUYER.name + ' accepted the new time for ' + l.addr, 'schedule'); log('Showing confirmed at ' + title(l)); done(); };
  A.propNo = el => { const q = S.reqs.find(x => x.id === el.dataset.id), l = L(q.listing); setReq(q, 'declined', 'New time declined by ' + BUYER.name); if (mine(l)) notify('seller', BUYER.name + ' declined the new time for ' + l.addr, 'schedule'); done(); };

  /* ---------- insights (deck slides 7 and 8) ---------- */
  const METRIC = { price: ['Median sale price', 'price', v => kmoney(v)], active: ['Homes for sale', 'active', v => Math.round(v).toLocaleString()], dom: ['Days on market', 'dom', v => Math.round(v) + ' d'] };
  V.insights = () => {
    const m = METRIC[UI.metric], p = S.profile, top = o => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]);
    const rows = D.hoods.slice().sort((a, b) => b.yoy - a.yoy).map(h => `<tr class="click" data-a="hoodOpen" data-h="${esc(h.name)}" tabindex="0"><td><div class="row nowrap"><span class="th" style="width:54px;height:40px;border-radius:9px;overflow:hidden;flex:none">${Art.img(h.img, '')}</span><b>${esc(h.name)}</b></div></td><td class="r">${kmoney(h.median)}</td><td class="r"><span class="delta">+${h.yoy}%</span></td><td class="r">${h.dom}</td><td class="r">${h.safety}</td><td class="r">${h.schools}</td><td class="r">${h.walk}</td><td class="r">${h.commute} min</td></tr>` +
      (UI.openHood === h.name ? `<tr><td colspan="8" style="background:var(--violet-soft-2)"><div class="stack"><p>${esc(h.blurb)}</p><div class="statgrid"><div class="mini" style="background:#fff"><b>${h.pop.toLocaleString()}</b><span>Residents</span></div><div class="mini" style="background:#fff"><b>${h.age}</b><span>Median age</span></div><div class="mini" style="background:#fff"><b>${money(h.income)}</b><span>Median household income</span></div><div class="mini" style="background:#fff"><b>${h.owner}%</b><span>Owner-occupied homes</span></div><div class="mini" style="background:#fff"><b>${money(h.ppsf)}</b><span>Median price per sqft</span></div></div><div class="row"><a class="btn primary sm" href="#search" data-a="hoodSearch" data-h="${esc(h.name)}">See homes in ${esc(h.name)}</a><span class="small muted">${S.listings.filter(l => l.hood === h.name && l.status === 'Active').length} active listings</span></div></div></td></tr>` : '')).join('');
    return `<div class="wrap page"><div class="phead"><div class="stack"><span class="eyebrow">Knowledge is power</span><h1 class="big">Market Insights</h1><p>Where Ridgemont prices, supply and neighborhoods are heading. Follow a topic and matching homes move up your results.</p></div><span class="live">Simulated live feed</span></div>
      <div class="grid g4"><div class="stat"><div class="top2"><span class="ic">${ICON.eye}</span></div><b data-live="views">${S.live.views.toLocaleString()}</b><span>Home views today</span></div><div class="stat"><div class="top2"><span class="ic o">${ICON.cal}</span></div><b data-live="showings">${S.live.showings}</b><span>Showings booked today</span></div><div class="stat"><div class="top2"><span class="ic">${ICON.home}</span></div><b data-live="newl">${S.live.newl}</b><span>New listings this week</span></div><div class="stat"><div class="top2"><span class="ic gr">${ICON.chart}</span><span class="delta">+${((D.trend.price[11] / D.trend.price[0] - 1) * 100).toFixed(1)}%</span></div><b>${kmoney(D.trend.price[11])}</b><span>Metro median price</span></div></div>
      <section class="card stack"><div class="row between"><h2>${m[0]}, Ridgemont metro, 2026</h2><div class="tabs" role="group" aria-label="Metric">${Object.keys(METRIC).map(k => `<button data-a="metric" data-m="${k}" aria-pressed="${UI.metric === k}">${METRIC[k][0]}</button>`).join('')}</div></div>${lineChart('trend', D.trend[m[1]], D.months, m[2], m[0] + ' by month')}<span class="tag" style="align-self:flex-start">Sample data</span></section>
      <section class="card stack"><div class="row between"><div class="stack" style="gap:6px"><span class="eyebrow">The cultural pulse</span><h2>Trending neighborhoods</h2></div><span class="tag">Sample data</span></div><p class="muted small">Select a row for the community profile.</p><div class="scroll"><table><thead><tr><th>Neighborhood</th><th class="r">Median price</th><th class="r">1-year change</th><th class="r">Days on market</th><th class="r">Incidents per 1,000</th><th class="r">Schools / 10</th><th class="r">Walk score</th><th class="r">Commute</th></tr></thead><tbody>${rows}</tbody></table></div></section>
      <section class="sec"><div class="phead"><div class="stack"><h2>Articles</h2><p>Follow a topic to see more homes like it.</p></div></div><div class="row">${D.topics.map(t => `<button class="chip" data-a="follow" data-t="${t.id}" aria-pressed="${S.follow.includes(t.id)}">${S.follow.includes(t.id) ? ICON.check : ICON.plus}${esc(t.name)}</button>`).join('')}</div>
        <div class="grid g3">${insightCards(6)}</div></section>
      ${S.role === 'buyer' ? `<section class="card stack"><div class="row between"><h2>What noREA has learned from your activity</h2><label class="check"><input type="checkbox" id="pz" data-c="personalize" ${S.personalize ? 'checked' : ''}>Use my activity to rank homes</label></div>
        <div class="statgrid"><div class="mini"><b>${top(p.types).join(', ') || 'None yet'}</b><span>Home types you view most</span></div><div class="mini"><b>${top(p.hoods).join(', ') || 'None yet'}</b><span>Neighborhoods</span></div><div class="mini"><b>${top(p.beds).map(b => b + ' bd').join(', ') || 'None yet'}</b><span>Bedroom counts</span></div><div class="mini"><b>${p.prices.length ? kmoney(p.prices.reduce((a, b) => a + b, 0) / p.prices.length) : 'None yet'}</b><span>Typical price you look at</span></div></div>
        <p class="small muted">Sellers see these signals only in aggregate (for example, "62% of people viewing this home also look at lofts"). They never see your name unless you contact them.</p><button class="btn sm" data-a="clearProfile" style="align-self:flex-start">Clear my activity history</button></section>` : ''}</div>`;
  };
  A.metric = el => { UI.metric = el.dataset.m; render(); };
  A.hoodOpen = el => { const h = el.dataset.h; UI.openHood = UI.openHood === h ? null : h; if (UI.openHood && S.role === 'buyer') { bump(S.profile.hoods, h); save(); } render(); };
  A.hoodSearch = el => { UI.filters = { q: el.dataset.h, max: 0, beds: 0, type: '', sort: 'match' }; go('search'); };
  A.follow = el => { const t = el.dataset.t, i = S.follow.indexOf(t); if (i >= 0) { S.follow.splice(i, 1); delete S.profile.topics[t]; } else { S.follow.push(t); bump(S.profile.topics, t, 2); toast('Following. Matching homes now rank higher.'); } done(); };
  A.article = el => { const a = D.articles.find(x => x.id === el.dataset.id); bump(S.profile.topics, a.topic, .5); save(); modal('article', { id: a.id }); };
  M.article = m => { const a = D.articles.find(x => x.id === m.id), t = D.topics.find(x => x.id === a.topic), matches = S.listings.filter(l => l.status === 'Active' && TM[a.topic](l)).slice(0, 2);
    return `<div style="border-radius:16px;overflow:hidden;aspect-ratio:21/8">${Art.img(a.img, '')}</div><div class="row" style="gap:10px"><span class="ac"><span class="kind">${a.kind}</span></span><span class="label">${a.date} · ${a.mins} min read</span></div><h2>${esc(a.title)}</h2>${a.body.map(p => `<p style="max-width:66ch;color:var(--ink-2)">${esc(p)}</p>`).join('')}<div class="note">${ICON.home}<span>Homes that fit this topic: ${matches.map(l => `<a href="#listing-${l.id}" data-a="close2" data-to="listing-${l.id}">${esc(title(l))}</a>`).join(', ') || 'none right now'}.</span></div><div class="row"><button class="btn primary" data-a="follow2" data-t="${a.topic}">${S.follow.includes(a.topic) ? 'Following ' : 'Follow '}${esc(t.name.toLowerCase())}</button><button class="btn" data-a="close">Close</button></div>`; };
  A.close2 = el => { modal(null); go(el.dataset.to); };
  A.follow2 = el => { const t = el.dataset.t; if (!S.follow.includes(t)) { S.follow.push(t); bump(S.profile.topics, t, 2); } modal(null); toast('Following. Matching homes now rank higher.'); done(); };
  C.personalize = el => { S.personalize = el.checked; toast(el.checked ? 'Personalized ranking is on' : 'Personalized ranking is off'); done(); };
  A.clearProfile = () => { S.profile = { types: {}, hoods: {}, beds: {}, topics: {}, prices: [] }; S.follow = []; S.viewed = {}; toast('Activity history cleared'); done(); };
  after.insights = () => { const t = $('tbody'); if (t) t.addEventListener('keydown', e => { if (e.key === 'Enter') { const el = e.target.closest('[data-a]'); if (el) A[el.dataset.a](el); } }); };

  /* ---------- buyer dashboard (deck slide 12) ---------- */
  const RANGE = { 7: { v: [3, 5, 2, 6, 9, 4], l: ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Today'] }, 30: { v: [14, 18, 11, 22], l: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'This wk'] }, 365: { v: [12, 9, 15, 21, 30, 26, 18, 24, 40, 52, 47], l: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] } };
  V.activity = () => {
    const offers = S.offers.filter(o => o.buyerId === 'maya'), saved = S.saved.map(L).filter(Boolean), shows = S.reqs.filter(r => r.buyerId === 'maya' && ['pending', 'confirmed', 'proposed'].includes(r.status)), rg = RANGE[UI.range || 7], vc = Object.values(S.viewed).reduce((a, b) => a + b, 0);
    const vals = rg.v.concat([Math.max(1, Math.round(vc / (UI.range === 365 ? 1 : UI.range === 30 ? 2 : 3)) + (S.vcount || 0))]), ctr = offers.find(o => o.status === 'countered' && o.by === 'seller');
    return `<div class="page"><div class="phead"><div class="stack"><span class="eyebrow">Overview</span><h1>Hello, ${BUYER.first}</h1><p>Everything you have done on noREA, and where each thing stands right now.</p></div><div class="tabs" role="group" aria-label="Range">${[[7, '7 days'], [30, '30 days'], [365, '12 months']].map(([k, t]) => `<button data-a="range" data-r="${k}" aria-pressed="${(UI.range || 7) === k}">${t}</button>`).join('')}</div></div>
      <div class="grid g4"><div class="stat"><div class="top2"><span class="ic">${ICON.eye}</span><span class="delta">+18%</span></div><b>${vc}</b><span>Home views</span></div><div class="stat"><div class="top2"><span class="ic o">${ICON.heart}</span></div><b>${saved.length}</b><span>Saved homes</span></div><div class="stat"><div class="top2"><span class="ic">${ICON.cal}</span></div><b>${shows.length}</b><span>Showings booked or pending</span></div><div class="stat"><div class="top2"><span class="ic gr">${ICON.offer}</span></div><b>${offers.filter(o => ['submitted', 'countered', 'accepted'].includes(o.status)).length}</b><span>Active offers</span></div></div>
      <div class="cols"><section class="card stack"><div class="row between"><h3>Engagement</h3><span class="small muted">Homes you viewed</span></div>${barChart('eng', vals, rg.l.slice(-vals.length), 'Homes viewed per period')}</section>
        <section class="card stack">${ctr ? (() => { const l = L(ctr.listing); return `<div class="row between"><span class="chiptag">Action required</span><span class="small muted">${ago(ctr.ct || ctr.t)}</span></div><h3>Counter-offer received</h3><p class="small muted">The owner of <b style="color:var(--ink)">${esc(title(l))}</b> responded with a revised offer of <b class="num" style="color:var(--violet)">${money(ctr.counter)}</b>.</p><div class="row"><a class="btn primary sm" href="#offers" data-a="scrollOffers">Review offer</a></div>`; })() : `<span class="chiptag">All caught up</span><h3>Nothing needs you right now</h3><p class="small muted">Counter-offers and new showing times will appear here.</p>`}
          <hr class="sep"><h3>Recent activity</h3><ul class="tl">${S.log.slice(0, 5).map(x => `<li><time>${ago(x.t)}</time>${esc(x.text)}</li>`).join('')}</ul></section></div>
      <section class="stack" id="offers"><h2>Offers</h2>${offers.map(o => { const l = L(o.listing); if (!l) return ''; const tx = S.txns.find(t => t.offer === o.id);
        return `<article class="card stack"><div class="row nowrap" style="align-items:flex-start"><a href="#listing-${l.id}" class="th" style="width:130px;aspect-ratio:3/2;border-radius:12px;overflow:hidden;flex:none">${Art.photo(l, 0)}</a><div class="grow"><div class="row between"><h3>${esc(title(l))}</h3>${pill(o.status)}</div><div class="num"><b>${money(o.amount)}</b> offered · listed at ${money(l.price)}</div><div class="small muted">${esc(o.fin)}${o.fin !== 'Cash' ? ', ' + o.down + '% down' : ''} · close by ${fdate(o.close)} · ${o.cont.length ? o.cont.join(', ') + ' contingencies' : 'no contingencies'}</div></div></div>
          ${o.status === 'countered' && o.by === 'seller' ? `<div class="note warn">${ICON.alert}<div class="grow"><b>${esc(sellerName(l))} countered at <span class="num">${money(o.counter)}</span>.</b> That is ${money(o.counter - o.amount)} above your offer.
            ${UI.counter === o.id ? `<form class="row" data-f="counterBack" style="margin-top:10px;align-items:flex-end"><input type="hidden" name="id" value="${o.id}"><label class="grow">Your new offer ($)<input type="number" name="amount" id="cb-${o.id}" required step="500" min="1000" value="${Math.round((o.amount + o.counter) / 2 / 500) * 500}"></label><button class="btn primary sm">Send</button><button type="button" class="btn sm" data-a="counterOff">Cancel</button></form>`
            : `<div class="row" style="margin-top:10px"><button class="btn primary sm" data-a="counterYes" data-id="${o.id}">Accept ${money(o.counter)}</button><button class="btn sm" data-a="counterOn" data-id="${o.id}">Counter back</button><button class="btn sm redline" data-a="offerWithdraw" data-id="${o.id}">Withdraw</button></div>`}</div></div>` : ''}
          ${o.status === 'submitted' ? `<div class="row">${mine(l) ? `<span class="note grow">${ICON.swap}<span>This home belongs to the demo seller. Switch to <b>Seller</b> to accept, counter or decline.</span></span>` : '<span class="small muted grow">The owner has been notified. Most answer within a day.</span>'}<button class="btn sm redline" data-a="offerWithdraw" data-id="${o.id}">Withdraw</button></div>` : ''}
          ${tx ? `<div class="stack" style="gap:8px"><h4>Path to closing on ${fdate(tx.close)}</h4><div class="steps">${TXSTEPS.map((s, i) => `<div class="${i < tx.step ? 'done' : i === tx.step ? 'now' : ''}"><small>Step ${i + 1}</small>${s}</div>`).join('')}</div></div><a class="btn sm" href="#marketplace" style="align-self:flex-start">Line up your inspector, lender and title company</a>` : ''}</article>`; }).join('') || '<div class="empty"><span class="ib">' + ICON.offer + '</span><h3>No offers yet</h3><p class="muted">When you send one, it is tracked here.</p></div>'}</section>
      <section class="stack"><h2>My saved properties</h2><div class="grid g3">${saved.map(l => card(l, { why: false, by: false })).join('') || '<div class="empty"><span class="ib">' + ICON.heart + '</span><p class="muted">Select the heart on any home to save it.</p></div>'}</div></section>
      <div class="grid g2"><div class="card stack"><h3>Showings</h3>${shows.map(r => { const l = L(r.listing); return l ? `<div class="row between"><span><b>${esc(title(l))}</b><span class="small muted" style="display:block">${fdate(r.date)} at ${ftime(r.time)}</span></span>${pill(r.status)}</div>` : ''; }).join('') || '<p class="muted">None booked.</p>'}<a class="btn sm" href="#schedule" style="align-self:flex-start">Open showings</a></div>
        <div class="card stack"><h3>Professionals</h3>${S.consults.filter(c => c.role === 'buyer').map(c => { const p = D.pros.find(x => x.id === c.pro); return `<div class="row between"><span><b>${esc(p.firm)}</b><span class="small muted" style="display:block">${esc(p.cat)} consultation</span></span>${pill(c.status)}</div>`; }).join('') || '<p class="muted">No consultations yet.</p>'}<a class="btn sm" href="#marketplace" style="align-self:flex-start">Browse advisors</a></div></div></div>`;
  };
  A.range = el => { UI.range = +el.dataset.r; render(); };
  A.scrollOffers = () => { const o = $('#offers'); if (o) o.scrollIntoView({ behavior: 'smooth' }); };
  A.counterOn = el => { UI.counter = el.dataset.id; render(); };
  A.counterOff = () => { UI.counter = null; render(); };
  A.counterYes = el => { const o = S.offers.find(x => x.id === el.dataset.id), l = L(o.listing); acceptOffer(o, BUYER.name + ' accepted the counter at ' + money(o.counter)); log('Offer accepted on ' + title(l) + ' at ' + money(o.amount)); if (mine(l)) notify('seller', BUYER.name + ' accepted your counter on ' + l.addr, 'properties'); toast('Accepted. ' + title(l) + ' is under contract.'); done(); };
  F.counterBack = (f, d) => { const o = S.offers.find(x => x.id === d.get('id')), l = L(o.listing), amt = +d.get('amount'); if (!amt) return; o.amount = amt; o.status = 'submitted'; o.by = 'buyer'; o.round = (o.round || 0) + 1; o.t = Date.now(); o.hist.push({ t: Date.now(), text: BUYER.name + ' countered at ' + money(amt) }); UI.counter = null; log('Countered at ' + money(amt) + ' on ' + title(l)); if (mine(l)) notify('seller', BUYER.name + ' countered at ' + money(amt) + ' on ' + l.addr, 'leads'); toast('Counter sent'); done(); };
  A.offerWithdraw = el => { const o = S.offers.find(x => x.id === el.dataset.id), l = L(o.listing); o.status = 'withdrawn'; o.hist.push({ t: Date.now(), text: 'Withdrawn by ' + BUYER.name }); if (mine(l)) notify('seller', BUYER.name + ' withdrew the offer on ' + l.addr, 'leads'); log('Withdrew the offer on ' + title(l)); done(); };

  /* ---------- simulated other parties: owners of the other sample listings answer on their own ---------- */
  ticks.push(() => {
    let ch = false; const now = Date.now();
    for (const q of S.reqs) { const l = L(q.listing); if (q.status === 'pending' && q.buyerId === 'maya' && l && !mine(l) && now - q.t > 5000) { setReq(q, 'confirmed', 'Confirmed by ' + l.seller); notify('buyer', 'Showing confirmed: ' + title(l) + ', ' + fdate(q.date) + ' at ' + ftime(q.time), 'schedule'); log('Showing confirmed at ' + title(l)); ch = true; } }
    for (const o of S.offers) { const l = L(o.listing); if (o.status === 'submitted' && o.buyerId === 'maya' && l && !mine(l) && now - o.t > 7000) {
      if (o.amount >= l.price * .98 || (o.round >= 1 && o.amount >= l.price * .95)) { acceptOffer(o, 'Accepted by ' + l.seller); notify('buyer', 'Offer accepted on ' + title(l), 'activity'); log('Offer accepted on ' + title(l)); }
      else { o.status = 'countered'; o.by = 'seller'; o.counter = Math.round((o.amount + l.price) / 2 / 500) * 500; o.ct = now; o.hist.push({ t: now, text: l.seller + ' countered at ' + money(o.counter) }); notify('buyer', 'Counter-offer on ' + title(l) + ': ' + money(o.counter), 'activity'); log('Received a counter-offer on ' + title(l)); }
      ch = true; } }
    if (S.asks && S.asks.length) { const a = S.asks[0]; if (now - a.t > 6000) { const l = L(a.id); S.asks.shift(); if (l) notify('buyer', l.seller + ' replied to your question about ' + title(l), 'listing-' + l.id); ch = true; } }
    if (Math.random() < .5) { S.live.views += 1 + Math.floor(Math.random() * 4); if (Math.random() < .12) S.live.showings++; $$('[data-live]').forEach(el => { el.textContent = S.live[el.dataset.live].toLocaleString(); }); }
    return ch;
  });
})();
