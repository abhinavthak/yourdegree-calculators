(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], K = window.YDCalc, { num, fmt, out } = K;
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true" class="yd-ico">${p}</svg>`, X = svg('<path d="M18 6 6 18M6 6l12 12"/>'), DOWN = svg('<path d="m6 9 6 6 6-6"/>'), PLUS = svg('<path d="M12 5v14M5 12h14"/>'), CALC = svg('<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.500 7.500h7M8.500 12h.01M12 12h.01M15.500 12h.01M8.500 16h.01M12 16h.01M15.500 16h.01"/>');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* ---------------- header and footer, matching yourdegree.com ---------------- */
  const HOME = 'https://www.yourdegree.com/'; let open = null, dim;
  const PANEL = { desktop: 'absolute left-0 right-0 top-full', mobile: 'absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-[20px] bg-white shadow-[0_18px_50px_rgba(0,0,0,0.22)]' };
  const tabs = $$('[aria-controls^="site-header-"]');
  function closeAll() {
    tabs.forEach(b => { b.setAttribute('aria-expanded', 'false'); b.classList.replace('after:scale-x-100', 'after:scale-x-0'); $('svg', b)?.classList.remove('rotate-180'); document.getElementById(b.getAttribute('aria-controls')).className = 'hidden'; });
    $$('nav[aria-label="Account menu"]').forEach(n => n.hidden = true); $$('[aria-label="Open menu"]').forEach(b => b.setAttribute('aria-expanded', 'false')); dim?.remove(); dim = null; open = null;
  }
  tabs.forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); const was = open === b; closeAll(); if (was) return;
    const p = document.getElementById(b.getAttribute('aria-controls')), desk = p.id.includes('desktop');
    p.className = PANEL[desk ? 'desktop' : 'mobile']; b.setAttribute('aria-expanded', 'true'); open = b;
    if (desk) { b.classList.replace('after:scale-x-0', 'after:scale-x-100'); $('svg', b)?.classList.add('rotate-180'); const c = $('[data-header-keep-open]', p); c.style.marginLeft = 0; const box = c.parentElement.getBoundingClientRect(), r = b.getBoundingClientRect(); c.style.marginLeft = Math.max(0, Math.min(r.left + r.width / 2 - c.offsetWidth / 2 - box.left, box.width - c.offsetWidth)) + 'px'; }
    dim = document.createElement('div'); dim.className = 'c-dim'; dim.onclick = closeAll; document.body.append(dim); $('.yd-page').style.position = 'relative'; $$('#header,#header-mobile').forEach(h => h.style.zIndex = 31);
  }));
  $$('[aria-label="Open menu"]').forEach(b => b.addEventListener('click', e => { e.stopPropagation(); const n = b.parentElement.querySelector('nav'), o = n.hidden; closeAll(); n.hidden = !o; b.setAttribute('aria-expanded', o); }));
  document.addEventListener('click', e => { if (!e.target.closest('[data-header-keep-open]')) closeAll(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { const b = open; closeAll(); b?.focus(); } });
  // Buttons that open a dialog on the live site go to the live site here.
  $$('#header button,#header-mobile button').forEach(b => { const t = b.textContent.trim(); if (/^(Sign up|Compare)/.test(t) && !b.hasAttribute('aria-controls')) b.addEventListener('click', () => location.href = HOME); if (/^Book a free/.test(t)) b.setAttribute('data-lead-open', ''); });
  // University menu: the mobile accordion holds every list, the desktop menu shows the hovered one.
  const mob = $$('#site-header-mobile-panel-topUniversities li').filter(li => li.firstElementChild?.matches('button'));
  mob.forEach(li => { const b = li.firstElementChild, d = b.nextElementSibling; b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; mob.forEach(l => { l.firstElementChild.setAttribute('aria-expanded', 'false'); l.firstElementChild.nextElementSibling.className = 'hidden'; $('svg', l.firstElementChild).classList.remove('rotate-180'); }); if (o) { b.setAttribute('aria-expanded', 'true'); d.className = 'px-[8px] pb-[10px]'; $('svg', b).classList.add('rotate-180'); } }); });
  const dp = $('#site-header-desktop-panel-topUniversities');
  if (dp) { const [L, R] = $('.grid', dp).children, rows = $$('ul>li', L), learn = rows.map(r => r.children[1]).find(Boolean), rp = $('p', R), rl = $('ul', R);
    rows.forEach((r, i) => { const go = () => { rows.forEach(x => x.classList.remove('bg-[#f3f3f4]')); r.classList.add('bg-[#f3f3f4]'); const a = r.firstElementChild; if (learn) { learn.href = a.href; r.append(learn); } rp.textContent = 'Programs Offered · ' + a.textContent.trim(); const src = mob[i] && $('ul', mob[i]); if (src) rl.innerHTML = src.innerHTML; }; r.addEventListener('mouseenter', go); r.firstElementChild.addEventListener('focus', go); }); }
  $$('.yd-foot__btn').forEach(b => b.addEventListener('click', () => { const o = b.closest('.yd-foot__col').classList.toggle('yd-foot__col--open'); b.setAttribute('aria-expanded', o); }));
  $$('.yd-faqs__q').forEach(b => b.addEventListener('click', () => { const o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o); document.getElementById(b.getAttribute('aria-controls')).hidden = !o; }));

  /* ---------------- top universities carousel ---------------- */
  $$('[data-uni]').forEach(s => {
    const tr = $('.yd-track', s), [prev, next] = $$('.yd-pager__btn', s), pill = $('.yd-pager__pill', s), items = [...tr.children];
    const step = () => items[1].offsetLeft - items[0].offsetLeft, per = () => Math.max(1, Math.round(tr.clientWidth / step()));
    const at = () => { const n = Math.ceil(items.length / per()), end = tr.scrollLeft >= tr.scrollWidth - tr.clientWidth - 4; return [end ? n - 1 : Math.min(n - 1, Math.round(tr.scrollLeft / step() / per())), n]; };
    const show = () => { const [i, n] = at(), t = `${i + 1}/${n}`; if (pill.textContent !== t) pill.textContent = t; prev.disabled = !i; next.disabled = i === n - 1; };
    const move = d => tr.scrollTo({ left: (at()[0] + d) * per() * step(), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
    prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1)); tr.addEventListener('scroll', show, { passive: true }); addEventListener('resize', show); show();
  });

  /* ---------------- lead form (inline card + popup) ----------------
     Nothing is sent yet. To connect a CRM, listen for the `yd:lead` event on document: event.detail has the fields, page and place. */
  const pop = $('#lead');
  if (pop) {
    let from;
    const shut = () => pop.close();
    document.addEventListener('click', e => { const b = e.target.closest('[data-lead-open]'); if (!b) return; e.preventDefault(); closeAll(); from = b; pop.showModal(); document.documentElement.classList.add('l-lock'); (pop.querySelector('form:not([hidden]) input') || $('[data-lead-done]', pop)).focus(); });
    pop.addEventListener('close', () => { document.documentElement.classList.remove('l-lock'); if (from?.getClientRects().length) from.focus(); });
    $('.l-x', pop).addEventListener('click', shut);
    let down; pop.addEventListener('pointerdown', e => down = e.target === pop); pop.addEventListener('click', e => { if (down && e.target === pop) shut(); });
    const phone = v => { let d = v.replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d[0] === '0') d = d.slice(1); return d; };
    const rule = {
      name: v => /\p{L}.*\p{L}/u.test(v) ? '' : 'Enter your full name.',
      phone: v => /^[6-9]\d{9}$/.test(phone(v)) ? '' : 'Enter a 10-digit mobile number.',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Enter a valid email, like name@example.com.'
    };
    const forms = $$('form[data-lead]');
    const check = i => { const m = rule[i.name](i.value.trim()); i.toggleAttribute('aria-invalid', !!m); if (m) i.setAttribute('aria-invalid', 'true'); document.getElementById(i.id + '-e').textContent = m; return !m; };
    forms.forEach(f => {
      const need = Object.keys(rule).map(n => f.elements[n]), done = f.nextElementSibling;
      need.forEach(i => { i.addEventListener('input', () => { if (i.hasAttribute('aria-invalid')) check(i); }); i.addEventListener('change', () => { if (i.value.trim()) check(i); }); });
      f.addEventListener('submit', e => {
        e.preventDefault(); const bad = need.filter(i => !check(i)); if (bad.length) return bad[0].focus();
        const d = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()])); d.phone = '+91' + phone(d.phone);
        document.dispatchEvent(new CustomEvent('yd:lead', { detail: { ...d, page: location.pathname, place: f.dataset.lead } }));
        forms.forEach(g => { for (const k in d) if (g !== f) g.elements[k].value = k === 'phone' ? phone(d.phone) : d[k]; const o = g.nextElementSibling; g.hidden = true; o.hidden = false; $('h3', o).textContent = `Thanks, ${d.name.split(/\s+/)[0]}.`; $('p', o).textContent = `A counsellor would call you on +91\u00a0${phone(d.phone).replace(/(\d{5})/, '$1\u00a0')}.`; });
        done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'nearest' });
      });
      $('.l-edit', done).addEventListener('click', () => { forms.forEach(g => { g.hidden = false; g.nextElementSibling.hidden = true; }); f.elements.name.focus(); });
    });
  }

  /* ---------------- calculator list ---------------- */
  const q = $('#q');
  if (q) { const run = () => { const w = q.value.toLowerCase().trim().split(/\s+/).filter(x => x && x !== 'to'); document.body.classList.toggle('is-search', !!w.length); let n = 0; const alias = { cms: 'cm', foot: 'f', feet: 'f', centimetre: 'centimeter', metre: 'meter', litre: 'liter', rupee: 'rupee', dollar: 'usd', marks: 'percentage' };
      $$('.c-cat').forEach(s => { let k = 0; $$('li[data-s]', s).forEach(li => { const ok = w.every(x => li.dataset.s.includes(x) || (alias[x] && li.dataset.s.includes(alias[x]))); li.hidden = !ok; k += ok; }); s.hidden = !k; n += k; }); const e = $('#none'); e.hidden = !!n; e.textContent = n ? '' : `No calculator matches “${q.value.trim()}”. Try a unit, an exam or a word like “loan”.`; };
    q.addEventListener('input', run); q.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = $$('.c-cat li:not([hidden]) a').find(a => a.offsetParent); if (a && q.value.trim()) location.href = a.href; } }); if (q.value) run(); }

  const T = window.TOOL; if (!T) return;

  /* ---------------- converters ---------------- */
  if (T.kind === 'conv' || T.kind === 'fx') {
    const pill = $('[data-conv]'), a = $('#a'), b = $('#b'), work = $('#work'); let last = 'a', mul = T.mul, div = T.div, meta = '';
    const u = (n, U) => U[n === 1 ? 0 : 1];
    const say = (t, err) => { work.innerHTML = t; work.classList.toggle('c-err', !!err); };
    function run(src = last) {
      last = src; const from = src === 'a' ? a : b, to = src === 'a' ? b : a, back = src === 'b';
      const r = T.sp ? K.special[T.sp][back ? 'ba' : 'ab'](from.value) : T.kind === 'fx' && !div ? null : K.linear(mul, div, from.value, back);
      from.setAttribute('aria-invalid', !!r?.err);
      if (!r || r.err) { to.value = ''; const bad = from.value.trim() && !r; say(r?.err || (T.kind === 'fx' && !div ? 'Loading today’s rate…' : bad ? (T.sp ? 'Check the format of what you typed.' : 'Enter numbers only.') : 'Type a value in either box.'), r?.err || (bad && div)); also(NaN); return; }
      if (T.sp) { to.value = r.v; fit(); say(esc(r.note)); return; }
      const [x, y] = back ? [r.y, r.x] : [r.x, r.y]; to.value = T.kind === 'fx' ? fmt(r.y, 2) : out(r.y);
      if (T.kind === 'fx') { say(`₹${fmt(x, 2)} = $${fmt(y, 2)}<br><small style="font-size:15px;color:#5f6777">${meta}</small>`); fit(); return; }
      let t = `${back ? out(x) : fmt(x)} ${u(x, T.A)} = ${back ? fmt(y) : out(y)} ${u(y, T.B)}`;
      if (T.extra === 'ftin' || T.also) { let i = Math.round(y * 12 * 10) / 10, f = Math.floor(i / 12); t += `, or ${f} ft ${fmt(K.clean(i - f * 12), 1)} in`; }
      say(T.extra === 'ftin' || T.also ? t : 'Type in either box. The other one updates by itself.'); also(x);
    }
    const fit = () => [a, b].forEach(i => i.toggleAttribute('data-long', i.value.length > 9));
    function also(x) { fit(); const el = $('#also'); if (el) el.innerHTML = T.also.map(([n, s, k]) => `<li><span>${n}</span><b>${isNaN(x) ? '–' : out(x / k) + ' ' + s}</b></li>`).join(''); }
    a.addEventListener('input', () => run('a')); b.addEventListener('input', () => run('b'));
    [a, b].forEach(i => i.addEventListener('focus', () => i.select()));
    $$('[data-chip]').forEach(c => c.addEventListener('click', () => { a.value = T.sp ? c.dataset.chip : fmt(+c.dataset.chip); run('a'); }));
    $$('[data-variant]').forEach(c => c.addEventListener('click', () => { mul = T.variants[c.dataset.variant][1]; T.A = [T.variants[c.dataset.variant][0], T.variants[c.dataset.variant][0] + 's', 'gal']; $('b', a.closest('.v-box')).textContent = T.A[1]; $$('[data-variant]').forEach(o => o.setAttribute('aria-pressed', o === c)); run(); }));
    if (T.kind === 'fx') {
      const set = (rate, date, live) => { mul = 1; div = rate; meta = `1 US dollar = ₹${fmt(rate, 2)}. ${live ? 'Rate for' : 'Saved rate from'} ${date}.${live ? ' Rates by <a href="https://www.exchangerate-api.com" rel="noopener" target="_blank" style="text-decoration:underline">Exchange Rate API</a>.' : ''}`;
        const tb = (h, r) => `<div class="c-tablew"><table class="c-table"><thead><tr>${h.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${r.map(x => `<tr><th scope="row">${x[0]}</th><td>${x[1]}</td></tr>`).join('')}</tbody></table></div>`;
        $('[data-fxtable]').innerHTML = tb(['Indian rupees', 'US dollars'], [100, 500, 1000, 5000, 10000, 50000, 100000, 500000].map(x => ['₹' + fmt(x), '$' + fmt(x / rate, 2)])) + tb(['US dollars', 'Indian rupees'], [1, 5, 10, 50, 100, 500, 1000, 5000].map(x => ['$' + fmt(x), '₹' + fmt(x * rate, 2)])); run(); };
      const day = d => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); // Saved rate first so the page works at once, then today's rate. Kept for the day to avoid repeat requests.
      const KEY = 'yd-usd-inr', use = j => set(j.r, day(new Date(j.t * 1000)), true); let hit; try { hit = JSON.parse(localStorage.getItem(KEY)); } catch {}
      if (hit?.r > 0 && hit.next * 1000 > Date.now()) use(hit); else { set(93.63, '30 December 2026', false);
        const ac = new AbortController(); setTimeout(() => ac.abort(), 10000);
        fetch('https://open.er-api.com/v6/latest/USD', { signal: ac.signal }).then(r => r.json()).then(j => { if (!(j.rates?.INR > 0)) throw 0; const o = { r: j.rates.INR, t: j.time_last_update_unix, next: j.time_next_update_unix }; use(o); try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} }).catch(() => {}); }
    } else run('a');
    return;
  }

  /* ---------------- form calculators ---------------- */
  const S = {}, F = $('#fields'), O = $('#out'), today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  T.fields.forEach(f => S[f.id] = f.type === 'date' && f.def === 'today' ? today() : f.def === undefined ? '' : JSON.parse(JSON.stringify(f.def)));
  const lab = f => f.by ? f.label[S[f.by]] : f.label, group = s => { const n = num(s); return isNaN(n) || !/^[\d,.\s₹]+$/.test(s) || /\.\d*$/.test(s.trim()) ? s : fmt(n); };
  const inp = (id, f, val, extra = '') => `<span class="c-in">${f.pre ? `<span>${f.pre}</span>` : ''}<input id="${id}" type="${f.type === 'date' ? 'date' : 'text'}" ${f.type === 'date' ? 'max="9999-12-31"' : f.type === 'text' ? '' : 'inputmode="decimal"'} value="${esc(val)}" placeholder="${esc(f.ph || '')}" ${extra}>${f.suf ? `<span>${f.suf}</span>` : ''}</span>`;
  const sel = (id, opts, val, dis) => `<span class="c-in"><select id="${id}" ${dis ? 'disabled' : ''}>${opts.map(o => `<option value="${esc(o[0])}" ${String(o[0]) === String(val) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select>${DOWN}</span>`;
  const P = window.YDPrograms;
  function field(f) {
    const id = 'f-' + f.id, v = S[f.id];
    if (f.when && S[f.when[0]] !== f.when[1]) return '';
    if (f.type === 'seg') return `<fieldset class="c-f" data-f="${f.id}"><legend>${f.label}</legend><div class="c-tabs">${f.opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${o[0] === v}">${o[1]}</button>`).join('')}</div></fieldset>`;
    if (f.type === 'select') return `<label class="c-f" for="${id}"><b>${f.label}</b>${sel(id, f.opts, v)}</label>`;
    if (f.type === 'uni') return `<label class="c-f" for="${id}"><b>${f.label}</b>${sel(id, [['', 'Choose a university'], ...P.map((u, i) => [i, u.n])], v)}</label>`;
    if (f.type === 'prog') return `<label class="c-f" for="${id}"><b>${f.label}</b>${S.uni === '' ? sel(id, [['', 'Choose a university first']], '', true) : sel(id, [['', 'Choose a program'], ...P[S.uni].p.map((p, i) => [i, `${p[0]} (${p[2]} year${p[2] === 1 ? '' : 's'})`])], v)}</label>`;
    if (f.type === 'range') return `<div class="c-f"><div class="c-rng__top"><label class="c-lab" for="${id}">${f.label}</label>${inp(id, f, group(v))}</div><input type="range" aria-label="${f.label}" data-r="${f.id}" min="${f.min}" max="${f.max}" step="${f.step}" value="${num(v)}"></div>`;
    if (f.type === 'frac') return `<fieldset class="c-f"><legend>${f.label}</legend><span class="c-frac">${['Top number', 'Bottom number'].map((n, i) => inp(id + i, {}, v[i], `aria-label="${f.label}, ${n.toLowerCase()}" data-p="${f.id}.${i}"`)).join('<hr>')}</span></fieldset>`;
    if (f.type === 'repeat') return `<fieldset class="c-f"><legend>${f.cols.length > 1 ? 'Colleges and cut-offs' : 'SGPA for each semester'}</legend><div class="c-rep">${v.map((r, i) => `<div class="c-rep__row c-rep__row--${f.cols.length}">${f.cols.map((c, j) => inp(`${id}-${i}-${j}`, { pre: f.cols.length > 1 ? '' : `${f.label} ${i + 1}`, ph: c[1], type: f.cols.length > 1 && !j ? 'text' : '' }, r[j], `aria-label="${f.label} ${i + 1}, ${c[0]}" data-p="${f.id}.${i}.${j}"`)).join('')}<button type="button" class="c-x" data-del="${f.id}.${i}" aria-label="Remove ${f.label.toLowerCase()} ${i + 1}" ${v.length < 2 ? 'disabled' : ''}>${X}</button></div>`).join('')}${v.length < f.max ? `<button type="button" class="c-add" data-add="${f.id}">${PLUS}${f.add}</button>` : ''}</div></fieldset>`;
    return `<label class="c-f" for="${id}"><b>${lab(f)}</b>${inp(id, f, group(v))}</label>`;
  }
  const paint = r => { r.style.setProperty('--p', Math.max(0, Math.min(100, (r.value - r.min) / (r.max - r.min) * 100)) + '%'); };
  function draw(focus) { F.innerHTML = T.fields.map(field).join(''); $$('input[type=range]', F).forEach(paint); if (focus) $(focus, F)?.focus(); calc(); }
  const donut = r => { const t = r.bar.reduce((x, y) => x + y[1], 0), k = r.bar[1][1] / t * 100, c = 2 * Math.PI * 42; return `<div class="e-donut"><svg viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="42" stroke="#2d3748"/><circle cx="55" cy="55" r="42" stroke="#e0484f" stroke-dasharray="${c * k / 100} ${c}" transform="rotate(-90 55 55)"/></svg><p><b>${fmt(k, 0)}%</b>interest</p></div>`; };
  const legend = r => `<ul class="c-leg">${r.bar.map(x => `<li><i style="background:${x[2]}"></i>${x[0]} <b>${x[3] || fmt(x[1])}</b></li>`).join('')}</ul>`;
  const rows = r => r.rows ? `<dl class="c-rows">${r.rows.map(x => `<div><dt>${esc(x[0])}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl>` : '';
  function calc() {
    const r = K.compute[T.slug](S);
    if (r.empty || r.err) { O.innerHTML = `<p class="c-empty ${r.err ? 'c-err' : ''}">${CALC}${esc(r.empty || r.err)}</p>`; return; }
    if (T.split) {
      O.innerHTML = `<div class="e-tiles"><div class="e-main"><span>${r.cap}</span><b>${r.big}</b></div><div><span>${r.rows[0][0]}</span><b>${r.rows[0][1]}</b></div></div>${donut(r)}<ul class="c-leg"><li><i style="background:#2d3748"></i>${r.bar[0][0]} <b>${r.bar[0][3]}</b></li><li><i style="background:#e0484f"></i>${r.bar[1][0]} <b>${r.bar[1][3]}</b></li></ul>${r.rows[2] ? `<p class="c-out__note">${r.rows[2][0]}: ${r.rows[2][1]}</p>` : ''}`; return; }
    const m = /^(.*?)(%| [a-z³]+)$/.exec(r.big);
    let h = `<p class="o-cap">${esc(r.cap)}</p><p class="o-big" style="--n:${Math.max(1, r.big.length / 5.5)}"><span>${esc(m ? m[1] : r.big)}</span>${m ? `<small>${esc(m[2].trim())}</small>` : ''}</p>${r.sub ? `<p class="o-pill">${esc(r.sub)}</p>` : ''}`;
    if (r.bar) { const t = r.bar.reduce((s, x) => s + x[1], 0) || 1; h += `<div class="c-bar" aria-hidden="true">${r.bar.filter(x => x[1] > 0).map(x => `<i style="width:${x[1] / t * 100}%;background:${x[2]}"></i>`).join('')}</div>${legend(r)}`; }
    if (r.scale) { const s = r.scale, e = [s.min, ...s.cuts, s.max], w = i => (e[i + 1] - e[i]) / (s.max - s.min) * 100, at = Math.max(s.min, Math.min(s.max, s.at)); h += `<div class="c-scale" aria-hidden="true"><u style="left:${(at - s.min) / (s.max - s.min) * 100}%"></u><div class="c-scale__b">${s.names.map((n, i) => `<i style="width:${w(i)}%"></i>`).join('')}</div><div class="c-scale__n">${s.names.map((n, i) => `<span style="width:${w(i)}%">${n}</span>`).join('')}</div></div>`; }
    if (r.list) h += `<ul class="c-list">${r.list.map(x => `<li><span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></span><span class="c-tag ${x.tag[1]}">${x.tag[0]}</span></li>`).join('')}</ul>`;
    h += rows(r) + (r.note ? `<p class="c-out__note">${esc(r.note)}</p>` : '');
    O.innerHTML = h;
  }
  let touched = false;
  F.addEventListener('input', e => { touched = true;
    const t = e.target; if (t.dataset.r) { S[t.dataset.r] = t.value; $('#f-' + t.dataset.r).value = fmt(+t.value); paint(t); return calc(); }
    if (t.dataset.p) { const k = t.dataset.p.split('.'); let o = S; while (k.length > 1) o = o[k.shift()]; o[k[0]] = t.value; return calc(); }
    if (!t.id || t.tagName === 'SELECT') return; const id = t.id.slice(2); S[id] = t.value; const r = $(`[data-r="${id}"]`, F); if (r && !isNaN(num(t.value))) { r.value = num(t.value); paint(r); } calc();
  });
  F.addEventListener('change', e => {
    const t = e.target; if (t.tagName === 'SELECT') { const id = t.id.slice(2); S[id] = t.value; if (id === 'uni') { S.prog = ''; S.fee = ''; draw('#f-uni'); } else if (id === 'prog') { S.fee = t.value === '' ? '' : String(P[S.uni].p[t.value][1]); draw('#f-prog'); } else calc(); }
    else if (t.id && t.type === 'text' && !t.dataset.p && T.fields.find(f => f.id === t.id.slice(2))?.type !== 'text') t.value = group(t.value);
  });
  F.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.v !== undefined) { const id = b.closest('[data-f]').dataset.f; S[id] = b.dataset.v; if (T.samples && !touched) Object.assign(S, T.samples[S.mode]); draw(`[data-f="${id}"] [data-v="${b.dataset.v}"]`); }
    if (b.dataset.add) { const f = T.fields.find(x => x.id === b.dataset.add); S[f.id].push(f.cols.map(() => '')); draw(`#f-${f.id}-${S[f.id].length - 1}-0`); }
    if (b.dataset.del) { const [id, i] = b.dataset.del.split('.'); S[id].splice(i, 1); draw(`#f-${id}-0-0`); } });
  $('#form').addEventListener('submit', e => e.preventDefault()); draw();
  F.addEventListener('focusin', e => { if (e.target.type === 'text') e.target.select(); });
})();
