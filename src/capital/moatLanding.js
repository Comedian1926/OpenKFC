import {meshWriter} from '../architecture/mesh.js'
import {facing,yawOf} from './bearing.js'
import {forms} from './compounds.js'
import {homeEntry,stairBay,threshold} from './familyRooms.js'
import {datum} from './relief.js'
import {wardView} from './wardView.js'

// The west door of this one infill home opens over the south moat.
// House +u runs towards land. The cut is at u ≈ .166, parallel to +v.
const id='moat-landing/18/21/263507/309295'
const bearing=.13112730234435288
const home={x:2635.0740892246595,z:3092.9502153521694,side:3,bearing,
  axis:[Math.cos(bearing),Math.sin(bearing)]}
const [c,s]=facing(home),axis=[c,-s]
const [w,d]=forms[15],front=d/2,door=homeEntry(15,w)
const point=(u,v)=>[home.x+c*u+s*v,home.z-s*u+c*v]

function visit(){
  const {landing,z}=stairBay(w,d)
  const outward=[[.825,front+1],[door,front+1],[door,front],[door,-.36],
    [-landing,-.36],[-landing,z],[landing,z],[landing,-.36],[2.09,-.36]]
  const path=outward.concat(outward.slice(0,-1).reverse())
  return path.map(([u,v],i)=>{
    const stop=i===3||i===outward.length-1
    const look=stop?[2.09,front-1.12]:path[i+1]??[door,front]
    const pitch=stop?(i===3?-.28:-.47):v===z&&look[1]===z?(u<0?.32:-.42):v>front?-.12:0
    return [...point(u,v),...point(...look),i?pitch:0,0,stop?1.5:0]
  })
}

export const moatLandingWalks=[{id,name:'南濠踏栈入灶间登寝楼',district:'南城濠',path:visit()}]

export function moatLanding(scene,art,low,solid){
  const base=datum(home.x,home.z),m=meshWriter(art),contacts=[]
  const oak=0x684633,wet=0x48362b,cap=0x956445
  const left=-2.75,right=.26,end=2.11,rail=2.04,post=left+.07
  // Local v starts at the wall here. Keep all tops level with the house,
  // including the far corner where the terrain sample is slightly lower.
  function contact(l,r,a,b,min,h){
    const [x,z]=point((l+r)/2,front+(a+b)/2)
    contacts.push({owner:id,x,z,axis,w:(r-l)/2,d:(b-a)/2,min,h,shift:base-datum(x,z)})
  }

  // Two bents bedded below the excavated floor. The inner stringer bears
  // the original stone apron and the thin overlay above its .105 m lip.
  for(const u of [-2.55,-.28]){
    for(const v of [.66,1.92]){
      m.box(u,-1.132,v,.192,1.776,.192,wet)
      m.box(u,-.375,v,.212,.109,.212,oak)
      m.beam([u,-.84,v],[u,-.24,1.29],.094,.12,oak)
    }
    m.box(u,-.158,1.31,.189,.174,1.59,oak)
  }
  for(const v of [.66,1.135,1.945]){
    const top=v<1?-.038:.06
    m.box((left+right)/2,(top-.071)/2,v,right-left,top+.071,.163,oak)
  }
  for(const v of [.18,.82])m.box((left+right)/2,.097,v,right-left,.022,.092,wet)
  m.box(post,.004,1.55,.137,.112,1.06,wet)
  // The stone tread lands entirely on dry soil and seats the board ends.
  m.box(.375,-.047,1.055,.23,.33,end,0x918574,'stone')
  m.box(.215,-.079,1.565,.09,.278,1.09,0x796e60,'stone')
  contact(right,.49,0,end,-.212,.118)
  const plank=(right-left)/13
  for(let i=0;i<13;i++){
    const u=left+plank*(i+.5),tone=[0x94664a,0x86593f,0x8b6246,0x916044][i%4]
    m.box(u,threshold-.019,.515,plank-.004,.038,1.03,tone)
    m.box(u,threshold-.043,1.57,plank-.004,.086,1.08,tone)
    if(!low)for(const v of [1.135,1.945])m.box(u,threshold,v,.022,.005,.022,wet)
  }
  contact(left,right,0,end,.06,threshold)

  // Return the handrail to the north jamb, clear of its stone shoe.
  const sill=threshold+.18,grip=threshold+.91
  for(const [u,v] of [[post,.32],[post,1.18],[post,rail],[-1.29,rail],[.19,rail]]){
    m.box(u,.564,v,.116,1.128,.116,oak)
    m.box(u,1.148,v,.14,.04,.14,cap)
    if(!low)m.box(u,1.101,v,.13,.026,.13,wet)
  }
  for(const y of [sill,grip]){
    const tint=y===grip?cap:oak
    m.box(post,y,(.32+rail)/2,.09,.095,rail-.32,tint)
    m.box((post+.19)/2,y,rail,.19-post,.095,.09,tint)
  }
  contact(left,post+.07,.25,end,0,1.168)
  contact(left,right,rail-.07,end,0,1.168)

  const root=m.finish('南濠·临水宅栈廊')
  const [x,z]=point(0,front)
  root.position.set(x,base,z)
  root.rotation.y=yawOf(home)
  root.visible=false
  for(const part of root.children){
    part.userData.owner=id
    part.userData.ownBatch=true
    part.customDepthMaterial=part.material.userData.depthMaterial
  }
  scene.add(root)
  solid.push(...contacts)
  const view=wardView()
  function cull(p,zoom=1,camera){
    const dist=Math.hypot(x-p.x,base-(p.y??0),z-p.z)
    root.visible=dist<(low?86:144)*Math.min(1.7,Math.max(.85,zoom))
    if(!root.visible||dist<54)return
    // This single draw group has no movement buckets. Refresh the planes
    // even on a sideways move with unchanged camera orientation.
    view.sync(camera,null,'',true)
    root.visible=view.inView(x,z,dist,5)
  }
  return {root,cull,contacts}
}
