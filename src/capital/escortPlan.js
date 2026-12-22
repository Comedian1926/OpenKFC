import {courtOffset} from './scale.js'

// Original court staging. Measure Z from the same southern wall as
// Xuande and the audience courts. The gate centre lines stay at ±144.
export const escortOffices=[
  ['east-roll','左掖点名堂',69,-115.2,20.2,6.5,5,'muster'],
  ['west-roll','右掖点名堂',-69,-115.2,20.2,6.5,5,'muster'],
  ['east-list','东班籍库',104,-115.22,18,6.48,5,'register'],
  ['west-list','西班籍库',-104,-115.22,18,6.48,5,'register'],
  ['east-entry','左掖验牒房',164,-115.53,14,6.9,3,'register'],
  ['east-document','东班奏牍房',192,-114.91,14,6,3,'register'],
  ['west-document','西班奏牍房',-192,-114.91,14,6,3,'register']
].map(([id,name,x,z,w,d,bays,use])=>({id:'escort/'+id,name,x,z,w,d,bays,use,side:2}))

export const escortTowers=[-1,1].map(s=>({
  id:s<0?'escort/west':'escort/east',name:s<0?'西列仗楼':'东列仗楼',
  x:30*s,z:-149,w:17.6,d:11.6,s
}))
export const escortPaths=[]
for(const s of [-1,1]){
  escortPaths.push([s*101,-122.17,86,2.73],[s*174,-121.47,60,2.54])
  for(const z of [-129.65,-168.35])escortPaths.push([s*13.45,z,12.9,3.56])
}
for(const {x,z,d,use} of escortOffices){
  const end=z-d/2-.5-(use==='register'?2:3)*.38,street=Math.abs(x)<144?-122.17:-121.47
  if(end-street>1.37)escortPaths.push([x,(end+street)/2,3.19,end-street])
}

export function escortWalk(s){
  const path=[
    [144,-88,144,-106,.22],[144,-103,144,-121,.17],[144,-122.17,102,-122,.09],
    [104,-122.17,104,-115,.14],[104,-115.58,100,-114,-.04,0,.51],
    [104,-122.17,144,-122,.05],[144,-122.17,144,-149,.19],[144,-149.88,70,-150,.11],
    [117,-149.88,94,-148,.13],[81,-149.88,72,-166,.23],[55,-149.88,30,-149,.28],
    [40.82,-149.88,30,-150,.26],[30,-149.88,16,-149,.19],[15.93,-149.88,30,-130,.24],
    [15.93,-129.65,30,-132,.16],[30,-129.65,30,-149,.4],[30,-143.2,30,-152,.17],
    [30,-149,12,-149,.03,0,.59],[24.55,-149,0,-186,.05,0,.96],
    [30,-149,30,-162,.11],[30,-154.8,30,-169,-.35],[30,-168.35,15,-168,.04],
    [16,-168.35,0,-186,.18],[0,-168.35,0,-186,.24,0,.67]
  ]
  return path.map(([x,z,a,b,...rest])=>[x*s,z+courtOffset,a*s,b+courtOffset,...rest])
}
