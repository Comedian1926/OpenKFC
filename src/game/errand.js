export const counter={x:-184.03,y:.2,z:91.01}
const bearings=['北','东北','东','东南','南','西南','西','西北']

export function errandTarget(inventory,watch){
  if(inventory.receipt)return null
  return inventory.item?.ownerId==='player'?watch:counter
}

// The watchtower galleries begin at 3.83 m, the watch room floor at 0.62 m.
export function errand(inventory,watch,p,state={}){
  if(inventory.receipt)return {title:'周衡已签收',detail:'查看收据 · '+inventory.coins+' 文'}
  const held=inventory.item?.ownerId==='player'
  const target=errandTarget(inventory,watch)
  const dx=target.x-p.x,dz=target.z-p.z
  const distance=Math.hypot(dx,dz)
  const direction=bearings[(Math.round(Math.atan2(dx,-dz)*4/Math.PI)+8)%8]
  const place=watch.place==='fire-watch'?'望火楼':'太学公井'
  const title=held?(watch.moving?'周衡正往':'送药至')+place:'南局取药'
  const upstairs=held&&watch.place==='fire-watch'&&!watch.moving&&
    !state.air&&!state.flight&&p.y-watch.y>=3
  const nearby=upstairs?'下到一楼找周衡':held?'面向巡卒周衡':'面向柜台药包'
  const detail=distance<=3?nearby:direction+' · '+Math.round(distance)+' 米'
  return {title,detail,place:held?watch.place:'dispensary'}
}
