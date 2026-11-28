import { CELL_H, keyX, keyY, keyZ } from '@/core/grid';
import { MeshBuilder, meshBounds, type MeshData } from '@/gen/mesh';
import type { ShapePlan, Structure } from '@/resolve/plan';
const FONT: Record<string,string[]> = {
 A:['010','101','111','101','101'], B:['110','101','110','101','110'], C:['011','100','100','100','011'],
 D:['110','101','101','101','110'], E:['111','100','110','100','111'], F:['111','100','110','100','100'],
 G:['011','100','101','101','011'], H:['101','101','111','101','101'], I:['111','010','010','010','111'],
 L:['100','100','100','100','111'], M:['101','111','111','101','101'], N:['101','111','111','111','101'],
 O:['010','101','101','101','010'], R:['110','101','110','101','101'], S:['011','100','010','001','110'],
 T:['111','010','010','010','010'], U:['101','101','101','101','111'], V:['101','101','101','101','010'],
 W:['101','101','111','111','101'], Y:['101','101','010','010','010'], Z:['111','001','010','100','111']
};
export function landmarkMesh(s:Structure, plan:ShapePlan, original:MeshData):MeshData {
 if(s.kind!=='house'||s.cells.length===0)return original;
 const style=plan.world.blocks.get(s.cells[0]!)?.style??0;
 if(style<7||style>10)return original;
 const x0=Math.min(...s.cells.map(keyX)),x1=Math.max(...s.cells.map(keyX))+1;
 const z0=Math.min(...s.cells.map(keyZ)),z1=Math.max(...s.cells.map(keyZ))+1;
 const y0=Math.min(...s.cells.map(keyY))*CELL_H, cx=(x0+x1)/2,cz=(z0+z1)/2;
 const roof=meshBounds(original).max[1];if(!Number.isFinite(roof))return original;
 const b=new MeshBuilder({ink:'landmark-'+s.id});b.add(original);
 const box=(color:string,x:number,y:number,z:number,w:number,h:number,d:number)=>{b.setColor(color).setInk(color).box([x-w/2,y,z-d/2],[x+w/2,y+h,z+d/2]);};
 const round=(color:string,x:number,y:number,z:number,r:number,h:number)=>{b.setColor(color).setInk(color);b.translate(x,y,z);b.lathe([[0,0],[r*.9,0],[r,h],[0,h]],{segments:20});b.translate(-x,-y,-z);};
 const sign=(label:string,color:string,y:number)=>{
   const chars=label.toUpperCase().split(''), unit=Math.min(.065,(x1-x0-.2)/(chars.length*4)),w=(chars.length*4-1)*unit;
   box(color,cx,y,z1+.014,w+.15,unit*5+.12,.11);
   for(let j=0;j<chars.length;j++){const glyph=FONT[chars[j]!]??[];for(let row=0;row<5;row++)for(let col=0;col<3;col++)if(glyph[row]?.[col]==='1')box('#fff3d9',cx-w/2+(j*4+col+.5)*unit,y+.06+(4-row)*unit,z1+.077,unit*.94,unit*.94,.018);}
 };
 if(style===7){
   // Oversized sculptural takeaway cup, lid and coffee band; timber canopy.
   round('#75482f',cx,roof-.06,cz,.32,.12);
   round('#fff2d9',cx,roof+.04,cz,.25,.53);
   round('#b67b4f',cx,roof+.19,cz,.267,.18);
   round('#493328',cx,roof+.56,cz,.30,.08);
   box('#e5c79c',cx,y0+.59,z1+.15,x1-x0-.12,.10,.40);
   for(const dx of [-.65,0,.65])box('#a86e48',cx+dx,y0+.60,z1+.15,.10,.035,.40);
   sign('RUSTLE','#795039',y0+.72);
   // Outdoor service terrace on the north side; positions match navigable service nodes.
   // Furniture is kept to the side of each walking cell.
   const terrace=z0-.5;
   box('#d4b68c',cx,y0+.006,terrace,1.96,.025,.96);
   box('#9b795a',x0+.88,y0+.025,terrace,.20,.39,.66);
   box('#e5caa5',x0+.88,y0+.415,terrace,.27,.055,.71);
   // Detailed two-group espresso machine; front faces the barista (negative X).
   const mx=x0+.90,my=y0+.47,mz=terrace-.12;
   box('#263e3b',mx,my,mz,.29,.035,.46); // base
   box('#a3aeb0',mx+.09,my+.035,mz,.095,.29,.44); // rear housing
   for(const side of [-1,1])box('#e5e8e4',mx,my+.035,mz+side*.21,.26,.27,.045);
   box('#b8c6c8',mx-.01,my+.245,mz,.29,.075,.46); // upper boiler
   box('#3e514e',mx-.16,my+.263,mz,.026,.036,.40); // front control fascia
   // Double group heads, protruding portafilters and white cups on the drip tray.
   box('#8e9d9e',mx-.055,my+.04,mz,.19,.024,.38);
   for(let i=0;i<7;i++)box('#445653',mx-.06,my+.064,mz-.15+i*.05,.16,.008,.009);
   for(const dz of [-.09,.09]){
     round('#667b7c',mx-.09,my+.175,mz+dz,.045,.075);
     round('#d8dede',mx-.09,my+.16,mz+dz,.052,.025);
     box('#303d38',mx-.17,my+.163,mz+dz,.12,.025,.026);
     round('#9eadae',mx-.09,my+.125,mz+dz,.012,.035);
     const cupX=mx-.09,cupY=my+.073,cupZ=mz+dz;
     b.setColor('#f9f3df').setInk('espresso cup');
     b.translate(cupX,cupY,cupZ);b.lathe([[0,0],[.024,0],[.032,.014],[.033,.047],[.027,.047],[.026,.014],[0,.014]],{segments:16});b.translate(-cupX,-cupY,-cupZ);
     box('#dbe1d9',mx-.179,my+.271,mz+dz,.012,.018,.018);
     box('#77948a',mx-.179,my+.293,mz+dz,.012,.012,.025);
   }
   // Steam wand, steam knob and pressure gauge.
   round('#c6d2d2',mx-.08,my+.085,mz+.166,.011,.13);
   box('#d1d9d8',mx-.115,my+.085,mz+.166,.07,.014,.014);
   box('#3d4a46',mx-.174,my+.242,mz+.17,.037,.045,.042);
   box('#efede3',mx-.177,my+.277,mz,.012,.028,.032);
   // Cup warmer on top, ceramic cups and a bean grinder.
   for(let i=0;i<3;i++)round('#f6ecda',mx+.025,my+.32,mz-.14+i*.14,.036,.055);
   const gx=mx,gz=terrace+.245;
   box('#425653',gx,my,gz,.18,.035,.17);
   box('#526361',gx,my+.035,gz,.12,.14,.13);
   round('#aebfbd',gx,my+.175,gz,.068,.025);
   round('#83634a',gx,my+.20,gz,.065,.105);
   round('#283b37',gx,my+.305,gz,.074,.018);
   round('#f6ecda',gx-.065,my+.035,gz-.06,.027,.05);
   // A café chair and small table, with an umbrella offset from the seating node.
   const sx=x1+.5,sz=terrace;
   box('#a87951',sx,y0+.18,sz,.24,.04,.24);
   for(const dx of [-.085,.085])for(const dz of [-.085,.085])box('#795039',sx+dx,y0,sz+dz,.045,.18,.045);
   box('#9a6e4c',sx-.10,y0+.22,sz,.045,.25,.24);
   round('#795039',sx+.32,y0,sz,.035,.32);
   round('#e5caa5',sx+.32,y0+.32,sz,.23,.045);
   round('#faf2e2',sx+.32,y0+.365,sz+.04,.045,.065);
   round('#9b795a',sx+.32,y0+.37,sz-.15,.018,.56);
   b.setColor('#089092').setInk('rustle umbrella');
   b.translate(sx+.32,y0+.90,sz-.15);b.lathe([[.31,0],[.21,.09],[0,.14]],{segments:12,capBottom:true});b.translate(-sx-.32,-y0-.90,-sz+.15);
 }else if(style===8){
   // Flowing wave emblem: a continuous ribbon, rather than mountain peaks.
   const ribbon=(color:string,offset:number)=>{
     const p=(i:number,edge:number,depth:number):[number,number,number]=>{const t=i/24,x=cx-0.69+t*1.38;return [x,roof+.27+offset+.17*Math.sin(t*Math.PI*2-.65)+edge,z1+.045+depth];};
     b.setColor(color).setInk(color);
     for(let i=0;i<24;i++){b.quad(p(i,-.065,.04),p(i+1,-.065,.04),p(i+1,.065,.04),p(i,.065,.04));b.quad(p(i,.065,-.04),p(i+1,.065,-.04),p(i+1,-.065,-.04),p(i,-.065,-.04));b.quad(p(i,.065,.04),p(i+1,.065,.04),p(i+1,.065,-.04),p(i,.065,-.04));b.quad(p(i,-.065,-.04),p(i+1,-.065,-.04),p(i+1,-.065,.04),p(i,-.065,.04));}
   };
   for(const dx of [-.58,.58])box('#315d4c',cx+dx,roof-.05,z1+.045,.06,.22,.09);
   ribbon('#34765f',0);ribbon('#8bb5a0',.17);
   box('#315d4c',cx,y0+.58,z1+.13,x1-x0-.12,.13,.32);
   sign('WHIZWAVE','#315d4c',y0+.73);
   // Low outdoor display and work counter, adjacent to Kiki's navigation node.
   const wx=x0+.50,wz=z1+.09;
   box('#947e60',wx,y0+.02,wz,.68,.30,.22);
   box('#e3ceb0',wx,y0+.32,wz,.77,.048,.29);
   for(const [dx,c] of [[-.23,'#718b70'],[0,'#c5a775'],[.23,'#85a7ab']] as const){
     box(c,wx+dx,y0+.368,wz,.14,.12,.13);
     box('#e9e0ce',wx+dx,y0+.485,wz,.055,.035,.045);
     box('#ded1b9',wx+dx,y0+.407,wz+.073,.105,.045,.016);
   }
   // Outdoor clothing rack: softly colored jackets, rolled sleeping mats and gear crates.
   const rx=x1-.47,rz=z1+.13;
   for(const dx of [-.30,.30])box('#766b55',rx+dx,y0+.012,rz,.045,.52,.08);
   box('#766b55',rx,y0+.51,rz,.64,.035,.055);
   for(const [dx,c] of [[-.21,'#b9c9b2'],[0,'#e0c4a0'],[.21,'#9bb7c3']] as const){
     box(c,rx+dx,y0+.25,rz,.15,.24,.07);
     for(const side of [-1,1])box(c,rx+dx+side*.085,y0+.28,rz,.045,.17,.065);
     box('#ece2ca',rx+dx,y0+.465,rz,.07,.045,.073);
   }
   for(let i=0;i<3;i++)round(['#d7c4a0','#91a99a','#9db7ba'][i]!,rx-.20+i*.20,y0+.015,rz,.065,.17);
   // Camp art belongs only to the authored Animal Town storefront, not other houses using style 8.
   if(x0===26&&z0===25&&x1===28){
     const tent=(x:number,z:number,c:string,side:string)=>{
       const y=y0+.035,w=.39,d=.34,h=.43;
       box('#d5c8ae',x,y0+.005,z,.86,.025,.76);
       b.setColor(c).setInk('camp tent');
       b.quad([x-w,y,z-d],[x-w,y,z+d],[x,y+h,z+d],[x,y+h,z-d]);
       b.setColor(side).quad([x,y+h,z-d],[x,y+h,z+d],[x+w,y,z+d],[x+w,y,z-d]);
       b.setColor('#d9d2b9').tri([x-w,y,z-d],[x,y+h,z-d],[x+w,y,z-d]);
       b.setColor('#e6ddc4').tri([x+w,y,z+d],[x,y+h,z+d],[x-w,y,z+d]);
       // Dark inset entrance and a narrow contrasting seam.
       b.setColor('#52675b').tri([x-.16,y+.012,z-d-.005],[x,y+.29,z-d-.005],[x+.16,y+.012,z-d-.005]);
       box('#f0dfb9',x,y+.013,z-d-.011,.018,.25,.013);
     };
     tent(28.5,29.5,'#9fb59b','#718c76');tent(29.5,29.5,'#dac5a2','#b99e78');
     box('#dbba8d',29,y0+.01,28.65,.65,.025,.45);
     for(const dx of [-.22,.22])box('#8e785a',29+dx,y0+.035,28.65,.065,.18,.10);
     box('#c6a47a',29,y0+.22,28.65,.57,.04,.34);
     for(const dx of [-.32,.32]){box('#aa916c',29+dx,y0+.015,28.65,.14,.115,.30);box('#dfc49a',29+dx,y0+.13,28.65,.20,.035,.38);}
     round('#7b9485',29,y0+.26,28.65,.042,.084);round('#f4e8ce',29,y0+.344,28.65,.05,.014);
   }
 }else if(style===9){
   // Rooftop blue solar array with grid, cylindrical antenna and white portal.
   box('#e6f2f4',cx,roof-.03,cz,1.35,.16,.66);
   for(let i=0;i<3;i++)for(let j=0;j<2;j++)box('#36758e',cx-.42+i*.42,roof+.13,cz-.15+j*.31,.38,.045,.27);
   round('#d4edf2',cx+.70,roof-.05,cz,.085,.50);round('#68b5bd',cx+.70,roof+.44,cz,.16,.12);
   for(const dx of [-.82,.82])box('#e4f0f0',cx+dx,y0,z1+.06,.12,.69,.18);
   box('#e4f0f0',cx,y0+.66,z1+.06,1.75,.11,.18);
   sign('AI LAB','#356b81',y0+.78);
   // Open-air workbench at the south wall; Nini works from the adjacent path cell.
   const wx=x1-.5,wz=z1+.075;
   box('#c9dfe4',wx,y0+.01,wz,.88,.025,.18);
   for(const dx of [-.30,.30])box('#789aa3',wx+dx,y0+.03,wz,.075,.33,.20);
   box('#dbe7e6',wx,y0+.36,wz,.83,.045,.25);
   // Dual screen workstation, keyboard, status lines and circuit boards.
   box('#536d7e',wx-.15,y0+.405,wz-.035,.08,.13,.065);
   box('#465d70',wx-.15,y0+.51,wz-.035,.36,.24,.036);
   box('#203b4e',wx-.15,y0+.529,wz-.009,.316,.204,.009);
   for(let i=0;i<5;i++)box(i%2?'#8ed4b7':'#93bde5',wx-.22+i*.009,y0+.55+i*.031,wz+.001,.12+(i%3)*.035,.011,.008);
   box('#9eafb7',wx-.14,y0+.407,wz+.078,.29,.016,.10);
   for(let j=0;j<3;j++)for(let i=0;i<8;i++)box('#eef3ef',wx-.26+i*.033,y0+.424,wz+.043+j*.027,.025,.006,.018);
   box('#56887c',wx+.22,y0+.408,wz+.015,.20,.022,.16);
   for(const dx of [-.04,.04])box('#334b50',wx+.22+dx,y0+.431,wz+.012,.046,.025,.055);
   // Spare parts drawers at the bench side.
   for(let j=0;j<3;j++){box('#84a5b0',wx+.34,y0+.07+j*.087,wz,.14,.075,.21);box('#e0e8e9',wx+.34,y0+.095+j*.087,wz+.111,.065,.012,.014);}
   // Robot charging dock sits off the pedestrian centerline, with a gentle blue guide ring.
   round('#d4e4e3',x0+.5,y0+.003,z1+.50,.21,.014);
   round('#83b9c4',x0+.5,y0+.017,z1+.50,.15,.008);
   box('#678f9e',x0+.5,y0+.026,z1+.21,.16,.17,.09);
   box('#b4e5df',x0+.5,y0+.152,z1+.262,.09,.026,.012);

 }else{
   // Original toy bear sculpture: rounded head, ears and eyes, lavender entry.
   const ball=(color:string,x:number,y:number,z:number,r:number)=>{b.setColor(color).setInk(color);b.translate(x,y,z);b.lathe(Array.from({length:13},(_,i)=>[Math.sin(i*Math.PI/12)*r,(1-Math.cos(i*Math.PI/12))*r] as const),{segments:20});b.translate(-x,-y,-z);};
   ball('#cf9d80',cx,roof-.05,cz,.35);
   ball('#cf9d80',cx-.29,roof+.47,cz,.16);ball('#cf9d80',cx+.29,roof+.47,cz,.16);
   ball('#392e3d',cx-.12,roof+.28,cz+.31,.045);ball('#392e3d',cx+.12,roof+.28,cz+.31,.045);
   ball('#efcdb2',cx,roof+.10,cz+.29,.14);ball('#392e3d',cx,roof+.20,cz+.42,.045);
   box('#b9a0cc',cx,y0+.58,z1+.13,x1-x0-.12,.13,.32);
   sign('STUDIO','#815a93',y0+.73);
   // Workshop bench and a separate display shelf for the three collectible designs.
   const wx=x0+.5,wz=z1+.075;
   box('#bea4ca',wx,y0+.012,wz,.79,.31,.21);
   box('#e5cfb2',wx,y0+.325,wz,.83,.048,.28);
   box('#faf0de',wx-.19,y0+.376,wz+.049,.24,.012,.14);
   for(let j=0;j<3;j++)box('#8c789d',wx-.22+j*.035,y0+.390,wz+.049,.013,.006,.085-j*.012);
   // Paint jars and prototype moulds.
   for(const [dx,c] of [[.09,'#a97c61'],[.18,'#729984'],[.27,'#b59dcb']] as const){
     round(c,wx+dx,y0+.376,wz-.043,.032,.075);
     round('#e7e2d3',wx+dx,y0+.451,wz-.043,.034,.012);
   }
   const rx=x1-.47,rz=z1+.07;
   box('#b6a0c2',rx,y0+.012,rz,.79,.32,.19);
   box('#f3dfc3',rx,y0+.33,rz,.86,.038,.25);
   for(let i=0;i<3;i++){
     const x=rx-.25+i*.25;
     round('#e8dfd7',x,y0+.368,rz,.092,.035);
     box(['#b9a0cc','#a6774f','#67967d'][i]!,x,y0+.30,rz+.104,.14,.028,.012);
   }
   box('#e5d8e9',rx,y0+.012,rz-.10,.86,.54,.036);

 }
 return b.build();
}
