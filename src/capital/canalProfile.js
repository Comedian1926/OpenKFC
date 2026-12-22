import {crown,immortalHeight} from './immortalBridge.js'
import {crossings,crossingRails,lake} from './survey.js'

// The stone beams and painted timber follow the two material traditions
// described in 东京梦华录 · 河道. The bay patterns are original to these streets.
const onLake=(x,z)=>x===lake.x&&z===lake.z+22

export function crossingStyle([x,z,w,d]){
  if(onLake(x,z))return 'lacquer'
  if(x===0)return 'stone'
  if(z===126)return x<0?'rope':'lacquer'
  if(z===153)return x<0?'pavilion':'lacquer'
  if(z===-286)return x<60?'stone':'lacquer'
  if(Math.min(w,d)>=10)return 'stone'
  const district=Math.abs(Math.round(x*.17)+Math.round(z*.13))
  if(Math.max(w,d)>25&&district%4===1)return 'pavilion'
  if(Math.max(w,d)>20)return district%3?'trestle':'lacquer'
  return ['stone','rope','trestle','lacquer'][district%4]
}

// The run stops short of oblique landing corners used by the towpath.
export function canalProfile(site){
  const [x,z,w,d]=site,style=crossingStyle(site)
  const length=Math.max(w,d),rail=crossingRails.get(site)?.length??length
  const run=rail/2-(style==='pavilion'?1.2:0),alongX=w>d
  if(onLake(x,z))return {style,height:immortalHeight,rise:crown,run:12,plateau:0,x,z,w,d,alongX,immortal:true}
  const rise=Math.min(...{
    stone:[run*.35,3.15],lacquer:[run*.29,3.6],pavilion:[run*.205,2.7],
    trestle:[run*.155,1.65],rope:[run*.082,.68]
  }[style])
  const plateau=style==='pavilion'?.45:style==='trestle'?.29:0
  function height(t){
    const u=Math.min(1,Math.abs(t)/run)
    if(plateau)return rise*Math.min(1,(1-u)/(1-plateau))
    return rise*(1-u*u)
  }
  return {style,height,rise,run,plateau,x,z,w,d,alongX}
}

const profiles=crossings.map(canalProfile)
export function canalHeight(x,z){
  for(const p of profiles){
    const dx=x-p.x,dz=z-p.z
    if(Math.abs(dx)<=p.w/2&&Math.abs(dz)<=p.d/2)return p.height(p.alongX?dx:dz)
  }
}
