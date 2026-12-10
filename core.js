/* noREA prototype: state, helpers, router and shell. Views live in buyer.js, shared.js and seller.js. */
window.N = (function () {
  'use strict';
  const D = window.NOREA, Art = window.NoreaArt;
  const KEY = 'norea-demo-v2', FEE = 799, SLOTS = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00'];
  const BUYER = { id: 'maya', name: 'Maya Torres', first: 'Maya' }, SELLER = { id: 'me', name: 'Daniel Okafor', first: 'Daniel' };
  const STAGES = ['New', 'Contacted', 'Showing', 'Offer', 'Closed'], TXSTEPS = ['Offer accepted', 'Inspection', 'Appraisal', 'Financing', 'Title and closing'];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const kmoney = n => n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : '$' + Math.round(n / 1000) + 'k';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const plus = n => { const d = today(); d.setDate(d.getDate() + n); return iso(d); };
  const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fdate = (s, o) => pd(s).toLocaleDateString('en-US', o || { weekday: 'short', month: 'short', day: 'numeric' });
  const ftime = t => { let [h, m] = t.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return h + ':' + pad(m) + ' ' + ap; };
  const ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' hr ago'; const d = Math.floor(s / 86400); return d + (d === 1 ? ' day ago' : ' days ago'); };
  const uid = p => p + Math.random().toString(36).slice(2, 8);
  const initials = n => n.replace(/ and /g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  const avatar = (n, cls) => `<span class="av${cls ? ' ' + cls : ''}" aria-hidden="true">${esc(initials(n))}</span>`, hexav = avatar;
  const ICON = {
    heart: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20Z"/></svg>',
    bell: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15ZM10 20a2 2 0 0 0 4 0"/></svg>',
    search: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    plus: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    cal: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/></svg>',
    spark: '<svg class="i" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8ZM19 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z"/></svg>',
    back: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>',
    next: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 6l6 6-6 6"/></svg>',
    home: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4Z"/></svg>',
    grid: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>',
    offer: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16v12H4zM8 7V5h8v2M4 12h16"/></svg>',
    brief: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="7" width="17" height="12" rx="2"/><path d="M9 7V5h6v2M3.5 12.5h17"/></svg>',
    chat: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5h14v10H10l-4 4v-4H5Z"/></svg>',
    help: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M9.7 9.5a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .8-1 1.5v.4M12 16.5v.1"/></svg>',
    building: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 20V6l7-3v17M12 9h7v11M8 8v.1M8 12v.1M8 16v.1M15.5 13v.1M15.5 16.5v.1M3 20h18"/></svg>',
    users: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3.2"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6M15.5 6.2a3 3 0 0 1 0 5.6M17.5 14.6c1.5.6 2.6 2 3 4.4"/></svg>',
    ticket: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4Z"/><path d="M14 7v10" stroke-dasharray="2 2"/></svg>',
    chart: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/></svg>',
    check: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    bed: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18v-8M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 11.5v.1"/></svg>',
    bath: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5ZM6 12V6a2 2 0 0 1 4 0M7 19l-1 2M17 19l1 2"/></svg>',
    ruler: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16 16 4l4 4L8 20ZM8 12l2 2M11 9l2 2M14 6l2 2"/></svg>',
    pin: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/></svg>',
    upload: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V5M8 9l4-4 4 4M5 15v4h14v-4"/></svg>',
    file: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7Z"/><path d="M14 3v4h4M10 13h5M10 16.5h5"/></svg>',
    shield: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6Z"/><path d="M9 12l2 2 4-4"/></svg>',
    clock: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4.5l3 1.8"/></svg>',
    alert: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4 21 19H3ZM12 10v4M12 16.8v.1"/></svg>',
    bank: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9 12 4l9 5M5 10v7M9.5 10v7M14.5 10v7M19 10v7M3 20h18"/></svg>',
    tag: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4h7.5L20 12.5 12.5 20 4 11.5Z"/><circle cx="8.5" cy="8.5" r="1.3"/></svg>',
    eye: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/></svg>',
    send: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 20 4l-5 16-3-7Z"/></svg>',
    share: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="12" r="2.3"/><circle cx="17.5" cy="6" r="2.3"/><circle cx="17.5" cy="18" r="2.3"/><path d="M8 11l7.5-4M8 13l7.5 4"/></svg>',
    filter: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    map: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6Z"/><path d="M9 4v14M15 6v14"/></svg>',
    gear: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/></svg>',
    wand: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20 15 9M14 4v3M20 10h-3M17.5 6.5l1.5-1.5M13 11l-2-2"/></svg>',
    logout: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/></svg>',
    swap: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h12l-3-3M17 17H5l3 3"/></svg>',
    image: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4 3.5 3-2.5 4 3.5"/></svg>',
    dot3: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/></svg>',
    star: '<svg class="i" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6Z"/></svg>'
  };
  const STATUS = { pending: ['Awaiting seller', 'warn'], confirmed: ['Confirmed', 'good'], declined: ['Declined', 'bad'], proposed: ['New time proposed', 'info'], cancelled: ['Cancelled', ''],
    submitted: ['Awaiting response', 'info'], countered: ['Countered', 'warn'], accepted: ['Accepted', 'good'], withdrawn: ['Withdrawn', ''],
    Open: ['Open', 'info'], 'In progress': ['In progress', 'warn'], Escalated: ['Escalated', 'bad'], Resolved: ['Resolved', 'good'], Active: ['Active', 'good'], Sold: ['Sold', 'good'], 'Under contract': ['Under contract', 'warn'], Requested: ['Requested', 'warn'], Confirmed: ['Confirmed', 'good'] };
  const pill = (s, label) => { const d = STATUS[s] || [s, '']; return `<span class="pill ${d[1]}">${esc(label || d[0])}</span>`; };
  const ic = (k) => ICON[k] || '';

  const S = {}, UI = { modal: null, bell: false, last: null, dirty: false, busy: false, filters: { q: '', max: 0, beds: 0, type: '', sort: 'match' }, selPin: null, gal: 0, book: {}, mcat: 'All', ticket: {}, metric: 'price', openHood: null, lead: null, leadListing: null, week: 0, propose: null, counter: null };
  const V = {}, A = {}, F = {}, I = {}, C = {}, M = {}, after = {}, ticks = [];

  function seed() {
    const now = Date.now(), H = 3600e3, Dd = 86400e3, h1 = (t, text) => ({ t: now - t * H, text });
    return {
      v: 1, role: 'buyer', personalize: true,
      listings: D.listings.map(l => Object.assign({}, l, { feats: l.feats.slice() })),
      saved: ['l27', 'm12'], viewed: { a214: 2, l27: 3, m12: 2, q56: 1 }, follow: ['first-time', 'walkable'],
      profile: { types: { House: 3, Condo: 1, Loft: 1 }, hoods: { 'Cedar Row': 2, 'Old Foundry': 2, Lakeshore: 1 }, beds: { 2: 3, 3: 3 }, topics: { 'first-time': 1, walkable: 1 }, prices: [342000, 268500, 199000, 279000] },
      reqs: [
        { id: 'r1', listing: 's731', buyerId: 'maya', buyer: BUYER.name, date: plus(3), time: '15:00', status: 'confirmed', reason: 'Ready to buy within 3 months', note: '', t: now - 26 * H, hist: [h1(26, 'Request sent'), h1(25, 'Confirmed by Greg and Alana Whitcombe')] },
        { id: 'r2', listing: 'a214', buyerId: 'maya', buyer: BUYER.name, date: plus(4), time: '16:30', status: 'pending', reason: 'Ready to buy within 3 months', note: 'Could we also see the garage?', t: now - 2 * H, hist: [h1(2, 'Request sent')] },
        { id: 'r3', listing: 'f88', buyerId: 'x3', buyer: 'Samir Rahman', date: plus(2), time: '15:00', status: 'pending', reason: 'Relocating for work', note: 'In town for two days only.', t: now - 5 * H, hist: [h1(5, 'Request sent')] },
        { id: 'r4', listing: 'a214', buyerId: 'x2', buyer: 'Tom and Erin Kowalczyk', date: plus(3), time: '10:30', status: 'confirmed', reason: 'First home', note: '', t: now - 30 * H, hist: [h1(30, 'Request sent'), h1(29, 'Confirmed by ' + SELLER.name)] }
      ],
      appts: [
        { id: 'ap1', who: 'buyer', date: plus(2), time: '10:30', title: 'Lender pre-approval call', kind: 'personal' },
        { id: 'ap2', who: 'buyer', date: plus(3), time: '15:00', title: 'Showing: 731 Sycamore Avenue', kind: 'showing', req: 'r1' },
        { id: 'ap3', who: 'buyer', date: plus(5), time: '13:30', title: 'Dentist', kind: 'personal' },
        { id: 'ap4', who: 'seller', date: plus(2), time: '15:00', title: 'Closing prep call with title company', kind: 'personal' },
        { id: 'ap5', who: 'seller', date: plus(3), time: '10:30', title: 'Showing: 214 Alder Street (Tom and Erin Kowalczyk)', kind: 'showing', req: 'r4' },
        { id: 'ap6', who: 'seller', date: plus(4), time: '12:00', title: 'Contractor walkthrough', kind: 'personal' }
      ],
      offers: [
        { id: 'o1', listing: 'm12', buyerId: 'maya', buyer: BUYER.name, amount: 194000, fin: 'Conventional', down: 10, close: plus(38), cont: ['Inspection', 'Financing'], msg: '', status: 'countered', counter: 197500, by: 'seller', t: now - 20 * H, ct: now - 3 * H, hist: [h1(20, 'Offer of $194,000 submitted'), h1(3, 'Theo Marchetti countered at $197,500')] },
        { id: 'o2', listing: 'a214', buyerId: 'x1', buyer: 'Hannah Weiss', amount: 335000, fin: 'Conventional', down: 20, close: plus(43), cont: ['Inspection'], msg: 'Pre-approved, flexible on closing date.', status: 'submitted', t: now - 9 * H, hist: [h1(9, 'Offer of $335,000 submitted')] },
        { id: 'o4', listing: 'a214', buyerId: 'x4', buyer: 'Noor and Finn Aaltonen', amount: 339500, fin: 'FHA', down: 3.5, close: plus(50), cont: ['Inspection', 'Financing', 'Appraisal'], msg: 'We love the porch. First home for us.', status: 'submitted', t: now - 4 * H, hist: [h1(4, 'Offer of $339,500 submitted')] },
        { id: 'o3', listing: 'f88', buyerId: 'x5', buyer: 'Ibrahim Sesay', amount: 262000, fin: 'Cash', down: 100, close: plus(21), cont: [], msg: 'Cash, no contingencies, can close in three weeks.', status: 'submitted', t: now - 28 * H, hist: [h1(28, 'Offer of $262,000 submitted')] },
        { id: 'o5', listing: 'h1907', buyerId: 'x6', buyer: 'Rosa Castellano', amount: 409000, fin: 'Conventional', down: 15, close: plus(24), cont: ['Inspection', 'Financing', 'Appraisal'], msg: '', status: 'accepted', t: now - 12 * Dd, hist: [{ t: now - 12 * Dd, text: 'Offer of $409,000 submitted' }, { t: now - 11 * Dd, text: 'Accepted by ' + SELLER.name }] }
      ],
      txns: [{ id: 't1', listing: 'h1907', offer: 'o5', buyerId: 'x6', buyer: 'Rosa Castellano', amount: 409000, step: 2, close: plus(24) }],
      leads: [
        { id: 'l1', listing: 'a214', buyerId: 'x1', name: 'Hannah Weiss', stage: 'Offer', last: now - 9 * H, events: [h1(9, 'Submitted an offer of $335,000'), h1(50, 'Toured the home'), h1(96, 'Saved the listing')], notes: [h1(48, 'Asked about the age of the roof. Sent the 2022 invoice.')] },
        { id: 'l2', listing: 'a214', buyerId: 'x2', name: 'Tom and Erin Kowalczyk', stage: 'Showing', last: now - 29 * H, events: [h1(29, 'Showing confirmed for ' + fdate(plus(3))), h1(40, 'Viewed the listing 5 times')], notes: [] },
        { id: 'l3', listing: 'a214', buyerId: 'x4', name: 'Noor and Finn Aaltonen', stage: 'Offer', last: now - 4 * H, events: [h1(4, 'Submitted an offer of $339,500'), h1(72, 'Toured the home')], notes: [] },
        { id: 'l4', listing: 'a214', buyerId: 'maya', name: BUYER.name, stage: 'Showing', last: now - 2 * H, events: [h1(2, 'Requested a showing for ' + fdate(plus(4))), h1(20, 'Viewed the listing twice')], notes: [] },
        { id: 'l5', listing: 'f88', buyerId: 'x3', name: 'Samir Rahman', stage: 'Showing', last: now - 5 * H, events: [h1(5, 'Requested a showing for ' + fdate(plus(2))), h1(8, 'Viewed the listing 4 times')], notes: [] },
        { id: 'l6', listing: 'f88', buyerId: 'x7', name: 'Devon Pruitt', stage: 'New', last: now - 14 * H, events: [h1(14, 'Saved the listing'), h1(15, 'Arrived from a Google search for "2 bedroom loft Ridgemont"')], notes: [] },
        { id: 'l7', listing: 'f88', buyerId: 'x8', name: 'Lucia Marchand', stage: 'Contacted', last: now - 22 * H, events: [h1(22, 'Asked: is the parking space covered?')], notes: [h1(21, 'Replied: covered, space 14. She wants to tour next weekend.')] },
        { id: 'l8', listing: 'f88', buyerId: 'x5', name: 'Ibrahim Sesay', stage: 'Offer', last: now - 28 * H, events: [h1(28, 'Submitted a cash offer of $262,000')], notes: [] },
        { id: 'l9', listing: 'h1907', buyerId: 'x6', name: 'Rosa Castellano', stage: 'Offer', last: now - 11 * Dd, events: [{ t: now - 11 * Dd, text: 'Offer accepted at $409,000' }], notes: [] }
      ],
      stats: {
        a214: { views: [9, 12, 8, 14, 17, 11, 13, 19, 22, 16, 18, 24, 21, 27], src: { 'Google search': 96, 'noREA search': 74, 'Map': 41, 'Shared link': 20 }, saves: 18 },
        f88: { views: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 31, 44, 38, 29], src: { 'Google search': 58, 'noREA search': 49, 'Map': 22, 'Shared link': 13 }, saves: 11 },
        h1907: { views: [14, 12, 11, 9, 8, 7, 6, 6, 5, 4, 4, 3, 3, 2], src: { 'Google search': 39, 'noREA search': 31, 'Map': 15, 'Shared link': 9 }, saves: 26 }
      },
      tickets: [
        { id: 'TK-1042', role: 'buyer', subject: 'Lender has not sent the loan estimate', cat: 'Dispute', party: 'Keystone and Vale Mortgage', pri: 'High', status: 'In progress', t: now - 30 * H, msgs: [{ from: 'you', name: BUYER.name, text: 'I applied five days ago and still have no loan estimate. My showing is this week.', t: now - 30 * H }, { from: 'agent', name: 'Aisha, noREA support', text: 'Thanks, Maya. Lenders must send the estimate within three business days of a complete application. I have contacted Keystone and Vale and asked for it today.', t: now - 28 * H }, { from: 'sys', text: 'Keystone and Vale Mortgage received a conduct warning (1 of 3).', t: now - 28 * H }] },
        { id: 'TK-1038', role: 'buyer', subject: 'Cannot upload my pre-approval letter', cat: 'Technical', party: '', pri: 'Low', status: 'Resolved', t: now - 5 * Dd, msgs: [{ from: 'you', name: BUYER.name, text: 'The upload button does nothing on my phone.', t: now - 5 * Dd }, { from: 'agent', name: 'Leo, noREA IT', text: 'We found a file-size bug on mobile and fixed it. Please try again.', t: now - 5 * Dd + H }, { from: 'you', name: BUYER.name, text: 'Works now, thank you.', t: now - 5 * Dd + 2 * H }] },
        { id: 'TK-1045', role: 'seller', subject: 'Handyman did not show up before a showing', cat: 'Dispute', party: 'QuickFix Handyman', pri: 'High', status: 'Escalated', t: now - 50 * H, msgs: [{ from: 'you', name: SELLER.name, text: 'QuickFix confirmed a 9am repair on the porch rail and never came. The showing went ahead with the rail loose.', t: now - 50 * H }, { from: 'agent', name: 'Aisha, noREA support', text: 'I am sorry, Daniel. This is the third verified complaint against this provider, so I have escalated it to Trust and Safety.', t: now - 48 * H }, { from: 'sys', text: 'QuickFix Handyman reached 3 of 3 conduct strikes and was removed from noREA.', t: now - 44 * H }] },
        { id: 'TK-1040', role: 'seller', subject: 'Photo order resets after saving', cat: 'Technical', party: '', pri: 'Medium', status: 'Open', t: now - 20 * H, msgs: [{ from: 'you', name: SELLER.name, text: 'When I set a new cover photo on 88 Foundry Lane it goes back to the old one.', t: now - 20 * H }] }
      ],
      conduct: [{ name: 'QuickFix Handyman', strikes: 3 }, { name: 'Keystone and Vale Mortgage', strikes: 1 }],
      consults: [], tkn: 1046, draft: null, live: { views: 1284, showings: 37, newl: 23 },
      notes: [
        { id: 'n1', role: 'buyer', text: 'Counter-offer on 12 Mill Race Walk #2B: $197,500', route: 'activity', t: now - 3 * H, read: false },
        { id: 'n2', role: 'buyer', text: 'Showing confirmed: 731 Sycamore Avenue', route: 'schedule', t: now - 25 * H, read: true },
        { id: 'n3', role: 'seller', text: 'Maya Torres requested a showing at 214 Alder Street', route: 'schedule', t: now - 2 * H, read: false },
        { id: 'n4', role: 'seller', text: 'New offer on 214 Alder Street: $339,500', route: 'leads', t: now - 4 * H, read: false },
        { id: 'n5', role: 'seller', text: 'Samir Rahman requested a showing at 88 Foundry Lane #4C', route: 'schedule', t: now - 5 * H, read: false }
      ],
      log: [h1(2, 'Requested a showing at 214 Alder Street'), h1(3, 'Received a counter-offer on 12 Mill Race Walk #2B'), h1(20, 'Submitted an offer on 12 Mill Race Walk #2B'), h1(25, 'Showing confirmed at 731 Sycamore Avenue'), h1(27, 'Saved 27 Lakeshore Terrace'), h1(30, 'Opened a support ticket about a loan estimate')]
    };
  }
  function load() { let d = null; try { d = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { } for (const k in S) delete S[k]; Object.assign(S, d && d.v === 1 ? d : seed()); }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { try { const c = JSON.parse(JSON.stringify(S)); c.listings.forEach(l => delete l.photos); if (c.draft) c.draft.photos = []; localStorage.setItem(KEY, JSON.stringify(c)); } catch (e2) { } }
  }

  const L = id => S.listings.find(l => l.id === id);
  const hood = n => D.hoods.find(h => h.name === n) || D.hoods[0];
  const mine = l => l && l.seller === 'me';
  const sellerName = l => mine(l) ? SELLER.name : l.seller;
  const me = () => S.role === 'seller' ? SELLER : BUYER;
  function toast(text) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = text; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 4200); }
  function notify(role, text, route) { S.notes.unshift({ id: uid('n'), role, text, route, t: Date.now(), read: false }); if (role === S.role) toast(text); }
  function log(text) { S.log.unshift({ t: Date.now(), text }); }
  function touchLead(lid, text, stage) {
    const l = L(lid); if (!mine(l)) return;
    let d = S.leads.find(x => x.listing === lid && x.buyerId === 'maya');
    if (!d) { d = { id: uid('ld'), listing: lid, buyerId: 'maya', name: BUYER.name, stage: 'New', events: [], notes: [] }; S.leads.push(d); }
    d.events.unshift({ t: Date.now(), text }); d.last = Date.now();
    if (stage && STAGES.indexOf(stage) > STAGES.indexOf(d.stage)) d.stage = stage;
  }
  function setReq(r, status, text) {
    r.status = status; r.hist.push({ t: Date.now(), text }); S.appts = S.appts.filter(a => a.req !== r.id);
    if (status === 'confirmed') {
      const l = L(r.listing);
      if (r.buyerId === 'maya') S.appts.push({ id: uid('ap'), who: 'buyer', date: r.date, time: r.time, title: 'Showing: ' + l.addr, kind: 'showing', req: r.id });
      if (mine(l)) S.appts.push({ id: uid('ap'), who: 'seller', date: r.date, time: r.time, title: 'Showing: ' + l.addr + ' (' + r.buyer + ')', kind: 'showing', req: r.id });
    }
  }
  function acceptOffer(o, text) {
    const t = Date.now(), l = L(o.listing);
    if (o.status === 'countered' && o.counter) o.amount = o.counter;
    o.status = 'accepted'; o.hist.push({ t, text }); l.status = 'Under contract';
    for (const x of S.offers) if (x.listing === o.listing && x !== o && (x.status === 'submitted' || x.status === 'countered')) { x.status = 'declined'; x.hist.push({ t, text: 'The seller accepted another offer' }); if (x.buyerId === 'maya') notify('buyer', 'Your offer on ' + l.addr + ' was not accepted', 'activity'); }
    S.txns.push({ id: uid('t'), listing: o.listing, offer: o.id, buyerId: o.buyerId, buyer: o.buyer, amount: o.amount, step: 1, close: o.close });
  }
  function hashStr(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
  /* Who is busy when: this is what keeps the two calendars in sync */
  function sellerBusy(l, date, time) { if (mine(l)) return S.appts.find(a => a.who === 'seller' && a.date === date && a.time === time) || null; return hashStr(l.id + date + time) % 5 === 0 ? { title: 'Seller unavailable' } : null; }
  function buyerBusy(date, time) { return S.appts.find(a => a.who === 'buyer' && a.date === date && a.time === time) || null; }

  /* charts: one series each, so identity never depends on color */
  const charts = {};
  function lineChart(id, vals, labels, fmt, title) {
    const W = 720, Hh = 250, ml = 58, mr = 62, mt = 14, mb = 28, lo = Math.min(...vals), hi = Math.max(...vals), padv = (hi - lo) * .15 || 1, y0 = lo - padv, y1 = hi + padv;
    const X = i => ml + i * (W - ml - mr) / (vals.length - 1), Y = v => mt + (1 - (v - y0) / (y1 - y0)) * (Hh - mt - mb);
    const pts = vals.map((v, i) => ({ x: X(i), y: Y(v), label: labels[i], val: fmt(v) })); charts[id] = { pts, W, Hh };
    let g = ''; for (let k = 0; k <= 3; k++) { const v = y0 + (y1 - y0) * k / 3, y = Y(v); g += `<line class="gridl" x1="${ml}" x2="${W - mr}" y1="${y}" y2="${y}"/><text class="ax" x="${ml - 8}" y="${y + 4}" text-anchor="end">${fmt(v)}</text>`; }
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(''), last = pts[pts.length - 1];
    return `<div class="chart" id="${id}" data-chart><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(title)}">${g}${pts.map((p, i) => i % 2 === 0 || i === pts.length - 1 ? `<text class="ax" x="${p.x}" y="${Hh - 8}" text-anchor="middle">${p.label}</text>` : '').join('')}
      <path d="${path}L${last.x} ${Hh - mb}L${pts[0].x} ${Hh - mb}Z" fill="var(--violet)" opacity=".1"/><path d="${path}" fill="none" stroke="var(--violet)" stroke-width="2" stroke-linejoin="round"/>
      <line class="cross" x1="0" x2="0" y1="${mt}" y2="${Hh - mb}" stroke="var(--ink-2)" stroke-dasharray="3 3" opacity="0"/><circle class="hov" r="5" fill="var(--violet)" stroke="var(--surface)" stroke-width="2" opacity="0"/>
      <circle cx="${last.x}" cy="${last.y}" r="5" fill="var(--violet)" stroke="var(--surface)" stroke-width="2"/><text x="${last.x + 9}" y="${last.y + 4}" style="font:700 12px var(--body);fill:var(--ink)">${last.val}</text></svg><div class="tip"></div></div>`;
  }
  function barChart(id, vals, labels, title) {
    const W = 720, Hh = 200, ml = 34, mr = 8, mt = 10, mb = 26, hi = Math.max(4, ...vals), step = (W - ml - mr) / vals.length, bw = Math.min(26, step - 6);
    const Y = v => mt + (1 - v / hi) * (Hh - mt - mb), pts = vals.map((v, i) => ({ x: ml + step * i + step / 2, y: Y(v), label: labels[i], val: v + (v === 1 ? ' view' : ' views') })); charts[id] = { pts, W, Hh };
    let g = ''; for (let k = 0; k <= 2; k++) { const v = hi * k / 2, y = Y(v); g += `<line class="gridl" x1="${ml}" x2="${W - mr}" y1="${y}" y2="${y}"/><text class="ax" x="${ml - 6}" y="${y + 4}" text-anchor="end">${Math.round(v)}</text>`; }
    return `<div class="chart" id="${id}" data-chart><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(title)}">${g}${pts.map((p, i) => `<rect x="${p.x - bw / 2}" y="${p.y}" width="${bw}" height="${Math.max(0, Hh - mb - p.y)}" rx="6" fill="${i === pts.length - 1 ? 'var(--violet)' : '#dccdfd'}"/>${i % 2 === 1 ? `<text class="ax" x="${p.x}" y="${Hh - 8}" text-anchor="middle">${p.label}</text>` : ''}`).join('')}
      <line class="cross" x1="0" x2="0" y1="${mt}" y2="${Hh - mb}" stroke="var(--ink-2)" stroke-dasharray="3 3" opacity="0"/><circle class="hov" r="0" opacity="0"/></svg><div class="tip"></div></div>`;
  }
  function spark(vals) { const hi = Math.max(1, ...vals); const p = vals.map((v, i) => (i * 100 / (vals.length - 1)).toFixed(1) + ',' + (31 - v / hi * 27).toFixed(1)).join(' '); return `<svg class="spark" viewBox="0 0 100 34" preserveAspectRatio="none" aria-hidden="true"><polyline points="${p}" fill="none" stroke="var(--violet)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`; }
  function bindCharts() {
    $$('[data-chart]').forEach(box => {
      const c = charts[box.id]; if (!c || box.dataset.bound) return; box.dataset.bound = 1;
      const svg = $('svg', box), tip = $('.tip', box), cross = $('.cross', box), hov = $('.hov', box);
      svg.addEventListener('pointermove', e => {
        const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * c.W; let best = c.pts[0];
        for (const p of c.pts) if (Math.abs(p.x - x) < Math.abs(best.x - x)) best = p;
        cross.setAttribute('x1', best.x); cross.setAttribute('x2', best.x); cross.setAttribute('opacity', 1); hov.setAttribute('cx', best.x); hov.setAttribute('cy', best.y); hov.setAttribute('opacity', 1);
        tip.innerHTML = '<b>' + esc(best.val) + '</b>' + esc(best.label); tip.style.left = Math.min(r.width - 50, Math.max(50, best.x / c.W * r.width)) + 'px'; tip.style.top = (best.y / c.Hh * r.height) + 'px'; tip.style.opacity = 1;
      });
      svg.addEventListener('pointerleave', () => { tip.style.opacity = 0; cross.setAttribute('opacity', 0); hov.setAttribute('opacity', 0); });
    });
  }

  /* router + shell: a white top bar everywhere, plus a workspace sidebar on dashboard screens (as in the deck) */
  const TOP = { buyer: [['home', 'Home'], ['search', 'Buy'], ['insights', 'Insights'], ['marketplace', 'Advisors']], seller: [['home', 'Home'], ['properties', 'Sell'], ['insights', 'Insights'], ['marketplace', 'Advisors']] };
  const SIDE = { buyer: [['activity', 'Dashboard', 'grid'], ['schedule', 'Showings', 'cal'], ['marketplace', 'Advisors', 'brief'], ['support', 'Support', 'help']],
    seller: [['properties', 'Portfolio', 'grid'], ['new-listing', 'AI Listing', 'wand'], ['schedule', 'Showings', 'cal'], ['leads', 'Leads and offers', 'users'], ['marketplace', 'Services', 'brief'], ['support', 'Tickets', 'ticket']] };
  const APP = ['activity', 'schedule', 'marketplace', 'support', 'properties', 'new-listing', 'leads'];
  const ONLY = { seller: ['properties', 'new-listing', 'leads'], buyer: ['search', 'activity', 'book'] };
  function route() { const h = (location.hash || '#home').slice(1) || 'home'; const m = h.match(/^(listing|book)-(.+)$/); return m ? { name: m[1], id: m[2] } : { name: h }; }
  function go(h) { if (location.hash === '#' + h) render(); else location.hash = h; }
  function badges() {
    const myL = id => mine(L(id));
    return S.role === 'buyer' ? { schedule: S.reqs.filter(r => r.buyerId === 'maya' && r.status === 'proposed').length, activity: S.offers.filter(o => o.buyerId === 'maya' && o.status === 'countered' && o.by === 'seller').length }
      : { schedule: S.reqs.filter(r => myL(r.listing) && r.status === 'pending').length, leads: S.offers.filter(o => myL(o.listing) && o.status === 'submitted').length };
  }
  const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2.5 28 9.4v13.2L16 29.5 4 22.6V9.4Z" fill="var(--violet)"/><path d="M10.5 21.5v-6.6L16 10.6l5.5 4.3v6.6h-3.7v-4.2h-3.6v4.2Z" fill="#fff"/></svg>';
  function shell(r) {
    const b = badges(), app = APP.includes(r.name), un = role => S.notes.filter(n => n.role === role && !n.read).length, n = un(S.role);
    const curTop = r.name === 'listing' || r.name === 'book' ? 'search' : APP.includes(r.name) && r.name !== 'marketplace' ? (S.role === 'seller' ? 'properties' : '') : r.name;
    const curSide = r.name === 'book' ? 'schedule' : r.name;
    document.body.classList.toggle('withside', app);
    $('#top').innerHTML = `<div class="tb"><a class="logo" href="#home" aria-label="noREA home">${LOGO}<span>noREA</span></a>
      <nav class="tnav" aria-label="Main">${TOP[S.role].map(([h, t]) => `<a href="#${h}"${h === curTop || (h === 'home' && r.name === 'home') ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav><span class="sp"></span>
      <div class="seg" role="group" aria-label="Demo account">${['buyer', 'seller'].map(x => `<button data-a="role" data-role="${x}" aria-pressed="${S.role === x}">${x === 'buyer' ? 'Buyer' : 'Seller'}${S.role !== x && un(x) ? '<i class="dot" title="New activity"></i>' : ''}</button>`).join('')}</div>
      <button class="iconbtn" data-a="bell" aria-label="Notifications${n ? ', ' + n + ' unread' : ''}">${ICON.bell}${n ? `<span class="badge">${n}</span>` : ''}</button>
      <a class="userchip" href="#${S.role === 'seller' ? 'properties' : 'activity'}"><span>${esc(me().name)}</span>${avatar(me().name, 'sm')}</a>
      <a class="btn primary sm cta" href="#new-listing">${S.role === 'seller' ? ICON.plus + 'New listing' : 'List property'}</a></div>
      ${UI.bell ? `<div class="bellbox" id="bellbox"><div class="row between" style="padding:8px 10px"><h4>Notifications</h4><span class="small muted">${esc(me().name)}</span></div>${S.notes.filter(x => x.role === S.role).slice(0, 12).map(x => `<a href="#${x.route}" data-a="note" data-id="${x.id}" class="${x.read ? '' : 'unread'}">${esc(x.text)}<span class="small muted" style="display:block">${ago(x.t)}</span></a>`).join('') || '<p class="muted small" style="padding:10px">Nothing yet.</p>'}</div>` : ''}`;
    $('#side').innerHTML = app ? `<div class="sidehead"><b>noREA</b><span>${S.role === 'seller' ? 'Seller workspace' : 'Buyer workspace'}</span></div>
      <nav class="snav" aria-label="Workspace">${SIDE[S.role].map(([h, t, i]) => `<a href="#${h}"${h === curSide ? ' aria-current="page"' : ''}>${ICON[i]}<span>${t}</span>${b[h] ? `<em>${b[h]}</em>` : ''}</a>`).join('')}</nav>
      <div class="sidefoot">${S.role === 'seller' ? `<a class="btn primary block" href="#new-listing">${ICON.plus}New listing</a>` : `<a class="btn primary block" href="#search">${ICON.search}Find a home</a>`}
        <div class="row" style="gap:10px;flex-wrap:nowrap">${avatar(me().name)}<div style="min-width:0"><b class="small" style="display:block">${esc(me().name)}</b><button class="linkbtn small" data-a="role" data-role="${S.role === 'seller' ? 'buyer' : 'seller'}">Switch to ${S.role === 'seller' ? 'buyer' : 'seller'}</button></div></div></div>` : '';
  }
  function render() {
    const r = route();
    if (ONLY.seller.includes(r.name)) S.role = 'seller'; else if (ONLY.buyer.includes(r.name)) S.role = 'buyer';
    const v = V[r.name] || V.home, key = location.hash || '#home';
    $('#app').innerHTML = v(r); shell(r); UI.dirty = false;
    if (UI.last !== key + S.role) { window.scrollTo(0, 0); UI.last = key + S.role; }
    if (after[r.name]) after[r.name](r); bindCharts();
  }
  function typing() { const a = document.activeElement; return UI.busy || (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) && !/^(range|checkbox|file|date)$/.test(a.type) && $('#app').contains(a) && a.value); }
  function soft() { if (typing()) UI.dirty = true; else render(); }
  function modal(kind, data) { UI.modal = kind ? Object.assign({ kind }, data) : null; const m = $('#modal'); m.innerHTML = UI.modal && M[kind] ? `<div class="modal" data-a="backdrop"><div class="${UI.modal.wide ? 'widem' : ''}" role="dialog" aria-modal="true">${M[kind](UI.modal)}</div></div>` : ''; if (UI.modal) { const f = $('input,textarea,select,button', $('.modal>div', m)); if (f) f.focus(); if (after['m:' + kind]) after['m:' + kind](UI.modal); } }
  function done() { save(); render(); }

  A.role = el => { S.role = el.dataset.role; UI.bell = false; save(); const r = route().name; if (ONLY.seller.includes(r) || ONLY.buyer.includes(r)) go(S.role === 'seller' ? 'properties' : 'home'); else { UI.last = null; render(); } };
  A.bell = () => { UI.bell = !UI.bell; shell(route()); };
  A.linkTo = el => go(el.dataset.to);
  A.note = el => { const n = S.notes.find(x => x.id === el.dataset.id); if (n) n.read = true; UI.bell = false; save(); go(n ? n.route : 'home'); };
  A.reset = () => modal('reset');
  A.doReset = () => { try { localStorage.removeItem(KEY); } catch (e) { } load(); modal(null); UI.last = null; go('home'); toast('Demo data reset'); };
  A.close = () => modal(null);
  A.backdrop = (el, e) => { if (e.target === el) modal(null); };
  A.go = el => go(el.dataset.to);
  M.reset = () => `<h2>Reset the demo?</h2><p class="muted">This clears every change made in this browser (requests, offers, new listings, tickets) and restores the starting sample data.</p><div class="row"><button class="btn primary" data-a="doReset">Reset demo data</button><button class="btn" data-a="close">Cancel</button></div>`;

  function tick() {
    let ch = false; for (const f of ticks) try { if (f()) ch = true; } catch (e) { }
    if (ch) { save(); soft(); } else if (UI.dirty && !typing()) render();
  }
  function boot() {
    load();
    document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) { if (UI.bell && !e.target.closest('#bellbox')) { UI.bell = false; shell(route()); } return; } const f = A[el.dataset.a]; if (f) { if (el.dataset.a !== 'backdrop' && (el.tagName === 'A' || el.tagName === 'BUTTON')) e.preventDefault(); f(el, e); } });
    document.addEventListener('submit', e => { e.preventDefault(); const f = F[e.target.dataset.f]; if (f) f(e.target, new FormData(e.target)); });
    document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el && I[el.dataset.i]) I[el.dataset.i](el, e); });
    document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && C[el.dataset.c]) C[el.dataset.c](el, e); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (UI.modal) modal(null); else if (UI.bell) { UI.bell = false; shell(route()); } } });
    window.addEventListener('hashchange', () => { UI.bell = false; UI.gal = 0; UI.trackKey = null; render(); });
    try { if (window.claude && window.claude.use) window.claude.use('sample').then(s => { api.sample = s; }).catch(() => { }); } catch (e) { }
    setInterval(tick, 1500); render();
  }
  const api = { D, Art, S, UI, V, A, F, I, C, M, after, ticks, FEE, SLOTS, BUYER, SELLER, STAGES, TXSTEPS, ICON, esc, $, $$, money, kmoney, pad, iso, today, plus, pd, fdate, ftime, ago, uid, hexav, avatar, ic, pill, L, hood, mine, sellerName, me, toast, notify, log, touchLead, setReq, acceptOffer, sellerBusy, buyerBusy, lineChart, barChart, spark, bindCharts, route, go, render, soft, modal, done, save, boot, sample: null };
  return api;
})();
