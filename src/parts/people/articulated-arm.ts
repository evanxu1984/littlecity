// Articulated arm rig for the five named residents. Legacy tools retain their original rig.
import type { Look } from './person';
import type { PoseName } from './pose';
export const UPPER=.047, FORE=.035, PALM=.0125;
export interface ArmAngles { bend:number; wrist:number; }
export function armAngles(look:Look,pose:PoseName,seconds:number,side:-1|1,coffee:number|null,brewing:boolean):ArmAngles {
 if(coffee!==null&&side===1)return {bend:.53+.49*coffee,wrist:.12+.20*coffee};
 if(brewing)return {bend:.54+.21*Math.sin(seconds*3+side*.8),wrist:.10*Math.sin(seconds*3)};
 if(pose==='wave'&&side===1)return {bend:.62,wrist:.20*Math.sin(seconds*7)};
 if(pose==='chat')return {bend:.26+.18*Math.sin(seconds*3+side),wrist:.12*Math.sin(seconds*2.3+side)};
 if(pose==='walk'||pose==='run')return {bend:.16+.06*Math.sin(seconds*4+side),wrist:.05};
 if(pose==='sit')return {bend:.32,wrist:.06};
 return {bend:.12+.04*Math.sin(seconds*1.3+side),wrist:.04};
}
type V3=[number,number,number];
function rotateX(m:ArrayLike<number>,angle:number):Float32Array {
 const c=Math.cos(angle),s=Math.sin(angle),out=new Float32Array(m);
 for(let i=0;i<3;i++){out[4+i]=c*m[4+i]!+s*m[8+i]!;out[8+i]=-s*m[4+i]!+c*m[8+i]!;}
 return out;
}
function down(m:Float32Array,len:number):Float32Array {
 const o=new Float32Array(m);for(let i=0;i<3;i++)o[12+i]=m[12+i]!-m[4+i]!*len;return o;
}
/** Forward kinematics with continuous elbow and wrist pivots, in the existing arm's world frame. */
export function articulatedArm(legacy:ArrayLike<number>,angles:ArmAngles):{upper:Float32Array;fore:Float32Array;paw:Float32Array;grip:V3} {
 const upper=rotateX(legacy,angles.bend*.48);
 const fore=rotateX(down(upper,UPPER),-angles.bend);
 const paw=rotateX(down(fore,FORE),angles.wrist);
 const grip:V3=[paw[12]!-paw[4]!*PALM,paw[13]!-paw[5]!*PALM,paw[14]!-paw[6]!*PALM];
 return {upper,fore,paw,grip};
}
