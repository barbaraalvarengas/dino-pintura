// montou todas as figuras de um nível: passa para o próximo, tudo clarinho; no último, fica colorido
const {chromium}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch(),er=[];
await Promise.all([[0,4,2,1],[3,6,5,3]].map(async([n,C,R,depois])=>{const p=await (await b.newContext({viewport:{width:1194,height:802}})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.__fala=[];speechSynthesis.speak=u=>__fala.push(u.text)});
await p.goto('http://localhost:8133/app/');await p.waitForTimeout(300);await p.click('[data-go=quebra]');const ids=await p.evaluate(()=>[...document.querySelectorAll('#figuras [data-d]')].map(b=>b.dataset.d));
await p.evaluate(([ids,n,o])=>{localStorage.setItem('dino.q.feitos',JSON.stringify(ids.slice(1).map(i=>i+':'+n)));localStorage.setItem('dino.q.nv',n);localStorage.setItem('dino.tela','mesa-q');localStorage.setItem('dino.q.mesa',JSON.stringify({id:ids[0],nv:n,s:7,ordem:[...Array(o).keys()],ok:[...Array(o-1).keys()]}))},[ids,n,C*R]);await p.reload();await p.waitForTimeout(700);
const a=await p.evaluate(()=>{const r=document.querySelector('.peca:not(.ok)').getBoundingClientRect(),q=document.querySelector('#quadro').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,q.left,q.top,q.width,q.height]});
await p.mouse.move(a[0],a[1]);await p.mouse.down();await p.mouse.move(a[2]+a[4]*(C-.5)/C,a[3]+a[5]*(R-.5)/R,{steps:4});await p.mouse.up();
await p.waitForSelector('#nasceu:not([hidden])');await require('./bate.cjs')(p);await p.click('#segue');await p.waitForTimeout(400);
A.equal(await p.getAttribute('#pecas [aria-pressed=true]','data-i'),String(depois));const claras=()=>p.locator('#figuras .falta').count();A.equal(await claras(),n===3?0:ids.length);A((await p.evaluate(()=>__fala)).some(t=>/montou todos/.test(t)));
await p.screenshot({path:`${__dirname}/nq${n}.png`});if(n===0){await p.click('#pecas [data-i="0"]');A.equal(await claras(),0,'o nível feito continua colorido')}}));
console.log('troca de nível ok, erros',er);A.equal(er.length,0);await b.close()})().catch(e=>{console.log('FALHOU',e.message.slice(0,400));process.exit(1)})
