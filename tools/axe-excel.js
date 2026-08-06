const puppeteer=require('puppeteer-core');const fs=require('fs');
const AXE=fs.readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await puppeteer.launch({executablePath:process.env.CHROME,headless:'new'});
for(const mode of ['dark','light']){
 const p=await b.newPage();await p.setViewport({width:1440,height:900});
 await p.emulateMediaFeatures([{name:'prefers-color-scheme',value:mode}]);
 await p.goto('http://127.0.0.1:8080/',{waitUntil:'networkidle0'});
 await p.evaluate(()=>document.querySelector('[data-open="excel"]').click());
 await new Promise(r=>setTimeout(r,900));
 await p.evaluate(()=>document.querySelectorAll('#project-dialog details').forEach(d=>d.open=true));
 await p.evaluate(AXE);
 const r=await p.evaluate(async()=>await window.axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']}));
 console.log(`=== axe excel dialog (${mode}) ===`);
 console.log(r.violations.length?r.violations.map(v=>`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length})\n      ${v.nodes[0].html.slice(0,120)}`).join('\n'):'  no violations');
 const charts=await p.evaluate(()=>({svgs:document.querySelectorAll('#project-dialog svg.cx').length,
   marks:document.querySelectorAll('#project-dialog .cx-mark').length,
   tables:document.querySelectorAll('#project-dialog .cx-table').length}));
 console.log('  charts:',JSON.stringify(charts));
 await p.close();}
await b.close();})();
