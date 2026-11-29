// Scenario-specific, atomic checkpoint. Legacy Little City saves remain separate.
import {encodeTown,decodeTown} from '@/world/save';
import type {World} from '@/core/world';
export const ANIMAL_SAVE_KEY='animal-town-v4:checkpoint:v1';
export interface AnimalCheckpoint {version:1;world:string;phase:number;seconds:number;life:unknown;photos:Record<string,string>;}
export const count=(v:unknown,max=1000000):number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function readAnimalCheckpoint(storage:Storage|null,seed:number):{world:World;data:AnimalCheckpoint}|null{
 try{const raw=storage?.getItem(ANIMAL_SAVE_KEY);if(!raw||raw.length>4000000)return null;const d=JSON.parse(raw) as AnimalCheckpoint;if(d?.version!==1||typeof d.world!=='string'||d.world.length>500000||!d.life||typeof d.life!=='object')return null;const decoded=decodeTown(d.world);if(!decoded.ok||decoded.world.seed!==seed)return null;return {world:decoded.world,data:d};}catch{return null;}
}
export function writeAnimalCheckpoint(storage:Storage|null,world:World,phase:number,seconds:number,life:unknown,photos:ReadonlyMap<number,string|null>):boolean{
 if(!storage||!life)return false;
 try{const images:Record<string,string>={};let size=0;for(const [id,img] of [...photos].reverse()){if(!img||!img.startsWith('data:image/jpeg;base64,')||img.length>250000||size+img.length>1200000)continue;images[String(id)]=img;size+=img.length;}
 const data:AnimalCheckpoint={version:1,world:encodeTown(world),phase:Number.isFinite(phase)?Math.max(0,Math.min(.999999,phase)):0,seconds:Number.isFinite(seconds)?Math.max(0,seconds):0,life,photos:images};
 try{storage.setItem(ANIMAL_SAVE_KEY,JSON.stringify(data));return true;}catch{data.photos={};storage.setItem(ANIMAL_SAVE_KEY,JSON.stringify(data));return true;}
 }catch{return false;}
}
