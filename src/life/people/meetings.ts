import {RESIDENTS,type Resident,type Bond} from './social';
export const MEET_SITES=[
 {label:'中央广场',a:{x:24.5,z:23.5},b:{x:25.5,z:23.5}},
 {label:'滨水步道',a:{x:27.5,z:27.5},b:{x:28.5,z:27.5}},
] as const;
export type MeetingKind='greeting'|'visit';
export interface Meeting {id:number;a:Resident;b:Resident;site:number;kind:MeetingKind;phase:'approach'|'talk';age:number;talk:number;}
export interface MeetingSnapshot {active:Meeting|null;completed:number;cancelled:number;cooldown:number;line:string;}
const WORDS:Record<Resident,[string,string]>={Milo:['今天的咖啡香气真好。','有空来 Rustle 坐坐。'],Nini:['我有个新的小点子。','想把技术变成有趣的东西。'],Kiki:['今天适合去水边散步。','下次一起去户外看看。'],Pip:['最近有了新的设计灵感。','下次给你看看我的作品。'],Lumi:['今天的光线很漂亮。','想把这一刻记录下来。']};
export function meetingLine(m:Meeting):string{
 if(m.phase!=='talk')return '正在前往 '+MEET_SITES[m.site]!.label;
 const turn=Math.min(3,Math.floor(m.talk/2.5));
 return (turn%2?m.b:m.a)+'：'+WORDS[turn%2?m.b:m.a][turn>=2?1:0];
}
export function createMeetings(){
 let active:Meeting|null=null,serial=0,completed=0,cancelled=0,cooldown=12;
 const last=new Map<string,number>();
 const pair=(a:Resident,b:Resident)=>[a,b].sort().join('|');
 function request(a:Resident,b:Resident,site:number,kind:MeetingKind,force=false){
   if(active||a===b||!RESIDENTS.includes(a)||!RESIDENTS.includes(b)||!MEET_SITES[site]||(!force&&cooldown>0))return false;
   active={id:++serial,a,b,site,kind,phase:'approach',age:0,talk:0};return true;
 }
 function finish(ok:boolean){if(!active)return null;const m={...active};last.set(pair(m.a,m.b),m.id);active=null;cooldown=ok?22:10;if(ok)completed++;else cancelled++;return {meeting:m,completed:ok};}
 function step(dt:number,allowed:boolean,valid:boolean,arrived:boolean){
   const t=Math.max(0,Math.min(1,Number.isFinite(dt)?dt:0));cooldown=Math.max(0,cooldown-t);
   if(!active)return null;
   active.age+=t;
   if(!allowed||!valid||active.age>65)return finish(false);
   if(!arrived){if(active.phase==='talk')return finish(false);return null;}
   active.phase='talk';active.talk+=t;
   return active.talk>=(active.kind==='greeting'?5:10)?finish(true):null;
 }
 function candidates(names:Resident[],bonds:Bond[]):[Resident,Resident][]{
   const eligible=new Set(names);
   return bonds.filter(b=>eligible.has(b.a)&&eligible.has(b.b)).sort((a,b)=>(last.get(pair(a.a,a.b))??0)-(last.get(pair(b.a,b.b))??0)||b.affinity-a.affinity||a.a.localeCompare(b.a)).map(b=>[b.a,b.b]);
 }
 return {request,step,candidates,cancel:()=>finish(false),snapshot():MeetingSnapshot{return {active:active?{...active}:null,completed,cancelled,cooldown,line:active?meetingLine(active):''};}};
}
