// nenhum dinossauro pode sair do seu quadro, em nenhuma tela
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const ruim=[];let n=0;
await Promise.all([[1180,820],[820,1180],[1366,1024],[744,1133]].map(async([w,h])=>{const p=await (await b.newContext({viewport:{width:w,height:h},hasTouch:true})).newPage();p.setDefaultTimeout(5000);
await p.addInitScript(()=>{localStorage.setItem('dino.versao','3');localStorage.setItem('dino.mem.menu','1');if(!localStorage.getItem('dino.itens'))localStorage.setItem('dino.colecao','48')});
const ve=async o=>{const r=await p.evaluate(()=>[...document.querySelectorAll('.bicho')].filter(i=>i.offsetParent).map(i=>{const a=i.getBoundingClientRect(),q=i.parentElement.getBoundingClientRect();return{s:i.src.split('/').pop(),f:a.top<q.top-1||a.bottom>q.bottom+1||a.left<q.left-1||a.right>q.right+1||a.height<20}}));n+=r.length;r.filter(x=>x.f).forEach(x=>ruim.push(`${w} ${o} ${x.s}`))};
await p.goto('http://localhost:8132/app/');await p.waitForTimeout(500);await ve('inicio');await p.click('#ovinhos');await p.waitForTimeout(300);await ve('ovos');await p.click('#ovos .volta');
await p.click('[data-go=memoria]');await p.waitForTimeout(300);await ve('menu');
for(const q of [3,6,10]){await p.locator('button:visible',{hasText:new RegExp('^'+q+'$')}).first().click();await p.click('[data-mem=dinos]');await p.waitForTimeout(700);await ve('mesa'+q);if(q===10)await p.screenshot({path:__dirname+`/cabe${w}.png`});
 await p.locator('button:visible').first().click();await p.waitForTimeout(300)}}));
console.log('conferidos',n,'fora do quadro',ruim.length,[...new Set(ruim)].slice(0,12));await b.close();process.exit(ruim.length?1:0)})().catch(e=>{console.log(e.message);process.exit(1)})
