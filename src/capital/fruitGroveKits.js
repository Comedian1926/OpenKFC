import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {eastOrchardKits} from './eastOrchardKits.js'
import {plumTreeKits} from './plumFarmTrees.js'

// V is the shared vine wind weight. The base of a leaf inherits the
// weight of the shoot it grows on. Keep a woody skeleton after leaf fall.
function ground(art,brush,fine){
  const stems=meshWriter(art),leaves=meshWriter(art),r=rng(brush?7339:503)
  const palette=brush?[0x5c7138,0x828843,0xa18d48]:[0x82974c,0x556b38,0xaba855]
  function quad(out,c,a,b,d,e,f){
    const flex=p=>Math.max(0,p[1])*.86
    out.quad('vine',c,a,b,d,e,[0,flex(a),1,flex(b),1,flex(d),0,flex(e)],f)
  }
  function blade([x,y,z],a,l,h,w,tint){
    const c=Math.cos(a),s=Math.sin(a)
    function pt(t,k){
      const b=w*k*(1-t)*(.22+3.4*t)
      return [x+c*l*t-s*b,y+h*t+l*.72*t*(1-t)+b*.34,z+s*l*t+c*b]
    }
    const end=pt(1,0)
    if(fine){
      quad(leaves,tint,pt(0,-1),pt(0,1),pt(.38,1),pt(.38,-1),.54)
      quad(leaves,tint,pt(.38,-1),pt(.38,1),pt(.74,1),pt(.74,-1),.85)
      quad(leaves,tint,pt(.74,-1),pt(.74,1),end,end,1.12)
    }else quad(leaves,tint,pt(0,0),pt(.52,1.7),end,pt(.52,-1.7),.89)
  }
  if(brush)for(let i=0;i<7;i++){
    const a=i*2.4+.35*r(),reach=.2+.31*r(),height=1.22-.104*i+.14*r()
    const c=Math.cos(a),s=Math.sin(a)
    function node(t,side=0){
      const u=(.15+t*.85)*reach,w=side*.024*(1-.71*t)
      return [c*u-s*w,height*t-.068,s*u+c*w]
    }
    quad(stems,0x866141,node(0,-1),node(0,1),node(1,1),node(1,-1),.86)
    if(fine)quad(stems,0x765030,node(0),node(1),
      [c*reach*1.02,height-.068,s*reach*1.02],[c*(reach*.15+.037),-.068,s*(reach*.15+.037)],.87)
    for(let j=0;j<8;j++){
      const t=.3+j*.1,b=a+j*2.4+.35*r(),h=.046+.17*r()
      if(fine||j%2)blade(node(t),b,.24+.07*t,h,fine?.089:.132,palette[(i+j)%3])
    }
  }else for(let i=0;i<23;i++){
    const a=i*2.4+r()*.43,d=.18*r(),l=.14+r()*.43,h=.71-l*.82+r()*.24
    if(fine||i%2)blade([Math.cos(a)*d,-.067,Math.sin(a)*d],a,l,h,fine?.036:.059,palette[i%3])
  }
  const model={herb:leaves.finish('垄草').children[0].geometry}
  if(brush)model.twig=stems.finish('篱根').children[0].geometry
  return model
}

// The enlarged outer leaf sprays on old plum LODs can reach beyond
// their allotted space beside a door. Keep the near silhouette for each
// age, without moving the woody joints or changing the shared templates.
function plumLevels(age){
  const levels=plumTreeKits(age)
  let reach=0
  for(const [tier,{leaves}] of levels.entries()){
    const p=leaves.attributes.position
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z)
      if(!tier)reach=Math.max(reach,d)
      else if(d>reach)p.setXYZ(i,x*reach/d,p.getY(i),z*reach/d)
    }
  }
  return levels
}

export function fruitGroveKits(art){
  const kits={}
  // Reuse the same fork, bark UVs, fruiting spurs and atlas as the east
  // orchard. A plum whip, bearing stool and old stool have separate frames.
  for(const kind of ['peach','persimmon','poplar'])for(const variant of [0,1])
    kits[kind+variant]=eastOrchardKits(kind,variant)
  for(const age of [0,1,2])kits['plum'+age]=plumLevels(age)
  for(const name of ['brush','grass'])kits[name]=[true,false].map(fine=>ground(art,name==='brush',fine))
  return kits
}
