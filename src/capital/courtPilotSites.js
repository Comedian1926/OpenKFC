// The address is the existing gate centre, not the centre of the wall
// which owns the court. Signed profiles put the long bay on opposite sides.
// Rows are X, Z, gate facing, main hall type, profile.
const page=(i,rows)=>rows.map(([x,z,side,hall,profile])=>({i,j:-3,x,z,side,hall,profile}))
export const courtPilotSites=[
  ...page(5,[
    [741.83,-429.38,2,3,-3],[776.03,-429.15,2,3,4],[810.37,-426.93,2,1,-1],[841.89,-426.19,2,0,2],
    [733.64,-394.51,2,4,6],[772.51,-393.90,2,3,-5],[805.08,-390.67,2,3,3],
    [740.27,-333,0,4,-1],[772.26,-329.56,0,4,5],[806.80,-326.77,0,1,-4],
    [741.95,-291.32,0,1,2],[845.45,-319.01,0,1,6]
  ]),
  ...page(6,[
    [885.99,-429.20,2,10,-6],[987.44,-423.47,2,3,3],
    [883.72,-390.14,2,4,-4],[920.63,-392.47,2,3,2],[991.03,-388.10,2,1,5],
    [883.38,-332.37,0,3,-3],[915.87,-328.67,0,4,1],[880.33,-293.60,0,4,6],
    [1003.24,-341.17,1,3,-2],[957.66,-324.66,1,3,4],[984.58,-318.31,2,3,1],
    [941.13,-388.56,3,3,-5],[899.55,-292.53,0,0,-2],[940.24,-412.74,3,1,-1]
  ])
]

export function courtBlocks(i){
  const groups=new Map()
  for(const site of courtPilotSites){
    if(site.i!==i)continue
    const u=Math.floor((site.x-144*i)/48),v=Math.floor((site.z-144*site.j)/48)
    const id=i+'-'+u+'-'+v
    if(!groups.has(id))groups.set(id,{id,x:144*i+24+48*u,z:144*site.j+24+48*v,sites:[]})
    groups.get(id).sites.push(site)
  }
  return [...groups.values()]
}
