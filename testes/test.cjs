const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),assert=require('assert');
const D=process.env.DINO+'/docs/',T={html:'text/html',js:'text/javascript',png:'image/png',webp:'image/webp',webmanifest:'application/manifest+json'};
(async()=>{const b=await chromium.launch();
// ícones
{const p=await b.newPage({viewport:{width:512,height:512}});await p.setContent('<body style="margin:0;background:#ffc93c"></body>');
await p.addScriptTag({content:fs.readFileSync(D+'../art.js','utf8')+';document.body.innerHTML=dinoSVG({shapes:REX},true).replace(/width="1600" height="1200" viewBox="[^"]*"/,`width="512" height="512" viewBox="470 30 940 940" style="display:block"`)'});
const big=(await p.screenshot()).toString('base64');for(const s of [512,192,180]){await p.setViewportSize({width:s,height:s});await p.setContent(`<body style="margin:0"><img style="display:block;width:${s}px" src="data:image/png;base64,${big}">`);await p.screenshot({path:D+`icon-${s}.png`})}}
const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0].replace('/app/','')||'index.html';try{const d=fs.readFileSync(D+f);r.writeHead(200,{'content-type':T[f.split('.').pop()]||'text/plain'});r.end(d)}catch{r.writeHead(404);r.end()}}).listen(8123);
const c=await b.newContext({viewport:{width:1180,height:790},hasTouch:true}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()=='error'&&errs.push(m.text()));
const shot=n=>p.screenshot({path:__dirname+'/'+n+'.png'});
await p.goto('http://localhost:8123/app/');await p.click('[data-go=quadros]');await p.waitForSelector('#dinos button');await p.waitForTimeout(600);await shot('home');
await p.click('[data-d=rex3]');await p.waitForSelector('#paper',{state:'visible'});await p.waitForTimeout(400);
const at=async(x,y)=>{const r=await p.locator('#paint').boundingBox();return[r.x+x/1600*r.width,r.y+y/1200*r.height]};
const pix=(x,y)=>p.evaluate(([x,y])=>[...document.querySelector('#paint').getContext('2d').getImageData(x,y,1,1).data],[x,y]);
const tap=async(x,y)=>p.mouse.click(...await at(x,y));const col=n=>p.click(`.cor[aria-label="${n}"]`);
await col('verde');await tap(1200,400);assert.deepEqual(await pix(600,900),[108,194,74,255]);assert.equal((await pix(1510,529))[3],0);
await tap(1510,529);await col('azul claro');let t=Date.now();await tap(1500,100);console.log('balde céu ms',Date.now()-t);await col('amarelo');await tap(300,240);await col('laranja');await tap(200,560);
// toque sobre a linha
// Pencil + palma, eventos sintéticos
const ev=(type,id,pt,x,y,pr=0,w=1)=>p.evaluate(([type,id,pt,x,y,pr,w])=>{const c=document.querySelector('#paint'),r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:id,pointerType:pt,pressure:pr,width:w,height:w,clientX:r.x+x/1600*r.width,clientY:r.y+y/1200*r.height}))},[type,id,pt,x,y,pr,w]);
await p.click('[data-tool=pincel]');await col('roxo');
await ev('pointerdown',50,'touch',300,1100);await ev('pointermove',50,'touch',400,1120);assert.equal((await pix(300,1100))[3],255);
await ev('pointerdown',51,'pen',900,60,.1);assert.equal((await pix(300,1100))[3],0,'palma cancelada');
for(let i=1;i<=20;i++)await ev('pointermove',51,'pen',900+i*25,60+30*Math.sin(i/2),i/20);
await ev('pointerdown',52,'touch',200,1150);await ev('pointermove',52,'touch',260,1150);await ev('pointerup',52,'touch',260,1150);await ev('pointerup',51,'pen',1400,60);
assert.equal((await pix(200,1150))[3],0,'palma ignorada');assert.deepEqual((await pix(1380,50)).slice(0,3),[141,95,211]);
const thick=await p.evaluate(()=>{const g=document.querySelector('#paint').getContext('2d'),n=x=>{const d=g.getImageData(x,0,1,140).data;let k=0;for(let i=0;i<d.length;i+=4)k+=d[i]>120&&d[i]<160&&d[i+1]<110;return k};return[n(930),n(1360)]});console.log('espessura leve/forte',thick);assert(thick[1]>thick[0]*1.5);
// adesivos
await p.click('[data-tool=adesivo]');const drag=async(k,x,y)=>{await p.hover(`[data-k=${k}]`);await p.mouse.down();await p.mouse.move(...await at(x,y),{steps:6});await p.mouse.up()};
await drag('cartola',900,90);await drag('estrela',1450,300);await p.click('[data-k=ovo]');assert.equal(await p.locator('.stk').count(),3);
await drag('coroa',300,500);let g=await p.locator('.sel .gr').boundingBox();await p.mouse.move(g.x+20,g.y+20);await p.mouse.down();await p.mouse.move(g.x+60,g.y+30,{steps:4});await p.mouse.up();
await shot('paint-stk');await p.click('#undo');await p.click('#undo');assert.equal(await p.locator('.stk').count(),3);
await p.waitForTimeout(1200);
// recarrega sem internet
await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>1));await p.waitForTimeout(300);srv.close();srv.closeAllConnections();await c.setOffline(true);await p.reload();await p.waitForSelector('.stk');
assert.equal(await p.locator('.stk').count(),3);assert.deepEqual(await pix(600,900),[108,194,74,255]);console.log('offline + restaurado ok');await p.waitForTimeout(300);await shot('paint');
await p.click('[data-tool=borracha]');await ev('pointerdown',60,'mouse',600,900);await ev('pointerup',60,'mouse',600,900);assert.equal((await pix(600,900))[3],0);await p.click('#undo');assert.equal((await pix(600,900))[3],255);
await p.click('#casa');await p.waitForSelector('.obra');
await p.setViewportSize({width:820,height:1130});await p.waitForTimeout(200);await shot('home-p');await p.click('.obra [data-id]');await p.waitForSelector('.stk');await p.waitForTimeout(300);await shot('paint-p');
await p.setViewportSize({width:390,height:780});await p.waitForTimeout(200);await shot('phone');console.log('overflow',await p.evaluate(()=>[...document.querySelectorAll('#pintar button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.right>innerWidth||r.bottom>innerHeight)}).length));
await p.click('#casa');await p.waitForTimeout(300);const l=await p.locator('.lixo').first();await l.scrollIntoViewIfNeeded();await l.click();assert.equal(await p.locator('.obra').count(),1);const q=await l.boundingBox();await p.mouse.move(q.x+20,q.y+20);await p.mouse.down();await p.waitForTimeout(1800);await p.mouse.up();assert.equal(await p.locator('.obra').count(),0);
console.log('erros',errs);await b.close();
const s=await chromium.launch(),m=await s.newPage({viewport:{width:1500,height:1500}}),u=n=>'data:image/png;base64,'+fs.readFileSync(__dirname+'/'+n+'.png').toString('base64');
await m.setContent('<body style="margin:0;background:#888">'+['home','paint-stk','paint'].map(n=>`<img width=740 src="${u(n)}">`).join('')+'<br>'+['home-p','paint-p','phone'].map(n=>`<img height=480 src="${u(n)}"> `).join('')+`<img width=180 src="data:image/png;base64,${fs.readFileSync(D+'icon-512.png').toString('base64')}">`);await m.screenshot({path:__dirname+'/all.png'});await s.close()
})().catch(e=>{console.error(e);process.exit(1)})
