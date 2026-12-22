import {portals,waters} from './survey.js'

// +Z faces the channel. Intersect the routed banks themselves, since
// neither the four gates nor the two spans of the river are parallel.
const bank=waters.find(w=>w.name==='汴河').sections
const positions=[
  ['西水门',1,-15.3],['上水门',1,-15.6],['下水门',-1,15.7],['东水门',-1,15.4]
]
export const riverPosts=[]
for(const [name,side,run] of positions)for(const hall of [true,false]){
  const gate=portals.find(p=>p.name===name)
  // The eastern wall stair turns on the bank east of the pavilion.
  // Leave a full body width past its deck on the way to the first step.
  const s=hall?side:-side,shift=hall&&name==='东水门'?2.18:0
  const x=gate.x+(!hall&&name==='上水门'?10.67:s*(run+shift))
  const i=s>0?0:1
  const j=bank.findIndex(section=>section[i][0]>x)
  const [a,b]=bank[j-1][i],[c,d]=bank[j][i]
  const slope=(d-b)/(c-a),z=b+(x-a)*slope
  const u=s/Math.hypot(1,slope),v=u*slope
  const point=(k,q)=>[x+k*u-v*q,z+k*v+u*q]
  const id=name+(hall?'·验引亭':'·绞关埠')
  // The old towpath ends on a 25 m circle round the gate. Extend
  // exactly to that cut on the city side, keeping the wall foot open.
  const [lx,lz]=point(0,-4.6)
  const along=(lx-gate.x)*u+(lz-gate.z)*v,normal=(lz-gate.z)*u-(lx-gate.x)*v
  const outer=name==='西水门'&&hall||name==='东水门'&&!hall
  const turn=Math.sign(along)
  const stop=outer?turn*6:turn*Math.sqrt(625-normal*normal)-along
  // End the paving at the return to the water, before the splayed
  // wall foot at the upper capstan and the first eastern stair.
  const start=-turn*(Math.abs(along)<12?5.91:shift?6.12:6.65)
  riverPosts.push({id,name,hall,x,z,u,v,point,yaw:Math.atan2(-v,u),start,stop,gate,outer})
}

export function tallyWalk(){
  const {point}=riverPosts.find(p=>p.hall&&p.name==='上水门')
  return [
    [-17,-4.6,0,1,.09],[-2,-4.6,0,0,.2],[0,-2.9,0,1,.06],
    [0,.56,-3,0,-.17,0,.96],[1.1,1.53,15,14,.12,0,1.18],
    [0,.21,3.7,-1,.04],[0,-4.31,-14,-4.2,.03],[-15,-4.6,0,12,.06]
  ].map(([x,z,a,b,...pose])=>[...point(x,z),...point(a,b),...pose])
}
