// Shared authored venue anchors, in world units.
export type VenuePoint={x:number;y:number;z:number};
export const RUSTLE_LAYOUT={
 floor:.85, entry:{x:21.25,z:23.035}, approach:{x:21.25,z:22.5},
 inside:{x:21.25,y:.85,z:23.13},staffEntry:{x:20.82,y:.85,z:23.13},guestEntry:{x:21.42,y:.85,z:23.13},barista:{x:20.82,y:.85,z:23.72},pickup:{x:21.42,y:.85,z:23.72},
 counter:{x:21.12,y:1.20,z:23.76,width:.24,depth:1.08},display:{x:20.20,y:1.20,z:23.60},
 indoorMachine:{x:21.12,y:1.20,z:23.46},outdoorMachine:{x:20.90,y:1.20,z:22.38},
 indoorScale:{x:.90,y:.68,z:.90},outdoorScale:{x:.88,y:.60,z:.85},
 indoorExtract:{x:21.012,y:1.2748,z:23.46},indoorSteam:{x:21.012,y:1.251,z:23.595},outdoorExtract:{x:20.8208,y:1.269,z:22.3035},
 outdoorSteam:{x:20.8296,y:1.251,z:22.5211},maxHandoffDistance:.62,
} as const;
// Authored 2×1 storefronts. X offsets are relative to the west wall.
export type WorkVenue=8|9|10;
export const STORE_FRONT={left:.33,right:1.67,fixtureMaxWidth:.62,entryX:1,entryHalfWidth:.33,worktop:.40,staffClearance:.14} as const;
export const WORK_VENUES={
 8:{origin:{x:26,z:25},work:{x:26.85,y:.85,z:25.22},target:{x:26.85,y:1.20,z:25.56}},
 9:{origin:{x:19,z:18},work:{x:19.52,y:.85,z:18.78},target:{x:19.52,y:1.22,z:18.30}},
 10:{origin:{x:23,z:19},work:{x:23.44,y:.85,z:19.78},target:{x:23.44,y:1.215,z:19.30}},
} as const;
export const WHIZWAVE_SERVICE={x:26.85,z:25.56,sideX:27.32,guest:{x:26.85,y:.85,z:25.90}} as const;
export const STUDIO_DISPLAY={x:24.67,y:1.203,z:20.07,spacing:.18,scale:.78} as const;
export const STUDIO_PROTOTYPE=WORK_VENUES[10].target;
export const LAB_DOCK={x:19.5,z:19.5} as const;
// Keep stationary activities off the centre of the waterfront walking lane.
// The campsite's north apron is accessible from the existing two path cells.
export const CAMP_LAYOUT={
 host:{x:28.5,z:27.84},guest:{x:29.5,z:27.84},
 table:{x:29,z:28.65},tents:[{x:28.5,z:29.5},{x:29.5,z:29.5}],
 photo:{x:27.5,z:27.84},waterfrontMeeting:[{x:26.5,z:27.20},{x:27.5,z:27.20},{x:28.5,z:27.20}],
} as const;
export const PUBLIC_LAYOUT={
 marketStalls:[{x:18,z:29},{x:18,z:30}],
 marketWalk:[{x:19,z:29},{x:19,z:30}],
 clearPaths:[{x:16,z:24},{x:15,z:21},{x:16,z:21},{x:18,z:24},{x:22,z:22},{x:23,z:22}],
} as const;
// Focus mode only cuts the building containing the selected resident.
export function followCutaway(p:VenuePoint,blocked:readonly number[]=[]):number{
 if(p.y<.79||p.y>1.05)return 0;
 const venues=[[7,20,23,2,2],[8,26,25,2,1],[9,19,18,2,1],[10,23,19,2,1]] as const;
 return venues.find(([style,x,z,w,d])=>!blocked.includes(style)&&p.x>x+.04&&p.x<x+w-.04&&p.z>z+.04&&p.z<z+d-.04)?.[0]??0;
}
// Limit compact shop dressing to authored civic/retail sites, not base-game towns.
export const isAnimalRetailSite=(seed:number,x:number,z:number)=>seed===1984&&[
 [17,23],[17,24],[18,25],[19,24],[25,19],[23,29],[24,29],[20,29],[21,31],[22,31],[14,23],[24,17],
].some(([a,b])=>x===a&&z===b);
// Equipment-side interaction targets; hand anchors, not mesh centres.
export const BREW_CONTACTS={
 grind:{x:21.00,y:1.275,z:23.29},tamp:{x:21.00,y:1.25,z:23.46},
 extract:{x:21.00,y:1.29,z:23.46},water:{x:21.00,y:1.26,z:23.55},
 steam:{x:21.00,y:1.28,z:23.595},pour:{x:21.01,y:1.26,z:23.72},
 handoff:{x:21.08,y:1.255,z:23.72},clean:{x:21.00,y:1.215,z:23.80},
} as const;
export const PICKUP_TRAY={x:21.12,y:1.208,z:23.72} as const;
export const PICKUP_GRIP={x:21.22,y:1.255,z:23.72} as const;
// Smooth transition: the producer owns the cup until the settled sale.
export function pickupCupBlend(progress:number):number{const t=Math.max(0,Math.min(1,progress));return t*t*(3-2*t);}
export const WORK_CONTACTS={8:{x:26.85,y:1.23,z:25.44},9:{x:19.40,y:1.24,z:18.41},10:{x:23.44,y:1.24,z:19.44}} as const;
export const venueHeading=(a:VenuePoint,b:VenuePoint)=>Math.atan2(b.x-a.x,b.z-a.z);
export function canHandoff(a:VenuePoint,b:VenuePoint):boolean{
 return (a.z>=RUSTLE_LAYOUT.entry.z)===(b.z>=RUSTLE_LAYOUT.entry.z)&&Math.abs(a.y-b.y)<.12&&Math.hypot(a.x-b.x,a.z-b.z)<=RUSTLE_LAYOUT.maxHandoffDistance;
}
