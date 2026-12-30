// node build.mjs  ->  writes index.html, tool/<slug>/index.html
import fs from 'fs'; import { createRequire } from 'module'; import { tools, cats } from './src/tools.mjs';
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
<link rel="stylesheet" href="${root}assets/site.css?v=${v}"><link rel="stylesheet" href="${root}assets/app.css?v=${v}">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>` : ''}</head>
<body class="__variable_cebf9c __variable_1e10f8 __variable_4b17fb overflow-x-clip" data-theme="red">
<a class="c-skip" href="#main">Skip to the calculator</a>
<div class="overflow-x-clip"><div class="yd-page">
${header.replaceAll('{{root}}', root)}
<main id="main" class="yd-home${tool ? ' is-' + tool.slug : ''}">${body}</main>
${footer.replaceAll('{{root}}', root)}
</div></div>
${tool ? `<script>window.TOOL=${JSON.stringify(tool).replace(/</g, '\\u003c')}</script>` : ''}${tool?.slug === 'online-university-roi-calculator' ? `<script src="${root}assets/programs.js?v=${v}"></script>` : ''}
<script src="${root}assets/calc.js?v=${v}"></script><script src="${root}assets/app.js?v=${v}"></script>
</body></html>`;
}

const card = (t, root) => `<li data-s="${esc((t.name + ' ' + t.short + ' ' + (t.A ? t.A.concat(t.B).join(' ') : t.kind === 'fx' ? 'indian rupees us dollars currency exchange' : '')).toLowerCase())}"><a class="yd-pick__card c-card" href="${root}tool/${t.slug}/"><span class="c-ico">${ico(t.icon)}</span><span class="yd-pick__text"><span class="yd-pick__title">${t.name.replace(/ Calculator$| Converter$/, '')}</span><span class="yd-pick__meta">${t.short}</span></span>${ico('arrow', 'yd-pick__arrow')}</a></li>`;

const helpBand = `<section class="yd-sec c-help"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">Not sure which degree fits?</h2><p class="c-sub">Tell Disha, our AI counsellor, what you enjoy and what you’re juggling. You’ll get honest suggestions, with no push toward any one university.</p><div class="c-help__cta"><a class="yd-cta" href="${url}disha-ai/">Chat with Disha ${ico('arrow')}</a><a class="yd-cta yd-cta--outline" href="${url}contact/">Talk to a counsellor</a></div></div></section>`;

const faqBlock = (faq) => `<section class="yd-sec yd-band yd-faqs" style="--yd-faqs-bg:#FAFAFA"><div class="yd-wrap yd-faqs__grid"><div class="yd-faqs__head"><h2 class="yd-hd">Your questions, answered</h2><p class="yd-faqs__help">Can’t find what you’re looking for?<br> <a href="${url}contact/">Contact us</a>.</p></div><div class="yd-faqs__list">${faq.map(([q, a], i) => `<div class="yd-faqs__item"><h3><button type="button" class="yd-faqs__q" aria-expanded="${!i}" aria-controls="faq-${i}">${q}${ico('down')}</button></h3><div id="faq-${i}" class="yd-faqs__a"${i ? ' hidden' : ''}><p>${a}</p></div></div>`).join('')}</div></div></section>`;

