import {BufferGeometry,Color,Float32BufferAttribute} from 'three'
import {rng} from '../craft.js'

const {sin,cos,PI}=Math
const colours={
  spring:[0x557547,0x9aac55,0x779447,0x9bac53],
  summer:[0x365d46,0x688444,0x49713a,0x75983d],
  autumn:[0x505e37,0xa9924c,0x8b713b,0x8d9544],
  winter:[0x474c35,0xb59363,0x96734a,0x7b5935]
}

// Each node is [x,y,z,flex]. Children inherit the centre and flex of
// the actual parent joint. Both backends use the city's vine wind channel.
export function riverFringeKit(kind,season,fine){
  const position=[],color=[],uv=[],index=[],pigment=new Color()
  const [weed,blade,stalk,leaf]=colours[season]
  const winter=season==='winter',spring=season==='spring',autumn=season==='autumn'
  const r=rng(98215)
  function strip(nodes,widths,a,hue,light=1,twist=0){
    pigment.setHex(hue)
    for(let j=0;j<nodes.length;j++){
      const [x,y,z,f]=nodes[j],t=j/(nodes.length-1)
      const w=widths[j],angle=a+t*twist,value=light*(.58+.48*t)
      for(const sign of [-1,1]){
        const b=sign*w,k=position.length/3
        position.push(x+b*cos(angle),y,z+b*sin(angle))
        color.push(pigment.r*value,pigment.g*value,pigment.b*value)
        uv.push((sign+1)/2,f)
        if(j&&sign===1)index.push(k-3,k-2,k-1,k-2,k,k-1)
      }
    }
  }
  function shoot(nodes,radius,a,hue){
    const widths=nodes.map((_,i)=>radius*(1-.73*i/(nodes.length-1))*(fine?1:1.7))
    strip(nodes,widths,a,hue)
    if(fine)strip(nodes,widths,a+PI/2,hue,.8)
  }
  function lance(base,a,length,rise,bow,width,hue,flex){
    const [x,y,z,f]=base,c=cos(a)*length,s=sin(a)*length
    const mid=[x+.41*c,y+.41*rise+bow,z+.41*s,(f+flex)*.5]
    const tip=[x+c,y+rise,z+s,flex]
    strip([base,mid,tip],[.002,width*(fine?1:1.8),.0008],a+PI/2,hue,1,.51)
  }

  if(kind==='grass'){
    // Rooted ribbon weed folds downstream, with a few tips breaching
    // the mean surface. A low flex keeps the submerged heel still.
    for(let i=0;i<13;i++){
      const x=r()*.36-.18,z=r()*.42-.21,a=r()*.95-.47
      const l=(.34+.48*r())*(spring?.74:1),c=l*cos(a),s=l*sin(a)
      const h=.012+r()*.079,f=.29+.23*r()
      const w=.017+.009*r()
      if(!fine&&i%2)continue
      const base=[x,-.19,z,0],crest=[x+c*.42,h,z+s*.42,f*.56]
      const tip=[x+c,h-.055,z+s,f]
      if(fine)strip([base,[x+c*.11,-.023,z+s*.11,f*.19],crest,
        [x+c*.74,h-.031,z+s*.74+.037,f*.8],tip],[.007,w,w*.89,w*.64,.001],
        a+1.16,i%3?weed:leaf,1,.85)
      else strip([base,crest,tip],[.012,.046,.002],a+1.34,i%3?weed:leaf)
    }
  }else if(kind==='willow'){
    // Low coppice, growing out over the coping. Keep the same arch
    // and droop endpoints through winter and across the detail switch.
    for(let i=0;i<5;i++){
      const x=(i-2)*.39+.16*r(),z=1.15+.68*r(),h=1.26+.67*r()
      const fork=[x*.31,h*.76,z*.28,.17],crown=[x,h,z*.86,.36]
      shoot([[x*.07,-.069,0,0],[x*.14,h*.41,z*.065,.06],fork,crown],.033,i*2.4,0x79573a)
      for(let j=0;j<3;j++){
        const a=i*2.4+j*2.1,dx=.45*cos(a),dz=.33*sin(a)
        const q=j===0?fork:crown,drop=q[1]*(.65+.37*r())
        const nodes=[q]
        for(let k=1;k<=5;k++){
          const t=k/5,bend=1-(1-t)**3
          nodes.push([q[0]+dx*bend,q[1]+.29*bend-drop*t*t,
            q[2]+(.32+dz)*bend+.13*t,q[3]+(1.54-q[3])*t])
        }
        if(!fine&&j===0)continue
        shoot(nodes,.009,a,0x8b6b3a)
        if(winter)continue
        for(let k=1;k<=5;k++){
          if(!fine&&k%2===0)continue
          const l=spring?.74:1
          for(const side of fine?[-1,1]:[1]){
            const angle=a+2.91*k+side*1.33
            lance(nodes[k],angle,.148*l,-.254*l,.039,.033*(fine?1:1.8),
              (i+k+side)%3?leaf:blade,nodes[k][3]+.13)
          }
        }
      }
    }
  }else{
    const reed=kind==='reed'
    for(let i=0;i<7;i++){
      const a=i*2.4+.41*r(),c=cos(a),s=sin(a),radius=.07+.19*r()
      const l=(.78+.41*r())*(reed?1.31:.68)*(spring?.57:winter?.73:1)
      const nodes=[]
      for(let k=0;k<=5;k++){
        const t=k/5,d=radius+.21*t*t
        nodes.push([c*d,l*t-.16,s*d,(reed?1.34:.91)*t])
      }
      if(!fine&&i%2||winter&&i%3===1)continue
      shoot(nodes,reed?.013:.011,a+.81,reed?stalk:autumn?0xa3523c:0x73833c)
      if(!winter)for(let k=2;k<=5;k++){
        if(!fine&&k%2)continue
        const angle=a+k*3.29,size=spring?.72:1
        lance(nodes[k],angle,(reed?.62-.056*k:.266)*size,reed?.041*k:-.043,
          reed?.14:.079,reed?.039:.051,k%2?blade:leaf,nodes[k][3]+.21)
      }
      if(spring||reed&&!autumn&&!winter||!reed&&winter||winter&&i%3)continue
      const q=nodes[5],n=reed?(fine?9:4):(fine?5:2)
      for(let j=0;j<n;j++){
        const b=j*2.4+a,d=reed?.098:.032
        const dx=d*cos(b)+(reed?.157:.052),dz=d*sin(b)
        const h=(reed?.16:.095)+j/n*(reed?.19:.107)
        const mid=[q[0]+dx*.4,q[1]+h*.68,q[2]+dz*.4,q[3]+.09]
        const tip=[q[0]+dx,q[1]+h,q[2]+dz,q[3]+.17]
        const bloom=reed?(winter?0xb7a07a:j%2?0xffdfa0:0xdac184):
          autumn?(j%2?0xc95053:0xed9480):0xd28a83
        strip([q,mid,tip],[.004,(reed?.018:.013)*(fine?1:2),.001],b,bloom,1.14,.4)
      }
    }
  }
  const g=new BufferGeometry()
  for(const [key,array] of Object.entries({position,color,uv}))
    g.setAttribute(key,new Float32BufferAttribute(array,key==='uv'?2:3))
  g.setIndex(index)
  g.computeVertexNormals()
  g.computeBoundingSphere()
  g.boundingSphere.radius+=.18
  return g
}
