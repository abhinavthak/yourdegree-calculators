// Keeps only the yourdegree.com rules these pages use, and self-hosts the fonts. Usage: node --experimental-websocket src/purge-css.mjs <site.css>
import fs from 'fs'; import { open } from './cdp.mjs';
const css = fs.readFileSync(process.argv[2], 'utf8'), docs = ['index.html', ...fs.readdirSync('tool').map(d => `tool/${d}/index.html`), ...fs.readdirSync('src/site').map(f => 'src/site/' + f)].map(f => fs.readFileSync(f, 'utf8'));
const extra = '<div class="rotate-180 hidden px-[8px] pb-[10px] absolute left-0 right-0 top-full after:scale-x-100 yd-foot__col yd-foot__col--open"><ul></ul><button class="yd-foot__btn"><svg class="yd-ico"></svg></button></div>';
const b = await open(); fs.writeFileSync('/tmp/_p.html', '<!DOCTYPE html><body></body>'); await b.go('file:///tmp/_p.html', 300);
await b.ev(`const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.append(s)`);
await b.ev(`window.D=${JSON.stringify([...docs, extra].map(h => h.replace(/<script[\s\S]*?<\/script>/g, '')))}.map(h=>new DOMParser().parseFromString(h,'text/html'))`);
let out = await b.ev(`const base=s=>s.replace(/::?(before|after|hover|focus-visible|focus-within|focus|active|placeholder|disabled|checked|first-letter|selection|-webkit-[\\w-]+|-moz-[\\w-]+|marker|backdrop|file-selector-button)(\\([^)]*\\))?/g,'');
const split=t=>{const o=[];let d=0,c='';for(let i=0;i<t.length;i++){const ch=t[i];if(ch=='\\\\\\\\'){c+=ch+t[++i];continue}if('([' .includes(ch))d++;if(')]'.includes(ch))d--;if(ch==','&&!d){o.push(c);c=''}else c+=ch}o.push(c);return o};
const hit=s=>{const q=base(s.trim())||'*';try{return D.some(d=>d.querySelector(q))}catch{return false}};
const walk=rs=>[...rs].map(r=>{if(r instanceof CSSStyleRule){const k=split(r.selectorText).filter(hit);return k.length?k.join(',')+'{'+r.style.cssText+'}':''}if(r instanceof CSSMediaRule){const x=walk(r.cssRules);return x?'@media '+r.conditionText+'{'+x+'}':''}if(r instanceof CSSSupportsRule){const x=walk(r.cssRules);return x?'@supports '+r.conditionText+'{'+x+'}':''}if(r instanceof CSSFontFaceRule)return r.cssText;return ''}).join('\\n').replace(/\\n+/g,'\\n');
return walk(document.styleSheets[0].cssRules)`); b.close();
const used = new Set(['__localGSansFont_cebf9c', '__localGSansFont_Fallback_cebf9c', '__localCalSansFont_1e10f8', '__localCalSansFont_Fallback_1e10f8', '__localJakFont_4b17fb', '__localJakFont_Fallback_4b17fb']);
out = out.replace(/@font-face\s*\{[^}]*\}/g, f => used.has((f.match(/font-family:\s*"?([\w]+)/) || [])[1]) ? f : '');
for (const u of new Set(out.match(/https:\/\/assets\.yourdegree\.com[^")]+\.woff2?/g) || [])) { const n = u.split('/').pop(); fs.writeFileSync('assets/fonts/' + n, Buffer.from(await (await fetch(u)).arrayBuffer())); out = out.replaceAll(u, 'fonts/' + n); }
fs.writeFileSync('assets/site.css', '/* Extracted from yourdegree.com by src/purge-css.mjs */\n' + out); console.log('site.css', out.length, 'fonts', fs.readdirSync('assets/fonts').length, 'remote urls', (out.match(/https?:[^")]+/g) || []).slice(0, 5));
