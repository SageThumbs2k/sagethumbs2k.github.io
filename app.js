(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };

  /* ---- the folder ---- */
  const sw = $('#sw'), grid = $('#grid'), pane = $('#pane'), st = $('#st'), ctx = $('#ctx'), ql = $('#ql');
  const first = st.innerHTML;
  for (const id of ['size', 'hint']) $('#' + id).hidden = false;
  const files = () => $$('.f', grid).filter(f => f.offsetParent);
  const name = f => f.dataset.name || $('.n', f).textContent;
  const data = f => JSON.parse(f.dataset.d);
  const say = t => { st.textContent = t; };
  let cur = $('.f', grid), touched = false;

  function select(f) {
    cur.classList.remove('sel'); cur = f; f.classList.add('sel');
    const d = data(f), im = $('img', f);
    $('.ic img', pane).src = im.getAttribute('src');
    pane.classList.toggle('own', f.classList.contains('made'));
    $('h2', pane).textContent = name(f);
    const rows = [['Type', d.k]];
    if (d.s) rows.push(['Size', d.s]);
    if (d.d) rows.push(['Pixels', d.d]);
    rows.push(...d.x, ['Thumbnail', d.h]);
    $('dl', pane).replaceChildren(...rows.map(([a, b]) => el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
  }
  function flip() { $('#acts').hidden = !sw.checked; st.innerHTML = first; shut(); }
  sw.addEventListener('change', () => { touched = true; flip(); });

  // The page arrives switched on, so it is whole without this script. With it, the folder starts blank and opens its eyes.
  if (!calm) { sw.checked = false; setTimeout(() => { if (!touched) { sw.checked = true; flip(); } }, 2200); }
  flip();

  grid.addEventListener('click', e => { const f = e.target.closest('.f'); if (f) { touched = true; select(f); } });
  grid.addEventListener('dblclick', e => { if (e.target.closest('.f')) look(); });
  grid.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
  grid.addEventListener('keydown', e => {
    const f = e.target.closest('.f'); if (!f) return;
    if (e.key === ' ') { e.preventDefault(); touched = true; select(f); look(); return; }
    const all = files(), i = all.indexOf(f), cols = all.filter(x => x.offsetTop === all[0].offsetTop).length;
    const to = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (to && all[i + to]) { e.preventDefault(); touched = true; all[i + to].focus(); select(all[i + to]); }
  });
  $('#rs').addEventListener('input', e => grid.style.setProperty('--t', e.target.value + 'px'));

  /* ---- Space ---- */
  function show() {
    const all = files(), d = data(cur), im = $('#ql-i');
    im.src = d.src || '/img/big/' + name(cur) + '.webp'; im.alt = $('img', cur).alt;
    im.width = d.big[0]; im.height = d.big[1];
    $('#ql-n').textContent = name(cur); $('#ql-c').textContent = (all.indexOf(cur) + 1) + ' of ' + all.length;
  }
  function look() {
    if (!sw.checked) { say('Nothing happens. That is plain Windows. Flip the switch and press Space again.'); return; }
    shut(); show(); if (!ql.open) ql.showModal();
  }
  const step = n => { const all = files(); select(all[(all.indexOf(cur) + n + all.length) % all.length]); show(); };
  $('#b-prev').onclick = look; $('#ql-p').onclick = () => step(-1); $('#ql-x').onclick = () => step(1);
  $('#ql-l').onclick = () => ql.classList.toggle('lit'); $('#ql-q').onclick = () => ql.close();
  ql.addEventListener('click', e => { if (e.target === ql) ql.close(); });
  ql.addEventListener('keydown', e => {
    if (e.key === ' ') { e.preventDefault(); ql.close(); }
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  ql.addEventListener('keyup', e => { if (e.key === ' ') e.preventDefault(); });
  ql.addEventListener('close', () => cur.focus({ preventScroll: true }));

  /* ---- right-click ---- */
  function shut() { ctx.hidden = true; }
  function convert(ext) {
    const made = name(cur).replace(/\.[^.]+$/, '') + '.' + ext.toLowerCase();
    const old = files().find(f => name(f) === made);
    if (old) { select(old); old.focus(); say(made + ' is already here.'); return; }
    const src = cur.closest('li'), li = src.cloneNode(true), f = $('.f', li), d = data(cur);
    f.className = 'f made'; f.dataset.name = made; $('.n', f).textContent = made;
    f.dataset.d = JSON.stringify({ ...d, src: d.src || '/img/big/' + name(cur) + '.webp', k: ext + ' picture', s: '', x: [], h: 'Windows can draw this one by itself' });
    const from = name(cur); src.after(li); select(f); f.focus({ preventScroll: true });
    say('Made ' + made + '. ' + from + ' is still here, untouched.');
  }
  function menu(x, y) {
    const it = (label, key, fn) => { const b = el('button', { type: 'button', onclick: () => { shut(); fn(); } }, label); b.setAttribute('role', 'menuitem'); if (key) b.append(el('span', { textContent: key })); return b; };
    let items;
    if (cur.classList.contains('made')) items = [it('Preview', 'Space', look), it('Delete this copy', '', () => { const li = cur.closest('li'), n = name(cur); select($('.f', li.previousElementSibling)); li.remove(); cur.focus(); say(n + ' is gone. The original is still here.'); })];
    else if (!sw.checked) items = [it('Turn SageThumbs 2K on', '', () => { sw.click(); })];
    else items = [it('Preview', 'Space', look), el('hr'), ...['JPG', 'PNG', 'WebP', 'TIFF'].map(t => it('Convert into ' + t, '', () => convert(t)))];
    ctx.replaceChildren(...items); ctx.hidden = false;
    ctx.style.left = Math.max(8, Math.min(x, innerWidth - ctx.offsetWidth - 8)) + 'px';
    ctx.style.top = Math.max(8, Math.min(y, innerHeight - ctx.offsetHeight - 8)) + 'px';
    $('button', ctx).focus({ preventScroll: true });
  }
  grid.addEventListener('contextmenu', e => {
    const f = e.target.closest('.f'); if (!f) return;
    e.preventDefault(); touched = true; select(f);
    const r = f.getBoundingClientRect(); menu(e.clientX || r.left + 40, e.clientY || r.top + 40);
  });
  $('#b-conv').onclick = e => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); menu(r.left, r.bottom + 6); };
  document.addEventListener('click', e => { if (!ctx.contains(e.target)) shut(); });
  addEventListener('scroll', shut, { passive: true });
  ctx.addEventListener('keydown', e => {
    const b = $$('button', ctx), i = b.indexOf(document.activeElement);
    if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); shut(); cur.focus(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); b[(i + 1) % b.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); b[(i - 1 + b.length) % b.length].focus(); }
  });

  /* the eye follows the pointer */
  const eye = $('.eyes .eye');
  if (!calm) $('.hero').addEventListener('pointermove', e => {
    const r = eye.getBoundingClientRect(), dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 260);
    eye.style.setProperty('--x', dx / l * 26 * k + 'px'); eye.style.setProperty('--y', dy / l * 9 * k + 'px');
  });

  /* ---- words out of a picture: lines and places on the 900 x 930 picture ---- */
  const L = [['Ginger biscuits', 84, 84], ['Makes 24. Ready in 35 minutes.', 182, 35], ['Plain flour\t350 g', 257, 64], ['Butter, cold\t125 g', 321, 65], ['Brown sugar\t175 g', 386, 65], ['Golden syrup\t4 tbsp', 451, 65], ['Ground ginger\t2 tsp', 516, 65], ['1. Heat the oven to 180 C.', 620, 46], ['2. Rub the butter into the flour.', 674, 46], ['3. Stir in the sugar, ginger and syrup.', 729, 46], ['4. Roll into balls and press flat.', 783, 46], ['5. Bake for 12 minutes, until golden.', 838, 46]];
  const scan = $('#scan'), box = $('#box'), out = $('#out'), copy = $('#copy');
  let text = L.slice(2, 7).map(l => l[0]).join('\n'), from = null;
  $('#pick').hidden = copy.hidden = false; if (matchMedia('(pointer:fine)').matches) $('#dragme').hidden = false;
  const place = (x, y, w, h, go) => { box.classList.toggle('go', !!go); box.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; };
  function read(rows) {
    text = rows.map(l => l[0]).join('\n'); copy.textContent = 'Copy it';
    if (rows.length && rows.every(l => l[0].includes('\t'))) out.replaceChildren(el('table', {}, ...rows.map(l => el('tr', {}, ...l[0].split('\t').map(c => el('td', { textContent: c }))))));
    else out.textContent = text || 'No words in that box. Try again a little bigger.';
  }
  const mark = b => $$('#pick button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $$('#pick button').forEach(b => b.onclick = () => {
    const [a, z] = b.dataset.r.split('-').map(Number), y = L[a][1] - 10, h = L[z][1] + L[z][2] + 10 - y;
    mark(b); place(.07, y / 930, .86, h / 930, true); read(L.slice(a, z + 1));
  });
  const at = e => { const r = scan.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
  scan.addEventListener('pointerdown', e => { if (e.pointerType === 'touch' || e.button) return; e.preventDefault(); from = at(e); scan.setPointerCapture(e.pointerId); place(...from, 0, 0); });
  scan.addEventListener('pointermove', e => { if (!from) return; const p = at(e); place(Math.min(p[0], from[0]), Math.min(p[1], from[1]), Math.abs(p[0] - from[0]), Math.abs(p[1] - from[1])); });
  scan.addEventListener('pointerup', e => {
    if (!from) return; const p = at(e), t = Math.min(p[1], from[1]) * 930, b = Math.max(p[1], from[1]) * 930, l = Math.min(p[0], from[0]) * 900, r = Math.max(p[0], from[0]) * 900; from = null; mark(null);
    // A row counts when the box covers its middle; a table row gives only the columns inside the box.
    read(L.filter(x => x[1] + x[2] / 2 > t && x[1] + x[2] / 2 < b).map(x => {
      if (!x[0].includes('\t')) return l < 500 && r > 200 ? x : null;
      const c = x[0].split('\t'), k = [l < 250 && r > 200 ? c[0] : '', r > 760 && l < 790 ? c[1] : ''].filter(Boolean);
      return k.length ? [k.join('\t')] : null;
    }).filter(Boolean));
  });
  scan.addEventListener('pointercancel', () => { from = null; });
  copy.onclick = async () => { try { await navigator.clipboard.writeText(text); copy.textContent = 'Copied'; } catch { copy.textContent = 'Your browser said no'; } };

  /* ---- does it open yours? ---- */
  const chips = r => $$('.fc', r).map(c => ({ x: c.textContent.replace(/^\./, ''), t: c.title, g: $('a', c)?.getAttribute('href'), k: c.closest('[data-cat]').dataset.cat, h: $('.in p', c.closest('details') || document)?.textContent }));
  const all = chips($('.folders'));
  const only = Object.fromEntries(chips($('.fmtwall')).map(c => [c.x, c.t])); // what is left in the wall: previews with Space, no thumbnail
  const q = $('#q'), ans = $('#ans'); $('#ask').hidden = ans.hidden = false;
  const card = (tag, yes, head, body, near = [], kind = '') => {
    ans.classList.toggle('no', !yes); ans.dataset.cat = kind;
    const pic = el('div', { className: 'big' }); pic.innerHTML = '<svg width="100%" height="100%" aria-hidden="true"><use href="#blank"/></svg>'; pic.append(el('b', { textContent: tag }));
    const box = el('div', {}, el('h3', { textContent: head }), el('p', {}, ...body));
    if (near.length) box.append(el('div', { className: 'near' }, ...near.map(n => { const b = el('button', { type: 'button', textContent: '.' + n.x, title: n.t, onclick: () => { q.value = n.x; find(); } }); b.dataset.cat = n.k; return b; })));
    ans.replaceChildren(pic, box);
  };
  function find() {
    const v = q.value.trim().toLowerCase().replace(/^\*?\./, '');
    if (!v) return card('?', true, 'Try cr3, blender or comic.', ['Any file ending, or the name of the program that made it.']);
    const hit = all.find(a => a.x === v), like = all.filter(a => a !== hit && (a.x.startsWith(v) || (v.length > 2 && a.t.toLowerCase().includes(v)))).slice(0, 10);
    if (hit) { const b = [hit.t + '. ' + (hit.k === 'img' ? 'You see the picture itself, or the preview saved inside the file.' : hit.h)]; if (hit.g) b.push(' ', el('a', { href: hit.g, textContent: 'Read the guide' })); return card('.' + v, true, 'Yes, .' + v + ' works.', b, like, hit.k); }
    if (only[v]) return card('.' + v, true, 'With Space, yes.', [only[v] + '. No thumbnail for this one, but press Space and it opens in the preview.'], like);
    if (like.length) return card('?', true, like.length === 1 ? 'Yes, this one:' : 'Yes, these:', [like[0].t + (like.length > 1 ? ', and more like it.' : '.')], like);
    card('.' + v.slice(0, 6), false, 'Not on the list.', ['It may not have a picture inside. If it should, ', el('a', { href: 'https://github.com/LunarWerxs/SageThumbs-2k/issues', textContent: 'ask for it on GitHub' }), '.']);
  }
  q.addEventListener('input', find); $('#ask').addEventListener('submit', e => { e.preventDefault(); find(); }); find();

  /* ---- a quote for many PCs: the form opens here, and the link still works without this ---- */
  const quote = $('#quote'), mount = $('#quote-m'); let frame;
  $('#quote-open').addEventListener('click', e => {
    e.preventDefault();
    if (!frame) {
      frame = el('iframe', { src: 'https://go.lunarwerx.com/sagethumbs/quote?embed=1', title: 'Ask for a quote' });
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation');
      mount.append(frame);
    }
    quote.showModal();
  });
  addEventListener('message', e => {
    const d = e.data; if (!frame || e.source !== frame.contentWindow || d?.source !== 'connections-form-embed') return;
    const h = Number(d.height); if (h > 0) frame.style.height = Math.max(60, Math.min(4000, Math.round(h))) + 'px';
  });
  $('#quote-x').onclick = () => quote.close();
  quote.addEventListener('click', e => { if (e.target === quote) quote.close(); });

  /* ---- back from the checkout ---- */
  if (/[?&]licence=purchased(&|$)/.test(location.search)) {
    const b = el('div', { className: 'paid', textContent: "Thank you for subscribing. Your licence key is emailed to the address you used at checkout, usually within a few minutes. Check your spam or junk folder. If it has not arrived, tell us through Send feedback in the app's About box. Redeem it under Settings > Licence in SageThumbs 2K 3.0 or later." });
    b.setAttribute('role', 'status'); document.body.prepend(b);
    history.replaceState(null, '', location.pathname + location.hash);
  }

  /* ---- downloads: the big buttons follow the visitor's PC, and every link follows the newest release.
     The addresses in the page are already right; this covers the hours between a release and the site's own update. */
  const main = $$('.js-dl-primary'), urls = {};
  const point = () => $$('a[data-dl]').forEach(a => { if (urls[a.dataset.dl]) a.href = urls[a.dataset.dl]; });
  const arm = () => { const href = $('a[data-dl="setup-arm64"]').href; main.forEach(a => { a.dataset.dl = 'setup-arm64'; a.href = href; a.title = 'For Windows on Arm'; }); };
  if (/Windows/.test(navigator.userAgent)) {
    if (/ARM64|aarch64/i.test(navigator.userAgent)) arm();
    else navigator.userAgentData?.getHighEntropyValues?.(['architecture']).then(h => { if (/arm/i.test(h.architecture || '')) arm(); }).catch(() => {});
  }
  fetch('https://api.github.com/repos/LunarWerxs/SageThumbs-2k/releases/latest', { headers: { Accept: 'application/vnd.github+json' } }).then(r => r.ok ? r.json() : null).then(rel => {
    const v = String(rel?.tag_name || '').replace(/^v/, ''); if (!/^\d+\.\d+\.\d+$/.test(v)) return;
    const want = { 'setup-x64': `Setup-${v}.exe`, 'setup-arm64': `Setup-${v}-arm64.exe`, 'zip-x64': `Portable-${v}.zip`, 'zip-arm64': `Portable-${v}-arm64.zip` };
    for (const a of rel.assets || []) for (const k in want) if (a.name === 'SageThumbs2K-' + want[k]) urls[k] = a.browser_download_url;
    point(); $$('.js-app-version').forEach(n => { n.textContent = 'v' + v; });
  }).catch(() => {});
})();
