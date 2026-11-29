// Authored local routes complement the town's ground graph; no artificial vertical jump.
export interface Point3{x:number;y:number;z:number;}
export type RoofPhase='ascending'|'seated'|'descending'|'done';
export interface RoofVisit{phase:RoofPhase;index:number;elapsed:number;position:Point3;route:Point3[];completed:boolean;}
export const RUSTLE_DECK=.8+1.10+.085;
const FLOOR=.85,STAIR_X=21.8,STAIR_START=23.29,STAIR_RUN=1.35,STEPS=12;
export function createRoofVisit(start:Point3):RoofVisit{
 const route:Point3[]=[{...start},{x:21.36,y:start.y,z:22.5},{x:21.36,y:FLOOR,z:23.12},{x:STAIR_X,y:FLOOR,z:23.20}];
 for(let i=0;i<STEPS;i++)route.push({x:STAIR_X,y:FLOOR+(RUSTLE_DECK-FLOOR)*(i+1)/STEPS,z:STAIR_START+(i+.5)*STAIR_RUN/STEPS});
 route.push({x:STAIR_X,y:RUSTLE_DECK,z:24.81},{x:20.97,y:RUSTLE_DECK,z:24.81},{x:20.97,y:RUSTLE_DECK,z:24.52});
 return {phase:'ascending',index:1,elapsed:0,position:{...start},route,completed:false};
}
export function stepRoof(v:RoofVisit,dt:number,day:boolean,speed=.6):{moving:boolean;heading?:number;distance:number}{
 let remaining=Math.max(0,dt),distance=0,heading:number|undefined;
 if(v.phase==='done')return {moving:false,distance};
 if(v.phase==='ascending'&&!day){v.phase='descending';v.index=Math.max(0,v.index-1);}
 if(v.phase==='seated'){
   v.elapsed+=remaining;
   if(day&&v.elapsed<10)return {moving:false,heading:-Math.PI/2,distance};
   v.completed=v.elapsed>=10;v.phase='descending';v.index=v.route.length-2;remaining=0;
 }
 for(let guard=0;guard<40&&remaining>1e-8;guard++){
   const target=v.route[v.index];if(!target){v.phase='done';break;}
   const dx=target.x-v.position.x,dy=target.y-v.position.y,dz=target.z-v.position.z,d=Math.hypot(dx,dy,dz);
   if(d>1e-7){
     const pace=Math.max(.15,speed)*(Math.abs(dy)>.02?.70:1),travel=Math.min(d,pace*remaining),t=travel/d;
     v.position={x:v.position.x+dx*t,y:v.position.y+dy*t,z:v.position.z+dz*t};remaining-=travel/pace;distance+=travel;
     if(Math.hypot(dx,dz)>1e-7)heading=Math.atan2(dx,dz);
     if(travel<d-1e-7)break;
   }
   v.position={...target};
   if(v.phase==='ascending'){if(++v.index>=v.route.length){v.phase='seated';v.elapsed=0;break;}}
   else if(--v.index<0){v.phase='done';break;}
 }
 return {moving:distance>0,heading,distance};
}
export const DRONE_HOME:Point3={x:20.47,y:.8+1.12+.095+.026,z:18.5};
export type FlightPhase='ready'|'takeoff'|'patrol'|'return'|'landing'|'charging';
export interface DroneSnapshot extends Point3{phase:FlightPhase;heading:number;battery:number;trips:number;visible:boolean;progress:number;}
const HEIGHT=4.15;
const flight:Point3[]=[{...DRONE_HOME,y:HEIGHT},{x:22.8,y:HEIGHT,z:20.9},{x:25.2,y:HEIGHT,z:23.5},{x:28.5,y:HEIGHT,z:26.5},{x:24.2,y:HEIGHT,z:27.2},{x:21.5,y:HEIGHT,z:22.0},{...DRONE_HOME,y:HEIGHT},{...DRONE_HOME}];
export function createDrone(){
 let phase:FlightPhase='ready',position={...DRONE_HOME},heading=0,battery=100,trips=0,index=0,visible=false,open=false,rest=0;
 function dispatch(){if(!visible||!open||phase!=='ready'||battery<95)return false;phase='takeoff';index=0;rest=0;return true;}
 function step(dt:number,present:boolean,day:boolean,enabled:boolean){
   open=day;visible=present;
   if(!present){position={...DRONE_HOME};phase='ready';battery=100;rest=0;index=0;return;}
   const t=Math.max(0,dt);
   if(phase==='charging'){battery=Math.min(100,battery+t*8);if(battery>=100){phase='ready';rest=0;}return;}
   if(phase==='ready'){if(day&&enabled){rest+=t;if(rest>=35)dispatch();}return;}
   let left=t;
   for(let guard=0;guard<12&&left>1e-8;guard++){
     const target=flight[index];if(!target)break;
     phase=index===0?'takeoff':index===flight.length-1?'landing':index>=5?'return':'patrol';
     const dx=target.x-position.x,dy=target.y-position.y,dz=target.z-position.z,d=Math.hypot(dx,dy,dz);
     const speed=index===0||index===flight.length-1?.85:1.65;
     const travel=Math.min(d,speed*left);
     if(d>1e-8){position={x:position.x+dx*travel/d,y:position.y+dy*travel/d,z:position.z+dz*travel/d};left-=travel/speed;battery=Math.max(0,battery-travel/speed*1.6);if(Math.hypot(dx,dz)>.001)heading=Math.atan2(dx,dz);}
     if(travel<d-1e-8)break;
     position={...target};index++;
     if(index>=flight.length){position={...DRONE_HOME};phase='charging';trips++;break;}
   }
 }
 return {step,dispatch,snapshot():DroneSnapshot{return {...position,heading,battery,trips,visible,phase,progress:phase==='ready'||phase==='charging'?0:index/flight.length};}};
}
