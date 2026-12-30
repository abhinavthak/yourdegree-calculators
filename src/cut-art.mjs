// Cuts src/art/sheet.png (4 x 3 objects on white, made with ChatGPT) into transparent assets/img/3d/g-*.webp. Usage: node --experimental-websocket src/cut-art.mjs
import fs from 'fs'; import { open } from './cdp.mjs';
const names = ['marks', 'sheet', 'podium', 'piggy', 'tape', 'land', 'scale', 'jug', 'clock', 'pie', 'box', 'cake'];
const b = await open(800, 600); await b.load('about:blank');
await b.ev(`window.im=new Image();im.src='data:image/png;base64,${fs.readFileSync('src/art/sheet.png').toString('base64')}';await im.decode()`);
for (const [k, n] of names.entries()) {
  const d = await b.ev(`const W=Math.floor(im.width/4),H=Math.floor(im.height/3),c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(im,-${k % 4}*im.width/4,-${Math.floor(k / 4)}*im.height/3);
const I=x.getImageData(0,0,W,H),p=I.data,bg=new Uint8Array(W*H),q=[];
const pale=i=>{const r=p[i*4],g=p[i*4+1],b=p[i*4+2],lo=Math.min(r,g,b);return lo>185&&Math.max(r,g,b)-lo<18};
const add=i=>{if(!bg[i]&&pale(i)){bg[i]=1;q.push(i)}};
for(let i=0;i<W;i++){add(i);add((H-1)*W+i)}for(let j=0;j<H;j++){add(j*W);add(j*W+W-1)}
if(${k===7})for(let i=0;i<W*H;i++){const o=i*4;if(i%W>W*.72&&p[o]>246&&p[o+1]>246&&p[o+2]>246)add(i)}
while(q.length){const i=q.pop(),X=i%W;if(X)add(i-1);if(X<W-1)add(i+1);if(i>=W)add(i-W);if(i<W*(H-1))add(i+W)}
let x0=W,y0=H,x1=0,y1=0;const near=i=>{let s=0;for(const d of [-1,1,-W,W])if(bg[i+d])s++;return s};
for(let i=0;i<W*H;i++){const o=i*4;if(bg[i]){const lo=Math.min(p[o],p[o+1],p[o+2]);const a=Math.max(0,248-lo);p[o]=p[o+1]=p[o+2]=20;p[o+3]=a}
else{const s=near(i);if(s){const lo=Math.min(p[o],p[o+1],p[o+2]),a=Math.max(.35,Math.min(1,(255-lo)/110));for(let z=0;z<3;z++)p[o+z]=Math.max(0,Math.min(255,255-(255-p[o+z])/a));p[o+3]=Math.round(a*255)}}
if(p[o+3]>24){const X=i%W,Y=(i-X)/W;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
x.putImageData(I,0,0);const w=x1-x0+1,h=y1-y0+1,m=Math.max(w,h)+8,t=document.createElement('canvas');t.width=t.height=296;const y=t.getContext('2d');y.imageSmoothingQuality='high';const s=296/m;y.drawImage(c,x0,y0,w,h,(296-w*s)/2,(296-h*s)/2,w*s,h*s);return t.toDataURL('image/webp',.9)`);
  fs.writeFileSync(`assets/img/3d/g-${n}.webp`, Buffer.from(d.split(',')[1], 'base64'));
}
b.close(); console.log('cut', names.length);
