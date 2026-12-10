/* Photos: the property photography from the noREA deck, plus anything a seller uploads */
window.NoreaArt = (function () {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const file = n => 'img/' + n + '.jpg';
  function list(l) { if (l.photos && l.photos.length) return l.photos; return [file(l.img || 'hero')].concat((l.gal || []).map(file)); }
  function src(l, i) { const a = list(l); return a[Math.min(i || 0, a.length - 1)]; }
  function photo(l, i, lazy) { return `<img src="${src(l, i)}" alt="${esc((l.name || l.addr) + ', photo ' + ((i || 0) + 1))}"${lazy === false ? '' : ' loading="lazy"'} decoding="async">`; }
  function img(name, alt, cls) { return `<img src="${file(name)}" alt="${esc(alt || '')}" loading="lazy" decoding="async"${cls ? ` class="${cls}"` : ''}>`; }
  function count(l) { return list(l).length; }
  /* Turn one of the deck photos into a data URL so the photo editor can treat it like an upload */
  function toDataURL(name, w) {
    return new Promise((res, rej) => { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'), sc = Math.min(1, (w || 1200) / i.naturalWidth); c.width = Math.round(i.naturalWidth * sc); c.height = Math.round(i.naturalHeight * sc); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); try { res(c.toDataURL('image/jpeg', .86)); } catch (e) { rej(e); } }; i.onerror = rej; i.src = file(name); });
  }
  return { photo, img, src, count, file, toDataURL, PHOTOS: ['whitemodern', 'loft', 'penthouse', 'balconies', 'palmvilla', 'forest', 'villa', 'townhomes', 'storefront', 'hero'] };
})();
