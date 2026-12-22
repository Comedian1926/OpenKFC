import {facing} from '../capital/bearing.js'

// These street kits describe both elevations in the same local X order.
// D (the main door) and end passages already belong to the route plans.
// O is clear, C/S have a counter or sill and R has a low rail. Keep the
// latter three shallower and never cast past the opposite wall.
export function courtOpenings(field,...streets){
  for(const lots of streets)for(const lot of lots){
    const {w,d,front,rear,pitch,x,z}=lot,[c,s]=facing(lot)
    const posts=lot.grid??lot.posts
    for(const sign of [1,-1]){
      const row=sign>0?front:rear
      if(sign<0&&lot.corner)continue // solid back, return door in the gable
      for(let i=0;i<row.length;i++){
        const kind=row[i]
        if(!'OCRS'.includes(kind))continue
        const a=posts?posts[i]:i*pitch-w/2
        const b=posts?posts[i+1]:a+pitch
        const u=(a+b)/2,v=sign*d/2
        const reach=Math.min(d,kind==='O'?4.5:2.8)
        field.opening(x+c*u+s*v,z-s*u+c*v,sign*c,sign*s,b-a-.42,
          -w/2-sign*u,w/2-sign*u,reach)
      }
    }
  }
}

// Palace courts are separate scene roots. Their trim writers have already
// applied the parcel turn and copied the anchors to the root in world space.
export function courtLamps(field,datum,...courts){
  for(const {root} of courts)for(const [x,y,z,size] of root.userData.lamps)
    field.lamp(x,z,y-datum(x,z),size)
}
