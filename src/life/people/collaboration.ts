// Small-town service contracts. A receipt requires observed production and delivery;
// separate collaboration budgets do not alter the café's existing sales counter.
import type {Resident,MeetingSite} from './social';
import type {Toy} from './studio';
import type {PhotoSite} from './photography';
export const CONTRACTS={
 lab:{label:'Rustle 机器人巡检',provider:'Nini',customer:'Milo',price:36,kind:'lab',site:'rustle'},
 rustleToy:{label:'Rustle 联名咖啡熊',provider:'Pip',customer:'Milo',price:28,kind:'toy',toy:'rustle',site:'rustle'},
 outdoorToy:{label:'Whizwave 联名户外潮玩',provider:'Pip',customer:'Kiki',price:28,kind:'toy',toy:'whizwave',site:'outdoor'},
 rustlePhoto:{label:'Rustle 店铺宣传照片',provider:'Lumi',customer:'Milo',price:12,kind:'photo',photo:'rustle-roof',site:'rustle'},
 labPhoto:{label:'AI Lab 科技宣传照片',provider:'Lumi',customer:'Nini',price:12,kind:'photo',photo:'lab-roof',site:'lab'},
 outdoorPhoto:{label:'Whizwave 户外宣传照片',provider:'Lumi',customer:'Kiki',price:12,kind:'photo',photo:'outdoor-roof',site:'outdoor'},
 studioPhoto:{label:'Studio 展品宣传照片',provider:'Lumi',customer:'Pip',price:12,kind:'photo',photo:'studio-roof',site:'studio'},
 gift:{label:'Pip 赠送 Nini 原创小熊',provider:'Pip',customer:'Nini',price:0,kind:'toy',toy:'bear',site:'lab'}
} as const satisfies Record<string,{label:string;provider:Resident;customer:Resident;price:number;kind:'lab'|'toy'|'photo';site:MeetingSite;toy?:Toy;photo?:PhotoSite}>;
export type ContractKind=keyof typeof CONTRACTS;
export type ContractPhase='queued'|'working'|'delivery';
export interface Contract {id:number;kind:ContractKind;phase:ContractPhase;baseline:number;age:number;}
export interface Receipt {id:number;kind:ContractKind;seconds:number;evidence:string;price:number;}
export interface CollaborationSnapshot {active:Contract|null;balances:Record<Resident,number>;receipts:Receipt[];completed:number;failed:number;escrow:number;received:Record<Resident,Record<Toy,number>>;}
export interface ContractPorts {
 available:(kind:ContractKind)=>boolean;
 begin:(kind:ContractKind,id:number)=>number|null;
 produced:(job:Contract)=>boolean;
 delivered:(job:Contract)=>string|null;
}
export function createCollaboration(){
 const balances:Record<Resident,number>={Milo:200,Nini:200,Kiki:200,Pip:200,Lumi:200};
 const received:Record<Resident,Record<Toy,number>>={Milo:{bear:0,rustle:0,whizwave:0},Nini:{bear:0,rustle:0,whizwave:0},Kiki:{bear:0,rustle:0,whizwave:0},Pip:{bear:0,rustle:0,whizwave:0},Lumi:{bear:0,rustle:0,whizwave:0}};
 let gifted=false,active:Contract|null=null,seq=0,completed=0,failed=0,cursor=0,cooldown=20,escrow=0;
 const receipts:Receipt[]=[];
 const order=Object.keys(CONTRACTS) as ContractKind[];
 function request(kind:ContractKind){
   if(active||!Object.hasOwn(CONTRACTS,kind))return false;
   const d=CONTRACTS[kind];if(balances[d.customer]<d.price||kind==='gift'&&gifted)return false;
   balances[d.customer]-=d.price;escrow=d.price;active={id:++seq,kind,phase:'queued',baseline:-1,age:0};return true;
 }
 function abort(){if(!active)return false;balances[CONTRACTS[active.kind].customer]+=escrow;escrow=0;active=null;failed++;cooldown=20;return true;}
 function step(dt:number,day:boolean,seconds:number,ports:ContractPorts):Receipt|null{
   if(!Number.isFinite(dt)||dt<0||!day)return null;
   if(!active){cooldown=Math.max(0,cooldown-dt);if(cooldown===0){for(let i=0;i<order.length;i++){const k=order[(cursor+i)%order.length]!;if(ports.available(k)&&request(k)){cursor=(cursor+i+1)%order.length;break;}}}return null;}
   const j=active;j.age+=dt;
   if(j.age>300){abort();return null;}
   if(j.phase==='queued'){
     if(!ports.available(j.kind))return null;
     const base=ports.begin(j.kind,j.id);if(base===null||!Number.isFinite(base)||base<0)return null;
     j.baseline=base;j.phase='working';return null;
   }
   if(j.phase==='working'){if(ports.produced(j))j.phase='delivery';return null;}
   const evidence=ports.delivered(j);if(!evidence)return null;
   const d=CONTRACTS[j.kind],receipt={id:j.id,kind:j.kind,seconds,evidence,price:d.price};
   balances[d.provider]+=escrow;escrow=0;completed++;if(j.kind==='gift')gifted=true;if(d.kind==='toy')received[d.customer][d.toy]++;receipts.unshift(receipt);if(receipts.length>48)receipts.pop();
   active=null;cooldown=25;return {...receipt};
 }
 return {request,step,cancelQueued(){return active?.phase==='queued'?abort():false;},snapshot():CollaborationSnapshot{return {active:active?{...active}:null,balances:{...balances},receipts:receipts.map(r=>({...r})),completed,failed,escrow,received:{Milo:{...received.Milo},Nini:{...received.Nini},Kiki:{...received.Kiki},Pip:{...received.Pip},Lumi:{...received.Lumi}}};}};
}
