const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const net = require('node:net');
const fs = require('node:fs');
test('company home and terminal links at multiple widths',{timeout:60000},async t=>{
 const probe=net.createServer(); probe.listen(0,'127.0.0.1'); await once(probe,'listening'); const port=probe.address().port; await new Promise(r=>probe.close(r));
 const child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:String(port)},stdio:'ignore'}); t.after(()=>child.kill()); const base=`http://127.0.0.1:${port}`;
 for(let n=0;n<100;n++){try{await fetch(base);break}catch{await new Promise(r=>setTimeout(r,50))}}
 const browser=await chromium.launch({channel:'msedge',headless:true}); t.after(()=>browser.close()); fs.mkdirSync('output/review',{recursive:true});
 for (const width of [320,390,768,1024,1440]) {const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'}); await page.goto(base);
 assert.equal(await page.locator('h1').count(),1); assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,`overflow ${width}`);
 assert.ok(await page.locator('a[href="/terminal/"]').count()>=2);
 if(width===390||width===1440) await page.screenshot({path:`output/review/company-${width}.png`,fullPage:true});
 assert.equal((await page.goto(base+'/terminal/')).status(),200); await page.close();}
});
