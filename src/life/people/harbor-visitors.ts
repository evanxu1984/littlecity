// Light-weight visitor circulation: grounded in the current walking graph.
import {key,keyX,keyY,keyZ} from '@/core/grid';
import {VISITOR_STOPS,RUSTLE_LAYOUT} from '@/core/animal-layout';
import type {NavGraph} from '@/resolve/plan';
import {nodeHeight} from './walk';
export type VisitorStop=keyof typeof VISITOR_STOPS;
export type VisitorPoint={x:number;y:number;z:number};
export type Visitor={id:number;visible:boolean;moving:boolean;heading:number;position:VisitorPoint;stride:number;stop:VisitorStop;completed:number;takeaway?:boolean;cafeWaiting?:boolean};
// Leave enough time for an in-progress brew and cleanup, without waiting indefinitely.
const CAFE_MAX_ATTEMPTS=9;
const plans:VisitorStop[][]=[['dock','outdoor','sport','cafe','dock'],['dock','cafe','square','outdoor','dock']];
const eligible=(nav:NavGraph,i:number)=>{const n=nav.nodes[i];return !!n&&keyY(n.cell)===1&&!n.clutter&&['path','plaza','grass','deck'].includes(n.surface);};
export function visitorRoute(nav:NavGraph,a:VisitorStop,b:VisitorStop):VisitorPoint[]|null{
 const node=(s:VisitorStop)=>{const p=VISITOR_STOPS[s];return nav.nodeAt.get(key(Math.floor(p.x),1,Math.floor(p.z)))??-1;};
 const from=node(a),to=node(b);if(!eligible(nav,from)||!eligible(nav,to))return null;
 const prev=new Int32Array(nav.nodes.length);prev.fill(-2);prev[from]=-1;
 const q=[from];for(let j=0;j<q.length;j++){const n=q[j]!;if(n===to)break;
  for(let i=nav.linkStart[n]!;i<nav.linkStart[n+1]!;i++){const l=nav.links[nav.linkOf[i]!]!,k=l.a===n?l.b:l.a;if(l.via!=='walk'||prev[k]!==-2||!eligible(nav,k))continue;prev[k]=n;q.push(k);}
 }
 if(prev[to]===-2)return null;
 const route:VisitorPoint[]=[];for(let i=to;i>=0;i=prev[i]!){const c=nav.nodes[i]!.cell;route.push({x:keyX(c)+.5,y:nodeHeight(nav,i),z:keyZ(c)+.5});}return route.reverse();
}
export function createHarborVisitors(){
 let graph:NavGraph|null=null;
 const agents=plans.map((_,id)=>({id,visible:false,moving:false,heading:0,position:{x:0,y:0,z:0},stride:0,stop:'dock' as VisitorStop,completed:0,leg:0,at:0,route:[] as VisitorPoint[],wait:3+id*22,takeaway:false,cafeWaiting:false,cafeAttempts:0}));
 function sync(nav:NavGraph|null){if(graph===nav)return false;graph=nav;for(const a of agents){a.visible=false;a.moving=false;a.leg=0;a.at=0;a.route=[];a.wait=3+a.id*22;a.takeaway=false;a.cafeWaiting=false;a.cafeAttempts=0;}return true;}
 function step(dt:number,day:boolean,occupied:(x:number,z:number,id:number)=>boolean=()=>false,onEvent?:(visitor:Visitor,event:'arrival'|'departure')=>void,onStop?:(visitor:Visitor,stop:VisitorStop)=>void,revisitDelay?:(id:number)=>number,collectCafe?:(visitor:Visitor)=>boolean){
  if(!graph||!Number.isFinite(dt)||dt<=0)return;const t=Math.min(.2,dt);
  for(const a of agents){const plan=plans[a.id]!;a.moving=false;
   // When dusk interrupts a stationary visit, start the return route from that exact stop.
   if(!day&&a.visible&&(a.wait>0||a.cafeWaiting)&&a.at===1&&a.stop!=='dock'){
    const home=visitorRoute(graph,a.stop,'dock');a.cafeWaiting=false;a.wait=0;
    if(home&&home.length>1){a.leg=plan.length-1;a.route=home;a.at=1;}
   }
   if(a.wait>0){a.wait=Math.max(0,a.wait-t);continue;}
   if(a.cafeWaiting){
    if(day&&collectCafe){a.cafeAttempts++;if(collectCafe(a)){a.takeaway=true;a.cafeWaiting=false;a.wait=1.5;continue;}if(a.cafeAttempts<CAFE_MAX_ATTEMPTS){a.wait=2;continue;}}
    a.cafeWaiting=false;
   }
   if(!a.visible){if(!day)continue;const r=visitorRoute(graph,'dock',plan[1]!);if(!r||r.length<2)continue;
    if(occupied(r[0]!.x,r[0]!.z,a.id)||agents.some(b=>b!==a&&b.visible&&Math.hypot(b.position.x-r[0]!.x,b.position.z-r[0]!.z)<.45))continue;
    a.visible=true;a.takeaway=false;a.cafeAttempts=0;a.position={...r[0]!};a.stop='dock';a.leg=1;a.route=r;a.at=1;onEvent?.(a,'arrival');
   }
   const p=a.route[a.at];
   if(!p){a.stop=plan[a.leg]!;if(a.stop==='dock'){onEvent?.(a,'departure');a.visible=false;a.takeaway=false;a.cafeWaiting=false;a.completed++;const delay=revisitDelay?.(a.id);a.wait=typeof delay==='number'&&Number.isFinite(delay)?Math.max(25,Math.min(112,delay)):38+a.id*12;continue;}
    // Visitors leave by the pier after dusk, not by vanishing in the street.
    const leg=day?a.leg+1:plan.length-1;const r=visitorRoute(graph,a.stop,plan[leg]!);
    if(!r){a.wait=2;continue;}if(day)onStop?.(a,a.stop);a.leg=leg;a.route=r;a.at=1;if(a.stop==='sport')a.heading=0;a.wait=day?(a.stop==='sport'?14:6+a.id*2):0;
    if(day&&a.stop==='cafe'&&collectCafe){a.heading=Math.atan2(RUSTLE_LAYOUT.entry.x-a.position.x,RUSTLE_LAYOUT.entry.z-a.position.z);a.cafeWaiting=true;a.cafeAttempts=0;a.wait=4;}
    continue;
   }
   const dx=p.x-a.position.x,dz=p.z-a.position.z,d=Math.hypot(dx,dz),move=Math.min(d,.64*t);
   if(d<1e-6){a.position={...p};a.at++;continue;}
   const nx=a.position.x+dx/d*move,nz=a.position.z+dz/d*move;
   if(occupied(nx,nz,a.id))continue;
   // Deterministic single-lane priority; never drive the animation across an obstacle.
   if(agents.some(b=>b!==a&&b.visible&&b.id<a.id&&Math.hypot(b.position.x-nx,b.position.z-nz)<.29))continue;
   a.position={x:nx,y:a.position.y+(p.y-a.position.y)*Math.min(1,move/d),z:nz};a.heading=Math.atan2(dx,dz);a.stride+=move*7;a.moving=true;
   if(move>=d-1e-6){a.position={...p};a.at++;}
  }
 }
 return {sync,step,snapshot:():Visitor[]=>agents.map(({id,visible,moving,heading,position,stride,stop,completed,takeaway,cafeWaiting})=>({id,visible,moving,heading,position:{...position},stride,stop,completed,takeaway,cafeWaiting}))};
}
