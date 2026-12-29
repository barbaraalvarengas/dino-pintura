// node quebra.cjs <largura> <altura> : monta quebra-cabeças de 8 a 30 peças
const {chromium}=require('playwright'),A=require('assert');const [w,h]=process.argv.slice(2).map(Number);(async()=>{const b=await chromium.launch(),cx=await b.newContext({viewport:{width:w,height:h},hasTouch:true}),p=await cx.newPage(),er=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(e.message));
const U='http://localhost:8133/app/',foto=n=>p.screenshot({path:`${__dirname}/q-${w}-${n}.png`});
await p.goto(U);await p.waitForTimeout(500);await foto('inicio');
A.equal(await p.evaluate(()=>[...document.querySelectorAll('#jogos b')].filter(b=>b.scrollWidth>b.clientWidth).length),0,'nome cortado');
await p.click('[data-go=quebra]');await p.waitForTimeout(400);const claras=()=>p.evaluate(()=>[...document.querySelectorAll('#figuras [data-d]')].filter(b=>+getComputedStyle(b.querySelector('img')).opacity<.5).length);A.equal(await claras(),17);await foto('menu');
const info=()=>p.evaluate(()=>{const q=document.querySelector('#quadro').getBoundingClientRect(),f=document.querySelector('#campo').getBoundingClientRect();return{q:[q.left,q.top,q.width,q.height],f:[f.left,f.top,f.right,f.bottom],p:[...document.querySelectorAll('.peca')].map(n=>{const r=n.getBoundingClientRect();return{i:+n.dataset.i,ok:n.classList.contains('ok'),x:r.left+r.width/2,y:r.top+r.height/2,r:[r.left,r.top,r.right,r.bottom]}})}});
const leva=async(a,x,y)=>{await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(x,y,{steps:3});await p.mouse.up()};
for(const [n,C,R,id] of [[0,4,2,'rex3'],[1,4,3,'festa3'],[2,5,4,'trice3'],[3,6,5,'espaco3']]){
 await p.click(`#pecas [data-i="${n}"]`);await p.click(`#figuras [data-d=${id}]`);await p.waitForTimeout(700);let I=await info();A.equal(I.p.length,C*R);await foto('n'+n);
 for(const a of I.p){A(a.r[0]>=I.f[0]-1&&a.r[1]>=I.f[1]-1&&a.r[2]<=I.f[2]+1&&a.r[3]<=I.f[3]+1,'peça fora da tela');A(a.r[0]>=I.q[0]+I.q[2]||a.r[1]>=I.q[1]+I.q[3],'peça em cima do quadro');for(const c of I.p)if(c!==a)A(a.r[2]<=c.r[0]+1||c.r[2]<=a.r[0]+1||a.r[3]<=c.r[1]+1||c.r[3]<=a.r[1]+1,'peças sobrepostas')}
 console.log(w+'x'+h,C*R,'peças, menor na bandeja',Math.round(Math.min(...I.p.map(a=>Math.min(a.r[2]-a.r[0],a.r[3]-a.r[1])))),'px, quadro',Math.round(I.q[2]));
 const alvo=i=>[I.q[0]+(i%C+.5)*I.q[2]/C,I.q[1]+(Math.floor(i/C)+.5)*I.q[3]/R];
 const e=I.p[0],errado=I.p.find(a=>a.i%C!==e.i%C&&a!==e);await leva(e,...alvo(errado.i));await p.waitForTimeout(220);let J=await info();A.equal(J.p.filter(a=>a.ok).length,0,'encaixou errado');A(Math.abs(J.p[0].x-e.x)<2,'não voltou');
 for(const [k,a] of I.p.entries()){const [x,y]=alvo(a.i);await leva(a,x+I.q[2]/C*.3,y-I.q[3]/R*.3);
  if(k===4){await p.waitForTimeout(220);A.equal((await info()).p.filter(a=>a.ok).length,5);await foto('m'+n);
   if(n===1){await p.goto(U);await p.waitForTimeout(700);A.equal((await info()).p.filter(a=>a.ok).length,5,'não guardou a mesa');I=await info();I.p.forEach((q,j)=>{});const op=()=>p.evaluate(()=>+getComputedStyle(document.querySelector('#quadro img')).opacity);A.equal(await op(),0,'figura de fundo');
await p.click('#espia');await p.waitForTimeout(3500);await foto('espia');A.equal(await op(),1);await p.click('#espia');await p.waitForTimeout(400);A.equal(await op(),0);await p.click('#espia');await p.waitForTimeout(400);A.equal(await op(),1);
const s=I.p.find(x=>!x.ok);await p.mouse.move(s.x,s.y);await p.mouse.down();await p.waitForTimeout(400);A.equal(await op(),0,'devia sumir ao pegar a peça');await p.mouse.up();await p.waitForTimeout(250)}
   if(n===0){await p.setViewportSize({width:h,height:w});await p.waitForTimeout(300);J=await info();A.equal(J.p.filter(a=>a.ok).length,5);for(const a of J.p.filter(a=>!a.ok))A(a.r[0]>=J.f[0]-1&&a.r[1]>=J.f[1]-1&&a.r[2]<=J.f[2]+1&&a.r[3]<=J.f[3]+1,'girou e saiu da tela');await p.setViewportSize({width:w,height:h});await p.waitForTimeout(300)}}}
 await p.waitForTimeout(500);await foto('f'+n);await p.waitForSelector('#nasceu:not([hidden])');await require('./bate.cjs')(p);await p.click('#segue');await p.waitForTimeout(300);A.equal(await p.evaluate(()=>document.body.dataset.view),'quebra');A.equal(await claras(),16-n);await p.evaluate(()=>{document.querySelector('#quebra').scrollTop=0});await foto('album'+n)}
A.equal(await p.locator('#figuras i').count(),1);await foto('fim');await p.click('#quebra .volta');await p.waitForTimeout(200);A.match(await p.textContent('#quantos'),/^4 /);
console.log('erros',er);A.equal(er.length,0);await b.close()})().catch(e=>{console.log('FALHOU',w,e.message.slice(0,400));process.exit(1)})
