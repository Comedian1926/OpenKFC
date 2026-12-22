import {wingEnd} from './wingEnd.js'
import {place} from '../craft.js'
import {meshWriter} from '../architecture/mesh.js'
import {wings,yards} from './courtPlan.js'
import {courtOffset} from './scale.js'

// Original service layouts. The local centre line stays clear from the
// steps through the entrance and along the full length of the range.
const cedar=0x824529,dark=0x47251f,gold=0xc19453,paper=0xe8d39f
const hues=[0x3e6063,0x90422e,0x5f6743,0x38536b]
// Pair the two side rooms by the activity in the court. The west wing
// receives people or prepares goods, the east wing keeps related supplies.
const uses=new Map([
  ['-218/-231',['候朝','文牍']],['-218/-303',['典册','书案']],['-218/-363',['值守','寝息']],
  ['213/-227',['仪仗','祭器']],['213/-300',['文牍','典册']],['213/-361',['会茶','茶具']],
  ['91/-354',['祭器','仪仗']],['-213/-477',['会茶','茶具']],['-154/-471',['书案','茶具']],
  ['-209/-598',['典册','书案']],['-209/-655',['书案','典册']],['-150/-585',['寝息','值守']],
  ['-94/-576',['寝息','会茶']],['-24/-576',['文牍','候朝']],['-94/-663',['会茶','寝息']],
  ['-149/-660',['书案','典册']],['-24/-658',['值守','寝息']],['62/-655',['书案','会茶']],
  ['206/-633',['文牍','典册']],['204/-736',['典册','书案']],['211/-559',['茶具','会茶']],
  ['61/-550',['值守','寝息']],['-104/-746',['寝息','茶具']]
])
export function wingUse({kind,x,z,side}){
  if(kind==='庑房'){
    if(!side)return x< -94?'值守':'书案'
    const [u,v]=yards.find(([cx,cz,r,len])=>Math.abs(cx-x)===r-6&&z===cz+len/2+2)
    return uses.get(u+'/'+v)[side===1?0:1]
  }
  if(kind==='正舍')return z< -500?'寝息':x<0?'书案':'会茶'
  return {挟屋:'仪仗',斋舍:'寝息',后阁:'典册',值房:'文牍',祭器库:'祭器',直舍:'值守',朝堂:'候朝'}[kind]
}

export function wingShell(m,block,site,eave,wood,lime){
  const {w,d,bays}=site
  const front=d/2,wall=front-.96,half=w/2,top=eave-.51,bay=w/bays
  const gap=Math.min(1.39,bay*.39)
  function solid(u,v,a,b,y,h,col,slot){
    m.box(u,y+h/2,v,a,h,b,col,slot)
    block(u,v,a,b,y+h,y)
  }
  block(0,0,w+.71,d+.71,.54)
  for(let j=0;j<2;j++){
    const v=front+.355+(1.5-j)*.35,h=.18*(1+j)
    solid(0,v,gap*2+.51,.35,0,h,0xa19383,'stone')
  }
  solid(0,-front+.13,w,.26,.54,top-.54,lime,'lime')
  for(const s of [-1,1]){
    solid(s*(half-.13),-.48,.26,d-.96,.54,top-.54,lime,'lime')
    solid(s*(half+gap)/2,wall,half-gap,.19,.54,top-.54,lime,'lime')
  }
  m.box(0,.569,wall,2*gap,.058,.32,dark)
  block(0,wall,2*gap,.32,.598)
  solid(0,wall,gap*2,.21,3,top-3,lime,'lime')
  m.box(0,3.025,wall,gap*2+.39,.19,.36,wood)
  for(let j=0;j<=bays;j++){
    const u=-half+j*bay
    if(Math.abs(u)>.01)block(u,front,.39,.4,top,.54)
  }
}

// Keep the shared court archive within its short-return limit. The inner
// fittings have the same near-distance lifetime as the principal rooms.
// Contacts stay resident even while the matching room is hidden.
export function mountWings(parent,materials,obstacle){
  for(const site of wings){
    const {x,z,side,kind,d}=site,a=side*Math.PI/2
    const c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a))
    function block(u,v,w,d,top,min=0){
      obstacle(x+c*u+s*v,z+courtOffset-s*u+c*v,s?d:w,s?w:d,top,min)
    }
    const m=meshWriter(materials)
    const major=kind==='挟屋'||kind==='后阁',plain=kind==='直舍'||kind==='祭器库'
    furnishWing(m,block,site,major?6.25:d*.22+2.75,major?0x922f1f:plain?0x64382e:0x883723)
    place(parent,m.finish(kind+'·'+wingUse(site)),x,0,z,a)
  }
}

