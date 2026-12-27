import {hanging} from '../architecture/shops.js'

// A second length is looped over the beam to drain. The unequal tails
// pull toward the bight, leaving an open end for the wrung-out hanks.
function folded(m,fine,x,width,h){
  const n=fine?16:6,rows=fine?7:3,layer=fine?'windCloth':'loom'
  // The rail is 14 cm deep. Pin the pleats flat until they clear the
  // underside, and turn the same piece of cloth over both top corners.
  const edge=(a,sign)=>[x+(a-.5)*width,2.504,-.12+sign*.098]
  for(const sign of [-1,1]){
    const len=sign<0?h*.747:h
    const at=(a,t)=>{
      if(t===0)return edge(a,sign)
      const wave=Math.sin(12.03*a+1.36*t)+.33*Math.cos(26.712*a-t*2.318)
      const v=t*len
      return [x+(a-.5)*width*(1-.2*t)+.033*t,2.504-v+.091*t*(a-.4)+.025*wave*t,
        -.12+sign*(.098+.074*t)+.047*wave*Math.min(1,2.3*t)]
    }
    m.hanging(([,y])=>(2.504-y)/len,.44*len)
    for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
      const a=i/n,b=(i+1)/n,u=j/rows,v=(j+1)/rows
      m.quad(layer,0xffedcf,at(a,v),at(b,v),at(b,u),at(a,u),
        [.503+.243*a,.914-.702*v,.503+.243*b,.914-.702*u],.987+.113*Math.cos(i))
    }
    m.hanging()
  }
  m.hanging(()=>0,h*.44)
  for(let i=0;i<n;i++){
    const a=i/n,b=(i+1)/n
    const crown=u=>[edge(u,1),[x+(u-.5)*width,2.553,-.044],
      [x+(u-.5)*width,2.553,-.196],edge(u,-1)]
    const p=crown(a),q=crown(b)
    for(let j=0;j<3;j++)m.quad(layer,0xffedcf,p[j],q[j],q[j+1],p[j+1],
      [.503+.243*a,.914+.024*j,.503+.243*b,.938+.024*j])
  }
  m.hanging()
}

export function dyeDay(m,fine,v){
  // The cloth at working height is still centred on the dyer's hands.
  const x=v?-.46:.07,width=v?.871:.792
  if(fine)hanging(m,x,2.443,-.062,width,1.918,v?3:1,.078,true)
  else m.panel('loom',x,1.484,-.062,width,1.918,0xffffff,[v?.755:.255,.007,v?.995:.495,.99])
  folded(m,fine,v?.556:-.788,v?.705:.551,v?.939:1.273)
  const peg=v?1.066:.948
  // A few skeins hooked over a peg, returning behind it in loose loops.
  m.beam([peg,2.462,-.189],[peg,2.467,.188],.044,.046,0xb28846,'wood',true)
  const colors=v?[0x9b6431,0x6a8190,0x9f4b37]:[0xe5bf8e,0x9c6537,0xc0a256]
  for(let k=0;k<3;k++){
    const px=peg+.010*k-.009,py=2.491,d=.283+.037*k
    const at=t=>[px+(.052+.009*k)*Math.cos(t),py-d+d*Math.sin(t),.058+.048*k+.019*Math.sin(2*t+k)]
    const n=fine?17:7
    for(let i=0;i<n;i++)m.beam(at(2*Math.PI*i/n),at(2*Math.PI*(i+1)/n),.019,.023,colors[k])
  }
  m.box(peg,2.08,.124,.166,.047,.152,0xac8648)
  const tub=v?.273:-.66,r=.367,n=fine?18:9
  m.lathe(tub,0,.09,[[r*.79,0],[r,.463],[r*.898,.466],[r*.781,.213],[0,.212]],0xb57f4d,'wood',n)
  if(fine){
    for(const y of [.071,.347])m.lathe(tub,y,.09,[[r*(.826+y*.47),0],[r*(.852+y*.47),.035]],0x422d26,'wood',n)
    m.lathe(tub,.346,.09,[[r*.853,0],[0,0]],v?0x642a20:0x233b47,'glaze',n)
    const s=v?1:-1
    m.beam([tub+.13*s,.27,.093],[tub+.53*s,.86,.323],.037,.04,0xba905d,'wood',true)
    m.beam([tub+.11*s,.26,.086],[tub+.148*s,.311,.102],.132,.069,0x834b2b,'wood',true)
    const seat=v?-.935:.68
    for(const sign of [-1,1])for(const side of [-1,1])
      m.beam([seat+.194*sign,0,-.209+.143*side],[seat+.156*sign,.269,-.206+.101*side],.055,.054,0x956136,'wood',true)
    m.box(seat,.283,-.208,.563,.061,.345,0xab7f51)
    for(let i=0;i<2;i++)m.box(seat+.012*i,.343+.057*i,-.213,.389-i*.036,.06,.243,colors[2-i],'wood')
  }
}
