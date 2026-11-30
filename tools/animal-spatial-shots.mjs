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
 const {page,errors}=await openPage(browser,server.url+'/tools/shot/index.html?scenario=animal-town-v4',{width:960,height:600});
 await page.waitForFunction(()=>!!window.__shot,null,{timeout:60000});
 await page.evaluate(()=>window.__shot.show('animal-town-v4',0,{time:'day',settle:35}));
 const scenes=[
  ['rustle',7,21,24],['whizwave',8,27,25.5],['lab',9,20,18.5],['studio',10,24,19.5],
  ['grocery-post',0,17.5,24],['diner-bakery',0,19,25],['market-station',0,22,29.5],['clinic',0,14.5,23.5],
  ['repair-library',0,25,18.5],['cinema',0,22,31.5]
 ];
 async function shot(name,camera,style,time){
  const stats=await page.evaluate(({camera,style,time})=>window.__shot.spatial(camera,style,time),{camera,style,time});
  // The shot page preserves its drawing buffer. Export the rendered pixels directly,
  // avoiding Playwright's compositor/element-stability screenshot wait on software WebGL.
  const frame=await page.evaluate(()=>{
   const c=document.getElementById('town');
   const probe=document.createElement('canvas');probe.width=48;probe.height=30;
   const ctx=probe.getContext('2d');ctx.drawImage(c,0,0,48,30);
   const rgba=ctx.getImageData(0,0,48,30).data;
   const colors=new Set();for(let i=0;i<rgba.length;i+=4)colors.add((rgba[i]>>4)*256+(rgba[i+1]>>4)*16+(rgba[i+2]>>4));
   return {png:c.toDataURL('image/png'),width:c.width,height:c.height,colors:colors.size};
  });
  if(frame.width<320||frame.height<200||frame.colors<12||!frame.png.startsWith('data:image/png;base64,'))throw new Error('Invalid or blank frame: '+name+' '+JSON.stringify({width:frame.width,height:frame.height,colors:frame.colors}));
  fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(frame.png.split(',')[1],'base64'));
  console.log('frame',frame.width,frame.height,frame.colors);
  console.log(name,stats.drawCalls,stats.triangles);
  if(!stats.triangles)throw new Error('Blank scene: '+name);
 }
 for(const [name,style,x,z] of scenes){
  for(const yaw of [25,205])await shot(name+'-outside-'+yaw,{target:[x,1.3,z],yaw,pitch:35,zoom:8.5},0,'day');
  if(style)await shot(name+'-interior',{target:[x,1.3,z],yaw:25,pitch:65,zoom:9},style,'day');
 }
 for(const [name,style,x,z] of [['grocery',11,17.5,23.5],['post',12,17.5,24.5],['diner',13,18.5,25.5],['bakery',14,19.5,24.5],['repair',15,25.5,19.5],['apartments',16,16,20.5],['west-home',17,17.5,21.5],['south-home',18,18.5,27.5],['station',19,24,29.5],['market',20,20.5,29.5],['cinema',21,22,31.5],['clinic',22,14.5,23.5],['library',23,24.5,17.5]])await shot(name+'-interior',{target:[x,1.1,z],yaw:25,pitch:65,zoom:9},style,'day');
 await shot('town-night',{target:[23,1,24],yaw:25,pitch:34,zoom:3.5},0,'night');
 if(errors.length)throw new Error(errors.join('\n'));
}finally{await browser?.close();await server.close();}
