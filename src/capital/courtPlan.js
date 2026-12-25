import {eastPalacePaths,eastPalaceMap,eastPalaceClear} from './eastPalacePlan.js'
import {ceremonyLots,ceremonyPaths,ceremonyClear} from './ceremonyPlan.js'
import {escortOffices,escortPaths,escortTowers} from './escortPlan.js'
import {ritualLots,ritualPaths} from './ritualPlan.js'
import {westCourtLots,westCourtPaths} from './westCourtPlan.js'
import {eastLots,eastPaths,eastGalleries} from './easternPlan.js'
import {gardenPaths,gardenReserve,royalLots} from './royalGardenPlan.js'
import {forecourtLots,forecourtPaths} from './forecourtPlan.js'
// Late Northern Song court. Relative positions follow Meng Fanren pp.361–364,
// fig.29 (Fu Xinian). Offsets, extents, service yards and paths are game design.
// Local -106 is the south wall, -796 the north. +Z faces the audience courts.
import {courtOffset} from './scale.js'
export const cross=-392,innerAxis=120,flank=144
export const garden=[-202,-735]
export const localHalls=[
  // name, x, z, width, depth, bays, eave above floor, plinth, type
  ['大庆殿',0,-316,48.6,20,9,9.65,2.16,'state'],
  ['文德殿',-94,-316,33.6,15.6,7,7.1,1.26,'audience'],
  ['明堂',91,-235,20,20,5,6.15,1.08,'ritual'],
  ['紫宸殿',-14,-486,33,16,7,7.45,1.44,'audience'],
  ['垂拱殿',-94,-486,28,13.2,7,6.15,1.08,'council'],
  ['福宁殿',-94,-576,27,12,7,5.75,.72,'residence'],
  ['坤宁殿',-94,-663,23,10.5,5,5.45,.72,'residence'],
  ['崇政殿',-24,-576,26,12.4,7,5.8,.9,'council'],
  ['保和殿',-104,-746,24,11.2,5,5.4,.72,'collection'],
  ['皇仪殿',-154,-471,18,10,5,4.82,.72,'reserve'],
  ['集英殿',-213,-477,25,12,7,5.95,.9,'banquet'],
  ['太子宫',62,-655,26,12,7,5.95,.72,'residence'],
  ['学士院',202,-633,21,10,5,5.25,.54,'study'],
  ['资善堂',194,-736,20,9.5,5,5,.54,'study'],
  ['睿思殿',-149,-660,14,7,3,4.65,.54,'study'],
  ['凝晖殿',91,-554,22,10,5,5.1,.54,'attendance',1],
  ['御厨',150,-554,20,9,5,4.55,.36,'service',3],
  ['天章阁',-209,-598,17,10.1,5,5.2,.54,'library'],
  ['宝文阁',-209,-655,16,9,5,5,.54,'library'],
  ['枢密院',-117,-220,14,7.6,3,4.25,.36,'office'],
  ['中书省',-116,-252,16,8,5,4.45,.36,'office'],
  ['门下省',-72,-252,14,7.8,3,4.15,.36,'office']
].map(([name,x,z,w,d,bays,eave,h,type,side=0])=>({name,x,z,w,d,bays,eave,h,type,side,f:1}))
export const halls=localHalls.map(h=>({...h,z:h.z+courtOffset}))
export const localGates=[
  ['大庆门',0,-186,23,0],['端礼门',-94,-186,13,0],['文德门',-94,-273,13,0],
  ['宣祐门',innerAxis,-412,12,0],['端拱门',0,-371,11,2],
  ['左太和门',46,-263,9,1],['右太和门',-46,-263,9,3],
  ['左长庆门',flank,-186,9,0],['右长庆门',-flank,-186,9,0]
]
export const courtGates=localGates.map(([name,x,z,...args])=>[name,x,z+courtOffset,...args])
// Shared by the live builder and the lighting of the archived palace.
// Local X, Z, height of the paper shade, radius relative to a hand lantern.
export const processionalLights=[]
for(const s of [-1,1])for(const v of [-126,-173,-194,-224,-254,-284,-296])
  processionalLights.push([8.45*s,v,2.38,1.33])
for(const [x,v] of [[-94,-293],[-14,-465],[-94,-468],[91,-211],[-209,-580],[-209,-640],[-94,-558],[-94,-647],[62,-638],[202,-614],[-104,-728]])
  for(const s of [-1,1])processionalLights.push([x+s*5.2,v,2.38,1.19])

