// Authored civic interiors: observation IDs are not saved house style codes.
import {keyX,keyY,keyZ} from './grid';
export type CivicKind='grocery'|'post'|'diner'|'bakery'|'repair'|'home'|'station'|'market'|'cinema'|'clinic'|'library';
export interface CivicSite{id:number;name:string;kind:CivicKind;x:number;z:number;w:number;d:number;floors:number;style:number}
export const CIVIC_SITES:readonly CivicSite[]=[
 {id:11,name:'便利店',kind:'grocery',x:17,z:23,w:1,d:1,floors:1,style:2},
 {id:12,name:'邮局',kind:'post',x:17,z:24,w:1,d:1,floors:1,style:1},
 {id:13,name:'餐厅',kind:'diner',x:18,z:25,w:1,d:1,floors:1,style:3},
 {id:14,name:'面包店',kind:'bakery',x:19,z:24,w:1,d:1,floors:1,style:2},
 {id:15,name:'修理铺',kind:'repair',x:25,z:19,w:1,d:1,floors:1,style:3},
 {id:16,name:'居民公寓',kind:'home',x:15,z:20,w:2,d:1,floors:2,style:4},
 {id:17,name:'西侧住宅',kind:'home',x:17,z:21,w:1,d:1,floors:1,style:6},
 {id:18,name:'南侧住宅',kind:'home',x:18,z:27,w:1,d:1,floors:1,style:5},
 {id:19,name:'车站',kind:'station',x:23,z:29,w:2,d:1,floors:1,style:4},
 {id:20,name:'集市商铺',kind:'market',x:20,z:29,w:1,d:1,floors:1,style:3},
 {id:21,name:'电影院',kind:'cinema',x:21,z:31,w:2,d:1,floors:1,style:4},
 {id:22,name:'诊所',kind:'clinic',x:14,z:23,w:1,d:1,floors:1,style:1},
 {id:23,name:'社区图书馆',kind:'library',x:24,z:17,w:1,d:1,floors:2,style:4},
];
export const civicById=(id:number)=>CIVIC_SITES.find(s=>s.id===id);
export const civicAt=(x:number,z:number)=>CIVIC_SITES.find(s=>x>=s.x&&x<s.x+s.w&&z>=s.z&&z<s.z+s.d);
export function civicForCells(seed:number,cells:readonly number[],style:number):CivicSite|undefined{
 if(seed!==1984||!cells.length)return;
 const s=civicAt(keyX(cells[0]!),keyZ(cells[0]!));
 if(!s||s.style!==style||cells.length!==s.w*s.d*s.floors)return;
 return cells.every(k=>civicAt(keyX(k),keyZ(k))===s&&keyY(k)>=1&&keyY(k)<=s.floors)?s:undefined;
}
// Ground-floor activity anchors; actual occupants use the existing door/census simulation.
export const CIVIC_SEAT=.19;
export type CivicActivity='休息'|'阅读'|'用餐'|'购物'|'办理事务'|'等候'|'观看'|'查看商品';
export function civicOccupant(site:CivicSite,slot:number,seconds:number,night:boolean){
 const i=Math.max(0,slot)%Math.max(1,Math.floor(site.w*2));
 const x=site.x+.28+i*.43,z=site.z+.62,y=.85;
 const home=site.kind==='home',sit=home||['diner','station','cinema','clinic','library'].includes(site.kind);
 const activity:CivicActivity=home?(night?'休息':Math.floor(seconds/12+slot)%2?'阅读':'休息'):site.kind==='diner'?'用餐':site.kind==='library'?'阅读':site.kind==='cinema'?'观看':site.kind==='station'||site.kind==='clinic'?'等候':site.kind==='post'?'办理事务':site.kind==='repair'?'查看商品':'购物';
 return {x:Math.min(x,site.x+site.w-.22),y,z,heading:Math.PI,pose:sit?'sit' as const:'look' as const,seat:sit?CIVIC_SEAT:-1,activity};
}
