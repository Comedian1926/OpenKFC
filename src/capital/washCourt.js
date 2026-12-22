import {meshWriter} from '../architecture/mesh.js'
import {contact} from './teaCourt.js'

// The house opposite the two wells has three forked clothes poles beside
// the door. Keep its stone step open and the wash gear against the wall.
export function washCourt({x,z},materials,obstacle){
  // Domestic storage ware has a much drier finish than celadon tableware.
  const glaze=materials.glaze.clone()
  glaze.name='木作·褐釉'
  glaze.roughness=.51
  const m=meshWriter({...materials,glaze},165)
  m.face(0,x,z)
  contact(m,0,.027,-.06,.94,.77)
  // A worn, walkable lip at the road edge. Only the trunk obstructs travel.
  m.lathe(0,.003,0,[[.646,0],[.635,.043],[0,.047]],0x493826,'stone',16)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8,b=(i+1)*Math.PI/8
    const p=t=>[.68*Math.sin(t),.031,.68*Math.cos(t)]
    m.beam(p(a+.006),p(b-.006),.129,.079+.011*Math.sin(i*19),[0x82796d,0x9b9185,0x776e62,0x8b8372][i%4],'stone',true)
  }
  for(let j=0;j<29;j++){
    const a=j*2.4,r=.5+.084*Math.sin(j*21)
    const size=.049+.027*Math.sin(j*13)
    m.box(r*Math.cos(a),.05,r*Math.sin(a),size,.024,size*.72,
      [0x5a482e,0x403627,0x80704b,0x634728][j%4],'stone')
  }
  // The lower ends of the three forks rest against a timber ledger.
  m.box(-2.31,.59,-2.385,2.18,.082,.195,0x70432d)
  for(const u of [-3.24,-1.38])m.box(u,.526,-2.395,.09,.14,.163,0x553724)
  const u=-2.15,v=-1.57
  contact(m,u,.027,v,.57,.55)
  m.lathe(u,.009,v,[[.286,0],[.358,.302],[.332,.305],[.261,.041],[0,.041]],0x976744,'wood',20)
  for(const [r,h] of [[.308,.061],[.351,.249]])
    m.lathe(u,h,v,[[r,-.012],[r+.008,0],[r,.022]],0x4f3929,'wood',20)
  m.lathe(u,.16,v,[[.288,0],[0,0]],0x40504a,'glaze',20)
  obstacle(x+u,z+v,.715,.715,.314)

  // Indigo cloth draped over the rim, with two woven stripes at the hem.
  const folds=[[.05,.17],[.22,.202],[.305,.32],[.349,.334],[.38,.302],
    [.377,.19],[.37,.136],[.366,.12],[.364,.10],[.361,.088],[.355,.068]]
  function point(i,j){
    const [d,h]=folds[j],w=(i-5)*.029
    const wave=.012*Math.sin(i*1.75+j*.13)
    return [u+w,h+wave*(j<5?1:.3),v+d-w*w*1.16+(j>3?wave:0)]
  }
  for(let i=0;i<10;i++)for(let j=0;j<folds.length-1;j++)
    m.quad('loom',j===6||j===8?0xdcd4b6:0x7c98a3,point(i,j+1),point(i+1,j+1),
      point(i+1,j),point(i,j),[i*.04,j*.053,(i+1)*.04,(j+1)*.053])
  const a=-2.99,b=-1.78
  contact(m,a,.026,b,.55,.52)
  // Unglazed foot, kiln bands around the shoulder and a rolled rim.
  m.lathe(a,.004,b,[[.203,0],[.22,.033],[.241,.118],[.27,.19]],0x855841,'stone',20)
  const patina=[.54,.66,.9,1,.77,1.11,.86,.56,.88,1.36,.64,.25,.14,.08,.04]
  m.lathe(a,.004,b,[[.262,.176],[.273,.193],[.315,.354],[.313,.45],
    [.311,.469],[.317,.485],[.312,.508],[.273,.605],[.20,.667],
    [.212,.686],[.222,.707],[.213,.72],[.183,.713],[.171,.66],[0,.5]],
    0x594532,'glaze',20,(i,t,c)=>{
      const f=patina[i]*(.96+.08*Math.sin(5*t+i*.42)+.06*Math.cos(9*t))
      return {r:c.r*f,g:c.g*f,b:c.b*f}
    })
  // Covered household water jar. Five split boards and a raised hand grip.
  for(let i=-2;i<=2;i++){
    const len=2*Math.sqrt(.233**2-(.092*i)**2)
    m.box(a+.092*i,.737,b,.089,.034,len,i%2?0x895e36:0x9e784d)
  }
  for(const s of [-1,1]){
    m.box(a,.769,b+s*.118,.372,.032,.036,0x66452b)
    m.box(a,.812,b+s*.118,.048,.062,.032,0x805032)
  }
  m.box(a,.847,b,.048,.029,.288,0x865d36)
  obstacle(x+a,z+b,.634,.634,.86)
  return m.finish('汴河民居·洗衣处')
}
