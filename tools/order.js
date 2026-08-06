const p=require('puppeteer-core');
(async()=>{const b=await p.launch({executablePath:process.env.CHROME,headless:'new'});
const pg=await b.newPage();await pg.setViewport({width:1440,height:900});
await pg.goto(process.env.BASE || 'http://127.0.0.1:8080/',{waitUntil:'networkidle0'});
await new Promise(r=>setTimeout(r,700));
const items=await pg.evaluate(()=>[...document.querySelectorAll('#project-grid > *')].map(e=>{
  const num=e.querySelector('.font-mono.text-xs');const h=e.querySelector('h3');
  const eb=e.querySelector('.eyebrow');
  return (e.tagName==='DIV'&&!h)?('--- '+(eb?eb.textContent:'')+' / '+e.textContent.replace(eb?eb.textContent:'','').trim()+' ---')
    :((num?num.textContent.trim()+' ':'   ')+(h?h.textContent.trim():(eb?eb.textContent.trim():'?')));
}));
items.forEach(i=>console.log('  '+i));
await b.close();})();
