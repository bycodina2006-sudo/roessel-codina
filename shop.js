// Catálogo y ficha de producto (datos en data.js y fichas/<id>.json)
(() => {
  const R = window.RC;
  if (!R) return;
  const S = 'https://www.roesselcodina.com/';
  const page = document.body.dataset.page;
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const G = !reduce && window.gsap, ST = G && window.ScrollTrigger;
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const off = p => p.o && p.o > p.pr ? Math.round((1 - p.pr / p.o) * 100) : 0;
  const famOf = id => R.fam.find(f => f.sub.some(s => s.ids.includes(id)));
  const subOf = id => { for (const f of R.fam) for (const s of f.sub) if (s.ids.includes(id)) return s; };
  const famIds = f => [...new Set(f.sub.flatMap(s => s.ids))];
  // Disponibilidad dicha con palabras, no solo con color
  const stock = p => {
    const a = (p.a || '').toLowerCase();
    if (!a || /stock|inmediat/.test(a)) return ['ok', 'En stock. Envío en 24' + String.fromCharCode(8209) + '48' + String.fromCharCode(160) + 'h'];
    if (/agotad/.test(a)) return ['no', 'Agotado'];
    return ['wait', a[0].toUpperCase() + a.slice(1)];
  };
  // Guion que no se parte: M-65, C-5 XL...
  const nb = s => s.replace(/(\w)-(\w)/g, '$1' + String.fromCharCode(8209) + '$2');
  const price = p => `<b>${eur(p.pr)}</b>${off(p) ? `<s>${eur(p.o)}</s><span class="off">Oferta -${off(p)} %</span>` : ''}`;
  const card = id => {
    const p = R.p[id];
    const [st, stT] = stock(p);
    return `<li class="pc"><a href="producto.html?id=${id}">
      <div class="pc-img"><img src="img/p/${p.i[0]}.jpg" alt="${esc(p.n)}" width="458" height="458" loading="lazy">${p.i[1] && fine ? `<img class="alt" src="img/p/${p.i[1]}.jpg" alt="" width="458" height="458" loading="lazy">` : ''}</div>
      <span class="pc-br">${esc(p.b)}</span><h3>${esc(nb(p.n))}</h3><p class="pc-k">${esc(p.k)}</p>
      <p class="pc-pr">${price(p)}</p><p class="st st-${st}">${esc(stT)}</p></a></li>`;
  };

  // Scroll suave y ScrollTrigger
  let lenis = null;
  if (G && ST) {
    G.registerPlugin(ST);
    ST.config({ ignoreMobileResize: true });
    if (window.Lenis && !window.__lenis) { lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true }); lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); window.__lenis = lenis; }
  }
  // Ajusta una palabra gigante al ancho de su caja
  const fit = el => { const s = el.firstElementChild; if (!s) return; el.style.fontSize = '100px'; const w = s.offsetWidth; if (w) el.style.fontSize = Math.min(100 * el.clientWidth / w, 340) + 'px'; };
  const markNav = fid => document.querySelectorAll('.nav a').forEach(a => { if (fid && a.href.includes('f=' + fid)) a.setAttribute('aria-current', 'page'); });

  // Ratón: tarjetas que se inclinan, burbuja "Ver" que sigue al cursor y botones magnéticos
  if (G && fine) {
    const cur = document.createElement('div');
    cur.className = 'cur'; cur.setAttribute('aria-hidden', 'true'); cur.textContent = 'Ver';
    document.body.appendChild(cur);
    const cx = G.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' }), cy = G.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
    G.set(cur, { xPercent: -50, yPercent: -50, scale: 0.4, autoAlpha: 0 });
    let over = null;
    document.addEventListener('pointermove', e => {
      cx(e.clientX); cy(e.clientY);
      const a = e.target.closest('.pc a');
      if (a !== over) {
        if (over) G.to(over, { rotationX: 0, rotationY: 0, duration: 0.6, ease: 'power3.out' });
        over = a;
        G.to(cur, { scale: a ? 1 : 0.4, autoAlpha: a ? 1 : 0, duration: 0.35, ease: 'power3.out' });
      }
      if (a) { const r = a.getBoundingClientRect(); G.to(a, { rotationY: ((e.clientX - r.left) / r.width - 0.5) * 7, rotationX: -((e.clientY - r.top) / r.height - 0.5) * 7, transformPerspective: 900, duration: 0.5, ease: 'power3.out', overwrite: 'auto' }); }
    });
    if (page !== 'home') document.querySelectorAll('.mag').forEach(m => {
      const mx = G.quickTo(m, 'x', { duration: 0.45, ease: 'power3' }), my = G.quickTo(m, 'y', { duration: 0.45, ease: 'power3' });
      m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.2); my((e.clientY - r.top - r.height / 2) * 0.25); });
      m.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ================= CATÁLOGO ================= */
  if (page === 'cat' || page === 'home') {
    // "Todo": todas las familias juntas, filtrables por familia
    const ALL = { id: 'todo', n: 'Todo', d: 'Todos los productos de la tienda.', sub: R.fam.map(f => ({ id: f.id, n: f.n, ids: famIds(f) })) };
    const FAMS = [ALL, ...R.fam];
    const st = { f: q.get('f') || (page === 'home' ? 'todo' : null), s: q.get('s') || 'all', sort: q.get('o') || 'rel', br: new Set() };
    if (!FAMS.some(f => f.id === st.f)) st.f = R.fam[0].id;
    const grid = $('.grid'), subs = $('.subs'), brs = $('.brs'), sort = $('#sort'), word = $('.ch-word');
    if (!['rel', 'asc', 'desc', 'off'].includes(st.sort)) st.sort = 'rel';
    sort.value = st.sort;
    $('.fams').innerHTML = FAMS.map(f => `<a href="catalogo.html?f=${f.id}" data-f="${f.id}">${esc(f.n)} <small>${famIds(f).length}</small></a>`).join('');

    const items = () => {
      const f = FAMS.find(x => x.id === st.f);
      let ids = st.s === 'all' ? famIds(f) : (f.sub.find(s => s.id === st.s) || { ids: [] }).ids;
      if (find) ids = ids.filter(hit);
      if (st.br.size) ids = ids.filter(id => st.br.has(R.p[id].b));
      const by = { asc: (a, b) => R.p[a].pr - R.p[b].pr, desc: (a, b) => R.p[b].pr - R.p[a].pr, off: (a, b) => off(R.p[b]) - off(R.p[a]) }[st.sort];
      return by ? [...ids].sort(by) : ids;
    };
    // Busqueda: todas las palabras, sin acentos ni guiones ("f7" encuentra "F-7")
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const flat = s => norm(s).replace(/[^a-z0-9]/g, '');
    let find = page === 'cat' ? (q.get('q') || '').trim() : '';
    const hit = id => { const p = R.p[id], t = [p.n, p.k, p.b, (famOf(id) || {}).n, (subOf(id) || {}).n].join(' '), a = norm(t), b = flat(t); return norm(find).split(/\s+/).every(w => { const s = w.startsWith('altavo') ? 'altavo' : w.length > 4 ? w.replace(/e?s$/, '') : w; return a.includes(s) || (flat(s) && b.includes(flat(s))); }); };
    if (find) { st.f = 'todo'; $('#q').value = find; }
    const sync = () => {
      if (page !== 'cat') return;
      const u = new URLSearchParams({ f: st.f });
      if (st.s !== 'all') u.set('s', st.s);
      if (st.sort !== 'rel') u.set('o', st.sort);
      if (find) u.set('q', find);
      history.replaceState(null, '', 'catalogo.html?' + u);
    };
    const drawGrid = (animate = true) => {
      const ids = items();
      grid.innerHTML = ids.length ? ids.map((id, i) => i === 0 && st.s === 'all' && st.sort === 'rel' && !st.br.size && !find && ids.length > 6 ? card(id).replace('class="pc"', 'class="pc big"') : card(id)).join('') : `<li class="empty">${find ? `No encontramos «${esc(find)}» aquí. <a class="linkish" href="${S}buscar?controller=search&search_query=${encodeURIComponent(find)}">Buscar en toda la tienda</a> o <button type="button" class="linkish">ver el catálogo</button>` : 'No hay productos con estos filtros. <button type="button" class="linkish">Quitar filtros</button>'}</li>`;
      const clr = grid.querySelector('button.linkish');
      if (clr) clr.addEventListener('click', () => { st.br.clear(); st.s = 'all'; find = ''; if (page === 'cat') { $('#q').value = ''; drawHero(); } drawFilters(); drawGrid(); });
      if ($('.ch-n')) $('.ch-n').textContent = ids.length === 1 ? '1 producto' : ids.length + ' productos';
      if (animate) reveal();
      sync();
    };
    let io = null, wh = null;
    // Les targetes apareixen en onada quan entren a la pantalla
    function reveal() {
      const cs = grid.querySelectorAll('.pc');
      if (!G) return;
      // Las tarjetas están visibles por defecto; solo se animan cuando el navegador ve que entran (nunca quedan pantallas vacías)
      if (io) io.disconnect();
      io = new IntersectionObserver(es => {
        const vis = es.filter(e => e.isIntersecting).map(e => e.target);
        if (!vis.length) return;
        vis.forEach(t => io.unobserve(t));
        G.fromTo(vis, { y: 40, rotationX: -8, transformPerspective: 900, autoAlpha: 0 }, { y: 0, rotationX: 0, autoAlpha: 1, stagger: 0.06, duration: 0.7, ease: 'power3.out', clearProps: 'transform,opacity,visibility' });
      }, { rootMargin: '0px 0px 10% 0px' });
      cs.forEach(c => io.observe(c));
      if (ST) ST.refresh();
    }
    const drawFilters = () => {
      const f = FAMS.find(x => x.id === st.f);
      document.querySelectorAll('.fams a').forEach(a => a.toggleAttribute('aria-current', a.dataset.f === st.f));
      subs.innerHTML = f.sub.length > 1 ? [{ id: 'all', n: 'Todos' }, ...f.sub].map(s => `<button type="button" data-s="${s.id}" aria-pressed="${st.s === s.id}">${esc(s.n)}</button>`).join('') : '';
      const brands = [...new Set(famIds(f).map(id => R.p[id].b))].filter(Boolean).sort();
      brs.innerHTML = brands.length > 1 ? `<span>Marca</span>` + brands.map(b => `<button type="button" data-b="${esc(b)}" aria-pressed="${st.br.has(b)}">${esc(b)}</button>`).join('') : '';
    };
    const drawHero = () => {
      if (page !== 'cat') return;
      const f = FAMS.find(x => x.id === st.f);
      document.title = f.n + ' | Roessel & Codina';
      document.body.classList.toggle('searching', !!find);
      $('.ch-t').textContent = find ? `«${find}»` : f.n;
      $('.ch-d').textContent = find ? 'Resultados de tu búsqueda.' : f.d;
      $('.crumbs').lastElementChild.textContent = f.n;
      word.innerHTML = '<span>' + [...f.n.split(' ')[0].toUpperCase()].map(c => `<i>${esc(c)}</i>`).join('') + '</span>';
      fit(word);
      const hero = { altavoces: '133', soportes: '1647', amplificacion: '1925', cables: '1229', ocultacables: '1110', complementos: '2040' }[f.id];
      const id = R.p[hero] ? hero : famIds(f)[0];
      const img = $('.ch-img img');
      img.src = `img/p/${R.p[id].i[0]}.jpg`;
      markNav(f.id);
      // Disco con los destacados de la familia (primero los que están en oferta)
      if (wh) wh.kill();
      if (find) { $('.wheel').hidden = true; wh = null; if (ST) ST.refresh(); return; }
      const top = famIds(f).sort((a, b) => R.p[b].pr - R.p[a].pr).slice(0, 8);
      wh = window.RCWheel ? window.RCWheel($('.wheel'), top, f.n + ' destacados') : null;
      if (ST) ST.refresh();
    };
    subs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st.s = b.dataset.s; subs.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); drawGrid(); });
    brs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = b.dataset.b; st.br.has(v) ? st.br.delete(v) : st.br.add(v); b.setAttribute('aria-pressed', st.br.has(v)); drawGrid(); });
    sort.addEventListener('change', () => { st.sort = sort.value; drawGrid(); });
    $('.fams').addEventListener('click', e => {
      const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      st.f = a.dataset.f; st.s = 'all'; st.br.clear(); if (find) { find = ''; $('#q').value = ''; }
      drawHero(); drawFilters(); drawGrid();
      a.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
      if (G && page === 'cat') { G.from('.ch-word i', { yPercent: 100, stagger: 0.035, duration: 0.9, ease: 'expo.out' }); G.from(['.ch-t', '.ch-d', '.ch-n'], { y: 20, autoAlpha: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out' }); G.from('.ch-img', { scale: 1.1, autoAlpha: 0, duration: 1.2, ease: 'expo.out' }); }
    });
    if (page === 'home') { drawFilters(); drawGrid(); return; }
    addEventListener('resize', () => fit(word));
    addEventListener('load', () => fit(word));
    drawHero(); drawFilters(); drawGrid(false);
    document.fonts && document.fonts.ready.then(() => fit(word));

    if (G) {
      G.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
        .from('.ch-word i', { yPercent: 100, stagger: 0.04, duration: 1.3 }, 0)
        .from('.ch-img', { yPercent: 8, scale: 1.08, autoAlpha: 0, duration: 1.6 }, 0.1)
        .from(['.crumbs', '.ch-t', '.ch-d', '.ch-n'], { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.9 }, 0.35)
        .add(reveal, 0.5);
      if (ST) G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.ch', start: 'top 61px', end: 'bottom 61px', scrub: 1 } }).to('.ch-img', { yPercent: -8, scale: 1.18 }, 0).to('.ch-word', { yPercent: -30, letterSpacing: '0.04em' }, 0).to('.ch-copy', { y: -40, autoAlpha: 0 }, 0);
    }
    return;
  }

  /* ================= PRODUCTO ================= */
  const id = q.get('id');
  const p = Object.keys(R.p).includes(id) ? R.p[id] : null; // només identificadors reals, no "__proto__"
  if (!p) {
    $('.pd').innerHTML = `<div class="pd-404"><h1>No encontramos este producto.</h1><p>Puede que ya no esté en el catálogo.</p><a class="pill" href="catalogo.html">Ver el catálogo</a></div>`;
    document.querySelectorAll('.pd-name,.pd-key,.pd-more,.pd-rel,.buybar').forEach(n => n.remove());
    return;
  }
  const f = famOf(id), sub = subOf(id);
  const shop = S + p.u;
  document.title = p.n + ' | Roessel & Codina';
  document.querySelector('meta[name=description]').content = p.k || p.n;
  markNav(f && f.id);
  $('.pd-crumbs').innerHTML = `<a href="index.html">Inicio</a><span aria-hidden="true">/</span><a href="catalogo.html?f=${f.id}">${esc(f.n)}</a>${sub && f.sub.length > 1 ? `<span aria-hidden="true">/</span><a href="catalogo.html?f=${f.id}&amp;s=${sub.id}">${esc(sub.n)}</a>` : ''}`;
  $('.pd-br').textContent = p.b;
  $('.pd-name').textContent = p.n;
  $('.pd-k').textContent = p.k;
  $('.pd-n2').textContent = p.n;
  $('.pd-price').innerHTML = price(p) + (off(p) ? `<span class="save">Ahorras ${eur(p.o - p.pr)}</span>` : '');
  // Escenario: el modelo en letras gigantes detrás de la foto
  const model = (() => {
    let s = p.n.slice(p.n.toLowerCase().startsWith(p.b.toLowerCase()) ? p.b.length : 0);
    s = s.replace(/\b(negro mate|blanco mate|negro|blanco|roble natural|roble|gris|calvados|plata)\b/gi, '').trim();
    const t = s.split(/\s+/).filter(Boolean);
    return (t.find(w => /\d/.test(w) && /[a-z]/i.test(w)) || t.slice(0, 2).join(' ') || p.b).toUpperCase();
  })();
  const pw = $('.ps-word');
  pw.innerHTML = '<span>' + [...model].map(ch => `<i>${ch === ' ' ? '&nbsp;' : esc(ch)}</i>`).join('') + '</span>';
  fit(pw); addEventListener('resize', () => fit(pw));
  $('.ps-img img').src = `img/p/${p.i[0]}.jpg`;
  $('.ps-pr').textContent = eur(p.pr);
  $('.ps-old').innerHTML = off(p) ? `<s>${eur(p.o)}</s> Oferta -${off(p)} %` : esc(stock(p)[1]);
  const [stc, stT] = stock(p);
  $('.pd-st').className = 'pd-st st st-' + stc; $('.pd-st').textContent = stT;
  document.querySelectorAll('.pd-buy, .bb-buy, .pd-mbuy').forEach(a => { a.href = shop; });
  $('.pd-mbuy').textContent = 'Comprar por ' + eur(p.pr);
  $('.pd-all').href = `catalogo.html?f=${f.id}`;
  if (id === '133') $('.pd-ctas').insertAdjacentHTML('beforeend', '<a class="pd-x" href="index.html#dentro">Míralo por dentro, pieza a pieza</a>');

  // Galería
  const main = $('.pd-img');
  const show = i => { main.src = `img/p/${p.i[i]}.jpg`; main.alt = p.n + (i ? `, foto ${i + 1}` : ''); document.querySelectorAll('.pd-thumbs button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); };
  $('.pd-thumbs').innerHTML = p.i.length > 1 ? p.i.map((x, i) => `<button type="button" aria-label="Foto ${i + 1}"><img src="img/p/${x}.jpg" alt="" width="458" height="458"></button>`).join('') : '';
  document.querySelectorAll('.pd-thumbs button').forEach((b, i) => b.addEventListener('click', () => show(i)));
  show(0);
  if (fine) {
    const box = $('.pd-main');
    box.addEventListener('pointermove', e => { const r = box.getBoundingClientRect(); main.style.transformOrigin = `${(e.clientX - r.left) / r.width * 100}% ${(e.clientY - r.top) / r.height * 100}%`; box.classList.add('zoom'); });
    box.addEventListener('pointerleave', () => box.classList.remove('zoom'));
  }
  // Barra de compra
  const bb = $('.buybar');
  bb.querySelector('img').src = `img/p/${p.i[0]}.jpg`;
  bb.querySelector('.bb-n').textContent = p.n;
  bb.querySelector('.bb-p').textContent = eur(p.pr);
  new IntersectionObserver(([e]) => { const on = !e.isIntersecting && e.boundingClientRect.top < 0; bb.classList.toggle('on', on); bb.setAttribute('aria-hidden', !on); bb.querySelector('a').tabIndex = on ? 0 : -1; }).observe($('.pd-ctas'));

  // Relacionados: primero del mismo tipo, luego de la familia
  const rel = [...new Set([...(sub ? sub.ids : []), ...famIds(f)])].filter(x => x !== id).slice(0, 12);
  $('.rel').innerHTML = rel.map(card).join('');
  if (!rel.length) $('.pd-rel').remove();

  // Ficha: descripción y características
  const unit = l => (l.match(/\(\s*([^)]+?)\s*\)/) || [])[1];
  fetch(`fichas/${id}.json`).then(r => r.json()).then(d => {
    $('.pd-s').textContent = d.s;
    // Lo esencial: las 4 primeras características con número
    const key = d.f.filter(([, v]) => /\d/.test(v) && v.length < 16).slice(0, 4);
    if (key.length >= 2) $('.pd-key ul').innerHTML = key.map(([l, v]) => { const u = unit(l); const nv = /^\d+(,\d+)?$/.test(v) ? v.replace(',', '.') : ''; return `<li><b${nv ? ` data-n="${nv}"` : ''}>${esc(v)}${u && !/\//.test(u) ? `<small> ${esc(u)}</small>` : ''}</b><span>${esc(l.replace(/\s*\([^)]*\)\s*/, ' ').trim())}${u && /\//.test(u) ? ` (${esc(u)})` : ''}</span></li>`; }).join('');
    else $('.pd-key').remove();
    if (d.f.length) $('.pd-sheet dl').innerHTML = d.f.map(([l, v]) => `<div><dt>${esc(l)}</dt><dd>${esc(v)}</dd></div>`).join('');
    else $('.pd-sheet').remove();
    // Descripción: títulos cortos, párrafos y listas "Nombre: valor"
    let h = '', dl = [];
    const flush = () => { if (dl.length) { h += `<dl class="kv">${dl.join('')}</dl>`; dl = []; } };
    d.d.forEach(l => {
      const kv = l.match(/^([^:]{2,32}):\s(.{1,90})$/);
      if (kv) { dl.push(`<div><dt>${esc(kv[1])}</dt><dd>${esc(kv[2].replace(/\.$/, ''))}</dd></div>`); return; }
      flush();
      if (l.length < 70 && !/[.:;!?]$/.test(l)) h += `<h3>${esc(l)}</h3>`;
      else h += `<p>${esc(l)}</p>`;
    });
    flush();
    $('.pd-desc .rte').innerHTML = h || `<p>${esc(d.s)}</p>`;
    stage(!!document.querySelector('.pd-key'));
  }).catch(() => { document.querySelectorAll('.pd-key,.pd-more').forEach(n => n.remove()); stage(false); });

  // Entrada del escenario
  if (G) {
    G.timeline({ defaults: { ease: 'expo.out', duration: 1.2 } })
      .from('.ps-word i', { yPercent: 100, stagger: 0.05, duration: 1.3 }, 0)
      .from('.ps-img', { yPercent: 8, scale: 1.12, autoAlpha: 0, filter: 'blur(14px)', duration: 1.8, clearProps: 'filter' }, 0.15)
      .from('.ps-copy > *', { y: 22, autoAlpha: 0, stagger: 0.06, duration: 1 }, 0.45)
      .from('.ps-tag', { y: 22, autoAlpha: 0, duration: 1 }, 0.7);
  }
  // Al bajar: se apaga la luz (si sigue la sección oscura), el producto se acerca y las letras se abren
  function stage(dark) {
    if (!G || !ST) return;
    const ls = G.utils.toArray('.ps-word i');
    const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.ps', start: 'top 61px', end: '+=80%', scrub: 1, pin: true, anticipatePin: 1 } })
      .to(['.ps-copy', '.ps-tag'], { y: -50, autoAlpha: 0, duration: 0.3 }, 0)
      .to('.ps-img', { scale: 1.45, yPercent: -6, duration: 1 }, 0)
      .to(ls, { xPercent: i => (i - (ls.length - 1) / 2) * 50, yPercent: -25, duration: 1 }, 0);
    if (dark) tl.to('.ps-bg', { backgroundColor: '#0a0e0f', duration: 0.8 }, 0.1).to(ls, { color: '#172022', duration: 0.6 }, 0.4).to('.ps-img', { autoAlpha: 0, duration: 0.3 }, 0.7);
    else tl.to('.ps-img', { autoAlpha: 0.15, duration: 0.4 }, 0.6);
    G.from('.pd-key-t', { y: 40, autoAlpha: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.pd-key', start: 'top 80%', once: true } });
    G.from('.pd-key li', { y: 40, autoAlpha: 0, stagger: 0.08, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.pd-key ul', start: 'top 88%', once: true } });
    document.querySelectorAll('.pd-key b[data-n]').forEach(b => {
      const n = +b.dataset.n, dec = (b.dataset.n.split('.')[1] || '').length, sm = b.querySelector('small'), o = { v: 0 };
      G.to(o, { v: n, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: b, start: 'top 90%', once: true }, onUpdate: () => { b.firstChild.textContent = o.v.toLocaleString('es-ES', { minimumFractionDigits: dec, maximumFractionDigits: dec }); } });
      if (sm) b.appendChild(sm);
    });
    G.from('.pd-main', { y: 60, autoAlpha: 0, duration: 1.2, ease: 'power4.out', scrollTrigger: { trigger: '.pd', start: 'top 80%', once: true } });
    G.from('.pd-info > *', { y: 26, autoAlpha: 0, stagger: 0.05, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.pd', start: 'top 75%', once: true } });
    G.from('.rel .pc', { y: 50, autoAlpha: 0, stagger: 0.06, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: '.rel', start: 'top 88%', once: true } });
    ST.sort(); ST.refresh();
  }
})();
