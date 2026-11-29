// Relationship changes are based on simulation events, not a random timer.
export const RESIDENTS=['Milo','Nini','Kiki','Pip','Lumi'] as const;
export type Resident=typeof RESIDENTS[number];
export type SocialEvent='chat'|'coffee'|'outing'|'visit';
export const PERSONALITY:Record<Resident,string>={Milo:'温和 · 善于倾听',Nini:'好奇 · 专注',Kiki:'开朗 · 热爱自然',Pip:'活泼 · 富有创意',Lumi:'细腻 · 善于观察'};
export interface Bond {a:Resident;b:Resident;affinity:number;interactions:number;last?:SocialEvent;}
export interface SocialMemory {a:Resident;b:Resident;kind:SocialEvent;seconds:number;}
export interface SocialSnapshot {bonds:Bond[];memories:SocialMemory[];}
const delta:Record<SocialEvent,number>={chat:2,coffee:3,outing:6,visit:4};
export function residentOf(id:string):Resident|undefined{
 const n=id.startsWith('animal-town:')?id.slice(12):'';
 return (RESIDENTS as readonly string[]).includes(n)?n as Resident:undefined;
}
export function createSocial(){
 const bonds=new Map<string,Bond>(),memories:SocialMemory[]=[];
 for(let i=0;i<RESIDENTS.length;i++)for(let j=i+1;j<RESIDENTS.length;j++){const a=RESIDENTS[i]!,b=RESIDENTS[j]!;bonds.set([a,b].sort().join('|'),{a,b,affinity:20,interactions:0});}
 function record(a:Resident,b:Resident,kind:SocialEvent,seconds:number):boolean{
   if(a===b||!Number.isFinite(seconds))return false;
   const bond=bonds.get([a,b].sort().join('|'));if(!bond)return false;
   // Guard against duplicate notification of the same simulation event.
   if(memories.some(m=>m.kind===kind&&((m.a===a&&m.b===b)||(m.a===b&&m.b===a))&&Math.abs(m.seconds-seconds)<.1))return false;
   bond.affinity=Math.min(100,bond.affinity+delta[kind]);bond.interactions++;bond.last=kind;
   memories.unshift({a,b,kind,seconds});if(memories.length>40)memories.pop();return true;
 }
 return {record,snapshot():SocialSnapshot{return {bonds:[...bonds.values()].map(b=>({...b})),memories:memories.map(m=>({...m}))};}};
}
