// Shared authored venue anchors, in world units.
export type VenuePoint={x:number;y:number;z:number};
export const RUSTLE_LAYOUT={
 floor:.85, entry:{x:21.25,z:23.035}, approach:{x:21.25,z:22.5},
 inside:{x:21.25,y:.85,z:23.13},barista:{x:20.78,y:.85,z:23.58},pickup:{x:21.25,y:.85,z:23.58},
 indoorMachine:{x:20.34,y:1.26,z:23.58},outdoorMachine:{x:20.90,y:1.20,z:22.38},
 indoorScale:{x:.90,y:.68,z:.90},outdoorScale:{x:.88,y:.60,z:.85},
 indoorExtract:{x:20.448,y:1.31236,z:23.5125},outdoorExtract:{x:20.8208,y:1.269,z:22.3035},
 outdoorSteam:{x:20.8296,y:1.251,z:22.5211},maxHandoffDistance:.62,
} as const;
// Authored 2×1 storefronts. X offsets are relative to the west wall.
export type WorkVenue=8|9|10;
export const STORE_FRONT={left:.33,right:1.67,fixtureMaxWidth:.62,entryX:1,entryHalfWidth:.33,worktop:.40,staffClearance:.14} as const;
export const WORK_VENUES={
 8:{origin:{x:26,z:25},work:{x:27,y:.85,z:25.85},target:{x:27,y:1.20,z:25.48}},
 9:{origin:{x:19,z:18},work:{x:19.52,y:.85,z:18.78},target:{x:19.52,y:1.22,z:18.30}},
 10:{origin:{x:23,z:19},work:{x:23.44,y:.85,z:19.78},target:{x:23.44,y:1.215,z:19.30}},
} as const;
export const STUDIO_DISPLAY={x:24.67,y:1.203,z:20.07,spacing:.18,scale:.78} as const;
export const STUDIO_PROTOTYPE=WORK_VENUES[10].target;
export const LAB_DOCK={x:19.5,z:19.5} as const;
export const venueHeading=(a:VenuePoint,b:VenuePoint)=>Math.atan2(b.x-a.x,b.z-a.z);
export function canHandoff(a:VenuePoint,b:VenuePoint):boolean{
 return (a.z>=RUSTLE_LAYOUT.entry.z)===(b.z>=RUSTLE_LAYOUT.entry.z)&&Math.abs(a.y-b.y)<.12&&Math.hypot(a.x-b.x,a.z-b.z)<=RUSTLE_LAYOUT.maxHandoffDistance;
}
