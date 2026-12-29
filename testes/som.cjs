const {chromium}=require('playwright'),A=require('assert');(async()=>{const b=await chromium.launch(),er=[];await Promise.all([[1194,802],[744,1133]].map(async([w,h])=>{const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{window.__f=0;window.__t=0;speechSynthesis.speak=()=>{__f++};const o=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){__t++;return o.call(this)}});await p.goto('http://localhost:8133/app/');await p.waitForTimeout(300);
for(const [passos,tela] of [[['[data-go=contas]','[data-conta=mais]'],'conta'],[['[data-go=palavras]','[data-modo=ler]'],'jogo'],[['[data-go=memoria]','[data-mem=dinos]'],'mesa-mem'],[['[data-go=quebra]','#figuras [data-d=rex3]'],'mesa-q']]){
for(const s of passos){await p.click(s);await p.waitForTimeout(200)}await p.waitForTimeout(500);const s=`#${tela} .som`;await p.screenshot({path:`${__dirname}/som${w}-${tela}.png`});
A.equal(await p.getAttribute(s,'aria-pressed'),'true');await p.click(s);A.equal(await p.getAttribute(s,'aria-pressed'),'false');const z=await p.evaluate(()=>[__f,__t]);
if(tela==='conta'){await p.screenshot({path:`${__dirname}/som${w}-mudo.png`});await p.locator('#respostas button').first().click();await p.waitForTimeout(3300)}else await p.waitForTimeout(300);
A.deepEqual(await p.evaluate(()=>[__f,__t]),z,'fez som em '+tela);A.equal(await p.evaluate(()=>[...document.querySelectorAll('.som')].every(b=>b.getAttribute('aria-pressed')==='false')),true);
await p.click(s);A.equal(await p.getAttribute(s,'aria-pressed'),'true');A(await p.evaluate(()=>__t)>z[1],'não voltou');
A.equal(await p.evaluate(()=>[...document.querySelectorAll('header>*,.sons>*')].filter(n=>n.offsetParent&&(n.getBoundingClientRect().right>innerWidth||n.getBoundingClientRect().left<0)).length),0);
await p.click(`#${tela} header .tool`);await p.waitForTimeout(200);await p.locator('.volta:visible').click();await p.waitForTimeout(200)}}));
console.log('som ok, erros',er);A.equal(er.length,0);await b.close()})().catch(e=>{console.log('FALHOU',e.message.slice(0,400));process.exit(1)})
