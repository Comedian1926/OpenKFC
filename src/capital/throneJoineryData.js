import {axis} from './scale.js'
import {imperialPiers} from './imperialGate.js'
import {halls} from './courtPlan.js'
import {roofForms} from './courtRoofs.js'

// The two outer ashlar returns in imperialFront are 750 mm beyond the
// opening. Both elevations have the same centres, including the wide bay.
const hall=halls.find(h=>h.name==='垂拱殿')
function elevation(id,posts){
  const frames=posts.map((x,i)=>({id:id+'/seat/'+i,x}))
  const spans=[]
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],b=posts[i]
    if(a<0&&b>0)continue // Keep the old sign and the central view open.
    spans.push({id:id+'/bow/'+i,x:(a+b)/2,r:(b-a)/2})
  }
  return {frames,spans}
}

export const fiveGates={
  id:'xuande/shoulders',name:'宣德门',x:0,z:axis.宣德门,
  faces:[0,2],edge:2,clearance:7.55,
  ...elevation('xuande',[-12.75,...imperialPiers,12.75])
}
export const council={
  id:'chuigong/yokes',name:hall.name,x:hall.x,z:hall.z,
  faces:[0],edge:hall.d/2,eave:hall.h+hall.eave,half:hall.w/2,
  over:.88,rise:roofForms[hall.name].rise,
  ...elevation('chuigong',Array.from({length:hall.bays+1},(_,i)=>hall.w*(i/hall.bays-.5)))
}
