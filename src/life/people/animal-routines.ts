import {CAFE_STOPS,venuePoint,HILL,HARBOR,WHIZWAVE_SPORT} from '@/core/animal-layout';
import type { CoreProfile } from '@/parts/people/person';
export type CoreName = CoreProfile['name'];
export interface TownStop { label:string; x:number; z:number; level?:number; }
export interface CoreRoutine { home:TownStop; work:TownStop; hobby:TownStop; bio:string; }
export const CORE_ROUTINES:Record<CoreName,CoreRoutine> = {
 Milo:{home:{label:'居民公寓',x:15,z:20},work:{label:'Rustle 咖啡馆',...CAFE_STOPS.order},hobby:{label:'中央广场',x:24.5,z:23.5},bio:'温和的咖啡师，喜欢听居民讲述一天的故事。'},
 Nini:{home:{label:'居民公寓',x:16,z:20},work:{label:'AI Creative Lab',...venuePoint(9,1.5,1.5)},hobby:{label:'山顶观景台',...HILL.summit},bio:'好奇的 AI 工程师，喜欢把新技术变成日常小工具。'},
 Kiki:{home:{label:'西侧住宅',x:17,z:21},work:{label:'Whizwave 户外店',x:26.5,z:26.5},hobby:{label:'Whizwave 运动场',...WHIZWAVE_SPORT.entry},bio:'热爱自然的户外店主，总在寻找下一条散步路线。'},
 Pip:{home:{label:'花园住宅',x:15,z:25},work:{label:'Studio 潮玩工坊',x:23.5,z:20.5},hobby:{label:'周末集市',x:19.5,z:29.5},bio:'喜欢动手创造的潮玩设计师，常收集旧物寻找灵感。'},
 Lumi:{home:{label:'居民公寓',x:15,z:20},work:{label:'生活码头',...HARBOR.tip},hobby:{label:'中央广场',x:25.5,z:23.5},bio:'用相机记录小镇变化的摄影师，尤其喜欢水边的光。'},
};
export const CORE_PREFIX='animal-town:';
export function routineOf(id:string):CoreRoutine|undefined {
 const name=id.startsWith(CORE_PREFIX)?id.slice(CORE_PREFIX.length):'';
 return Object.hasOwn(CORE_ROUTINES,name)?CORE_ROUTINES[name as CoreName]:undefined;
}
