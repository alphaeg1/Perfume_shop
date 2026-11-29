/* Lampika shop — the scroll experience.
   Signature: a perfume bottle arrives in pieces, assembles, fills with gold and gets capped as you scroll.
   Around it: a word band that leans with your scroll, titles whose words fly in and settle, cards that
   snap together, a footer wordmark that fills like a bottle. Honors prefers-reduced-motion. */
(function () {
  const RM = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const EN = window.__LANG === 'en';
  const T = (s) => (window.__T ? window.__T(String(s)) : String(s));
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeIO = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // seeded, so the scattered pieces land the same way on every visit
  let seed = 20261129; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };
  const txt = (tag, cls, s) => { const e = el(tag, cls); e.textContent = T(s); return e; };
  const raw = (tag, cls, s) => { const e = el(tag, cls); e.textContent = s; return e; };
  const L = (ar, en) => (EN ? en : ar); // texts written directly in standard Arabic / English

  const BOTTLE = (word) => `
<svg class="lx-bottle" viewBox="0 0 200 340" aria-hidden="true">
  <defs>
    <linearGradient id="lxGlass" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".35" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".22"/></linearGradient>
    <linearGradient id="lxLiq" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE07A"/><stop offset=".45" stop-color="#F2C230"/><stop offset="1" stop-color="#A8770F"/></linearGradient>
    <linearGradient id="lxGold" x1="0" x2="1"><stop offset="0" stop-color="#8A5E0C"/><stop offset=".35" stop-color="#F2C230"/><stop offset=".55" stop-color="#FFF1B8"/><stop offset=".75" stop-color="#E0A812"/><stop offset="1" stop-color="#7A520A"/></linearGradient>
    <linearGradient id="lxCap" x1="0" x2="1"><stop offset="0" stop-color="#14110b"/><stop offset=".42" stop-color="#3a3122"/><stop offset=".5" stop-color="#5e4d2f"/><stop offset=".58" stop-color="#2a241a"/><stop offset="1" stop-color="#0b0906"/></linearGradient>
    <linearGradient id="lxSweep" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="lxIn"><path d="M46 152q0-13 16-13h76q16 0 16 13v146q0 18-18 18H64q-18 0-18-18z"/></clipPath>
  </defs>
  <g class="lx-p" data-part="body"><path d="M40 150q0-17 20-17h80q20 0 20 17v150q0 22-22 22H62q-22 0-22-22z" fill="url(#lxGlass)" stroke="#F2C230" stroke-opacity=".6" stroke-width="1.6"/></g>
  <g class="lx-p" data-part="liquid"><g clip-path="url(#lxIn)"><g class="lx-liq"><rect x="30" y="4" width="140" height="340" fill="url(#lxLiq)"/><path d="M30 6q17.5-8 35 0t35 0 35 0 35 0v6H30z" fill="#FFF1B8" fill-opacity=".6"/></g><rect class="lx-sweep" x="20" y="120" width="34" height="220" fill="url(#lxSweep)"/></g></g>
  <g class="lx-p" data-part="label"><rect x="62" y="210" width="76" height="52" rx="3" fill="#0B0906" fill-opacity=".78" stroke="url(#lxGold)" stroke-width="1.2"/><text x="100" y="239" text-anchor="middle" font-family="'Bodoni Moda',serif" font-size="12" letter-spacing="2.6" fill="#F2C230">${word}</text><line x1="82" y1="248" x2="118" y2="248" stroke="#F2C230" stroke-opacity=".6" stroke-width=".8"/></g>
  <g class="lx-p" data-part="shine"><rect x="52" y="158" width="7" height="120" rx="3.5" fill="#fff" fill-opacity=".4"/><rect x="141" y="170" width="3" height="56" rx="1.5" fill="#fff" fill-opacity=".24"/></g>
  <g class="lx-p" data-part="neck"><rect x="86" y="114" width="28" height="22" rx="3" fill="url(#lxGlass)" stroke="#F2C230" stroke-opacity=".55" stroke-width="1.2"/></g>
  <g class="lx-p" data-part="collar"><rect x="76" y="100" width="48" height="16" rx="3" fill="url(#lxGold)"/><rect x="76" y="106" width="48" height="2" fill="#7A520A" fill-opacity=".6"/></g>
  <g class="lx-p" data-part="cap"><path d="M70 16h60l8 82H62z" fill="url(#lxCap)" stroke="url(#lxGold)" stroke-width="1.4"/><path d="M84 20h9l-3 74h-11z" fill="#fff" fill-opacity=".09"/><rect x="62" y="92" width="76" height="8" rx="2" fill="url(#lxGold)"/></g>
  <circle class="lx-ring" cx="100" cy="100" r="44" fill="none" stroke="#FFE07A" stroke-width="2"/>
</svg>`;

  // exploded start (x, y in the 200x340 box, degrees, scale) and the scroll window each part travels in
  const START = { cap: [70, -150, 40, 1], collar: [-104, -70, -50, 1], neck: [110, -20, 70, 1], body: [-6, 90, -10, 0.88], liquid: [-6, 90, -10, 0.88], label: [-130, 40, -30, 1.1], shine: [60, 20, 14, 1] };
  const WIN = { body: [0, 0.26], liquid: [0, 0.26], neck: [0.05, 0.3], collar: [0.09, 0.33], cap: [0.12, 0.36], label: [0.42, 0.58], shine: [0.76, 0.86] };

  const LUX = {
    rm: RM,
    stage(site) {
      const word = String(site.nameEn || 'LAMPIKA').toUpperCase().slice(0, 12);
      const s = el('section', 'lx-stage' + (RM ? ' rm' : '')); s.id = 'lx-stage';
      const pin = el('div', 'lx-pin');
      const mark = el('div', 'lx-word'); mark.setAttribute('aria-label', word); mark.dir = 'ltr';
      [...word].forEach((ch) => { const sp = el('span'); sp.textContent = ch; sp.dataset.x = String(Math.round((rnd() - 0.5) * 280)); sp.dataset.y = String(Math.round((rnd() - 0.3) * 220)); sp.dataset.r = String(Math.round((rnd() - 0.5) * 120)); mark.appendChild(sp); });
      const lines = el('div', 'lx-lines');
      [['كل ريحة بتبدأ من هنا', 0.0, 0.3], ['اختار الحجم… وإحنا نملاها', 0.33, 0.6], ['وتتقفل على ذوقك', 0.61, 0.79]].forEach(([t, a, b]) => { const l = txt('p', 'lx-l', t); l.dataset.a = a; l.dataset.b = b; lines.appendChild(l); });
      const end = el('div', 'lx-end');
      end.append(txt('h1', 'lx-h', 'ريحتك… توصلك لحد البيت'), txt('p', 'lx-sub', 'اطلب من موبايلك، والفرع يكلمك يأكّد ويتفق معاك على التوصيل'));
      const go = txt('button', 'lx-cta', 'اختار ريحتك'); go.addEventListener('click', () => LUX.toShop()); end.appendChild(go);
      const hint = el('div', 'lx-hint'); hint.append(el('i'), txt('span', null, 'اسحب لتحت'));
      const skip = txt('button', 'lx-skip', 'تخطّى للمنتجات'); skip.addEventListener('click', () => LUX.toShop());
      pin.append(el('div', 'lx-glow'), el('canvas', 'lx-mist'), mark, txt('div', 'lx-ar', site.name || 'لامبيكا'), el('div', 'lx-bwrap', BOTTLE(word)), lines, end, hint, skip);
      s.appendChild(pin);
      return s;
    },
    toShop() { const t = document.getElementById('lx-shop'); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 64, behavior: RM ? 'auto' : 'smooth' }); },
    // two gold tapes crossing; each slides its own way and leans with your scroll
    band() {
      const b = el('div', 'lx-band'); b.setAttribute('aria-hidden', 'true'); b.dir = 'ltr';
      const W1 = EN ? ['LAMPIKA', 'Perfumes', 'Oils', 'Incense', 'Bakhoor'] : ['LAMPIKA', 'عطور', 'زيوت', 'بخور', 'مباخر'];
      const W2 = EN ? ['Your scent, your size', 'Delivered to your door', 'Filled fresh'] : ['عطرك على مقاسك', 'يصلك حتى بيتك', 'يُعبّأ أمامك'];
      [[W1, 'a'], [W2, 'b']].forEach(([W, k]) => {
        const row = el('div', 'lx-band-row lx-r' + k);
        for (let r = 0; r < 4; r++) W.forEach((w, i) => { const sp = el('span', /^[A-Z]+$/.test(w) ? 'en' : ''); sp.textContent = w; if (r === 1 && i === 0) sp.dataset.lap = '1'; row.appendChild(sp); row.appendChild(el('i')); });
        b.appendChild(row);
      });
      return b;
    },
    // scent families on a ring: scroll turns it, a sideways swipe spins it, tap a family to bring it up
    wheel() {
      const F = [['عود', 'Oud', 'دافئ وعميق… عطر المناسبات', 'Deep and warm, made for occasions'], ['مسك', 'Musk', 'نظيف وناعم… يناسب كل يوم', 'Clean and soft, for every day'], ['عنبر', 'Amber', 'دافئ وحلو… يدوم طوال اليوم', 'Warm and sweet, lasts all day'], ['فانيليا', 'Vanilla', 'حلو وهادئ… لمحبي الدفء', 'Sweet and calm, for lovers of warmth'], ['ورد', 'Rose', 'رقيق وأنثوي… كالورد الطبيعي', 'Delicate, like a real rose'], ['حمضيات', 'Citrus', 'منعش وخفيف… للصيف والعمل', 'Fresh and light, for summer and work'], ['خشبي', 'Woody', 'رزين وجذاب… لمسة فخامة', 'Composed and magnetic, a touch of luxury'], ['فواكه', 'Fruity', 'مبهج وشبابي… رائحة طازجة', 'Bright and youthful, freshly picked']];
      const s = el('section', 'lx-wheel'); s.id = 'lx-wheel';
      s.append(raw('h2', 'lx-wh', L('عائلات العطور', 'Scent families')), raw('p', 'lx-wp', L('لا تتذكر اسم العطر؟ اختر عائلته واكتب وصفه في خانة نوع الزيت، والفرع يساعدك.', "Can't recall the name? Pick its family, describe it in the oil field and the branch will help.")));
      const box = el('div', 'lx-wbox'); const ring = el('div', 'lx-wring');
      ring.innerHTML = '<svg viewBox="0 0 300 300" aria-hidden="true"><circle cx="150" cy="150" r="128" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-dasharray="1 6"/><circle cx="150" cy="150" r="104" fill="none" stroke="currentColor" stroke-opacity=".5"/></svg>';
      F.forEach((f, i) => { const b = el('button', 'lx-fam'); b.type = 'button'; b.style.setProperty('--i', i); b.textContent = EN ? f[1] : f[0]; b.dataset.i = i; ring.appendChild(b); });
      const core = el('div', 'lx-wcore'); const cn = el('b'); const cd = el('small'); core.append(cn, cd);
      box.append(el('i', 'lx-wpin'), ring, core); s.appendChild(box);
      s._F = F; s._cn = cn; s._cd = cd;
      return s;
    },
    // how an order travels: a bottle rides the path down to the door as you scroll
    journey() {
      const s = el('section', 'lx-jr');
      s.append(raw('h2', 'lx-jh', L('كيف يصلك طلبك', 'How your order reaches you')));
      const map = el('div', 'lx-jmap');
      map.innerHTML = '<svg viewBox="0 0 100 520" preserveAspectRatio="none" aria-hidden="true"><path class="lx-jbase" d="M78 10 L78 70 C78 150 22 140 22 220 C22 300 78 290 78 370 C78 440 50 430 50 488" vector-effect="non-scaling-stroke"/><path class="lx-jline" pathLength="1" d="M78 10 L78 70 C78 150 22 140 22 220 C22 300 78 290 78 370 C78 440 50 430 50 488" vector-effect="non-scaling-stroke"/></svg>';
      const steps = [[78, 70, L('اختر عطرك وحجمه واطلب من هنا', 'Pick your scent and size, order here')], [22, 220, L('يتصل بك الفرع لتأكيد الطلب والعنوان', 'The branch calls to confirm your order and address')], [78, 370, L('يُعبّأ عطرك ويُغلق ويخرج إليك', 'Your bottle is filled, sealed and sent out')]];
      steps.forEach(([x, y, t], i) => {
        const d = el('i', 'lx-jdot'); d.style.left = x + '%'; d.style.top = y + 'px'; d.dataset.y = y; map.appendChild(d);
        const c = el('div', 'lx-jstep ' + (x > 50 ? 'l' : 'r')); c.style.top = (y - 34) + 'px';
        const n = el('b'); n.textContent = String(i + 1); const p = el('p'); p.textContent = t; c.append(n, p); map.appendChild(c);
      });
      const home = el('div', 'lx-jhome', '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/></svg>');
      home.appendChild(raw('span', null, L('بيتك', 'Your door')));
      const rider = el('div', 'lx-jrider', '<svg viewBox="0 0 32 48" width="24" height="36" aria-hidden="true"><path d="M11.2 1.2h9.6l1.3 8.6H9.9z" fill="#14110b" stroke="#F2C230" stroke-width="1"/><rect x="12" y="9.6" width="8" height="3.6" rx=".8" fill="#F2C230"/><rect x="4.8" y="13.2" width="22.4" height="33" rx="6" fill="#F2C230"/><rect x="8.6" y="18" width="2.2" height="20" rx="1.1" fill="#fff" opacity=".6"/></svg>');
      map.append(home, rider); s.appendChild(map);
      return s;
    },
    memory() {
      const s = el('section', 'lx-mem');
      s.append(txt('h2', 'lx-mh', 'ريحتك محفوظة على رقمك'), txt('p', 'lx-mp', 'اشتريت مننا قبل كده ومش فاكر الاسم؟ قول رقمك في أي فرع، ونقولك خدت إيه بالظبط.'));
      const card = el('div', 'lx-card');
      const f = el('div', 'lx-face lx-front'); const nb = el('b', 'lx-num'); nb.dir = 'ltr'; f.append(txt('small', null, 'رقم الموبايل'), nb, el('i', 'lx-chip'));
      const bk = el('div', 'lx-face lx-back'); bk.append(txt('small', null, 'آخر ريحة خدتها'), txt('b', null, 'ريحتك المفضلة'), txt('span', null, 'نفس النوع؟'));
      card.append(f, bk); s.appendChild(card);
      return s;
    },
    // Arabic letters must stay joined, so whole words fly in from alternating sides and settle
    splitWords(h2) {
      [...h2.childNodes].forEach((n) => {
        if (n.nodeType !== 3 || !n.textContent.trim()) return;
        const frag = document.createDocumentFragment(); let i = 0;
        n.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; } const sp = el('span', 'lx-w'); sp.textContent = w; sp.style.setProperty('--i', i); sp.style.setProperty('--dx', ((i % 2 ? 1 : -1) * (30 + i * 10)) + 'px'); sp.style.setProperty('--rz', ((i % 2 ? 1 : -1) * 8) + 'deg'); frag.appendChild(sp); i++; });
        h2.replaceChild(frag, n);
      });
    },
    footWord(site) { const w = el('div', 'lx-fword'); w.dir = 'ltr'; w.textContent = String(site.nameEn || 'LAMPIKA').toUpperCase().slice(0, 12); w.setAttribute('aria-hidden', 'true'); return w; },
    cartBottle(n) {
      const top = 44 - Math.min(1, n / 6) * 27;
      return `<svg class="lx-cb" viewBox="0 0 32 48" width="20" height="30" aria-hidden="true"><defs><clipPath id="lxcb"><rect x="6.6" y="16.4" width="18.8" height="27.6" rx="4.2"/></clipPath></defs><path d="M11.2 1.2h9.6l1.3 8.6H9.9z" fill="currentColor"/><rect x="12" y="9.6" width="8" height="3.6" rx=".8" fill="currentColor" opacity=".6"/><rect x="4.8" y="13.2" width="22.4" height="33" rx="6" fill="none" stroke="currentColor" stroke-width="2"/><g clip-path="url(#lxcb)"><rect x="0" y="${top}" width="32" height="40" fill="currentColor" opacity=".85"/></g></svg>`;
    },

    // wiring — called after every render
    mount(root) {
      LUX.unmount();
      root.classList.add('lx-on');
      const vhNow = () => window.innerHeight;
      const stage = root.querySelector('#lx-stage');
      const q = (s) => (stage ? [...stage.querySelectorAll(s)] : []);
      const parts = q('.lx-p'); const letters = q('.lx-word span'); const lines = q('.lx-l');
      const liq = stage && stage.querySelector('.lx-liq'); const ring = stage && stage.querySelector('.lx-ring'); const sweep = stage && stage.querySelector('.lx-sweep');
      const endEl = stage && stage.querySelector('.lx-end'); const bwrap = stage && stage.querySelector('.lx-bwrap');
      const bands = [...root.querySelectorAll('.lx-band-row')].map((r) => ({ r, period: 0, dir: r.classList.contains('lx-rb') ? 1 : -1 }));
      const fword = root.querySelector('.lx-fword');
      const grids = [...root.querySelectorAll('.grid')];
      const bar = document.querySelector('.bar');
      const shelf = root.querySelector('.cats'); const tiles = shelf ? [...shelf.querySelectorAll('.ctile')] : [];
      const chips = root.querySelector('.chips');
      const wheel = root.querySelector('#lx-wheel'); const wring = wheel && wheel.querySelector('.lx-wring'); const fams = wheel ? [...wheel.querySelectorAll('.lx-fam')] : [];
      const jr = root.querySelector('.lx-jr'); const jline = jr && jr.querySelector('.lx-jline'); const jrider = jr && jr.querySelector('.lx-jrider'); const jdots = jr ? [...jr.querySelectorAll('.lx-jdot')] : []; const jsteps = jr ? [...jr.querySelectorAll('.lx-jstep')] : [];
      const offs = [];
      let lastY = scrollY, vel = 0, raf = 0, alive = true, lean = 0, lastF = -1, slosh = 0, capped = false, wUser = 0, wTarget = null, lastFam = -1, pillOn = null;
      const timers = []; const offL = [];
      const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offL.push(() => t.removeEventListener(ev, fn, o)); };
      const measure = () => bands.forEach((b) => { const lap = b.r.querySelector('[data-lap]'); b.period = lap ? lap.offsetLeft - b.r.firstChild.offsetLeft : b.r.scrollWidth / 4; });

      // section titles split into words; giant ghost words drift behind each section
      root.querySelectorAll('.sec h2').forEach((h2) => { if (!h2.dataset.split) { h2.dataset.split = '1'; LUX.splitWords(h2); } });
      const ghosts = [...root.querySelectorAll('.sec[data-en]')].filter((x) => x.dataset.en).map((sec) => { const g = el('div', 'lx-ghost'); g.setAttribute('aria-hidden', 'true'); g.dir = 'ltr'; g.textContent = sec.dataset.en.toUpperCase(); sec.prepend(g); return [sec, g]; });

      // reveals
      const io = !RM && 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return; e.target.classList.add('in'); io.unobserve(e.target);
        if (e.target.classList.contains('lx-mem')) LUX.typeNumber(e.target);
      }), { rootMargin: '0px 0px -10% 0px' }) : null;
      let k = 0;
      root.querySelectorAll('.pc, .sec h2, .lx-mem, .ctile, .lx-wheel, .lx-jr, .lx-count').forEach((x) => { x.style.setProperty('--d', (k++ % 4) * 90 + 'ms'); if (io) io.observe(x); else { x.classList.add('in'); if (x.classList.contains('lx-mem')) LUX.typeNumber(x); } });

      // offer countdown, digits roll as they change
      root.querySelectorAll('.sec.offers[data-to]').forEach((sec) => {
        const to = sec.dataset.to; if (!/^\d{4}-\d\d-\d\d$/.test(to)) return;
        const end = new Date(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10), 23, 59, 59);
        if (end - Date.now() <= 0 || end - Date.now() > 100 * 86400000) return;
        const box = el('div', 'lx-count'); const U = EN ? ['days', 'hrs', 'min', 'sec'] : ['يوم', 'ساعة', 'دقيقة', 'ثانية'];
        const cells = U.map((u) => { const c = el('div', 'lx-cell'); const v = el('b'); c.append(v, raw('small', null, u)); box.appendChild(c); return v; });
        box.prepend(raw('span', 'lx-cl', L('ينتهي العرض بعد', 'Offer ends in')));
        const head = sec.querySelector('.off-head'); (head || sec.firstChild).after(box);
        const tick = () => { let d = Math.max(0, Math.floor((end - Date.now()) / 1000)); const v = [Math.floor(d / 86400), Math.floor(d % 86400 / 3600), Math.floor(d % 3600 / 60), d % 60];
          v.forEach((x, i) => { const t = String(x).padStart(2, '0'); if (cells[i].textContent !== t) { cells[i].textContent = t; if (!RM) { cells[i].classList.remove('roll'); void cells[i].offsetWidth; cells[i].classList.add('roll'); } } }); };
        tick(); timers.push(setInterval(tick, 1000));
        if (io) io.observe(box); else box.classList.add('in');
      });

      // scroll-progress pipette on the page edge
      const tube = el('div', 'lx-tube'); tube.setAttribute('aria-hidden', 'true'); tube.appendChild(el('i')); root.appendChild(tube);

      // gold mist (stage) — drawn only while the stage is on screen
      const cv = stage && stage.querySelector('.lx-mist'); const ctx = cv && cv.getContext ? cv.getContext('2d') : null;
      const dots = []; if (ctx && !RM) for (let i = 0; i < 44; i++) dots.push({ x: rnd(), y: rnd(), r: 0.6 + rnd() * 1.9, s: 0.2 + rnd() * 0.6, a: 0.18 + rnd() * 0.5, w: rnd() * 6.28 });
      const sizeCanvas = () => { if (!ctx) return; const d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); ctx.setTransform(d, 0, 0, d, 0, 0); };
      sizeCanvas(); measure();

      // touch: tilt the stage bottle, press-tilt cards with a glare, spin the wheel, mist where you tap
      if (stage && !RM) {
        const pin = stage.querySelector('.lx-pin');
        on(pin, 'pointermove', (e) => { const r = pin.getBoundingClientRect(); const dx = (e.clientX - r.left) / r.width - 0.5; const dy = (e.clientY - r.top) / r.height - 0.5; bwrap.style.rotate = `${(-dy).toFixed(3)} ${dx.toFixed(3)} 0 ${(Math.hypot(dx, dy) * 34).toFixed(1)}deg`; });
        on(pin, 'pointerleave', () => { bwrap.style.rotate = ''; });
      }
      const tilt = (e) => { const c = e.target.closest && e.target.closest('.pc'); if (!c || RM) return; const r = c.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; c.style.rotate = `${(0.5 - y).toFixed(2)} ${(x - 0.5).toFixed(2)} 0 9deg`; c.style.setProperty('--gx', (x * 100).toFixed(0) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(0) + '%'); c.classList.add('tilt'); };
      const untilt = (e) => { const c = e.target.closest && e.target.closest('.pc'); if (c) { c.style.rotate = ''; c.classList.remove('tilt'); } };
      on(root, 'pointerdown', tilt); on(root, 'pointerup', untilt); on(root, 'pointercancel', untilt); on(root, 'pointerout', untilt);
      on(root, 'pointermove', (e) => { if (e.pointerType === 'mouse') { const c = e.target.closest && e.target.closest('.pc'); if (c) tilt(e); } });
      if (wring) {
        let dragX = null;
        on(wring, 'pointerdown', (e) => { dragX = e.clientX; wTarget = null; });
        on(window, 'pointermove', (e) => { if (dragX === null) return; wUser += (e.clientX - dragX) * 0.7; dragX = e.clientX; });
        on(window, 'pointerup', () => { dragX = null; });
        on(window, 'pointercancel', () => { dragX = null; });
        fams.forEach((b) => on(b, 'click', () => { const i = +b.dataset.i; const R = wheelR(); const cur = ((i * 45 + R) % 360 + 540) % 360 - 180; wTarget = wUser - cur; }));
      }
      const wheelR = () => { if (!wheel) return 0; const r = wheel.getBoundingClientRect(); return wUser + (RM ? 0 : clamp((vhNow() - r.top) / (vhNow() + r.height)) * -200); };
      on(document, 'pointerdown', (e) => { if (RM || e.target.closest('input,textarea,select,.sheet,.lx-wring')) return; LUX.spray(e.clientX, e.clientY, 16); }, { passive: true });

      const frame = (t) => {
        if (!alive) return;
        const y = scrollY; const vh = vhNow(); vel = vel * 0.86 + (y - lastY) * 0.14; lastY = y;
        let stageEnd = 0;
        if (stage) {
          const r = stage.getBoundingClientRect(); const run = Math.max(1, r.height - vh); stageEnd = r.bottom + y - vh;
          const p = RM ? 1 : clamp(-r.top / run);
          const onScreen = r.bottom > 0 && r.top < vh;
          if (bar) bar.classList.toggle('ghost', r.bottom > 70);
          if (onScreen) {
            const e2 = RM ? 1 : ease(seg(p, 0.79, 0.93));
            stage.style.setProperty('--p', p.toFixed(4)); stage.style.setProperty('--e', e2.toFixed(4));
            if (endEl) endEl.style.pointerEvents = e2 > 0.5 ? 'auto' : 'none';
            parts.forEach((g, gi) => {
              const n = g.dataset.part; const s0 = START[n]; const w = WIN[n];
              const e = ease(seg(p, w[0], w[1]));
              const fl = RM ? 0 : (1 - e); const ph = t / 1100 + (n === 'liquid' ? 3 : gi) * 1.7;
              let x = s0[0] * (1 - e) + Math.cos(ph) * 5 * fl, yy = s0[1] * (1 - e) + Math.sin(ph) * 9 * fl, rot = s0[2] * (1 - e) + Math.sin(ph * 0.7) * 6 * fl, sx = s0[3] + (1 - s0[3]) * e, sy = sx;
              if (n === 'cap') { const c = easeIO(seg(p, 0.6, 0.735)); yy += -62 * (1 - c); if (c > 0 && c < 1) sx *= 1 - 0.24 * Math.abs(Math.sin(c * Math.PI * 3)); }
              g.style.transform = `translate(${x.toFixed(1)}px,${yy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
              g.style.opacity = String(n === 'shine' ? e : clamp(0.55 + e));
            });
            const fill = ease(seg(p, 0.33, 0.6));
            if (liq) liq.style.transform = `translateY(${(318 - fill * 170).toFixed(1)}px) rotate(${clamp(vel * 0.25, -9, 9).toFixed(2)}deg)`;
            const snap = seg(p, 0.735, 0.82);
            if (ring) { ring.style.opacity = String(snap > 0 && snap < 1 ? (1 - snap) * 0.9 : 0); ring.style.transform = `scale(${(0.7 + snap * 1.9).toFixed(3)})`; }
            if (p >= 0.735 && !capped && !RM) { capped = true; const br = ring.getBoundingClientRect(); LUX.spray(br.left + br.width / 2, br.top + br.height / 2, 46, 1.6); } else if (p < 0.7) capped = false;
            if (sweep) sweep.style.transform = `translateX(${(seg(p, 0.8, 0.97) * 170).toFixed(1)}px) skewX(-18deg)`;
            if (bwrap && !RM) bwrap.style.translate = `0 ${(Math.sin(t / 900) * 5 * e2).toFixed(1)}px`;
            const le = ease(seg(p, 0, 0.3));
            letters.forEach((sp, li) => { const f = RM ? 0 : (1 - le) * Math.sin(t / 900 + li) * 6; sp.style.transform = `translate(${(sp.dataset.x * (1 - le)).toFixed(1)}px,${(sp.dataset.y * (1 - le) + f).toFixed(1)}px) rotate(${(sp.dataset.r * (1 - le)).toFixed(1)}deg)`; sp.style.opacity = String(0.45 + le * 0.55); });
            lines.forEach((l) => { const a = +l.dataset.a, b = +l.dataset.b; const v = RM ? 0 : seg(p, a, a + 0.05) * (1 - seg(p, b - 0.05, b)); l.style.opacity = String(v); l.style.transform = `translateY(${((1 - v) * 16).toFixed(1)}px)`; });
            if (ctx && dots.length) {
              const W = cv.clientWidth, H = cv.clientHeight; ctx.clearRect(0, 0, W, H);
              const lift = 0.5 + Math.min(4, Math.abs(vel) * 0.08) + (p > 0.735 ? 3 * (1 - seg(p, 0.735, 0.9)) : 0);
              for (const d of dots) {
                d.y -= d.s * lift * 0.0015; d.w += 0.012; if (d.y < -0.04) { d.y = 1.04; d.x = rnd(); }
                ctx.beginPath(); ctx.arc((d.x + Math.sin(d.w) * 0.012) * W, d.y * H, d.r, 0, 6.283);
                ctx.fillStyle = `rgba(242,194,48,${(d.a * (0.3 + p * 0.7)).toFixed(3)})`; ctx.fill();
              }
            }
          }
        } else if (bar) bar.classList.remove('ghost');
        // crossing tapes
        if (!RM) bands.forEach((b) => { if (!b.period) return; const off = (t * 0.025 + y * 0.4) % b.period; b.r.style.transform = `translateX(${(b.dir < 0 ? -off : off - b.period).toFixed(1)}px) skewX(${clamp(-vel * 0.5 * -b.dir, -12, 12).toFixed(2)}deg)`; });
        // shelf coverflow
        if (shelf && !RM) { const sr = shelf.getBoundingClientRect(); if (sr.bottom > 0 && sr.top < vh) { const cx = sr.left + sr.width / 2; tiles.forEach((tl) => { const r = tl.getBoundingClientRect(); const d = clamp((r.left + r.width / 2 - cx) / sr.width, -1, 1); tl.style.rotate = `y ${(-d * 38).toFixed(1)}deg`; tl.style.scale = (1 - Math.min(0.16, Math.abs(d) * 0.22)).toFixed(3); }); } }
        // chips: a gold pill slides to the active section
        if (chips) { const a = chips.querySelector('.chip.on'); if (a && a !== pillOn) { pillOn = a; let pill = chips.querySelector('.lx-pill'); if (!pill) { pill = el('i', 'lx-pill'); chips.prepend(pill); } pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`; chips.scrollTo({ left: a.offsetLeft - (chips.clientWidth - a.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' }); } }
        // ghost words drift sideways
        if (!RM) ghosts.forEach(([sec, g]) => { const r = sec.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; g.style.transform = `translateX(${((r.top - vh * 0.3) * -0.35).toFixed(1)}px)`; });
        // scent wheel
        if (wring) {
          if (wTarget !== null) { wUser += (wTarget - wUser) * 0.12; if (Math.abs(wTarget - wUser) < 0.2) { wUser = wTarget; wTarget = null; } }
          const R = wheelR(); wring.style.setProperty('--R', R.toFixed(2) + 'deg');
          const act = ((Math.round(-R / 45) % 8) + 8) % 8;
          if (act !== lastFam) { lastFam = act; fams.forEach((b, i) => b.classList.toggle('on', i === act)); const f = wheel._F[act]; wheel._cn.textContent = EN ? f[1] : f[0]; wheel._cd.textContent = EN ? f[3] : f[2]; const core = wheel.querySelector('.lx-wcore'); core.classList.remove('swap'); void core.offsetWidth; core.classList.add('swap'); }
        }
        // order journey
        if (jline) {
          const r = jr.getBoundingClientRect();
          if (r.bottom > 0 && r.top < vh) {
            const map = jr.querySelector('.lx-jmap'); const mr = map.getBoundingClientRect();
            const pr = RM ? 1 : clamp((vh * 0.62 - mr.top) / mr.height);
            jline.style.strokeDashoffset = String(1 - pr);
            const L0 = jline.getTotalLength(); const pt = jline.getPointAtLength(L0 * pr);
            jrider.style.transform = `translate(${(pt.x / 100 * mr.width).toFixed(1)}px,${(pt.y / 520 * mr.height).toFixed(1)}px) rotate(${clamp(vel * 1.5, -25, 25).toFixed(1)}deg)`;
            jdots.forEach((d, i) => { const hit = pt.y >= +d.dataset.y - 2; d.classList.toggle('on', hit); jsteps[i].classList.toggle('on', hit); });
            jr.classList.toggle('home', pr > 0.97);
          }
        }
        // the edge pipette
        const docH = document.documentElement.scrollHeight; const pp = clamp((y - stageEnd) / Math.max(1, docH - vh - stageEnd));
        tube.style.setProperty('--t', pp.toFixed(4)); tube.classList.toggle('show', y > stageEnd - 40);
        // footer wordmark fills like a bottle
        if (fword) { const r = fword.getBoundingClientRect(); const f = RM ? 1 : clamp(1 - (r.top - vh * 0.4) / (vh * 0.55)); if (Math.abs(f - lastF) > 0.004) { lastF = f; fword.style.setProperty('--f', (f * 100).toFixed(1) + '%'); } }
        // grids lean and the liquid in every bottle sloshes with fast scrolls
        const nl = RM ? 0 : clamp(vel * 0.05, -2.2, 2.2);
        if (Math.abs(nl - lean) > 0.04 || (nl === 0 && lean !== 0)) { lean = Math.abs(nl) < 0.04 ? 0 : nl; grids.forEach((g) => { g.style.transform = lean ? `skewY(${lean.toFixed(2)}deg)` : ''; }); }
        const ns = RM ? 0 : clamp(-vel * 0.6, -16, 16);
        if (Math.abs(ns - slosh) > 0.5 || (Math.abs(ns) < 0.5 && slosh !== 0)) { slosh = Math.abs(ns) < 0.5 ? 0 : ns; root.style.setProperty('--slosh', slosh.toFixed(1) + 'deg'); }
        raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
      const onR = () => { sizeCanvas(); measure(); pillOn = null; };
      on(window, 'resize', onR);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => alive && measure());
      LUX._stop = () => { alive = false; cancelAnimationFrame(raf); offL.forEach((f) => f()); timers.forEach(clearInterval); if (io) io.disconnect(); tube.remove(); };
    },
    unmount() { if (LUX._stop) LUX._stop(); LUX._stop = null; },
    // a puff of gold mist at a point on the screen
    spray(x, y, n = 16, power = 1) {
      if (RM) return;
      let c = LUX._sc;
      if (!c) { c = LUX._sc = el('canvas', 'lx-spray'); c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); LUX._pts = []; }
      const d = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(innerWidth * d) || c.height !== Math.round(innerHeight * d)) { c.width = Math.round(innerWidth * d); c.height = Math.round(innerHeight * d); }
      for (let i = 0; i < n; i++) { const a = rnd() * 6.283, v = (0.6 + rnd() * 2.6) * power; LUX._pts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.6 * power, r: 0.8 + rnd() * 2.4, life: 1, dec: 0.012 + rnd() * 0.02 }); }
      if (LUX._spraying) return; LUX._spraying = true;
      const g = c.getContext('2d');
      const step = () => {
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, innerWidth, innerHeight);
        LUX._pts = LUX._pts.filter((p) => (p.life -= p.dec) > 0);
        for (const p of LUX._pts) { p.vx *= 0.95; p.vy = p.vy * 0.95 - 0.02; p.x += p.vx; p.y += p.vy; g.beginPath(); g.arc(p.x, p.y, p.r * (1.6 - p.life * 0.6), 0, 6.283); g.fillStyle = `rgba(242,194,48,${(p.life * 0.75).toFixed(3)})`; g.fill(); }
        if (LUX._pts.length) requestAnimationFrame(step); else { g.clearRect(0, 0, innerWidth, innerHeight); LUX._spraying = false; }
      };
      requestAnimationFrame(step);
    },
    // a little bottle arcs from the product into the cart
    fly(from, color) {
      const bar = document.querySelector('.cartbar'); if (!from || !bar || RM || !Element.prototype.animate) return;
      const a = from.getBoundingClientRect(); const tg = (bar.querySelector('.lx-cb') || bar).getBoundingClientRect();
      const f = el('div', 'lx-fly', `<svg viewBox="0 0 32 48" width="44" height="66"><path d="M11.2 1.2h9.6l1.3 8.6H9.9z" fill="#14110b" stroke="${color || '#F2C230'}"/><rect x="12" y="9.6" width="8" height="3.6" rx=".8" fill="${color || '#F2C230'}"/><rect x="4.8" y="13.2" width="22.4" height="33" rx="6" fill="${color || '#F2C230'}"/><rect x="8.6" y="18" width="2.2" height="20" rx="1.1" fill="#fff" opacity=".6"/></svg>`);
      document.body.appendChild(f);
      const x0 = a.left + a.width / 2 - 22, y0 = a.top + a.height / 2 - 33, x1 = tg.left + tg.width / 2 - 22, y1 = tg.top + tg.height / 2 - 33;
      const anim = f.animate([
        { transform: `translate(${x0}px,${y0}px) scale(1) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${(x0 + x1) / 2}px,${Math.min(y0, y1) - 140}px) scale(.8) rotate(-200deg)`, opacity: 1, offset: 0.5 },
        { transform: `translate(${x1}px,${y1}px) scale(.28) rotate(-360deg)`, opacity: 0.9 }], { duration: 850, easing: 'cubic-bezier(.45,0,.3,1)' });
      anim.onfinish = () => { f.remove(); LUX.pulseCart(); LUX.spray(x1 + 22, y1 + 33, 18, 0.8); };
    },
    typeNumber(sec) {
      const n = sec.querySelector('.lx-num'); if (!n || n.dataset.done) return; n.dataset.done = '1';
      const target = '010 •••• ••23'; let i = 0;
      const card = sec.querySelector('.lx-card');
      if (RM) { n.textContent = target; card.classList.add('flip'); return; }
      const tick = () => { n.textContent = target.slice(0, ++i); if (i < target.length) setTimeout(tick, 75); else setTimeout(() => card.classList.add('flip'), 650); };
      setTimeout(tick, 300);
      card.addEventListener('click', () => card.classList.toggle('flip'));
    },
    pulseCart() { const b = document.querySelector('.cartbar'); if (!b || RM) return; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse'); },
  };
  window.LUX = LUX;
})();