const table = (heads, rows) => `<div class="c-tablew"><table class="c-table"><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;

function steps(t) {
  if (t.how) return t.how;
  const [a, b] = [t.A[1], t.B[1]], k = clean(t.mul / t.div), up = k >= 1, n = up ? out(k) : out(t.div / t.mul), ex = +t.def || (t.vals.find(x => x > 2) ?? 5);
  return [`${cap(a)} to ${b}`, `${up ? 'Multiply' : 'Divide'} by ${n}. For ${fmt(ex)} ${unit(ex, t.A)}, ${fmt(ex)} ${up ? '×' : '÷'} ${n} = ${conv(t, ex)} ${unit(0, t.B)}.`,
    `${cap(b)} to ${a}`, `Do the opposite: ${up ? 'divide' : 'multiply'} by ${n}. For 10 ${b}, that is ${conv(t, 10, true)} ${unit(0, t.A)}.`, 'Quick check', t.tip];
}

const seg = (id, label, u, val, ro) => `<label class="c-seg" for="${id}"><b>${label}</b><span class="c-seg__in"><input id="${id}" type="text" inputmode="${ro}" autocomplete="off" spellcheck="false" value="${val}">${u ? `<i>${u}</i>` : ''}</span></label>`;
function pill(t) {
  if (t.kind === 'fx') return `<div class="c-pill" data-conv>${seg('a', 'Indian rupees', 'INR', '1,000', 'decimal')}${seg('b', 'US dollars', 'USD', '', 'decimal')}<button type="button" class="c-swap" aria-label="Swap the two currencies">${ico('swap')}</button></div>`;
  const d = t.sp ? t.def : fmt(Number(t.def || 1)), mode = t.sp ? 'text' : 'decimal';
  return `${t.variants ? `<div class="c-tabs" role="group" aria-label="Gallon type">${t.variants.map((x, i) => `<button type="button" data-variant="${i}" aria-pressed="${!i}">${x[0]}</button>`).join('')}</div>` : ''}<div class="c-pill" data-conv>${seg('a', cap(t.A[1]), t.A[2] === t.A[1] ? '' : t.A[2], d, mode)}${seg('b', cap(t.B[1]), t.B[2] === t.B[1] ? '' : t.B[2], conv(t, t.def || 1), mode)}<button type="button" class="c-swap" aria-label="Swap the two units">${ico('swap')}</button></div>`;
}

function toolPage(t) {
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
  const rel = [...tools.filter(x => x.cat === t.cat && x !== t), ...tools.filter(x => x.pop && x.cat !== t.cat)], idx = tools.filter(x => x.cat === t.cat).indexOf(t);
  const same = rel.filter(x => x.cat === t.cat), rot = same.slice(idx).concat(same.slice(0, idx)), related = rot.concat(rel.filter(x => x.cat !== t.cat)).slice(0, 8);
  const name = t.title || t.name;
  const { faq: _f, how: _h, table: _t, example: _e, vals: _v, ...cfg } = t;
  const chips = isConv || t.kind === 'fx' ? `<div class="c-chips" role="group" aria-label="Try a common value">${(t.kind === 'fx' ? [100, 1000, 10000, 50000, 100000] : t.vals.slice(1, 7)).map(x => `<button type="button" data-chip="${x}">${t.sp ? x : fmt(x)}${!t.sp && t.A && t.A[2] !== t.A[1] ? ' ' + t.A[2] : ''}</button>`).join('')}</div>` : '';
  const body = `