export const towers=[-1,1].flatMap(s=>[[31*s,-206,6.3,11,s],[-94+25*s,-284,4.6,8,s]])
// Gaps include both the clear opening and each jamb. Sixty bays on either
// side of the ceremonial court, separated by the two Taihe gates.
export const galleries=[
  [-94,-351,42,1,12],[-94,-431,30,1,10],[-14,-430,30,1,10],
  [-209,-626,24,1,9],[-162,-735,43,0,13],[64,-703,65,0,18]
]
for(const s of [-1,1]){
  galleries.push([s*46,-223,67,1,27],[s*46,-310,81,1,33],
    [s*28.8,-186,31],[s*26,-371,37],[s*46,-124,24,1],[s*46,-164,36,1],
    [-94+s*34,-295,38,1],[-94+s*34,-351,37,1],
    [-94+s*20,-273,23],[-94+s*20,-186,23],
    [-94+s*31,-452,68,1],[-14+s*34,-452,68,1],
    [91+s*29,-230,74,1],[innerAxis+s*15,-465,87,1],
    [innerAxis+s*15,-634,94,1],[innerAxis+s*15,-745,76,1])
}
// x, z, full width, depth. Draw north–south paths above the transverse
// ones, with a single shared plan for the atlas, soil masks and rendering.
export const courtPaths=[
  ...forecourtPaths,...gardenPaths,...eastPaths,...westCourtPaths,...ceremonyPaths,...eastPalacePaths,...ritualPaths,...escortPaths,
  [0,cross,570,15],[0,-149,2*flank+12,8],[0,-263,178,6],
  [-54,-412,360,6],[-112,-520,250,6],[-92,-686,392,6],
  [-166,-735,72,4],[-209,-713,4,54],[185,-588,166,6],[125,-696,260,6],
  [0,-204,14,196],[-94,-228,8,158],[91,-186,7,74],
  ...[-flank,flank].map(x=>[x,-249,8,286]),
  [innerAxis,-594,13,404],[-14,-434.5,8,85],[-94,-435,7,86],
  [-154,-428,5,72],[-213,-431,6,78],[-209,-556,5,72],
  [-56,-641,5,250],[-94,-628,5,55],[-24,-626,5,50],[-149,-631,5,49],[-209,-630,5,39],[-94,-543,5,46],[-24,-543,5,46],
  [33,-490,6,196],[62,-622,5,46],[202,-605,5,34],[194,-711,5,30]
]
export const wings=[]
function wing(x,z,w,d,side=0,bays=5,kind='庑房'){
  wings.push({x,z,w,d,side,bays,kind})
}
// The service rooms use wingShell for the opening and mountWings for the interior.
for(const s of [-1,1]){
  wing(s*35,-316,16,11,0,5,'挟屋')
  wing(s*25,-352,22,8,0,5,'斋舍')
  wing(-14+s*23,-448,24,7.5,s>0?3:1,5,'值房')
  wing(-94+s*20,-353,21,8,0,5,'后阁')
  wing(-94+s*19,-428,17,8,0)
  wing(91+s*17,-186,21,7,0,5,'祭器库')
  if(s<0)wing(innerAxis+s*40,-427,26,8,0,7,'值房')
  if(s<0)wing(innerAxis+s*40,-482,25,7,0,5,'值房')
}
wing(0,-347,23,10,0,5,'后阁')
wing(-72,-218,14,7,0,3,'朝堂')
// Each row defines a separate, south-facing compound. A paired return,
// two ranges of windows and a forecourt leave a route to the front door.
export const yards=[
  // x, centre line of main building, half-span, length to front wall, rear roof
  [-218,-231,45,43,32],[-218,-303,45,49,36],[-218,-363,45,38,28],
  [213,-227,45,41,30],[213,-300,45,54,34],[213,-361,45,40,28],
  [91,-354,34,58,27],[-213,-477,31,64,0],[-154,-471,23,53,0],
  [-209,-598,31,59,0],[-209,-655,31,36,0],[-150,-585,21,48,22],
  [-94,-576,31,44,0],[-24,-576,31,44,0],[-94,-663,31,63,0],
  [-149,-660,21,51,0],[-24,-658,31,58,28],[62,-655,33,54,0],
  [206,-633,45,41,0],[204,-736,54,34,0],[211,-559,37,38,31],
  [61,-550,17,36,15],[-104,-746,25,43,0]
]
export const enclosures=[]
for(const [x,z,r,len,rear] of yards){
  if(rear)wing(x,z,rear,r>31?11:8,0,rear>27?7:5,'正舍')
  for(const s of [-1,1]){
    const w=len-19
    wing(x+(r-6)*s,z+len/2+2,w,6,s<0?1:3,Math.max(3,Math.round(w/3.8)))
    enclosures.push([x+s*(r+2.5)/2,z+len,r-2.5,0],[x+s*r,z+len/2-5,len+10,1])
  }
  enclosures.push([x,z-10,2*r,0])
}
for(const s of [-1,1]){
  for(const z of [-141,-228,-323]){
    const a=z===-141?30:42
    wing(272*s,z,a,8,s<0?1:3,9,'直舍')
  }
}
const courtAdditions=[...royalLots,...forecourtLots,...eastLots,...westCourtLots,...ceremonyLots,...eastPalaceMap,...ritualLots,...escortOffices,...escortTowers]
export function courtDistrict(x,z){
  const v=z-courtOffset
  const lot=courtAdditions.find(l=>Math.abs(l.x-x)<(l.side%2?l.d:l.w)/2+1&&Math.abs(l.z-v)<(l.side%2?l.w:l.d)/2+1)
  if(lot)return lot.name
  // 两华门共用一条横街。以右长庆门纵道为西端提示的分界，仅作游戏导引。
  if(Math.abs(v-cross)<8)return x< -flank?'西华门横街':'东华门横街'
  if(v< -688&&x<100&&Math.hypot(x+104,v+746)>23)return '后苑'
  if(v> -186&&Math.abs(x)<46)return '宣德门内'
  if(v> -302&&v< -186&&Math.abs(x)<46)return '大庆殿'
  if(v< -412&&Math.abs(x-innerAxis)<10)return '宣祐门内街'
  return halls.reduce((a,b)=>Math.hypot(x-b.x,z-b.z-2)<Math.hypot(x-a.x,z-a.z-2)?b:a).name
}

