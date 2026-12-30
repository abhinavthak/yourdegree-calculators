// Turns the markup captured from yourdegree.com (src/site/*.raw.html) into partials with local images.
import fs from 'fs'; import crypto from 'crypto';
const seen = {}; const jobs = [];
function img(u) { u = u.replace(/&amp;/g, '&'); if (u.startsWith('/')) u = 'https://www.yourdegree.com' + u; if (!seen[u]) { const n = 'yd-' + crypto.createHash('md5').update(u).digest('hex').slice(0, 8); seen[u] = n; jobs.push(fetch(u).then(async r => { if (!r.ok) throw Error(r.status + ' ' + u); const t = r.headers.get('content-type'), e = /svg/.test(t) ? 'svg' : /webp/.test(t) ? 'webp' : /jpe?g/.test(t) ? 'jpg' : 'png'; fs.writeFileSync(`assets/img/${n}.${e}`, Buffer.from(await r.arrayBuffer())); return [n, e]; })); } return `%%${seen[u]}%%`; }
const fix = h => h.replace(/\ssrcset="[^"]*"/gi, '').replace(/(<img[^>]*?\ssrc=")([^"]*)"/g, (_, a, u) => a + img(u) + '"').replace(/ alt="image"/g, ' alt=""').replace(/visibility:\s*hidden;?/g, '').replace(/href="\/(?!\/)/g, 'href="https://www.yourdegree.com/').replace(/href="https:\/\/www\.yourdegree\.com"/g, 'href="https://www.yourdegree.com/"').replace(/<!-- -->/g, '');
let d = fix(fs.readFileSync('src/site/header-desktop.raw.html', 'utf8')), m = fix(fs.readFileSync('src/site/header-mobile.raw.html', 'utf8')), f = fix(fs.readFileSync('src/site/footer.raw.html', 'utf8'));
// closed state
const P = 'absolute left-0 right-0 top-full';
d = d.replace(/(id="site-header-desktop-panel-\w+" class=")[^"]*"/g, '$1hidden"').replace(/after:scale-x-100/g, 'after:scale-x-0').replace(/aria-expanded="true"/g, 'aria-expanded="false"').replace(/(<svg[^>]*transition-transform duration-200) rotate-180/g, '$1');
d = d.replace('z-[2147483647]', 'z-[31]'); m = m.replace('z-[2147483647]', 'z-[31]');
m = m.replace(/<(div|button)[^>]*class="[^"]*fixed inset-0[^"]*"[^>]*><\/\1>/g, '');
d = d.replace('aria-label="Close menu"', 'aria-label="Open menu"');
const nav = d.match(/<nav aria-label="Account menu"[\s\S]*?<\/nav>/)[0]; d = d.replace(nav, nav.replace('<nav ', '<nav hidden '));
m = m.replace(/(id="site-header-mobile-panel-\w+"[^>]*?class=")[^"]*"/g, '$1hidden"').replace(/aria-expanded="true"/g, 'aria-expanded="false"').replace(/bg-\[#d9dadd\] shadow-none|bg-white shadow-\[0_4px_14px_rgba\(0,0,0,0\.12\)\]/g, 'bg-white shadow-[0_2px_8px_rgba(26,32,44,0.1)]');
m = m.replace(/(<button[^>]*aria-label="Open menu"[\s\S]*?<\/button>)/, `$1${nav.replace('<nav ', '<nav hidden ')}`);
const ext = Object.fromEntries(await Promise.all(jobs)); const res = h => h.replace(/%%(yd-\w+)%%/g, (_, n) => `{{root}}assets/img/${n}.${ext[n]}`);
const wrap = `<div class="hidden min-[1024px]:block [font-family:var(--font-gsans)] [&amp;_*]:[font-family:inherit]">${d}</div>\n<div class="min-[1024px]:hidden [font-family:var(--font-gsans)] [&amp;_*]:[font-family:inherit]">${m}</div>`;
fs.writeFileSync('src/site/header.html', res(wrap)); fs.writeFileSync('src/site/footer.html', res(f)); console.log('images', jobs.length);
