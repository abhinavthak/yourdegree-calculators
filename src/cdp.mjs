import {spawn} from 'child_process';import fs from 'fs';import os from 'os';
export async function open(w=1440,h=900,mobile=false){
 const port=20000+Math.floor(Math.random()*30000);const dir=fs.mkdtempSync(os.tmpdir()+'/cdp-');
 const p=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+dir,'--no-first-run','--hide-scrollbars',`--window-size=${w},${h}`,'about:blank'],{stdio:'ignore'});
 let t;for(let i=0;i<60;i++){try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page');if(t)break}catch{}await new Promise(r=>setTimeout(r,200))}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const cb={},errs=[];
 ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){cb[d.id](d);delete cb[d.id]}else if(d.method=='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method=='Network.loadingFailed'&&!d.params.canceled)errs.push('load failed '+d.params.errorText);else if(d.method=='Network.responseReceived'&&d.params.response.status>=400)errs.push(d.params.response.status+' '+d.params.response.url)};
 const send=(method,params={})=>new Promise(r=>{cb[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');
 const size=(w,h,m)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:!!m});await size(w,h,mobile);
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 return{send,errs,size,sleep,go:async(u,ms=1500)=>{await send('Page.navigate',{url:u});await sleep(ms)},
 load:async(u,extra=0)=>{await send('Page.navigate',{url:u});for(let i=0;i<200;i++){await sleep(15);const r=await send('Runtime.evaluate',{expression:`location.href==${JSON.stringify(u)}&&document.readyState=='complete'`,returnByValue:true});if(r.result?.result?.value)break}if(extra)await sleep(extra)},
 ev:async e=>{const r=await send('Runtime.evaluate',{expression:`(async()=>{${e}})()`,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)throw Error(JSON.stringify(r.result.exceptionDetails).slice(0,600));return r.result.result.value},
 shot:async(f,full,clip)=>{const o={format:'jpeg',quality:80,captureBeyondViewport:!!full};if(clip)o.clip={...clip,scale:clip.scale||1};const r=await send('Page.captureScreenshot',o);fs.writeFileSync(f,Buffer.from(r.result.data,'base64'))},
 close:()=>{ws.close();p.kill()}}}