<section class="c-hero${isConv || t.kind === 'fx' ? '' : ' c-hero--form'}"><div class="yd-wrap">
<nav class="c-crumb" aria-label="Breadcrumb"><a href="${url}">Home</a><span>/</span><a href="${root}">Calculators</a><span>/</span><span aria-current="page">${t.crumb || t.name}</span></nav>
<h1 class="yd-search__h1">${t.h1[0]} <em>${t.h1[1]}</em></h1><p class="c-lead">${t.lead}</p>
${isConv || t.kind === 'fx' ? `<div class="c-conv">${pill(t)}<p class="c-work" aria-live="polite" id="work"></p>${chips}${t.also ? `<ul class="c-also" id="also"></ul>` : ''}</div>` : `<form class="c-form" id="form" autocomplete="off" novalidate><div class="c-form__in" id="fields"></div><div class="c-form__out" id="out" aria-live="polite"></div></form>${t.note ? `<p class="c-note">${t.note}</p>` : ''}`}
<noscript><p class="c-note">Turn on JavaScript to use this calculator.</p></noscript></div></section>
<section class="yd-sec"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">How to work it out yourself</h2><ol class="c-steps">${[0, 2, 4].map((i, n) => `<li><span class="c-num">${n + 1}</span><h3>${st[i]}</h3><p>${st[i + 1]}</p></li>`).join('')}</ol></div></section>
${tbl ? `<section class="yd-sec c-band"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">${t.example ? t.example[0] : isConv || t.kind === 'fx' ? 'Common values at a glance' : 'Quick reference'}</h2>${tbl}</div></section>` : ''}
<section class="yd-sec yd-pick" style="--yd-pick-card-bg:#f7f7f7;--yd-pick-card-border:#c4c0c0"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">More calculators</h2><ul class="yd-pick__grid">${related.map(x => card(x, root)).join('')}</ul><p class="c-all"><a class="yd-cta yd-cta--outline" href="${root}">See all ${tools.length} calculators</a></p></div></section>
${faqBlock(faq)}${helpBand}`;
  return page({ root, title: `${name} | YourDegree`, desc: strip(t.lead) + ' Free, with the formula and worked examples.', body, tool: cfg, ld: { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: strip(a) } })) } });
}

const hub = `
<section class="c-hero"><div class="yd-wrap"><nav class="c-crumb" aria-label="Breadcrumb"><a href="${url}">Home</a><span>/</span><span aria-current="page">Calculators</span></nav>
<h1 class="yd-search__h1">Calculators for marks, money <br class="c-br">and <em>everything in between.</em></h1>
<p class="c-lead">${tools.length} free calculators. No sign-up, and nothing you type is saved.</p>
<div class="c-conv"><div class="c-pill c-pill--search"><label class="c-seg" for="q"><b>Find a calculator</b><span class="c-seg__in"><input id="q" type="search" autocomplete="off" placeholder="Try CGPA, EMI or cm to feet"></span></label><span class="c-swap c-swap--static" aria-hidden="true">${ico('search')}</span></div>
<div class="c-chips">${['cgpa-to-percentage-calculator', 'cuet-score-calculator', 'education-loan-emi-calculator', 'age-calculator', 'bmi-calculator'].map(s => { const t = tools.find(x => x.slug === s); return `<a href="tool/${s}/">${t.name.replace(' Calculator', '')}</a>`; }).join('')}</div></div></div></section>
<div class="c-jump"><div class="yd-wrap"><nav aria-label="Calculator groups">${cats.map(([k, n]) => `<a href="#${k}">${n}</a>`).join('')}</nav></div></div>
<p class="c-none" id="none" role="status" hidden></p>
${cats.map(([k, n], i) => `<section class="yd-sec yd-pick c-cat${i % 2 ? ' c-band' : ''}" id="${k}" style="--yd-pick-card-bg:${i % 2 ? '#fff' : '#f7f7f7'};--yd-pick-card-border:#c4c0c0"><div class="yd-wrap"><h2 class="yd-hd yd-hd--center">${n}</h2><ul class="yd-pick__grid">${tools.filter(t => t.cat === k).map(t => card(t, '')).join('')}</ul></div></section>`).join('')}
${helpBand}`;

fs.rmSync('tool', { recursive: true, force: true });
for (const t of tools) { fs.mkdirSync('tool/' + t.slug, { recursive: true }); fs.writeFileSync(`tool/${t.slug}/index.html`, toolPage(t)); }
fs.mkdirSync('tool/cuet-pg-score'); fs.writeFileSync('tool/cuet-pg-score/index.html', '<!DOCTYPE html><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=../cuet-pg-college-predictor/"><a href="../cuet-pg-college-predictor/">This page has moved</a>');
fs.writeFileSync('index.html', page({ root: '', title: 'Free Calculators for Students | YourDegree', desc: `${tools.length} free calculators for marks, fees, loans and unit conversions.`, body: hub }));
fs.writeFileSync('.nojekyll', ''); console.log('built', tools.length, 'tools + hub');
