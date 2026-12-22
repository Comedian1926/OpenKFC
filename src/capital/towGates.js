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

function bents(m,n,hit,start,end){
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
      bents(m,n,hit,x(a),x(grate-.69))
      bents(m,n,hit,x(grate+.69),x(b))
      // Flush iron sill under the grating, without any upright or rope
      // in the leaf's footprint. The movable contact belongs to eastSluice.
      m.box(x(grate-.12),.108,1.15,1.02,.052,2.545,iron,'iron')
    }
    spareLine(n,x(b-.72),.12,2.08,3,sign*.71)
    place(root,m.finish(title),post.x,0,post.z,post.yaw)
    place(props,n.finish(title+'·纤索'),post.x,0,post.z,post.yaw)
  }
}
