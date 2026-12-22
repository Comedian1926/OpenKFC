// The destinations inside each gate follow Dongjing Meng Hua Lu I, 大內.
// These five working arrangements are interpretations, not recorded fixtures.
import {meshWriter} from '../architecture/mesh.js'
import {porcelain} from '../architecture/shops.js'
import {volumes} from '../architecture/sanctuary.js'

const walnut=0x532f25,oak=0xaf774c,red=0xa63822,brass=0xd2a452,green=0x37625b,paper=0xf1d7a1
const pair=[-1,1]
export function gateStores(name,materials){
  const m=meshWriter(materials)
  const box=(x,y,w,h,d,c,z=0,layer='wood')=>m.box(x,y,z,w,h,d,c,layer)
  function stand(top,width=2.13){
    for(const s of pair){
      for(const t of pair)box(s*(width/2-.107),(top-.09)/2,.095,top-.09,.095,walnut,t*.254)
      box(0,top-.16,width-.2,.142,.067,walnut,s*.255)
      box(0,top-.146,width-.19,.018,.018,oak,s*.292)
    }
    box(0,top-.045,width,.09,.685,oak)
  }
  function caseBox(x,y,w,h,c){
    box(x,y+h*.45,w,h*.9,.48,c)
    box(x,y+h*.95,w+.038,h*.1,.517,walnut)
    for(const s of pair)box(x+s*w*.331,y+h*.5,.042,h+.006,.527,brass)
    box(x,y+h*.67,.114,.132,.032,brass,.26)
    box(x,y+h*.65,.042,.048,.046,walnut,.286)
  }
  function shelf(top){
    for(const s of pair)box(s*.991,top/2,.09,top,.61,walnut)
    box(0,top-.038,2.18,.076,.708,oak)
  }
  let height
  if(name==='右掖门'){
    // West towards Tianzhang and Baowen. Flat bundles and scroll cases.
    stand(.43)
    height=2.04
    shelf(height)
    for(const y of [.43,.96,1.49]){
      if(y>.43)box(0,y-.036,1.91,.072,.619,oak)
      box(0,y+.231,.064,.462,.595,walnut)
    }
    volumes(m,-.48,.43,0,4,green)
    volumes(m,.48,.96,0,3,red)
    caseBox(.48,.43,.716,.35,red)
    for(const [x,y,n] of [[-.48,.96,4],[.48,1.49,3],[-.48,1.49,3]]){
      for(let k=0;k<n;k++){
        const a=x+.191*(k-(n-1)/2)
        m.beam([a,y+.083,-.252],[a,y+.083,.225],.164,.164,k%2?paper:oak)
        box(a,y+.083,.054,.054,.073,walnut,.26)
      }
    }
  }else if(name==='左掖门'){
    // Processional equipment laid out on the approach to Mingtang.
    stand(.57)
    height=2.26
    for(const s of pair)box(s*.928,1.38,.091,1.62,.116,red,-.16)
    box(0,2.189,2.17,.142,.145,walnut,-.16)
    for(let k=-2;k<=2;k++){
      const x=k*.346,h=k%2?1.02:1.21
      const col=k%2?green:red
      box(x,2.09-h/2,.284,h,.041,col,-.075,'loom')
      box(x,2.103,.298,.056,.154,brass,-.113)
      for(const off of [.055,.118])box(x,2.09-h+off,.28,.024,.012,brass,-.049)
      for(const s of pair)box(x+s*.126,2.09-h/2,.017,h,.012,brass,-.049)
    }
    caseBox(-.49,.57,.83,.267,red)
    caseBox(.46,.57,.76,.223,green)
  }else if(name==='东华门'){
    // Samples from the food market outside the east gate.
    stand(.88)
    for(const x of [-.61,.01]){
      m.lathe(x,.88,0,[[.192,0],[.289,.184],[.294,.217],[.262,.22],[.18,.066],[0,.066]],oak,'wood',16)
      for(let i=0;i<7;i++){
        const t=i*2*Math.PI/7,r=.177
        m.lathe(x+r*Math.cos(t),1.007,r*Math.sin(t),[[.033,0],[.084,.064],[.077,.12],[0,.151]],x<0?0xe6a73f:0x98aa57,'wood',9)
      }
      m.lathe(x,1.036,0,[[.04,0],[.108,.076],[.088,.146],[0,.177]],x<0?0xc87530:0x72944b,'wood',10)
    }
    porcelain(m,.677,.88,0,.229,.49,green)
    height=1.43
  }else if(name==='西华门'){
    // Locked cases awaiting handover at the western end of the cross street.
    stand(.37)
    caseBox(-.464,.37,1.066,.533,walnut)
    caseBox(-.464,.903,.898,.422,red)
    caseBox(.565,.37,.819,.63,green)
    volumes(m,.565,1,0,2,green)
    height=1.33
  }else if(name==='拱宸门'){
    // A rear watch relief station with a covered water jar and tea bowls.
    stand(.69)
    porcelain(m,.601,.69,0,.315,.615,0x57705e)
    box(-.36,.722,1.129,.064,.51,red)
    for(const x of [-.686,-.354,-.022]){
      m.lathe(x,.754,0,[[.065,0],[.074,.024],[.147,.13],[.136,.142],[.06,.045],[0,.041]],paper,'glaze',16)
    }
    height=1.37
  }else throw Error('Unknown gate store '+name)
  return {mesh:m.finish(name+'·交接架'),height}
}
