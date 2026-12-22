import {countryVillages} from './roadVillages.js'

// The track turns inside the cart court. Keep the camera on foot through
// both sheds, including the turn at the open rear of the stable.
function yard(id){
  const {point,main,elbow}=countryVillages.find(v=>v.id==='road/'+id)
  const pose=(u,v,a,b,pitch=.1,wait=0)=>[...point(u,v),...point(a,b),pitch,0,wait]
  return {point,main,elbow,pose}
}

export function suanzaoWalk(){
  const cart=yard('sz-cart'),thresh=yard('sz-thresh')
  const c=cart.pose,t=thresh.pose
  return [
    [cart.main[0],cart.main[1]+24,...cart.main,.06],
    [...cart.main,...cart.elbow,.1],[...cart.elbow,...cart.point(0,0),.15],
    c(-15,0,-12,6,.03,.85),c(0,0,16,0,.16),c(16,0,16,5,-.1,1),
    c(0,0,0,17,.12),c(0,17,6,19,.02,.72),
    [...cart.point(0,25),...thresh.point(0,0),.11],
    t(0,-22,16,-10,.14),t(0,0,16,-10,.15),
    t(9.96,-10,16,-10,.09),t(16,-10,18,-6,-.05,.86),
    t(9.96,-10,0,0,.09),t(0,0,0,16,.22),
    // The loft faces south. Local +u runs west, opposite the flight.
    t(0,16,5.7,16,.03),t(5.7,16,5.7,18.46),t(5.7,18.46,-1.5,18.46,.44),
    t(-1.5,18.46,-1.5,13,.04),t(-1.5,14,0,0,-.29,1.3)
  ]
}

export function weizhouWalk(){
  const farm=yard('wz-farm'),thresh=yard('wz-thresh'),cart=yard('wz-cart')
  const f=farm.pose,t=thresh.pose,c=cart.pose
  return [
    f(-3,14,-5,14,-.06),f(-3,10,0,0),f(0,0,16,-7,.14),
    [...farm.elbow,...farm.main,.07],[...farm.main,...thresh.main,.07],
    [...thresh.main,...thresh.elbow,.11],[...thresh.elbow,...thresh.point(16,9),.14],
    t(0,0,16,-10,.14,.74),t(0,-22,0,-45,.08),
    [...cart.point(0,25),...cart.point(0,0),.12],c(0,17,-5,18,.04,.86),
    c(0,0,0,-16,.18),c(0,-16,4,-17,-.14,.92),c(0,0,-15,0,.12),
    c(-15,0,-18,6,.03,.87),[...cart.elbow,...cart.main,.06],
    [...cart.main,...cart.point(-15,0),.15,0,.89]
  ]
}
