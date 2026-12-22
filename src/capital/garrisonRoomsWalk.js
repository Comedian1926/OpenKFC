import {facing} from './bearing.js'
import {garrisonSites} from './garrisonRoomsPlan.js'

// Start outside the existing court gate where there is one. Stay on the
// original door normal through the pair of short walls and the front steps.
const turns={
  gate:[
    [0,3,0,-6],[0,0,-5,-1],[-4.8,0,-5,-3.5],[-4.8,-2,-5,-3.5,-.38],
    [-4.8,0,5,0],[4.8,0,5,-3.5],[4.8,-1.84,5,-3.5,.08],
    [4.8,1.85,6,3.6,-.26],[4.8,0,0,0],[0,0,0,-6],[0,-6.7,0,2,.15],
    [0,0,0,7],[0,5,0,10]
  ],
  rest:[
    [0,3.17,0,1.8,-.38],[-4.9,3.17,-6.3,3.9,-.21],[-4.9,-.82,-4,-3.4,-.24],
    [-1.73,-.82,-1.73,-3.4,-.3],[-4.9,-.82,-5,3],[-4.9,3.17,5,3],
    [4.9,3.17,6.3,3.9,-.24],[4.9,-.82,4,-3.4,-.23],[1.73,-.82,1.73,-3.4,-.3],
    [4.9,-.82,5,3],[4.9,3.17,0,3],[0,3.17,0,8]
  ],
  drill:[
    [0,3.12,-6,3.8],[-5.84,2,-6,3.9,.04],[-2.5,2,-2.5,-3.57],
    [-2.5,-1.85,-2.5,-3.57,-.13],[2.5,-1.85,2.5,-3.57,-.13],
    [2.5,2,2.5,-3.57],[5.84,2,6,3.9,.04],[0,2,0,8]
  ]
}
export function garrisonWalk(site){
  const [c,s]=facing(site)
  const point=(u,v)=>[site.x+c*u+s*v,site.z-s*u+c*v]
  const depth=site.group==='court'?24:8
  const visit=[[0,depth,0,5,.12],[0,6.8,0,0,.08],...turns[site.use],[0,depth,0,5,.12]]
  return visit.map(([x,z,a,b,pitch=.02])=>[...point(x,z),...point(a,b),pitch,0,pitch<0?.63:0])
}

export const garrisonWalks=garrisonSites.map(site=>({
  id:site.id,name:site.name,district:site.group==='court'?'皇城东值院':'御街与东街',path:garrisonWalk(site)
}))
