// Fills every form calculator with example values and checks the answer panel. Usage: node --experimental-websocket src/results.mjs <baseURL> [shotDir]
import { open } from './cdp.mjs'; import { tools } from './tools.mjs';
const B = process.argv[2], dir = process.argv[3], T = tools.filter(t => t.fields); let bad = 0;
const fill = `const set=(q,v)=>{const e=document.querySelector(q);if(!e)return;e.value=v;e.dispatchEvent(new Event(e.tagName=='SELECT'?'change':'input',{bubbles:true}))};
const o=document.querySelector('#out'),first=o.innerText.split('\\n')[0];
set('#f-uni','0');set('#f-prog','0');set('#f-dob','2001-03-14');set('#f-now','3,00,000');set('#f-after','5,00,000');set('#f-cuts-0-0','MA English');set('#f-cuts-0-1','170');set('#f-cuts-1-0','MA History');set('#f-cuts-1-1','190');if(document.querySelector('#f-cuts-0-0'))set('#f-score','182');
const over=[...document.querySelectorAll('.h-card *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length,big=document.querySelector('.o-big,.e-main b');
return {first,big:big?.innerText.replace(/\\n/g,' '),lines:big?Math.round(big.offsetHeight/parseFloat(getComputedStyle(big).lineHeight)):0,wide:big?big.scrollWidth>big.clientWidth+1:0,over,px:big?parseFloat(getComputedStyle(big).fontSize):0,nan:/NaN|undefined|Infinity/.test(o.innerText)}`;
await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => { const b = await open(w, h, w < 500);
  for (const t of T) { await b.load(`${B}tool/${t.slug}/`, 120); const r = await b.ev(fill), ok = r.big && r.px >= 24 && r.lines === 1 && !r.wide && !r.nan && !r.over && !b.errs.length;
    if (!ok) bad++; console.log(ok ? 'ok' : 'ISSUE', w, t.slug, JSON.stringify(r), b.errs.splice(0).join()); if (dir) await b.shot(`${dir}/res-${w}-${t.slug}.jpg`, w < 500, w < 500 ? { x: 0, y: 380, width: 390, height: 1000 } : undefined); }
  b.close(); }));
console.log('problems', bad);