// Shared footprints exclude streamed crowns and grass from stairs, galleries,
// garden paths and the active walking routes. Width and depth are full spans.
export const courtClear=[
  ...gardenReserve,
  ...escortOffices.map(({x,z,w,d})=>[x,z,w,d,1.7]),
  ...escortTowers.map(({x,z})=>[x,z,21,47,1]),
  ...ritualLots.map(({x,z,w,d})=>[x,z,w,d,1.8]),
  ...ceremonyClear,
  ...eastPalaceClear,
  ...westCourtLots.map(({x,z,w,d,side})=>[x,z,...(side%2?[d,w]:[w,d]),2.5]),
  ...eastLots.map(({x,z,w,d})=>[x,z,w,d,2.5]),
  ...eastGalleries.map(([z,line])=>[(line[0]+line.at(-1))/2,z,line.at(-1)-line[0],6.2,1]),
  ...forecourtLots.map(({x,z,w,d})=>[x,z,w,d,2.25]),
  ...[...localHalls,...wings].map(({x,z,w,d,side,h=0})=>[x,z,...(side%2?[d,w]:[w,d]),h?4.9:1.95]),
  ...localGates.map(([,x,z,w,s])=>[x,z,...(s%2?[5,w]:[w,5]),2]),
  ...galleries.map(([x,z,w,s])=>[x,z,...(s%2?[4,w]:[w,4]),1]),
  ...towers.map(([x,z,w])=>[x,z,w,w,1]),
  ...enclosures.map(([x,z,w,s])=>[x,z,...(s?[1,w]:[w,1]),0]),
  ...courtPaths.map(p=>[...p,1]),
  [...garden,6,6,1],[-16,-735,72,4,1],
  [0,-238,29,100,1],[-117,-290,6,196,0],[182,-453,84,109,0],
  [-21,-702,171,7,1],[-166,-702,135,6,1]
]
export function courtClearAt(x,z,extra=0){
  return !courtClear.some(([a,b,w,d,r])=>Math.abs(x-a)<w*.5+r+extra&&Math.abs(z-b)<d*.5+r+extra)
}
