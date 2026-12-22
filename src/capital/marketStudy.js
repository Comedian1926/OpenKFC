// Only the dedicated market-court URL opts in. A new document rebuilds both
// the collision model and the static shadow casters for each configuration.
export function studyMode(hash,search){
  if(hash!=='#market-court')return null
  const key=new URLSearchParams(search).get('clay')
  return ['base','open','sun'].includes(key)?key:null
}
export const clay=studyMode(globalThis.location?.hash,globalThis.location?.search)
export const newFronts=globalThis.location?.hash==='#market-court'&&
  new URLSearchParams(globalThis.location.search).get('court')==='arcade'
export const openCourt=newFronts||clay==='open'||clay==='sun'

// Parcel centres are shared with the centimetre-quantised skyline.
export function courtHouse(type,x,z){
  if(!newFronts||x< -536||x> -516)return
  const u=Math.round(x*100),v=Math.round(z*100)
  if(type===22&&u===-51740&&v===54245)return 'oven'
  if(type===23&&u===-53052&&v===54368)return 'inn'
  if(type===23&&u===-52133&&v===56603)return 'tea'
}

// Front and back are distances towards the street from the south tea shed.
// Retain the counter on the upper tread and fan the lower courses outwards.
export function teaSteps(raised){
  return raised
    ? [[0,.12,1.43,.72],[1,1.43,1.82,.576],[2,1.82,2.21,.432],
       [3,2.21,2.6,.288],[4,2.6,2.94,.144]]
    : [[0,.12,1.34,.225],[1,1.34,1.65,.154],[2,1.65,2.06,.083]]
}
