import {Fn,If,vec3,vec4,mix,smoothstep,step} from 'three/tsl'
import {fieldGrid} from '../capital/tilth.js'

// The parcel identifier follows the same two shears as the seeded grain,
// including negative pages. WGSL remainder alone gives negative crop ids.
export function arable(p,land,soil,shale,wet,base,season=vec3(0)){
  const {a,b,width,depth}=fieldGrid
  return Fn(()=>{
    const footprint=p.fwidth().length().toVar()
    const surface=vec4(base,0).toVar()
    If(land.r.lessThan(.999),()=>{
      const t=p.x.mul(a).add(p.y.mul(b)),q=p.y.mul(a).sub(p.x.mul(b))
      const u=t.add(q.mul(.017).sin().mul(12)).add(q.mul(.049).sin().mul(2.2))
      const v=q.add(u.mul(.024).sin().mul(8)).add(u.mul(.086).sin().mul(1.54))
      const z=v.add(v.mul(.086).add(.62).sin().mul(4.7)),j=z.div(depth).floor()
      const s=u.add(j.mul(16.7)).add(j.mul(1.742).sin().mul(7))
      const x=s.add(s.mul(.063).sin().mul(6.6)).add(s.mul(.027).sin().mul(2.5))
      const i=x.div(width).floor(),k=i.mul(13).add(j.mul(17)).add(i.mul(j).mul(3))
      const crop=k.sub(k.div(23).floor().mul(23))
      const edge=(at,id,n)=>at.sub(id.mul(n)).sub(n/2).abs().negate().add(n/2)
      const rim=edge(x,i,width).min(edge(z,j,depth)).add(soil.sub(.5).mul(.24)).add(shale.sub(.5).mul(.17))
      const crown=smoothstep(.18,footprint.mul(.24).add(1.24),rim).oneMinus()
      const channel=smoothstep(.08,footprint.mul(.21).add(.51),rim.sub(1.14).abs()).oneMinus()
      const planted=step(4,crop),ripe=step(9,crop).sub(step(18,crop))
      const rib=mix(u,v,step(13,crop)).div(.75).sub(.5).mul(Math.PI*2).cos()
      const rows=rib.mul(smoothstep(.09,.69,footprint).oneMinus()).mul(crown.oneMinus()).mul(planted)
      const leaf=mix(vec3(.052,.082,.024),vec3(.161,.183,.052),crop.div(22))
      const straw=mix(vec3(.197,.118,.034),vec3(.365,.258,.078),crop.sub(9).div(8).clamp())
      const fallow=mix(vec3(.078,.052,.033),vec3(.178,.116,.064),soil)
      const ripeNow=ripe.mul(season.x.mul(-.92).sub(season.y.mul(.81)).add(1))
      const stubble=mix(vec3(.075,.091,.042),vec3(.194,.139,.075),ripe)
      const standing=mix(leaf,straw,ripeNow)
      const harvest=mix(standing,mix(stubble,fallow,.37),season.z)
      const top=mix(fallow,harvest,planted)
        .mul(shale.mul(.24).add(.88)).mul(rows.mul(.19).add(1))
      const berm=mix(top,vec3(.067,.078,.028),crown).mul(channel.mul(wet.mul(-.21).sub(.31)).add(1))
      const extent=smoothstep(5180,6230,p.x.abs().max(p.y.add(630).abs())).oneMinus()
      const mask=extent.mul(land.r.oneMinus()).mul(smoothstep(.035,.51,land.b).oneMinus())
      const height=rows.mul(.018).add(crown.mul(.069)).sub(channel.mul(.052))
      surface.assign(vec4(mix(base,berm,mask.mul(.92)),height.mul(mask)))
    })
    return surface
  })()
}
