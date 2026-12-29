(() => {
  const $ = (id) => document.getElementById(id), nf = new Intl.NumberFormat('uk-UA');
  const LOOK = { vanguard: 'Авангард', storm: 'Буревісник', reaver: 'Берсерк' }, FIN = { classic: 'класика', gilded: 'позолота', frost: 'іній', void: 'безодня', solar: 'сонцесяйний', crimson: 'багряний', astral: 'астральний', overlord: 'володар' }, RANK = { solar: 1, crimson: 2, astral: 3, overlord: 4 }, SIZE = { solar: '66%', crimson: '78%', astral: '90%', overlord: '100%' };
  let data = null, key = 't', q = '', limit = 50;
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const plural = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d >= 2 && d <= 4 && (h < 12 || h > 14) ? b : c; };
  const fig = (skin, hue) => { let [l, f] = String(skin).split(':'); if (!LOOK[l]) l = 'vanguard'; if (!FIN[f]) f = 'classic'; const e = el('span', 'fig'); e.style.backgroundImage = `url(skins/${l}-${f}.webp)`; e.style.backgroundPositionX = (hue % 12) / 11 * 100 + '%'; return e; };
  const rk = (r) => { const n = RANK[String(r.skin).split(':')[1]]; return n ? 'r' + n : ''; };
  const skinName = (s) => { const [l, f] = String(s).split(':'); return `${LOOK[l] || ''}, ${FIN[f] || ''}`; };
  function draw() {
    if (!data) return; const rows = data.rows.filter((r) => r[key] > 0).sort((a, b) => b[key] - a[key]); rows.forEach((r, i) => { r.no = i + 1; });
    $('podium').replaceChildren(...rows.slice(0, 3).map((r) => { const li = el('li', rk(r)), s = el('div', 'step'); s.append(el('b', '', r.no), el('span', 'nick', r.n), el('small', '', `${nf.format(r[key])} шкоди`)); li.append(fig(r.skin, r.h), s); return li; }));
    const f = q.trim().toLowerCase(), found = f ? rows.filter((r) => r.n.toLowerCase().includes(f)) : rows.slice(3);
    $('list').replaceChildren(...found.slice(0, limit).map((r) => { const li = el('li', rk(r)), m = el('div'); m.style.minWidth = 0; m.append(el('div', 'nick', r.n), el('small', '', `рівень ${r.l}, ${skinName(r.skin)}`)); li.append(el('span', 'no', r.no), fig(r.skin, r.h), m, el('span', 'dmg', nf.format(r[key]))); return li; }));
    $('more').hidden = found.length <= limit;
    $('msg').textContent = !rows.length ? (key === 's' ? 'В останньому ефірі ще ніхто не бився.' : 'Топ порожній. Напиши в чат на ефірі й стань першим.') : f && !found.length ? 'Такого ніка в топі немає. Зайди на ефір і напиши будь-що в чат.' : '';
  }
  function head() {
    $('sum').textContent = data.players ? `${nf.format(data.players)} ${plural(data.players, 'гравець', 'гравці', 'гравців')}, хвиля ${nf.format(data.wave)}` : 'Загальний топ гравців';
    if (data.tiktok) { $('tt').href = `https://www.tiktok.com/@${encodeURIComponent(data.tiktok)}/live`; $('tt').hidden = false; }
    const t = data.tiers || []; $('skins').hidden = !t.length; $('tiers').replaceChildren(...t.map((x, i) => { const li = el('li'), g = fig(['vanguard', 'reaver', 'storm', 'vanguard'][i % 4] + ':' + x.finish, [0, 5, 8, 9][i % 4]); g.style.width = SIZE[x.finish] || '80%'; const n = FIN[x.finish] || ''; li.append(g, el('span', '', n[0].toUpperCase() + n.slice(1)), el('small', '', `від ${nf.format(x.minCoins)} монет`)); return li; }));
    const min = Math.round((Date.now() - data.updated) / 60000); $('upd').textContent = min < 2 ? 'Оновлено щойно' : min < 60 ? `Оновлено ${min} хв тому` : 'Оновлено ' + new Date(data.updated).toLocaleString('uk-UA', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
  }
  async function load() {
    try { const r = await fetch(window.TOP_URL + '?t=' + Math.floor(Date.now() / 60000)); if (!r.ok) throw r.status; const d = await r.json(); if (!Array.isArray(d.rows)) throw 0; if (!data || d.updated !== data.updated) { data = d; head(); draw(); } else head(); }
    catch { if (!data) $('msg').textContent = 'Не вдалося завантажити топ. Онови сторінку за хвилину.'; }
  }
  for (const b of document.querySelectorAll('[data-k]')) b.onclick = () => { key = b.dataset.k; limit = 50; for (const x of document.querySelectorAll('[data-k]')) x.setAttribute('aria-pressed', x === b); draw(); };
  $('q').oninput = (e) => { q = e.target.value; limit = 50; draw(); }; $('more').onclick = () => { limit += 100; draw(); };
  load(); setInterval(() => { if (!document.hidden) load(); }, 90000);
})();
