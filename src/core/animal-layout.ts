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
export const venueHeading=(a:VenuePoint,b:VenuePoint)=>Math.atan2(b.x-a.x,b.z-a.z);
export function canHandoff(a:VenuePoint,b:VenuePoint):boolean{
 return (a.z>=RUSTLE_LAYOUT.entry.z)===(b.z>=RUSTLE_LAYOUT.entry.z)&&Math.abs(a.y-b.y)<.12&&Math.hypot(a.x-b.x,a.z-b.z)<=RUSTLE_LAYOUT.maxHandoffDistance;
}
