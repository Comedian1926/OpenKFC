import {emptyInventory,restoreInventory} from './inventory.js'
import {defaultSeed} from './forecast.js'
import {rate} from './clock.js'
import {places} from './characters.js'

export const maxBytes=65536
export const appearances=['hero','traveler']

export function checkpoint(state,anchors){
  const {x,z}=state.p
  const distance=a=>Math.hypot(x-a.x,z-a.z)
  const nearest=anchors.reduce((a,b)=>distance(a)<=distance(b)?a:b)
  const unsafe=state.flight||state.ride||state.ragdoll||state.swimming||state.air||state.onPunt
  const reset=!!unsafe||distance(nearest)>10||!Number.isFinite(state.yaw)
  return {anchor:nearest.id,yaw:reset?nearest.yaw:Math.atan2(Math.sin(state.yaw),Math.cos(state.yaw)),reset}
}

// Whitelist fields before handing anything to the scene. Only accept
// authored ground spawns, never a file-supplied transform or path.
export function readSave(text,actors){
  if(typeof text!=='string'||text.length>maxBytes||new TextEncoder().encode(text).length>maxBytes)throw Error('存档超过 64 KiB')
  let data
  try{data=JSON.parse(text)}catch{throw Error('无法解析存档文件')}
  if(![1,2,3].includes(data?.schemaVersion)||data.contentVersion!==1)throw Error('不支持该存档版本')
  const {player,met,gameSeconds,revision,position}=data
  const legacy=data.schemaVersion===1
  const worldSeed=legacy?defaultSeed:data.worldSeed
  if(!Number.isInteger(worldSeed)||worldSeed<0||worldSeed>0xffffffff)throw Error('天气种子无效')
  if(player?.id!=='player'||!appearances.includes(player.appearance))throw Error('主角记录无效')
  if(!Number.isSafeInteger(revision)||revision<0||revision>=Number.MAX_SAFE_INTEGER-1||
    !Number.isFinite(gameSeconds)||gameSeconds<0||gameSeconds>(legacy?1e10:1e12))throw Error('存档进度无效')
  if(!Array.isArray(met)||new Set(met).size!==met.length||met.some(id=>!actors.has(id)))throw Error('相识记录中有重复或未知角色')
  if(!position||typeof position.anchor!=='string'||typeof position.reset!=='boolean'||
    !Number.isFinite(position.yaw)||Math.abs(position.yaw)>Math.PI)throw Error('落点数据无效')
  const inventory=data.schemaVersion===3?restoreInventory(data.inventory,gameSeconds):emptyInventory()
  if(inventory.item&&(!actors.has('clerk')||!actors.has('watchman')))throw Error('药包引用的人物缺失')
  const lost=!places.includes(position.anchor)
  return {appearance:player.appearance,met,inventory,gameSeconds:legacy?gameSeconds*rate:gameSeconds,worldSeed,revision,anchor:lost?places[0]:position.anchor,
    yaw:lost||position.reset?null:position.yaw,lost}
}
