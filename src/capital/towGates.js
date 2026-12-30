import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'
import {spareLine} from './waterGear.js'
import {towGates,towEdge as edge} from './towGatePlan.js'

const oak=0x805337,elm=0xad7c4f,tar=0x462d24,iron=0x544d44,rope=0xe2bc7d

// A grooved hardwood roller on an iron pin at each end of a towing line.
// Keep the line on the river face of the bents, clear of both returns.
function roller(m,n,x){
  m.box(x,.23,edge,.52,.22,.46,tar)
  m.lathe(x,.34,edge,[[.19,0],[.19,.12],[.129,.17],[.129,.52],
    [.185,.57],[.185,.68],[.129,.73],[.129,.83],[.19,.88],[.19,.94],[0,.94]],elm,'wood',12)
  n.lathe(x,.34,edge,[[.198,.01],[.198,.082],[.19,.087]],iron,'iron',12)
  n.lathe(x,1.235,edge,[[.197,0],[.197,.056],[.083,.056],[.083,.123],[0,.123]],iron,'iron',12)
  for(let i=0;i<4;i++)n.lathe(x,.57+i*.074,edge,[[.128,0],[.159,.024],[.159,.046],[.128,.07]],rope,'reed',10)
}

// The two pedestrian frames are a game interpretation. The wall's
// positive normal points into town on both banks. The raised grille
// extends 7.02 m from its hinge towards town.
function eastWalkFrame(m,n,post,hinge,posts){
  const {gate,u,v}=post
  const s=Math.sin(gate.yaw),c=Math.cos(gate.yaw)
  const inward=u*s+v*c,across=u*c-v*s
  let pier,nearest=Infinity
  for(const a of posts){
    const depth=(a-hinge)*inward
    if(depth>=7.02+.42&&depth<nearest){
      pier=a
      nearest=depth
    }
  }
  if(pier===undefined)return

  // Follow the actual wall across the skew deck. Carry the river jamb
  // on an existing iron-capped post, leaving its rope and lashings intact.
  const bank=-.24,red=0xb65737
  const x=b=>pier+(edge-b)*across/inward
  const point=(b,y)=>[x(b),y,b]
  m.box(x(bank),.145,bank,.31,.35,.24,0xb9ae99,'stone')
  n.box(x(bank),.365,bank,.246,.09,.218,iron,'iron')
  for(const [b,foot,dir] of [[bank,.32,1],[edge,1.15,-1]]){
    const a=x(b)
    m.box(a,(foot+3.18)/2,b,.196,3.18-foot,.19,red)
    n.box(a,2.79,b,.226,.077,.214,iron,'iron')
    m.box(a,3.22,b,.273,.16,.226,elm)
    m.beam(point(b,2.86),point(b+dir*.46,3.36),.124,.126,elm)
  }
  const lintel=(y,overhang,w,h,tint)=>m.beam(
    point(bank-overhang,y),point(edge+overhang,y),w,h,tint,'wood',true)
  lintel(3.33,.07,.282,.08,0xd1a16a)
  lintel(3.47,.096,.256,.21,red)
  lintel(3.62,.126,.332,.1,tar)
}

function bents(m,n,hit,start,end,posts){
  const count=Math.ceil(Math.abs(end-start)/2.66),step=(end-start)/count
  for(let i=0;i<=count;i++){
    const x=start+step*i,guide=i===0||i===count
    m.box(x,-.334,1.14,.23,.194,2.53,oak)
    m.box(x,-.94,.14,.244,1.46,.26,tar)
    m.box(x,-.73,edge,.273,1.78,.277,tar)
    m.beam([x,-1.16,edge],[x,-.33,.67],.158,.176,oak)
    if(guide){
      roller(m,n,x)
      hit(x,edge,.52,.46,1.36)
    }else{
      posts?.push(x)
      m.box(x,.614,edge,.164,1.07,.164,oak)
      n.box(x,1.14,edge,.209,.068,.209,iron,'iron')
      for(let j=0;j<3;j++)n.box(x,.886+j*.049,edge,.205,.043,.204,rope,'reed')
    }
    if(!i)continue
    m.box(x-step/2,.414,edge,Math.abs(step),.117,.118,tar)
    // Shallow sag between the lashings. The first and last tangents
    // ride in the narrow groove immediately below the roller's top lip.
    const anchor=t=>[x+step*(t-1),1.118-.52*t*(1-t),edge+.101]
    for(let j=0;j<4;j++)m.beam(anchor(j/4),anchor((j+1)/4),.063,.063,rope,'reed')
  }
  hit((start+end)/2,edge,Math.abs(end-start),.28,1.17)
}

// Dry landings are flush with the surrounding towpath. The first turn
// shares its paving with the approach to the wall stair at Dongshuimen.
function paving(m,x,a,b,lo,hi,rows){
  const d=(hi-lo)/rows
  for(let j=0;j<rows;j++){
    const count=Math.ceil((b-a)/(j%2?1.51:1.24)),w=(b-a)/count
    for(let i=0;i<count;i++){
      m.box(x(a+w*(i+.5)),-.059,lo+(j+.5)*d,w-.012,.139,d-.012,
        (i+j)%3?0x9f9381:0xb9ae99,'stone')
    }
  }
}

export function buildTowGates(root,props,art,solid){
  for(const {post,sign,first,last,exit,end,grate,title} of towGates){
    const m=meshWriter(art),n=meshWriter(art)
    const axis=[post.u,post.v],x=a=>sign*a
    // Mesh coordinates are signed in the original riverPosts frame.
    function hit(a,b,w,d,h){
      const [x,z]=post.point(a,b)
      solid.push({x,z,axis,w:w/2,d:d/2,h,min:-1.48})
    }
    paving(m,x,first,Math.abs(post.start),-2.55,-.12,3)
    paving(m,x,exit-1.05,last,-2.55,-.12,3)
    paving(m,x,exit-1.05,end,-6.65,-2.55,5)

    const length=last-first,centre=x((first+last)/2)
    m.box(centre,-.066,1.15,length,.334,2.54,tar)
    hit(centre,1.15,length,2.54,.12)
    for(const q of [.14,edge])m.box(centre,-.174,q,length,.18,.224,oak)
    const count=Math.ceil(length/.342),step=length/count
    for(let j=0;j<count;j++){
      const a=x(first+(j+.5)*step)
      n.box(a,.098,1.15,step-.012,.044,2.54,j%4?oak:elm)
      if(j%2===0)for(const q of [.14,2.02])n.box(a,.12,q,.047,.009,.047,iron,'iron')
    }
    const a=first+.29,b=last-.29
    if(grate===undefined)bents(m,n,hit,x(a),x(b))
    else{
      const posts=[]
      bents(m,n,hit,x(a),x(grate-.69),posts)
      bents(m,n,hit,x(grate+.69),x(b),posts)
      if(post.name==='东水门')eastWalkFrame(m,n,post,x(grate),posts)
      // Flush iron sill under the grating, without any upright or rope
      // in the leaf's footprint. The movable contact belongs to eastSluice.
      m.box(x(grate-.12),.108,1.15,1.02,.052,2.545,iron,'iron')
    }
    spareLine(n,x(b-.72),.12,2.08,3,sign*.71)
    place(root,m.finish(title),post.x,0,post.z,post.yaw)
    place(props,n.finish(title+'·纤索'),post.x,0,post.z,post.yaw)
  }
}
