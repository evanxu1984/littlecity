// Relationship changes are based on simulation events, not a random timer.
export const RESIDENTS=['Milo','Nini','Kiki','Pip','Lumi'] as const;
export type Resident=typeof RESIDENTS[number];
export type SocialEvent='chat'|'coffee'|'outing'|'visit';
export const PERSONALITY:Record<Resident,string>={Milo:'温和 · 善于倾听',Nini:'好奇 · 专注',Kiki:'开朗 · 热爱自然',Pip:'活泼 · 富有创意',Lumi:'细腻 · 善于观察'};
export interface Bond {a:Resident;b:Resident;affinity:number;interactions:number;last?:SocialEvent;}
export interface SocialMemory {a:Resident;b:Resident;kind:SocialEvent;seconds:number;topic?:string;}
export interface SocialSnapshot {bonds:Bond[];memories:SocialMemory[];}
const delta:Record<SocialEvent,number>={chat:2,coffee:3,outing:6,visit:4};
export function residentOf(id:string):Resident|undefined{
 const n=id.startsWith('animal-town:')?id.slice(12):'';
 return (RESIDENTS as readonly string[]).includes(n)?n as Resident:undefined;
}
export function createSocial(){
 const bonds=new Map<string,Bond>(),memories:SocialMemory[]=[];
 for(let i=0;i<RESIDENTS.length;i++)for(let j=i+1;j<RESIDENTS.length;j++){const a=RESIDENTS[i]!,b=RESIDENTS[j]!;bonds.set([a,b].sort().join('|'),{a,b,affinity:20,interactions:0});}
 function record(a:Resident,b:Resident,kind:SocialEvent,seconds:number,topic?:string):boolean{
   if(a===b||!Number.isFinite(seconds))return false;
   const bond=bonds.get([a,b].sort().join('|'));if(!bond)return false;
   // Guard against duplicate notification of the same simulation event.
   if(memories.some(m=>m.kind===kind&&((m.a===a&&m.b===b)||(m.a===b&&m.b===a))&&Math.abs(m.seconds-seconds)<.1))return false;
   bond.affinity=Math.min(100,bond.affinity+delta[kind]);bond.interactions++;bond.last=kind;
   memories.unshift({a,b,kind,seconds,topic});if(memories.length>40)memories.pop();return true;
 }
 return {record,snapshot():SocialSnapshot{return {bonds:[...bonds.values()].map(b=>({...b})),memories:memories.map(m=>({...m}))};}};
}

// One shared rendezvous at a time. The crowd owns real navigation and eligibility;
// this controller only advances dialogue while both residents are physically present.
export const MEETING_SPOTS=[{x:24.5,z:23.5},{x:25.5,z:23.5}] as const;
export type MeetingPhase='approach'|'greeting'|'conversation'|'farewell';
export interface Meeting {a:Resident;b:Resident;phase:MeetingPhase;elapsed:number;age:number;topic:string;lines:readonly string[];speaker:Resident;line:string;}
const TOPICS:Record<Resident,readonly [string,string,string]>={
 Milo:['咖啡与日常','今天的咖啡香很不错。','下次一起试试新配方吧。'],
 Nini:['小镇的新发明','我最近在研究一个小装置。','希望它能帮上大家的忙。'],
 Kiki:['户外散步','水边的风今天很舒服。','下次一起出去走走吧。'],
 Pip:['创意与潮玩','今天又想到一个新作品。','想听听你的意见。'],
 Lumi:['小镇的光影','今天的光线特别温柔。','有机会一起拍张照片吧。']
};
const REPLIES:Record<Resident,string>={Milo:'好呀，慢慢来。',Nini:'听起来很有意思！',Kiki:'说定了，真期待！',Pip:'我已经有新灵感了！',Lumi:'我会记住这个时刻。'};
export function createMeetings(){
 let active:Meeting|null=null,clock=0,cooldown=8,cursor=0,completed=0;
 const pairLast=new Map<string,number>();
 const pair=(a:Resident,b:Resident)=>[a,b].sort().join('|');
 function start(a:Resident,b:Resident):boolean{
   if(active||a===b||!RESIDENTS.includes(a)||!RESIDENTS.includes(b)||clock-(pairLast.get(pair(a,b))??-Infinity)<45)return false;
   const [topic,opening,ending]=TOPICS[a];
   const lines=['你好，'+b+'！','嗨，'+a+'！',opening,REPLIES[b],ending,'回头见！'];
   active={a,b,phase:'approach',elapsed:0,age:0,topic,lines,speaker:a,line:''};return true;
 }
 function finish(success:boolean){
   const m=active;if(!m)return null;
   pairLast.set(pair(m.a,m.b),clock);active=null;cooldown=success?18:8;
   if(success){completed++;return {a:m.a,b:m.b,topic:m.topic};}return null;
 }
 function step(dt:number,open:boolean,eligible:readonly Resident[],arrived:(name:Resident,slot:number)=>boolean,valid:(name:Resident)=>boolean){
   if(!Number.isFinite(dt)||dt<0)return null;clock+=dt;
   if(!active){cooldown=Math.max(0,cooldown-dt);if(open&&cooldown===0){
     const choices=RESIDENTS.filter(r=>eligible.includes(r));
     for(let i=0;i<choices.length&&!active;i++)for(let j=1;j<choices.length&&!active;j++){
       const a=choices[(cursor+i)%choices.length]!,b=choices[(cursor+i+j)%choices.length]!;if(start(a,b))cursor=(cursor+i+1)%RESIDENTS.length;
     }
   }return null;}
   const m=active;m.age+=dt;
   if(!open||!valid(m.a)||!valid(m.b)||m.age>75)return finish(false);
   const both=arrived(m.a,0)&&arrived(m.b,1);
   if(!both){if(m.phase!=='approach')return finish(false);return null;}
   m.elapsed+=dt;const t=m.elapsed;
   m.phase=t<2?'greeting':t<10?'conversation':'farewell';
   const i=Math.min(5,Math.floor(t/2));m.speaker=i%2?m.b:m.a;m.line=m.lines[i]!;
   if(t>=12)return finish(true);return null;
 }
 return {step,start,cancel(){finish(false);},snapshot(){return {active:active?{...active,lines:[...active.lines]}:null,completed};},slot(name:Resident){return active?.a===name?0:active?.b===name?1:-1;}};
}
