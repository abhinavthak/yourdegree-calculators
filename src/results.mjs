// Fills every sentence calculator with its own example values, presses the button and checks the result. Usage: node --experimental-websocket src/results.mjs <baseURL> [shotDir]
import { open } from './cdp.mjs'; import { tools } from './tools.mjs'; import { voice } from './voice.mjs';
const B = process.argv[2], dir = process.argv[3], T = tools.filter(t => voice(t).say); let bad = 0;
const fill = `const set=(e,v)=>{e.value=v;e.dispatchEvent(new Event(e.tagName=='SELECT'?'change':'input',{bubbles:true}))};
const go=document.querySelector('.t-go');go.click();const asked=document.querySelector('#msg').textContent;
for(const id of ['#f-uni','#f-prog']){const e=document.querySelector(id);if(e)set(e,'0')}
for(const i of document.querySelectorAll('#fields input:not([type=date])'))if(!i.value)set(i,i.placeholder||'10');
const d=document.querySelector('#f-dob');if(d)set(d,'2001-03-14');go.click();await new Promise(r=>setTimeout(r,1000));
const o=document.querySelector('#out'),W=innerWidth;const over=[...document.querySelectorAll('.h-card *')].filter(e=>e.getClientRects().length&&!e.closest('.h-art')&&e.getBoundingClientRect().right>W+1).length;
const r={asked,msg:document.querySelector('#msg').textContent,shown:!o.hidden,big:document.querySelector('.o-big')?.innerText.replace(/\\n/g,' '),over};r.nan=/NaN|undefined|Infinity/.test(o.innerText);return r`;
await Promise.all([[1440, 900], [390, 844]].map(async ([w, h]) => { const b = await open(w, h, w < 500);
  for (const t of T) { await b.load(`${B}tool/${t.slug}/`, 150); const r = await b.ev(fill), back = await b.ev(`document.querySelector('.o-again')?.click();return !document.querySelector('#form').hidden`);
    const ok = r.shown && r.big && !r.msg && !r.nan && !r.over && back && !b.errs.length; if (!ok) bad++; console.log(ok ? 'ok' : 'ISSUE', w, t.slug, JSON.stringify(r), b.errs.splice(0).join());
    if (dir) { await b.ev(`document.querySelector('.t-go').click()`); await b.sleep(800); await b.shot(`${dir}/res-${w}-${t.slug}.jpg`); } }
  b.close(); }));
console.log('problems', bad);
