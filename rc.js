(() => {
  const S = 'https://www.roesselcodina.com/';
  // Productos reales de la tienda (precios a 12/12/2026)
  const P = {
    f7: ['Dynavoice', 'Magic F-7, pareja de suelo', 495, 550, 'altavoces-de-suelo-negros/133-dynavoice-magic-f-7-negro-pareja-de-altavoces-de-suelo-hifi-de-3-vias-con-doble-woofer-de-65.html'],
    s4: ['Dynavoice', 'Magic S-4, pareja de estantería', 152.99, 169.99, 'altavoces-de-estanteria-negros/198-dynavoice-magic-s-4-negro-pareja-de-altavoces-de-estanteria-hi-fi-2-no-bluetooth.html'],
    lcr4: ['Dynavoice', 'Magic LCR-4, pareja negro mate', 225, 250, 'altavoces-de-estanteria-negros/202-dynavoice-magic-lcr-4-negro-mate-altavoces-pasivos-para-hifi-y-cine-en-casa-ideales-para-dolby-atmos-pareja.html'],
    sub10: ['Dynavoice', 'Magic SUB-MW10, subwoofer de 10"', 283.5, 315, 'subwoofers-activos-negros/2002-dynavoice-magic-sub-mw10-negro-subwoofer-amplificado-10.html'],
    around5: ['Dynavoice', 'Magic Around-5, pareja surround', 252, 280, 'altavoces-para-colgar-en-pared-negros/1574-dynavoice-magic-around-5-pareja-de-altavoces-surround-cuadripolares-para-home-cinema-negro.html'],
    fx4: ['Dynavoice', 'Magic FX-4, pareja Dolby Atmos', 216, 240, 'altavoces-de-estanteria-negros/199-dynavoice-magic-fx-4-negro-pareja-de-altavoces-paredtecho-ideal-dolby-atmos.html'],
    c4: ['Dynavoice', 'Magic C-4, altavoz central', 126, 140, 'altavoces-centrales-negros/178-dynavoice-magic-c-4-negro-altavoz-central.html'],
    sc4b: ['System One', 'SC4B, selector para 4 pares de altavoces', 116.99, 129.99, 'selectores-para-altavoces/1841-system-one-sc4b-selector-para-4-pares-de-altavoces-con-control-de-volumen-e-impedancia-corregida.html'],
    stand180: ['Multibrackets', 'Display Stand 180, soporte TV de suelo 24-65"', 269.99, 299.99, 'peanas-tv-para-escaparates/1747-multibrackets-display-stand-180-single-black-floormount-soporte-tv-de-suelo-24-65-anclaje-al-suelo.html'],
    damper: ['Dynavoice', 'Damper 28-4, 4 amortiguadores antivibración', 10.8, 12, 'bases-y-puntas-para-altavoces/2122-dynavoice-damper-28-4-pack-de-4-amortiguadores-de-espuma-antivibracion-para-altavoces-y-equipos-hi-fi-beige.html'],
    coax: ['KAC', 'KAC-COAX1, cable coaxial digital, 1 m', 10.8, 12, 'cables-1-rca-1-rca-coaxial-digital/2191-kac-coax1-cable-coaxial-digital-de-audio-y-video-75rca-a-1-rca-ofc-1-m.html'],
    prn150: ['System One', 'PRN150, cable de altavoz 2x1,5 mm, por metro', 1.79, 1.99, 'cables-de-2-x-15-mm/1881-system-one-prn150-cable-de-altavoz-ofc-2x15mm-negro.html'],
    cablesock: ['Multibrackets', 'Cable Sock, malla ocultacables, por metro', 4.95, 5.5, 'cierre-velcro/1100-multibrackets-cable-sock-velcro-black-por-metros-malla-ocultacables-con-cierre-de-velcro-negra.html'],
    roco1dd: ['RO&CO', '1DD, disco dorado para puntas de altavoz', 3.78, 4.2, 'bases-y-puntas-para-altavoces/1823-roco-1dd-disco-protector-metalico-dorado-para-puntas-de-altavoces-hi-fi-de-25-mm.html']
  };
  // Productos con ficha propia en esta web; el resto enlaza a la tienda
  const LOCAL = new Set(['133', '198', '202', '2002', '1574', '199', '178', '1841', '1881']);
  const href = url => { const id = (url.match(/\/(\d+)-/) || [])[1]; return LOCAL.has(id) ? 'producto.html?id=' + id : S + url; };
  const eur = n => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }) + ' €';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };

  /* ---------- Configurador de cine en casa ---------- */
  const EAR = [200, 262];
  const ROLES = {
    front: { p: 's4', role: 'Frontales', w: 20, h: 16, at: [[110, 72], [290, 72]] },
    sub: { p: 'sub10', role: 'Subwoofer', w: 24, h: 24, at: [[340, 104]], noTurn: true },
    center: { p: 'c4', role: 'Central', w: 36, h: 12, at: [[200, 62]] },
    surr: { p: 'around5', role: 'Traseros', w: 18, h: 18, at: [[36, 214], [364, 214]] },
    atmos: { p: 'fx4', role: 'Dolby Atmos, en el techo', w: 22, h: 16, at: [[132, 150], [268, 150]], ceil: true }
  };
  const SYS = {
    '2.0': [['front'], 'Dos altavoces delante. Para música, y para que la tele se oiga mucho mejor que con sus propios altavoces.'],
    '2.1': [['front', 'sub'], 'Añadimos un subwoofer: los graves de películas y canciones se notan en el pecho.'],
    '3.1': [['front', 'center', 'sub'], 'Con altavoz central, los diálogos salen de la pantalla y se entienden siempre, aunque haya explosiones.'],
    '5.1': [['front', 'center', 'sub', 'surr'], 'Dos altavoces detrás del sofá. El sonido te rodea, como en una sala de cine.'],
    '5.1.2': [['front', 'center', 'sub', 'surr', 'atmos'], 'Dos altavoces en el techo para Dolby Atmos: la lluvia y los helicópteros pasan por encima de ti.']
  };
  const NS = 'http://www.w3.org/2000/svg';
  const room = document.querySelector('.room');
  const layer = room.querySelector('.spk-layer');
  const waves = room.querySelector('.waves');
  const list = document.querySelector('.kit-list');
  const what = document.querySelector('.kit-what');
  const total = document.querySelector('.kit-total strong');
  const mail = document.querySelector('.kit-mail');
  const seg = document.querySelector('.seg');
  const ind = seg.querySelector('.seg-ind');
  const btns = [...seg.querySelectorAll('button')];

  // Dibuja todos los altavoces una vez; luego solo se encienden o apagan.
  const roleNum = {};
  Object.entries(ROLES).forEach(([key, r]) => {
    r.at.forEach(([x, y]) => {
      const ang = r.noTurn ? 0 : Math.atan2(EAR[0] - x, y - EAR[1]) * 180 / Math.PI + 180;
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${x} ${y}) rotate(${ang.toFixed(1)})`);
      g.innerHTML = `<g class="spk off${r.ceil ? ' ceil' : ''}" data-role="${key}" tabindex="-1" role="button" data-label="${r.role}: ${P[r.p][1]}" aria-label="${r.role}: ${P[r.p][1]}">
        <circle r="20" fill="transparent"/>
        <rect class="ring" x="${-r.w / 2 - 5}" y="${-r.h / 2 - 5}" width="${r.w + 10}" height="${r.h + 10}" rx="7"/>
        <rect class="body" x="${-r.w / 2}" y="${-r.h / 2}" width="${r.w}" height="${r.h}" rx="3"/>
        ${key === 'sub' ? '<circle r="8" fill="url(#cone)"/>' : `<circle cy="${r.h / 2 - 1}" r="${Math.min(r.w, r.h) / 4}" fill="#5b5b5f"/>`}
        <text class="tag" y="-${r.h / 2 + 8}" transform="rotate(${(-ang).toFixed(1)} 0 -${r.h / 2 + 8})"></text>
      </g>`;
      layer.appendChild(g);
    });
  });
  const spks = [...layer.querySelectorAll('.spk')];

  function drawWaves(roles) {
    waves.innerHTML = '';
    if (reduce) return;
    roles.forEach((key, ri) => {
      if (key === 'sub') return;
      ROLES[key].at.forEach(([x, y], si) => {
        const a = Math.atan2(EAR[1] - y, EAR[0] - x);
        [22, 36, 50].forEach((rad, k) => {
          const a1 = a - 0.42, a2 = a + 0.42;
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', `M${x + rad * Math.cos(a1)} ${y + rad * Math.sin(a1)}A${rad} ${rad} 0 0 1 ${x + rad * Math.cos(a2)} ${y + rad * Math.sin(a2)}`);
          p.style.animationDelay = `${(k * 0.55 + ri * 0.12 + si * 0.06).toFixed(2)}s`;
          if (ROLES[key].ceil) p.style.strokeDasharray = '3 4';
          waves.appendChild(p);
        });
      });
    });
  }

  function highlight(key, on) {
    spks.forEach(s => s.classList.toggle('hl', on && s.dataset.role === key));
    list.querySelectorAll('li').forEach(li => li.classList.toggle('hl', on && li.dataset.role === key));
  }

  function moveInd(b) {
    ind.style.width = b.offsetWidth + 'px';
    ind.style.transform = `translateX(${b.offsetLeft}px)`;
  }

  function setSys(id, focus) {
    const [roles, text] = SYS[id];
    btns.forEach(b => { const on = b.dataset.sys === id; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; if (on) { moveInd(b); if (focus) b.focus(); } });
    what.textContent = text;
    let sum = 0;
    list.innerHTML = '';
    roles.forEach((key, i) => {
      const r = ROLES[key], [br, name, pr, old, url] = P[r.p];
      sum += pr;
      roleNum[key] = i + 1;
      const li = el(`<li data-role="${key}">
        <img src="img/${r.p}.jpg" alt="" width="64" height="64" loading="lazy">
        <div><span class="role">${i + 1}. ${r.role}</span><a href="${href(url)}">${br} ${name}</a></div>
        <span class="pr">${eur(pr)}<s>${eur(old)}</s></span></li>`);
      li.style.animationDelay = i * 60 + 'ms';
      li.addEventListener('pointerenter', () => highlight(key, true));
      li.addEventListener('pointerleave', () => highlight(key, false));
      list.appendChild(li);
    });
    spks.forEach(s => {
      const on = roles.includes(s.dataset.role);
      s.classList.toggle('off', !on);
      s.setAttribute('tabindex', on ? '0' : '-1');
      s.querySelector('.tag').textContent = on ? roleNum[s.dataset.role] : '';
      s.setAttribute('aria-label', (on ? roleNum[s.dataset.role] + '. ' : '') + s.dataset.label);
    });
    total.textContent = eur(sum);
    drawWaves(roles);
    const lines = roles.map(k => `- ${ROLES[k].role}: ${P[ROLES[k].p][0]} ${P[ROLES[k].p][1]} (${eur(P[ROLES[k].p][2])})`).join('\n');
    mail.href = 'mailto:info@roesselcodina.com?subject=' + encodeURIComponent(`Equipo de cine en casa ${id}`) +
      '&body=' + encodeURIComponent(`Hola, me interesa este equipo ${id}:\n${lines}\nTotal: ${eur(sum)}\n\n¿Tenéis stock? ¿Qué amplificador me recomendáis?\n`);
  }

  btns.forEach((b, i) => {
    b.addEventListener('click', () => setSys(b.dataset.sys));
    b.addEventListener('keydown', e => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      setSys(btns[(i + d + btns.length) % btns.length].dataset.sys, true);
    });
  });
  spks.forEach(s => {
    const go = () => {
      const key = s.dataset.role;
      highlight(key, true);
      const li = list.querySelector(`li[data-role="${key}"]`);
      if (li && matchMedia('(max-width:980px)').matches) li.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
      clearTimeout(s._t); s._t = setTimeout(() => highlight(key, false), 2200);
    };
    s.addEventListener('click', go);
    s.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    s.addEventListener('pointerenter', () => highlight(s.dataset.role, true));
    s.addEventListener('pointerleave', () => highlight(s.dataset.role, false));
  });
  setSys('5.1');
  addEventListener('resize', () => moveInd(seg.querySelector('[aria-checked=true]')));

  /* ---------- Ofertas: disco de vinilo (wheel.js) ---------- */
  const wsec = document.querySelector('.wheel');
  const wheel = () => window.RCWheel && window.RC && window.RCWheel(wsec, wsec.dataset.ids.split(','), 'Destacados', 'Sonido de verdad. Desde La Garriga.');

  /* ---------- Mapa: solo se carga si se pide (sin cookies de Google antes) ---------- */
  const ml = document.querySelector('.map-load');
  ml.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = ml.dataset.src; f.title = 'Mapa de la tienda Roessel Codina en La Garriga'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    ml.replaceWith(f);
  });

  /* ---------- Frase: palabra a palabra ---------- */
  const say = document.querySelector('.say-t');
  const sayText = say.textContent;
  say.innerHTML = `<span class="sr">${sayText}</span>` + sayText.split(' ').map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
  const words = [...say.querySelectorAll('.w')];

  /* ---------- Por dentro: altavoz desmontado ---------- */
  const parts = [...document.querySelectorAll('.xparts li')];
  const layers = [...document.querySelectorAll('.xl')];
  const spin = document.querySelector('.xspin');
  const desk = matchMedia('(min-width:981px)');
  let yaw = 0, curP = 0.35;
  function explode(p) {
    curP = p;
    const d = p * (desk.matches ? 120 : 64);
    layers.forEach(l => { const k = 1.5 - +l.dataset.l; l.style.transform = `translateZ(${(k * d).toFixed(1)}px) translateX(${(-k * d * 0.18).toFixed(1)}px)`; });
    spin.style.transform = `rotateX(6deg) rotateY(${(-22 - p * 26 + yaw).toFixed(1)}deg)`;
  }
  // Pieza enfocada (-1 = ninguna): solo cambia cuando se toca una pieza
  let part = -1;
  function setPart(i) {
    part = i;
    parts.forEach(li => { const on = +li.dataset.l === i; li.classList.toggle('on', on); li.querySelector('button').setAttribute('aria-expanded', on); });
    layers.forEach(l => { const k = +l.dataset.l; l.classList.toggle('dim', i >= 0 && k < i); l.classList.toggle('back', i >= 0 && k > i); l.classList.toggle('focus', k === i); });
  }
  parts.forEach(li => li.querySelector('button').addEventListener('click', () => { const i = +li.dataset.l; setPart(part === i ? -1 : i); if (part >= 0 && curP < 0.6) explodeTo(0.85);
    // En el móvil, que el altavoz quede a la vista al tocar una pieza
    if (part >= 0 && !desk.matches) { const y = spin.parentNode.getBoundingClientRect().top + scrollY - 70; window.__lenis ? window.__lenis.scrollTo(y, { duration: 0.8 }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); } }));
  let explodeTo = p => explode(p);
  // Arrastrar para girarlo
  let drag = null;
  spin.parentNode.addEventListener('pointerdown', e => { drag = { x: e.clientX, y0: yaw }; spin.parentNode.setPointerCapture(e.pointerId); });
  spin.parentNode.addEventListener('pointermove', e => { if (!drag) return; yaw = Math.max(-40, Math.min(40, drag.y0 + (e.clientX - drag.x) * 0.3)); explode(curP); });
  ['pointerup', 'pointercancel'].forEach(t => spin.parentNode.addEventListener(t, () => { drag = null; }));
  setPart(-1); explode(0.35);

  const G = window.gsap, ST = window.ScrollTrigger;
  if (!G || !ST || reduce) {
    // Sin animaciones: todo visible y las piezas se eligen tocando
    words.forEach(w => w.classList.add('lit'));
    wheel();
    return;
  }
  G.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true });
  document.documentElement.classList.add('has-gsap');

  // Scroll suave (Lenis) sincronizado con ScrollTrigger
  const lenis = window.Lenis ? new window.Lenis({ lerp: 0.1, smoothWheel: true, anchors: { offset: -64 } }) : null;
  if (lenis) { lenis.on('scroll', ST.update); G.ticker.add(t => lenis.raf(t * 1000)); G.ticker.lagSmoothing(0); }
  window.__lenis = lenis;
  const goY = y => lenis ? lenis.scrollTo(y, { duration: 1.1 }) : window.scrollTo(0, y);

  // Cabecera: el disco de vinilo con los productos destacados
  wheel();
  G.from('.xstage', { scale: 0.85, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.dentro', start: 'top 70%', once: true } });

  // Apariciones suaves
  const rise = (sel, opts = {}) => G.utils.toArray(sel).forEach(n => G.from(n, { y: 40, autoAlpha: 0, duration: 1, ease: 'power4.out', ...opts, scrollTrigger: { trigger: n, start: 'top 85%', once: true } }));
  rise('.sec-head, .dentro-copy, .cine-grid, .tienda > *, .brands-lead');
  G.from('.trust li', { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.9, ease: 'power4.out', scrollTrigger: { trigger: '.trust', start: 'top 90%', once: true } });
  G.from('.specs li', { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.9, ease: 'power4.out', scrollTrigger: { trigger: '.specs', start: 'top 88%', once: true } });

  // Cifras que cuentan
  document.querySelectorAll('.specs b').forEach(b => {
    const n = +b.dataset.n; if (!n) return;
    const o = { v: 0 };
    G.to(o, { v: n, duration: 1.4, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); }, scrollTrigger: { trigger: b, start: 'top 90%', once: true } });
  });

  // Altavoz: se despliega en 3D mientras la sección entra (sin fijar la pantalla)
  const xs = { p: 0.1 };
  ST.create({ trigger: '.dentro-in', start: 'top 85%', end: 'center 45%', scrub: 0.8, onUpdate: s => G.to(xs, { p: 0.1 + s.progress * 0.8, duration: 0.3, overwrite: true, onUpdate: () => explode(xs.p) }) });
  explodeTo = p => G.to(xs, { p, duration: 0.8, ease: 'power3.out', overwrite: true, onUpdate: () => explode(xs.p) });

  // Frase: se ilumina palabra a palabra
  ST.create({ trigger: '.say', start: 'top 75%', end: 'bottom 40%', scrub: true,
    onUpdate: s => { const n = Math.round(s.progress * words.length); words.forEach((w, i) => w.classList.toggle('lit', i < n)); } });

  // Botones magnéticos
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (fine) {
    document.querySelectorAll('.mag').forEach(m => {
      const mx = G.quickTo(m, 'x', { duration: 0.45, ease: 'power3' }), my = G.quickTo(m, 'y', { duration: 0.45, ease: 'power3' });
      m.addEventListener('pointermove', e => { const r = m.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.22); my((e.clientY - r.top - r.height / 2) * 0.3); });
      m.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  ST.sort();
  addEventListener('load', () => ST.refresh());
})();
