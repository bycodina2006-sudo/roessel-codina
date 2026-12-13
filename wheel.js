// Disco de vinilo que gira con el scroll: los productos van en el disco y el que queda bajo la aguja es el activo
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const SHORT = { 'Alto / Ancho / Fondo': 'Medidas', 'Frecuencia de respuesta': 'Respuesta', 'Amplificacion máxima recomendada': 'Potencia máx.', 'Sensibilidad': 'Sensibilidad' };
  const tags = p => p.x && p.x.length ? p.x.map(([l, v]) => [SHORT[l] || l, v])
    : [...new Set((p.k.match(/VESA \d+x\d+|\d+[,.]?\d*\s?(?:W RMS|W|"|”|mm|cm|kg|m)\b|2\s?x\s?\d+[,.]?\d*\s?mm|Bluetooth|Dolby Atmos/gi) || []))].slice(0, 3).map(v => ['', v]);
  // Piezas pequeñas sobre los surcos: clavija banana, bobina de cable, cúpula de tweeter, disco
  const EXTRAS = [
    '<svg viewBox="0 0 40 40"><rect x="17" y="2" width="6" height="16" rx="2" fill="#c9a24a"/><rect x="13" y="16" width="14" height="22" rx="4" fill="#b4232a"/></svg>',
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="none" stroke="#3b4548" stroke-width="5"/><circle cx="20" cy="20" r="8" fill="none" stroke="#2b7f85" stroke-width="4"/></svg>',
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#2a3133"/><circle cx="20" cy="20" r="9" fill="#c8cfd1"/></svg>',
    '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#111617"/><circle cx="20" cy="20" r="6" fill="#5fb0b5"/><circle cx="20" cy="20" r="1.5" fill="#111"/></svg>',
    '<svg viewBox="0 0 40 40"><rect x="4" y="14" width="32" height="12" rx="6" fill="#1d2426" stroke="#3b4548"/><rect x="8" y="17" width="10" height="6" rx="3" fill="#c9a24a"/></svg>'
  ];

  // Código de modelo: la palabra con letras y números (F-7, SC4B...)
  const code = p => { const s = p.n.slice(p.n.toLowerCase().startsWith(p.b.toLowerCase()) ? p.b.length : 0).split(/\s+/); return s.find(w => /\d/.test(w) && /[a-z]/i.test(w)) || s.filter(Boolean).slice(0, 2).join(' '); };

  window.RCWheel = (sec, ids, label, intro) => {
    const R = window.RC, G = window.gsap, ST = window.ScrollTrigger;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const anim = G && ST && !reduce;
    ids = ids.filter(id => R.p[id]).slice(0, 8);
    const n = ids.length;
    if (n < 3) { sec.hidden = true; return { kill() {} }; }
    sec.hidden = false;
    const step = 360 / n;
    sec.innerHTML = `<div class="wh">
      <div class="wh-disc" aria-hidden="true"><div class="wh-rot"><div class="wh-label"><span>ROESSEL</span><span>&amp;CODINA</span><small>La Garriga</small></div>${Array.from({ length: n * 2 }, (_, i) => `<span class="wh-x" data-a="${(i + 0.5) * step / 2}" data-r="${0.62 + (i % 3) * 0.09}">${EXTRAS[i % EXTRAS.length]}</span>`).join('')}</div></div>
      <ul class="wh-items">${ids.map((id, i) => `<li class="wh-it"><a href="producto.html?id=${id}" tabindex="-1" aria-hidden="true"><img src="img/p/${R.p[id].i[0]}.jpg" alt="" width="458" height="458" loading="lazy"></a></li>`).join('')}</ul>
      <svg class="wh-arm" viewBox="0 0 220 300" aria-hidden="true"><circle cx="170" cy="40" r="30" fill="#1d2426" stroke="#3b4548" stroke-width="2"/><circle cx="170" cy="40" r="10" fill="#97a2a4"/><path d="M170 40 L150 210 L70 262" fill="none" stroke="#c3cccd" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="250" width="46" height="22" rx="5" transform="rotate(-30 63 261)" fill="#2b7f85"/></svg>
      <p class="wh-speed" aria-hidden="true"></p>
      <div class="wh-panel">${intro ? `<p class="wh-h1">${intro}</p>` : ''}
        <p class="wh-lbl">${esc(label)} <span class="wh-cnt"></span></p>
        <div class="wh-txt" aria-live="polite"><p class="wh-br"><span></span><b class="wh-code"></b></p><h3 class="wh-n"></h3><p class="wh-k"></p><ul class="wh-tags"></ul><p class="wh-pr"></p></div>
        <div class="wh-ctas"><a class="pill wh-go" href="#">Ver producto</a>
          <button type="button" class="rb wh-prev" aria-label="Producto anterior"><svg viewBox="0 0 20 20"><path d="m12 4-6 6 6 6"/></svg></button>
          <button type="button" class="rb wh-next" aria-label="Producto siguiente"><svg viewBox="0 0 20 20"><path d="m8 4 6 6-6 6"/></svg></button></div>
      </div></div>`;
    const wh = sec.querySelector('.wh'), disc = sec.querySelector('.wh-disc'), rot = sec.querySelector('.wh-rot'), arm = sec.querySelector('.wh-arm'), speed = sec.querySelector('.wh-speed');
    const items = [...sec.querySelectorAll('.wh-it')], xs = [...sec.querySelectorAll('.wh-x')];
    const txt = sec.querySelector('.wh-txt');
    let geo, pos = 0, act = -1;

    const layout = () => {
      const W = wh.clientWidth, H = wh.clientHeight, mob = W < 760;
      const D = mob ? W * 1.35 : Math.min(H * 1.5, W * 1.05);
      const cx = mob ? W * 0.02 : 0, cy = mob ? H * 0.27 : H * 0.5;
      geo = { D, cx, cy, R: D * 0.36, card: mob ? 92 : Math.min(150, H * 0.17) };
      Object.assign(disc.style, { width: D + 'px', height: D + 'px', left: cx - D / 2 + 'px', top: cy - D / 2 + 'px' });
      xs.forEach(x => { const a = +x.dataset.a * Math.PI / 180, r = D / 2 * +x.dataset.r; Object.assign(x.style, { left: D / 2 + r * Math.cos(a) + 'px', top: D / 2 + r * Math.sin(a) + 'px' }); });
      items.forEach(it => { it.style.width = it.style.height = geo.card + 'px'; });
      const ax = cx + geo.R + geo.card * 0.55, aw = mob ? 120 : 190;
      Object.assign(arm.style, { width: aw + 'px', left: ax - aw * 0.18 + 'px', top: cy - aw * 1.36 * 0.87 + 'px' });
      Object.assign(speed.style, { left: ax + aw * 0.3 + 'px', top: cy + 8 + 'px' });
      draw(pos);
    };
    // Solo se escribe en el DOM lo que cambia (más fluido en el móvil)
    const last = items.map(() => ({}));
    // El disco nunca para: gira despacio aunque no se toque nada (en el reloj de GSAP, parado fuera de pantalla)
    let idle = 0, seen = true;
    const draw = p => {
      pos = p;
      const { cx, cy, R: r } = geo;
      rot.style.transform = `rotate(${(idle - p * step).toFixed(2)}deg)`;
      items.forEach((it, i) => {
        let a = ((i - p) * step) % 360; if (a > 180) a -= 360; if (a < -180) a += 360;
        const t = Math.min(Math.abs(a) / step, 1), rad = a * Math.PI / 180, L = last[i];
        const op = Math.max(0, 1 - Math.max(0, Math.abs(a) - step) / 110);
        if (op === 0 && L.op === 0) return;
        it.style.transform = `translate3d(${(cx + r * Math.cos(rad) - geo.card / 2).toFixed(1)}px,${(cy + r * Math.sin(rad) - geo.card / 2).toFixed(1)}px,0) scale(${(1.55 - t * 0.7).toFixed(3)})`;
        if (op !== L.op) { it.style.opacity = op.toFixed(3); L.op = op; }
        const z = 10 - Math.round(t * 5), on = t < 0.5;
        if (z !== L.z) { it.style.zIndex = z; L.z = z; }
        if (on !== L.on) { it.classList.toggle('on', on); L.on = on; }
      });
      const i = ((Math.round(p) % n) + n) % n;
      if (i !== act) setActive(i);
    };
    const setActive = i => {
      const first = act < 0; act = i;
      const id = ids[i], p = R.p[id], tg = tags(p);
      const fill = () => {
        sec.querySelector('.wh-cnt').textContent = `${String(i + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
        sec.querySelector('.wh-br span').textContent = p.b;
        sec.querySelector('.wh-code').textContent = 'Modelo ' + code(p);
        sec.querySelector('.wh-n').textContent = p.n;
        sec.querySelector('.wh-k').textContent = p.k;
        sec.querySelector('.wh-tags').innerHTML = tg.map(([l, v]) => `<li>${l ? `<small>${esc(l)}</small>` : ''}${esc(v)}</li>`).join('');
        sec.querySelector('.wh-pr').innerHTML = `<b>${eur(p.pr)}</b>${p.o > p.pr ? `<s>${eur(p.o)}</s><span class="off">Oferta -${Math.round((1 - p.pr / p.o) * 100)} %</span>` : ''}`;
        sec.querySelector('.wh-go').href = 'producto.html?id=' + id;
        sec.querySelector('.wh-go').setAttribute('aria-label', 'Ver producto: ' + p.n);
        speed.innerHTML = tg[0] ? `${tg[0][0] ? `<small>${esc(tg[0][0])}</small>` : ''}${esc(tg[0][1])}` : `<small>Precio</small>${eur(p.pr)}`;
      };
      // Cambio rápido de texto: el disco no para, solo cambian las palabras
      if (first || !G || reduce) return fill();
      G.to([txt, speed], { autoAlpha: 0, y: -8, duration: 0.15, ease: 'power2.in', overwrite: true, onComplete: () => { fill(); G.fromTo([txt, speed], { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }); } });
    };

    let st = null;
    const go = d => {
      const target = ((act + d) % n + n) % n;
      if (st) { const y = st.start + (st.end - st.start) * target / (n - 1); window.__lenis ? window.__lenis.scrollTo(y, { duration: 1 }) : scrollTo({ top: y, behavior: 'smooth' }); }
      else if (G && !reduce) { const o = { p: pos }; G.to(o, { p: target, duration: 0.8, ease: 'power3.inOut', onUpdate: () => draw(o.p) }); }
      else draw(target);
    };
    sec.querySelector('.wh-prev').addEventListener('click', () => go(-1));
    sec.querySelector('.wh-next').addEventListener('click', () => go(1));
    layout();
    addEventListener('resize', layout);
    const spin = (t, dt) => { if (!seen) return; idle += dt * 0.006; rot.style.transform = `rotate(${(idle - pos * step).toFixed(2)}deg)`; };
    const vo = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    vo.observe(sec);
    if (anim) G.ticker.add(spin);
    if (anim) st = ST.create({ trigger: sec, start: 'top 61px', end: () => '+=' + (n - 1) * Math.max(innerHeight * 0.45, 320), pin: wh, pinSpacing: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true, onUpdate: s => draw(s.progress * (n - 1)) });
    return { kill() { removeEventListener('resize', layout); vo.disconnect(); if (anim) G.ticker.remove(spin); if (st) st.kill(true); } };
  };
})();
