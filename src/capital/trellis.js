import * as T from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'

const leaf=new T.MeshLambertMaterial({name:'粉墙·秋叶',side:T.DoubleSide,vertexColors:true})
const greens=[0x72832e,0x939737,0x50642b,0xb3a041,0x728246]
const autumn=[0xb95326,0xdb862f,0x94832b,0xbd7029,0x9d3924]

// Two folded halves share a midrib. Only the free end moves in the wind.
export function leaflet(m,p,dx,dy,dz,w,c){
  const [x,y,z]=p,L=Math.hypot(dx,dy)
  const tip=[x+dx,y+dy,z+dz],mid=[x+dx*.46,y+dy*.46,z+dz*.46+.018]
  const edge=s=>[mid[0]+s*w*dy/L,mid[1]-s*w*dx/L,mid[2]-.018]
  m.hanging(v=>v===p?0:v===tip?1:.4,.115)
  m.quad('leaf',c,p,edge(1),tip,mid)
  m.quad('leaf',c,p,mid,tip,edge(-1),undefined,.7)
  m.hanging(null,0)
}

function vine(m,sign,rand,palette){
  const root=[sign*(1.48+rand()*.7),-.025,.31]
  function shoot(start,n,dx,dy,r){
    let a=start
    for(let i=0;i<n;i++){
      const b=[a[0]+dx+(rand()-.5)*.134,a[1]+dy+(rand()-.5)*.065,.29+rand()*.036]
      m.beam(a,b,r,r,0x59432b)
      for(const s of [-1,1]){
        const l=.058+rand()*.089
        leaflet(m,b,s*l,rand()*.14-.103,rand()*.092,.32*l,palette[Math.floor(rand()*palette.length)])
      }
      if(r>.01&&i%3===2)shoot(b,4+Math.floor(rand()*4),sign*(i%2?.098:-.086),.012,.008)
      a=b
    }
  }
  shoot(root,15,-sign*.029,.123,.016)
  shoot(root,11,sign*.066,.102,.013)
}

function planter(m,x,c,rand){
  const z=.293
  m.lathe(x,.976,z,[[.071,0],[.075,.018],[.106,.118],[.118,.124],[.118,.148],[.099,.148],[.096,.132]],c,'glaze',14)
  m.lathe(x,.976,z,[[.099,.133],[0,.136]],0x39231a,'glaze',14)
  for(let j=0;j<11;j++){
    const angle=j*2.4,h=.125+rand()*.236
    const base=[x,1.105,z],p=[x+Math.cos(angle)*.121,base[1]+h,z+Math.sin(angle)*.064]
    m.beam(base,p,.005,.005,0x585025)
    for(const s of [-1,1]){
      const q=base.map((v,k)=>v+(p[k]-v)*(.54+s*.19))
      leaflet(m,q,.058*s,.048*rand(),.036,.023,greens[j%5])
    }
    for(let k=0;k<9;k++){
      const a=k*2.4,r=.036-k*.002
      leaflet(m,p,Math.cos(a)*r,Math.sin(a)*r,k*.003,.01,[0xf5b331,0xffdb76,0xda7824][k%3])
    }
  }
}

export function windowGarden(art,style){
  const m=meshWriter({...art,leaf}),rand=rng(624+style)
  const trim=[0xb7844c,0x895435,0xa96539,0x885234,0x6d4731][style]
  for(const s of [-1,1]){
    m.box(s*.876,1.48,.239,.024,1.008,.031,trim)
    m.box(s*.804,.838,.311,.093,.08,.204,0x512c1a)
    m.beam([s*.804,.636,.211],[s*.804,.83,.372],.075,.074,trim)
    for(const y of [1.084,1.884]){
      m.box(s*.886,y,.248,.092,.045,.034,0x42251a)
      m.box(s*.886,y,.27,.022,.022,.016,0xbf904d)
    }
  }
  m.box(0,1.98,.237,1.8,.027,.031,trim)
  m.box(0,.927,.351,2.066,.098,.1,0x817b70,'stone')
  m.box(0,.899,.404,2.07,.024,.018,0x675547,'stone')
  if(style===0||style===3)vine(m,style===0?-1:1,rand,style===0?greens:autumn)
  if(style===0||style===2)planter(m,style===0?.61:-.55,style===0?0x639585:0xb15c34,rand)
  return m.finish('院墙·窗前'+style)
}
