const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),c=await b.newContext({viewport:{width:1180,height:820},hasTouch:true});
await c.addInitScript(()=>{if(!localStorage.getItem('t')){localStorage.t='1';localStorage.setItem('dino.versao','3');localStorage.setItem('dino.colecao','30')}});
const p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(e.message));p.on('requestfailed',r=>er.push('falha '+r.url()));
const U='http://localhost:8132/app/';const ruins=()=>p.evaluate(()=>[...document.images].filter(i=>i.offsetParent&&(!i.complete||!i.naturalWidth)).map(i=>i.src));
await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(2500);
console.log('guardados',await p.evaluate(async()=>{let n=[];for(const k of await caches.keys())n.push(k+':'+(await (await caches.open(k)).keys()).length);return n}));
await c.setOffline(true);await p.reload();await p.waitForTimeout(800);
await p.screenshot({path:S+'/g1.png',fullPage:true});console.log('inicio',await ruins());
await p.click('[data-go=quadros]');await p.waitForTimeout(700);console.log('pintar',await p.locator('#dinos [data-d]').count(),await ruins());
const ids=await p.evaluate(()=>[...document.querySelectorAll('#dinos [data-d]')].map(b=>b.dataset.d));
for(const id of ids){const t=Date.now();await p.click(`[data-d=${id}]`);await p.waitForTimeout(450);
 const ok=await p.evaluate(()=>{const v=[...document.querySelectorAll('canvas')].filter(c=>c.offsetParent&&c.width>1000);return v.some(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=400)if(d[i]>200&&d[i-1]<90)n++;return n>200})});
 if(!ok)console.log('SEM DESENHO',id);if(id==='espaco3')await p.screenshot({path:S+'/g2.png'});
 await p.goto(U);await p.waitForTimeout(250);await p.click('[data-go=quadros]');await p.waitForTimeout(250)}
console.log('abertos sem internet',ids.length,'erros',er);await b.close()})().catch(e=>{console.log('FALHOU',e.message);process.exit(1)});const S=__dirname