function furnishWing(m,block,site,eave,wood){
  const {x,z,w,d,bays}=site
  const front=d/2,wall=front-.96,half=w/2,top=eave-.51,bay=w/bays
  const use=wingUse(site),tone=hues[Math.abs(Math.floor(x+z))%4]
  const gap=Math.min(1.39,bay*.39)
  function solid(u,v,a,b,y,h,col,slot){
    m.box(u,y+h/2,v,a,h,b,col,slot)
    block(u,v,a,b,y+h,y)
  }
  m.box(0,.7,-front+.29,w,.32,.075,dark)
  for(const s of [-1,1]){
    m.box(s*(half+gap)/2,.71,wall-.109,half-gap,.34,.055,wood)
    m.box(s*(gap+.068),1.82,wall,.136,2.56,.34,dark)
    // Each door folds against its own reveals, just outside the aisle.
    solid(s*(gap+.063),wall-.625,.095,1.15,.56,2.42,wood)
    for(const y of [.76,1.82,2.78])m.box(s*(gap+.063),y,wall-.625,.124,.078,1.17,gold)
    m.box(s*(gap-.025),1.62,wall-1.04,.109,.16,.14,gold)
  }
  m.box(0,3.04,wall+.19,gap*2+.11,.025,.03,gold)
  for(let j=0;j<=bays;j++){
    const u=-half+j*bay
    if(Math.abs(u)<.01)continue
    m.box(u,(top+.54)/2,-front+.3,.173,top-.54,.164,wood)
    m.box(u,top-.16,-.42,.189,.32,d-.74,dark)
    m.box(u,(top+.54)/2,wall,.17,top-.54,.25,wood)
  }
  for(let j=0;j<bays;j++){
    const u=(j+.5-bays/2)*bay
    if(Math.abs(u)<bay*.82)continue
    m.box(u,eave*.54,wall-.105,bay-.28,eave*.45,.042,0xeed2a2,'paper')
    for(const k of [-1,0,1])m.box(u+k*bay*.26,eave*.54,wall-.151,.06,eave*.46,.056,wood)
    for(const t of [.32,.77])m.box(u,eave*t,wall-.15,bay,.08,.08,wood)
  }
  const table=(u,v,width,depth,h)=>{
    m.box(u,h-.06,v,width,.12,depth,cedar)
    m.box(u,h-.18,v,width-.1,.15,depth-.1,dark)
    for(const a of [-1,1])for(const b of [-1,1])
      m.box(u+a*(width/2-.12),(h+.42)/2,v+b*(depth/2-.12),.116,h-.66,.116,dark)
    block(u,v,width,depth,h,.54)
  }
  const tea=(u,v,y)=>{
    m.box(u,y+.024,v,.95,.048,.47,dark)
    for(const s of [-1,1])m.lathe(u+s*.318,y+.048,v,[[.053,0],[.117,.095],[.098,.095],[.047,.025],[0,.025]],0xbccab1,'glaze',9)
    m.lathe(u,y+.048,v,[[.093,0],[.16,.117],[.113,.224],[.062,.279],[.08,.321],[0,.321]],0x78a698,'glaze',10)
  }
  const books=(u,v,y,n)=>{
    for(let i=0;i<n;i++){
      m.box(u,y+.043+i*.086,v,.61,.086,.39,hues[i%4])
      m.panel('stone',u,y+.043+i*.086,v+.197,.586,.054,paper)
      m.box(u-.193,y+.043+i*.086,v,.032,.089,.402,dark)
    }
  }
  // Keep one end for a functional station. Face the other across the aisle.
  const workEnd=x<0?-1:1
  const ceremonial=use==='仪仗'||use==='祭器'||use==='候朝'
  const textile=use==='寝息'||use==='会茶'||use==='茶具'
  for(const s of [-1,1]){
    m.face(s<0?1:3,s*(half-.26),-.48)
    const span=d-1.52,h=Math.min(top-.79,3.65)
    m.box(0,.967,.027,span,.846,.054,cedar)
    for(const y of [.624,1.38,h+.33])m.box(0,y,.064,span,.088,.086,dark)
    for(const q of [-1,1]){
      for(const u of [.462,.245])m.box(q*span*u,top/2+.27,.069,.103,top-.54,.11,wood)
      const a=q*span*.352
      m.panel('courtSilk',a,(1.5+h)/2,.014,span*.153,h-1.5,ceremonial?0x913926:tone)
      for(const y of [1.49,h])m.box(a,y,.052,span*.166,.055,.07,gold)
    }
    const width=Math.min(2.22,span*.398)
    if(s===workEnd){
      for(const t of [-1,0,1])m.box(t*width*.318,(1.44+h)/2,.026,width*.305,h-1.44,.041,wood)
      wingEnd(m,block,half,s,use,tone)
      continue
    }
    const showArt=textile||(!ceremonial&&s===1)
    m.panel(showArt?'landscape':'courtSilk',0,(1.49+h)/2,.04,width,h-1.49,showArt?0xffebbd:tone)
    for(const y of [1.47,h])m.box(0,y,.079,width+.094,.06,.063,gold)
    if(!showArt)for(let k=0;k<4;k++){
      const pt=t=>[Math.sin(t*Math.PI/2)*.44,(1.49+h)/2+Math.cos(t*Math.PI/2)*.52,.059]
      m.beam(pt(k),pt(k+1),.03,.03,gold)
    }
  }
  m.face(0)
  const rug=ceremonial?0x873225:tone
  for(const s of [-1,1]){
    const a=Math.min(half-2,5.82),u=s*(half*.5-.184)
    for(const [i,col] of [dark,gold,rug].entries()){
      const x=a/2-i*.057,z=.711-i*.06,y=.548+.004*i
      m.quad('loom',col,[u-x,y,z],[u+x,y,z],[u+x,y,-z],[u-x,y,-z],[0,0,a*.5,1])
    }
  }
  const centre=-front+.91
  const cloth=use==='寝息'||use==='会茶'||use==='候朝'
  m.panel(cloth?'landscape':'courtSilk',0,2.258,-front+.277,1.63,1.91,cloth?0xfff6d9:tone)
  for(const y of [1.29,3.22])m.box(0,y,-front+.315,1.83,.061,.068,cedar)
  table(0,centre,2.79,.88,1.322)
  if(cloth||use==='茶具')tea(0,centre,1.322)
  else if(use==='祭器'||use==='仪仗'){
    for(const s of [-1,0,1])m.lathe(s*.91,1.322,centre,
      [[.22,0],[.157,.142],[.31,.277],[.325,.521],[.252,.56],[.281,.605],[.245,.61],[.228,.536],[0,.29]],s?0x807946:gold,'gilt',12)
  }else{
    books(-.83,centre,1.322,4)
    m.box(.257,1.335,centre,.972,.026,.58,paper,'stone')
    m.box(.912,1.364,centre,.214,.084,.34,dark,'stone')
    m.box(.446,1.365,centre+.17,.45,.035,.035,cedar)
  }
  for(const s of [-1,1]){
    const count=Math.max(1,Math.floor((half-1.79)/3.4))
    for(let k=0;k<count;k++){
      const u=s*(1.79+(k+.5)*(half-1.79)/count)
      const v=-front+1.05
      if(use==='寝息'||use==='值守'&&s<0){
        table(u,v,2.66,1.27,.993)
        m.box(u,1.068,v,2.55,.15,1.21,tone,'loom')
        m.box(u+s*.928,1.236,v,.49,.186,.85,paper,'loom')
        m.box(u-s*.755,1.254,v,.89,.222,1.162,hues[k%4],'loom')
        block(u,v,2.66,1.27,1.365,.99)
      }else if(use==='仪仗'||use==='值守'){
        solid(u,v,2.324,.49,.54,.22,dark)
        m.box(u,1.88,v,2.28,.124,.18,cedar)
        for(const i of [-2,-1,0,1,2]){
          const a=u+i*.423
          m.box(a,1.84,v+.116,.058,2.16,.058,cedar)
          m.lathe(a,2.91,v+.116,[[.053,0],[.098,.128],[0,.318]],gold,'gilt',7)
          m.box(a+.122,2.62,v+.116,.215,.426,.025,tone,'loom')
        }
        block(u,v,2.32,.49,3.24,.76)
      }else if(use==='典册'||use==='祭器'||use==='茶具'){
        for(const t of [-1,1])m.box(u+t*1.16,1.612,v,.092,2.144,.69,dark)
        for(let j=0;j<3;j++){
          const y=.724+j*.683
          m.box(u,y-.044,v,2.32,.088,.68,cedar)
          if(use==='典册'){
            for(let t=-1;t<=1;t++)books(u+t*.708,v,y,2+(t+j+k+1)%4)
          }else for(const a of [-.72,0,.72]){
            const tall=(k+j)%2
            m.lathe(u+a,y,v,[[.123,0],[.21,.18],[.166,.275],[.107,.32+tall*.124],[.139,.37+tall*.124],[0,.37+tall*.124]],
              use==='祭器'?0x927345:j===1?0x6b9292:0xc4c9af,use==='祭器'?'gilt':'glaze',9)
          }
        }
        m.box(u,2.685,v,2.49,.087,.74,dark)
        block(u,v,2.49,.74,2.73,.54)
      }else{
        table(u,v,2.31,.853,1.33)
        if(use==='书案'||use==='文牍'){
          books(u+s*.68,v,1.33,2+k%4)
          m.box(u-s*.341,1.344,v,1.08,.028,.52,paper,'stone')
          m.box(u-s*.357,1.379,v+.13,.42,.042,.042,dark)
        }else tea(u,v,1.33)
        table(u,v+.815,.69,.49,.972)
        m.box(u,.999,v+.815,.67,.054,.47,tone,'loom')
      }
    }
  }
}
