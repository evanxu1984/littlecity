// Visual evidence for the spatial QA branch; never deploys or modifies a player save.
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, openPage } from './lib/browser.mjs';
import { startServer } from './lib/vite.mjs';
const out=path.resolve('spatial-shots');
fs.mkdirSync(out,{recursive:true});
const server=await startServer();
let browser;
try{
 browser=await launchBrowser();
 const {page,errors}=await openPage(browser,server.url+'/tools/shot/index.html?scenario=animal-town-v4',{width:1280,height:800});
 await page.waitForFunction(()=>!!window.__shot,null,{timeout:60000});
 await page.evaluate(()=>window.__shot.show('animal-town-v4',0,{time:'day',settle:35}));
 const scenes=[
  ['rustle',7,21,24],['whizwave',8,27,25.5],['lab',9,20,18.5],['studio',10,24,19.5],
  ['grocery-post',0,17.5,24],['diner-bakery',0,19,25],['market-station',0,22,29.5],['clinic',0,14.5,23.5],
  ['repair-library',0,25,18.5],['cinema',0,22,31.5]
 ];
 async function shot(name,camera,style,time){
  const stats=await page.evaluate(({camera,style,time})=>window.__shot.spatial(camera,style,time),{camera,style,time});
  await page.locator('#town').screenshot({path:path.join(out,name+'.png')});
  console.log(name,stats.drawCalls,stats.triangles);
  if(!stats.triangles)throw new Error('Blank scene: '+name);
 }
 for(const [name,style,x,z] of scenes){
  for(const yaw of [25,205])await shot(name+'-outside-'+yaw,{target:[x,1.3,z],yaw,pitch:35,zoom:8.5},0,'day');
  if(style)await shot(name+'-interior',{target:[x,1.3,z],yaw:25,pitch:65,zoom:9},style,'day');
 }
 await shot('town-night',{target:[23,1,24],yaw:25,pitch:34,zoom:3.5},0,'night');
 if(errors.length)throw new Error(errors.join('\n'));
}finally{await browser?.close();await server.close();}
