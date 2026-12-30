// node build.mjs  ->  writes index.html, tool/<slug>/index.html
import { universities } from './src/universities.mjs';
import fs from 'fs'; import { createRequire } from 'module'; import { tools, cats } from './src/tools.mjs'; import { units, conv as convText, forms } from './src/content.mjs'; import { voice, art, popular, degrees } from './src/voice.mjs';
const calc = createRequire(import.meta.url)('./assets/calc.js'); const { fmt, out, clean, special, compute } = calc;
const read = f => fs.readFileSync('src/site/' + f, 'utf8'); const header = read('header.html'), footer = read('footer.html');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); const strip = s => s.replace(/<[^>]+>/g, '');
const v = Date.now().toString(36);
const I = { // hand-drawn line icons, same stroke as the homepage set
  cap: '<path d="M12 4 2.5 9 12 14l9.5-5L12 4Z"/><path d="M6.5 11.2V16c1.4 1.6 3.3 2.4 5.5 2.4s4.1-.8 5.5-2.4v-4.8M21.5 9v5.5"/>',
  percent: '<circle cx="7.5" cy="7.5" r="2.8"/><circle cx="16.5" cy="16.5" r="2.8"/><path d="M18.5 5.5l-13 13"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l7.5-7.5M17 4.5V7h2.5"/>',
  chart: '<path d="M4 4v16h16"/><path d="M8 15.5l3.5-4.5 3 2.5L19.5 7M15.8 7h3.7v3.7"/>',
  loan: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5v5M17.5 9.5v5"/>',
  rupee: '<path d="M7 5h10M7 9.3h10M7 5h3.2a4.2 4.2 0 0 1 0 8.6H7l7 6.4"/>',
  ruler: '<path d="M3.5 15.5 15.5 3.5l5 5-12 12-5-5Z"/><path d="M7 12l2 2M10 9l2.8 2.8M13 6l2 2"/>',
  area: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 13v3h3M16 11V8h-3M8 16l8-8"/>',
  weight: '<path d="M5.5 9h13l1.8 9.2a1.5 1.5 0 0 1-1.5 1.8H5.2a1.5 1.5 0 0 1-1.5-1.8L5.5 9Z"/><circle cx="12" cy="6" r="2.6"/><path d="M12 16.5l2-3"/>',
  drop: '<path d="M12 3.5c3.4 4 5.8 7 5.8 10.2a5.8 5.8 0 0 1-11.6 0C6.2 10.500 8.600 7.500 12 3.500Z"/><path d="M9.300 14.200a2.800 2.800 0 0 0 2.500 2.600"/>',
  cube: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9L12 3Z"/><path d="M4 7.500l8 4.500 8-4.500M12 12v9"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.300 2"/>',
  calendar: '<rect x="4" y="5.500" width="16" height="15" rx="2.500"/><path d="M4 10h16M8.500 3.500v4M15.500 3.500v4M9.500 15l1.800 1.800 3.400-3.600"/>',
  heart: '<path d="M12 20C6.500 16 3.500 12.800 3.500 9.200A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8.500 2.200c0 3.600-3 6.800-8.500 10.800Z"/><path d="M7 12h2.500l1.500-2.500 2 4.500 1.200-2H17"/>',
  fraction: '<path d="M6 12h12M10 4.500l2-1V9M10 16.200c.300-1 1-1.600 2-1.600 1.200 0 2 .700 2 1.700 0 1.500-2 2-4 4.200h4.200"/>',
  binary: '<rect x="4" y="4" width="6" height="7" rx="3"/><path d="M15 5.500 17 4v7M5 14.500 7 13v7"/><rect x="14" y="13" width="6" height="7" rx="3"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', swap: '<path d="M4 9h15M15 5l4 4-4 4M20 15H5M9 11l-4 4 4 4"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.500-3.500"/>', plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>'
};
const ico = (n, c = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="yd-ico ${c}">${I[n]}</svg>`;
const cap = s => s[0].toUpperCase() + s.slice(1);
const url = 'https://www.yourdegree.com/';

for (const t of tools) if (t.kind === 'conv' && !t.h1) t.h1 = [`${cap(t.A[1])} to`, cap(t.B[1])];
const conv = (t, x, back) => t.sp ? special[t.sp][back ? 'ba' : 'ab'](x).v : out(back ? x * t.div / t.mul : x * t.mul / t.div);
const unit = (n, u) => u[Number(n) === 1 ? 0 : 1];

function page({ root, title, desc, body, ld, tool }) {
  return `<!DOCTYPE html>
<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="robots" content="noindex">
<link rel="icon" href="${root}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preload" as="image" href="${root}assets/img/hero-campus.webp"><link rel="stylesheet" href="${root}assets/site.css?v=${v}"><link rel="stylesheet" href="${root}assets/app.css?v=${v}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body class="__variable_cebf9c __variable_1e10f8 __variable_4b17fb overflow-x-clip" data-theme="red">
<a class="c-skip" href="#main">Skip to the calculator</a>
<div class="overflow-x-clip"><div class="yd-page">
${header.replaceAll('{{root}}', root)}
<main id="main" class="yd-home${tool ? ' is-' + tool.slug : ''}">${body}${leadPopup(root)}</main>
${footer.replaceAll('{{root}}', root)}
</div></div>
${tool ? `<script>window.TOOL=${JSON.stringify(tool).replace(/</g, '\\u003c')}</script>` : ''}${tool?.slug === 'online-university-roi-calculator' ? `<script src="${root}assets/programs.js?v=${v}"></script>` : ''}
<script src="${root}assets/calc.js?v=${v}"></script><script src="${root}assets/app.js?v=${v}"></script>
</body></html>`;
}

const short = t => t.name.replace(/ Calculator$| Converter$/, '');
const img3 = (n, root, c = '') => `<img class="${c}" src="${root}assets/img/3d/${n}.${n.startsWith('g-') ? 'webp' : 'png'}" alt="" width="128" height="128" loading="lazy">`;
const degreeBand = root => `<section class="yd-sec yd-pick b-deg" style="--yd-pick-card-bg:#fff;--yd-pick-card-border:#d9dade"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">Numbers done. Now pick a degree.</h2><p class="b-sub">UGC-entitled online programs you can compare side by side.</p><ul class="yd-pick__grid">${degrees.map(([n, u, i]) => `<li><a class="yd-pick__card" href="${url}${u}/">${img3(i, root, 'yd-pick__icon')}<span class="yd-pick__text"><span class="yd-pick__title">${n}</span><span class="yd-pick__meta">See universities</span></span>${ico('arrow', 'yd-pick__arrow')}</a></li>`).join('')}</ul></div></section>`;

const pgBtn = (label, d) => `<button type="button" class="yd-pager__btn" aria-label="${label} universities"><svg viewBox="0 0 24 24" aria-hidden="true" class="yd-ico"><path d="${d}"></path></svg></button>`;
const uniWidget = root => `<section class="yd-sec yd-uni" aria-labelledby="uni-h" data-uni style="--yd-uni-bg:#fafafa;--yd-uni-badge-bg:#fff;--yd-uni-badge-text:#000;--yd-uni-location:#000"><div class="yd-wrap"><div class="yd-uni__copy"><h2 class="yd-hd yd-hd--center" id="uni-h">Top universities on YourDegree</h2><p class="yd-uni__sub">UGC-approved institutions offering online degree programs.</p></div><ul class="yd-track yd-uni__track">${universities.map(([s, n, g, c, e, p, x]) => `<li class="yd-uni__item"><a class="yd-uni__card" href="${url}universities/${s}/"><span class="yd-uni__banner"><img src="${root}assets/img/uni/${s}.webp" alt="" width="640" height="480" loading="lazy" decoding="async"><span class="yd-uni__badge">${g}</span></span><span class="yd-uni__body"><span class="yd-uni__logo"><img src="${root}assets/img/uni/${s}-logo.webp" alt="" loading="lazy" decoding="async"></span><span class="yd-uni__name">${n}</span><span class="yd-uni__location"><b>${c}</b><b> · </b>Est. ${e}</span><span class="yd-uni__stats">${p} online programs${x ? ` · ${x}+ specialisations` : ''}</span></span></a></li>`).join('')}</ul><div class="yd-pager yd-uni__pager">${pgBtn('Previous', 'M19 12H5M11 6l-6 6 6 6')}<span class="yd-pager__pill yd-pager__pill--alone" aria-live="polite">1/3</span>${pgBtn('Next', 'M5 12h14M13 6l6 6-6 6')}</div></div></section>`;

const faqBlock = faq => `<section class="a-sec" id="questions-people-ask"><h2>Questions people ask</h2><div class="yd-faqs__list a-faq">${faq.map(([q, a], i) => `<div class="yd-faqs__item"><h3><button type="button" class="yd-faqs__q" aria-expanded="${!i}" aria-controls="faq-${i}">${q}${ico('down')}</button></h3><div id="faq-${i}" class="yd-faqs__a"${i ? ' hidden' : ''}><p>${a}</p></div></div>`).join('')}</div></section>`;

// Lead form. Same fields as the live site's form; one markup for the inline card and the popup.
const quals = ['10th Pass', '12th Pass', 'Diploma', 'Graduation'], interests = ['MBA', 'MCA', 'BBA', 'BCA', 'B.Com', 'M.Com', 'BA', 'MA', 'B.Sc', 'M.Sc', 'Data Science', 'Digital Marketing', 'Other'];
const leadForm = k => {
  const inp = (n, label, attrs, pre = '') => `<div class="l-f"><label for="${k}-${n}">${label}</label><div class="c-in">${pre}<input id="${k}-${n}" name="${n}" aria-describedby="${k}-${n}-e" ${attrs}></div><p class="l-err" id="${k}-${n}-e"></p></div>`;
  const sel = (n, label, list) => `<div class="l-f"><label for="${k}-${n}">${label} <i>(optional)</i></label><div class="c-in"><select id="${k}-${n}" name="${n}"><option value="">Choose one</option>${list.map(x => `<option>${x}</option>`).join('')}</select>${ico('down')}</div></div>`;
  return `<form class="l-form" data-lead="${k}" novalidate>${inp('name', 'Full name', 'type="text" autocomplete="name" maxlength="80" required')}${inp('phone', 'Phone number', 'type="tel" inputmode="tel" autocomplete="tel-national" maxlength="16" required', '<span>+91</span>')}${inp('email', 'Email', 'type="email" inputmode="email" autocomplete="email" maxlength="120" required')}${sel('qualification', 'Highest qualification', quals)}${sel('interest', 'Area of interest', interests)}<div class="l-go"><button class="yd-cta" type="submit">Request a call</button></div><p class="l-terms">By clicking, I accept the <a href="${url}terms" target="_blank" rel="noopener">T&amp;C</a> and <a href="${url}privacy-policy/" target="_blank" rel="noopener">Privacy Policy</a>.</p></form><div class="l-done" data-lead-done tabindex="-1" hidden><h3></h3><p></p><p class="l-demo">Demo only: this form isn’t connected yet, so your details were not sent or saved.</p><button type="button" class="l-edit">Edit details</button></div>`;
};
const leadHead = (root, tag, id = '') => `<div class="l-head">${img3('f-replies', root)}<div><${tag}${id}>Talk to a counsellor</${tag}><p>Free help choosing a degree and university.</p></div></div>`;
const leadInline = root => `<section class="l-card" aria-label="Talk to a counsellor">${leadHead(root, 'h2')}${leadForm('inline')}</section>`;
const leadPopup = root => `<dialog class="l-pop" id="lead" aria-labelledby="lead-h"><button type="button" class="c-x l-x" aria-label="Close">${ico('x')}</button>${leadHead(root, 'h2', ' id="lead-h"')}${leadForm('popup')}</dialog>`;

const sidebar = (t, root) => { const order = [t.cat, ...cats.map(c => c[0]).filter(c => c !== t.cat)];
  return `<aside class="a-side"><div class="s-help">${img3('f-replies', root)}<h2>Stuck on which degree to pick?</h2><p>Talk it through with a counsellor. It’s free.</p><a class="yd-cta" href="${url}contact/" data-lead-open aria-haspopup="dialog">Talk to a counsellor</a></div><nav class="s-tools" aria-label="All calculators"><h2>All calculators</h2><div class="s-scroll">${order.map(c => `<h3>${cats.find(x => x[0] === c)[1]}</h3><ul>${tools.filter(x => x.cat === c).map(x => `<li><a href="${root}tool/${x.slug}/"${x === t ? ' aria-current="page"' : ''}>${short(x)}</a></li>`).join('')}</ul>`).join('')}</div></nav></aside>`; };

const table = (heads, rows) => `<div class="c-tablew"><table class="c-table"><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function steps(t) {
  if (t.how) return t.how;
  const [a, b] = [t.A[1], t.B[1]], k = clean(t.mul / t.div), up = k >= 1, n = up ? out(k) : out(t.div / t.mul), ex = +t.def || (t.vals.find(x => x > 2) ?? 5);
  return [`${cap(a)} to ${b}`, `${up ? 'Multiply' : 'Divide'} by ${n}. For ${fmt(ex)} ${unit(ex, t.A)}, ${fmt(ex)} ${up ? '×' : '÷'} ${n} = ${conv(t, ex)} ${unit(0, t.B)}.`,
    `${cap(b)} to ${a}`, `Do the opposite: ${up ? 'divide' : 'multiply'} by ${n}. For 10 ${b}, that is ${conv(t, 10, true)} ${unit(0, t.A)}.`, 'Quick check', t.tip];
}

const box = (id, label, u, val, mode) => `<label class="v-box" for="${id}"><b>${label}</b><span><input id="${id}" type="text" inputmode="${mode}" autocomplete="off" spellcheck="false" value="${val}">${u ? `<i>${u}</i>` : ''}</span></label>`;
function convCard(t) {
  const fx = t.kind === 'fx', d = fx ? '1,000' : t.sp ? t.def : fmt(Number(t.def || 1)), mode = t.sp ? 'text' : 'decimal';
  const [A, B] = fx ? [['', 'Indian rupees', '₹'], ['', 'US dollars', '$']] : [t.A, t.B];
  const chips = fx ? [100, 1000, 10000, 50000, 100000] : t.vals.slice(1, 7);
  return `${t.variants ? `<div class="c-tabs v-tabs" role="group" aria-label="Gallon type">${t.variants.map((x, i) => `<button type="button" data-variant="${i}" aria-pressed="${!i}">${x[0]}</button>`).join('')}</div>` : ''}
<div class="v-row" data-conv>${box('a', cap(A[1]), A[2] === A[1] ? '' : A[2], d, mode)}<span class="v-eq" aria-hidden="true">=</span>${box('b', cap(B[1]), B[2] === B[1] ? '' : B[2], fx ? '' : conv(t, t.def || 1), mode)}</div>
<p class="v-work" aria-live="polite" id="work"></p>
<div class="c-chips" role="group" aria-label="Try a common value"><span>Common values</span>${chips.map(x => `<button type="button" data-chip="${x}">${fx ? '₹' : ''}${t.sp ? x : fmt(x)}${!t.sp && t.A && t.A[2] !== t.A[1] && t.A[2] !== '₹' ? ' ' + t.A[2] : ''}</button>`).join('')}</div>${t.also ? `<ul class="c-also" id="also"></ul>` : ''}`;
}
// long-form content
const slugify = x => strip(x).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const example = b => `<div class="a-ex"><h3>${b.ex}</h3>${b.lines.map(l => `<p>${l}</p>`).join('')}<p class="a-ans">${b.ans}</p></div>`;
function emiTable(kind) {
  const P = 500000, run = (r, n) => compute['education-loan-emi-calculator']({ p: P, r, n, m: 0 });
  return kind === 'rate' ? table(['Interest rate', 'Monthly EMI', 'Total interest'], [9, 10, 11, 12, 13].map(r => { const x = run(r, 60); return [r + '%', x.big, x.rows[1][1]]; }))
    : table(['Period', 'Monthly EMI', 'Total interest'], [3, 5, 7, 10].map(y => { const x = run(10.5, y * 12); return [y + ' years', x.big, x.rows[1][1]]; }));
}
const block = b => typeof b === 'string' ? `<p class="a-p">${b}</p>` : Array.isArray(b) ? `<ul class="a-list">${b.map(([h, x]) => `<li><b>${h}</b> ${x}</li>`).join('')}</ul>` : b.ex ? example(b) : b.emi ? emiTable(b.emi) : table(b.head, b.rows);
function blocks(list) { let h = '', run = []; const flush = () => { if (run.length) h += `<div class="a-exs${run.length > 1 ? ' a-exs--2' : ''}">${run.join('')}</div>`; run = []; };
  for (const b of list) { if (b.ex) run.push(example(b)); else { flush(); h += block(b); } } flush(); return h; }
const art1 = w => /^[aeiou]|^hour/i.test(w) ? 'an' : 'a';
function convSections(t) {
  const c = convText[t.slug], key = w => / gallon$/.test(w) ? 'gallon' : w, [a, b] = [key(t.A[0]), key(t.B[0])], out_ = [];
  out_.push([`${cap(t.A[1].replace(/^US /, ''))} and ${t.B[1]} explained`, { pair: [a, b].map(u => [`What is ${art1(u)} ${u === 'hex' ? 'hex number' : u === 'binary' ? 'binary number' : u}?`, units[u]]) }]);
  if (c.more) out_.push(...c.more);
  if (!t.sp) {
    const k = clean(t.mul / t.div), up = k >= 1, n = up ? out(k) : out(t.div / t.mul), v = t.vals.filter(x => x > 1), x = v[Math.min(v.length - 1, 3)] ?? 5, y = t.B[0] === 'rupee' ? 25e6 : [2, 5, 8, 12, 25, 40, 75, 150][t.slug.length % 8];
    const A = z => `${fmt(z)} ${unit(z, t.A)}`, B = z => `${fmt(z)} ${unit(z, t.B)}`, exact = up ? out(k) : out(t.div / t.mul), ap = +n.replace(/,/g, '') !== (up ? k : clean(t.div / t.mul)) ? ' (rounded)' : '';
    out_.push(['Worked examples', { ex: `${A(x)} to ${t.B[1]}`, lines: [`1 ${up ? t.A[0] : t.B[0]} = ${exact} ${up ? t.B[1] : t.A[1]}${ap}`, `${fmt(x)} ${up ? '×' : '÷'} ${exact}`], ans: `${A(x)} = ${conv(t, x)} ${unit(0, t.B)}` }, { ex: `${B(y)} to ${t.A[1]}`, lines: [`Work backwards, so ${up ? 'divide' : 'multiply'}`, `${fmt(y)} ${up ? '÷' : '×'} ${exact}`], ans: `${B(y)} = ${conv(t, y, true)} ${unit(0, t.A)}` }]);
  }
  return { before: out_, after: [['Where you’ll use this', c.uses], ['Mistakes to avoid', c.slips]] };
}
const sec = (h, inner) => `<section class="a-sec" id="${slugify(h)}"><h2>${h}</h2>${inner}</section>`;
const pair = p => `<div class="a-pair">${p.map(([h, ps]) => `<div><h3>${h}</h3>${ps.map(x => `<p>${x}</p>`).join('')}</div>`).join('')}</div>`;
const writeUp = ([h, ...b]) => sec(h, b[0].pair ? pair(b[0].pair) : blocks(b));

const heroTop = (crumb, h1, lead) => `<nav class="c-crumb" aria-label="Breadcrumb">${crumb}</nav><h1 class="h-title">${h1}</h1><p class="h-lead">${lead}</p>`;

function toolPage(t0) {
  const t = { ...t0, ...voice(t0) };
  const root = '../../', isConv = t.kind === 'conv', st = steps(t); let faq = t.faq, tbl = '';
  if (isConv && !t.sp) {
    const [a, b] = [t.A, t.B];
    faq = [[`How many ${b[1]} are in ${/^[aeiou]/.test(a[0]) ? 'an' : a[0] === 'hour' ? 'an' : 'a'} ${a[0]}?`, `1 ${a[0]} is ${conv(t, 1)} ${unit(+(t.mul === t.div), b)}. Going the other way, 1 ${b[0]} is ${conv(t, 1, true)} ${a[1]}.`], ...faq];
    const y = [1, 2, 5, 10, 20, 50, 100, 250, 500, 1000];
    tbl = `<div class="c-two">${table([cap(a[1]), cap(b[1])], t.vals.map(x => [fmt(x), conv(t, x)]))}${table([cap(b[1]), cap(a[1])], (t.B[0] === 'rupee' ? [1e5, 5e5, 1e6, 25e5, 5e6, 1e7, 5e7, 1e8, 1e9, 1e10] : y).slice(0, t.vals.length).map(x => [fmt(x), conv(t, x, true)]))}</div>`;
  } else if (t.sp) tbl = `<div class="c-one">${table([cap(t.A[1]), cap(t.B[1])], t.vals.map(x => [x, conv(t, x)]))}</div>`;
  else if (t.table) tbl = `<div class="c-one">${table(t.table.head, t.table.rows)}</div>`;
  else if (t.example) { const [, slug, xs, mk, hd] = t.example; tbl = `<div class="c-one">${table(hd, xs.map(x => { const r = compute[slug](mk(x)); return [x + ' months', r.big, r.rows[1][1]]; }))}</div>`; }
  else if (t.kind === 'fx') tbl = `<div class="c-two" data-fxtable></div>`;
  const name = t.title || t.name;
  const { faq: _f, how: _h, table: _t, example: _e, vals: _v, formula: _x, formula2: _y, lead: _l, short: _s, ...cfg } = t;
  const live = isConv || t.kind === 'fx', title = t.title || t.name.replace(/ Calculator$| Converter$/, '') + (t.kind === 'fx' ? ' Converter' : / Predictor$/.test(t.name) ? '' : ' Calculator'), w = title.split(' '), last = w.length > 2 ? w.slice(-1)[0] : w.pop();
  const h1 = w.length > 2 && last === w.slice(-1)[0] ? `${w.slice(0, -1).join(' ')} <em>${last}</em>` : `${w.join(' ')} <em>${last}</em>`;
  let formula = t.formula; if (isConv && !t.sp) { const k = clean(t.mul / t.div); formula = `${cap(t.B[1])} = ${t.A[1]} ${k >= 1 ? '×' : '÷'} ${k >= 1 ? out(k) : out(t.div / t.mul)}`; }
  if (t.kind === 'fx') formula = 'US dollars = rupees ÷ today’s rate';
  const long = isConv ? convSections(t) : { before: forms[t.slug].slice(0, 1), after: forms[t.slug].slice(1) }, tblH = t.example ? t.example[0] : live ? 'Conversion table' : 'Quick reference';
  const how = ['How it works', `${formula ? `<div class="a-formula"><span>Formula</span><p>${formula}</p>${t.formula2 ? `<p>${t.formula2}</p>` : ''}</div>` : ''}<ol class="a-steps">${[0, 2, 4].map((i, n) => `<li><span>${n + 1}</span><div><h3>${st[i]}</h3><p>${st[i + 1]}</p></div></li>`).join('')}</ol>${t.note ? `<p class="c-note">${t.note}</p>` : ''}`];
  const heads = [how[0], ...long.before.map(x => x[0]), ...(tbl ? [tblH] : []), ...long.after.map(x => x[0]), 'Questions people ask'];
  const toc = `<nav class="a-toc" aria-label="On this page"><b>On this page</b><ul>${heads.map(h => `<li><a href="#${slugify(h)}">${h}</a></li>`).join('')}</ul></nav>`;
  const article = sec(...how) + long.before.map(writeUp).join('') + leadInline(root) + (tbl ? sec(tblH, tbl) : '') + long.after.map(writeUp).join('');
  const body = `
<section class="h-hero"><div class="yd-wrap">${heroTop(`<a href="${url}">Home</a><span>/</span><a href="${root}">Calculators</a><span>/</span><span aria-current="page">${title}</span>`, h1, t.lead)}
<div class="h-card${live ? ' h-card--conv' : ' h-card--split'}">${img3(t.art, root, 'h-art').replace(' loading="lazy"', '')}
${live ? convCard(t) : `<form id="form" class="e-form" autocomplete="off" novalidate><div id="fields" class="e-in"></div><div id="out" class="e-out" aria-live="polite"></div></form>`}
<noscript><p class="c-note">Turn on JavaScript to use this calculator.</p></noscript></div></div></section>
<div class="yd-wrap a-grid"><article class="a-main">
${toc}${article}
${faqBlock(faq)}</article>${sidebar(t0, root)}</div>
${uniWidget(root)}
${degreeBand(root)}`;
  return page({ root, title: `${name} | YourDegree`, desc: strip(t.lead) + ' Free, with the formula and worked examples.', body, tool: cfg, ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) } });
}

const by = k => tools.find(t => t.slug === k), catArt = art;
const emiEg = compute['education-loan-emi-calculator']({ p: 500000, r: 10.5, n: 60, m: 0 });
const go = (s, l) => `<a href="tool/${s}/">${l}</a>`;
const hubFaq = [
  ['Are these calculators free?', `Yes. All ${tools.length} are free, and you don’t need to sign up to see an answer.`],
  ['How do I convert my CGPA to a percentage?', `Many Indian universities multiply the CGPA by 9.5, so 8.2 becomes 77.9%. Yours may use a different rule, so check your marksheet first. The ${go('cgpa-to-percentage-calculator', 'CGPA calculator')} covers the common ones.`],
  ['CGPA, SGPA or GPA: which calculator do I need?', `Use ${go('sgpa-to-percentage-calculator', 'SGPA')} for one semester and ${go('cgpa-to-percentage-calculator', 'CGPA')} for all semesters so far. Use ${go('gpa-to-percentage-calculator', 'GPA')} if your marks are on a different scale, such as 4 or 5 points.`],
  ['Will a university accept the result?', 'Use it for planning and for filling forms. If your university has its own conversion rule or certificate, that is the one to submit.'],
  ['How much is the EMI on a ₹5 lakh education loan?', `At 10.5% interest over 5 years, about ${emiEg.big} a month. That is an example rate, so put your bank’s own offer into the ${go('education-loan-emi-calculator', 'loan EMI calculator')}.`],
  ['Can the CUET PG predictor tell me if I’ll get in?', `No. It compares your score with past cut-offs that you enter, and this year’s may move. Use the ${go('cuet-pg-college-predictor', 'predictor')} to build a balanced list of colleges.`],
  ['Do you save the numbers I type?', 'No. The calculators work inside your browser, so your marks, salary and loan figures are not sent to us.'],
  ['I have my numbers. How do I choose a degree?', `Compare fees, approvals and duration first. If you’re still unsure, <a href="${url}contact/" data-lead-open aria-haspopup="dialog">talk to a counsellor</a>. It’s free.`]
];
const hub = `
<section class="h-hero h-hero--hub"><div class="yd-wrap">${heroTop(`<a href="${url}">Home</a><span>/</span><span aria-current="page">Calculators</span>`, 'Do the maths. <em>Then decide.</em>', `${tools.length} free calculators for marks, fees and everyday conversions. No sign-up.`)}
<div class="b-search"><label for="q"><b>Find a calculator</b><input id="q" type="search" autocomplete="off" placeholder="Try CGPA, EMI or cm to feet"></label><span aria-hidden="true">${ico('search')}</span></div></div></section>
<section class="b-pop"><div class="yd-wrap"><h2 class="yd-hd">Start with these</h2><ul>${popular.map(([s, l, c]) => `<li><a href="tool/${s}/" style="background:${c}"><span><b>${short(by(s)).replace('Online ', '')}</b><small>${l}</small><i>Open ${ico('arrow')}</i></span>${img3(voice(by(s)).art, '')}</a></li>`).join('')}</ul></div></section>
<p class="c-none" id="none" role="status" hidden></p>
<div class="b-cats"><div class="yd-wrap">${cats.map(([k, n]) => `<section class="c-cat" id="${k}"><div class="b-cat">${img3(catArt[k], '')}<h2>${n}</h2></div><ul>${tools.filter(t => t.cat === k).map(t => `<li data-s="${esc((t.name + ' ' + t.short + ' ' + (t.A ? t.A.concat(t.B).join(' ') : t.kind === 'fx' ? 'indian rupees us dollars currency exchange' : '')).toLowerCase())}"><a href="tool/${t.slug}/"><b>${short(t)}</b><small>${t.short}</small>${ico('arrow')}</a></li>`).join('')}</ul></section>`).join('')}</div></div>
<div class="yd-wrap b-faq">${faqBlock(hubFaq)}</div>
<div class="yd-wrap l-hub">${leadInline('')}</div>
${degreeBand('')}`;

fs.rmSync('tool', { recursive: true, force: true });
for (const t of tools) { fs.mkdirSync('tool/' + t.slug, { recursive: true }); fs.writeFileSync(`tool/${t.slug}/index.html`, toolPage(t)); }
fs.mkdirSync('tool/cuet-pg-score'); fs.writeFileSync('tool/cuet-pg-score/index.html', '<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../cuet-pg-college-predictor/"><a href="../cuet-pg-college-predictor/">This page has moved</a>');
fs.writeFileSync('index.html', page({ root: '', title: 'Free Calculators for Students | YourDegree', desc: `${tools.length} free calculators for marks, fees, loans and unit conversions.`, body: hub, ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: hubFaq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) } }));
fs.writeFileSync('.nojekyll', ''); console.log('built', tools.length, 'tools + hub');
