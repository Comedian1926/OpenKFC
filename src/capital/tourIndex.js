import {circuit,contains,inner} from './survey.js'
import {facing} from './bearing.js'
import {workshopLots} from '../workshops/addresses.js'

// Minutes rounded from docs/rebuild/grand-walks.md. budget is a timeout.
// Keep the composite path getters cold until the player starts a walk.
const grand=new Map([
  ['south',[25,'宣德门 州桥 南薰门']],
  ['north',[30,'宣德门 北驿 新封丘门']],
  ['west',[30,'宣德门 旧郑门 顺天门']],
  ['bian',[52,'州桥 虹桥 东水门 白天']],
  ['palace',[39,'大内 宫城 大庆殿']]
])
const rural=new Map([
  ['fruit-hamlet',['东郊·果农五院','果村 果院 东郊果园']],
  ['fruit-grove',['东郊·五院果园','果林 果村 东郊果园']],
  ['sluice-fields',['戴楼门外·陂田双笕','南郊 水田 分水闸 戴楼门陂田']]
])

// A street stop outside a shop does not count as an interior visit.
// Use the same facade frame as tests/trade-passages.test.mjs.
function workshopAt(x,z){
  return workshopLots.find(lot=>{
    const [c,s]=facing(lot),a=x-lot.x,b=z-lot.z,depth=-s*a-c*b
    return depth>1&&depth<lot.d&&Math.abs(c*a-s*b)<lot.w/2
  })
}

export function tourDetails(walk,original){
  const [family,key]=(walk.id??'').split('/')
  const topics=new Set(),tags=[original]
  let group=original,hint=''
  const place=rural.get(family)
  if(place&&!walk.district){
    group=place[0]
    tags.push(group,place[1])
    topics.add('村镇与田野')
  }
  if(family==='grand-walk'){
    topics.add('长线')
    tags.push('整程畅游 全程畅游')
    const info=grand.get(key)
    if(info){
      const [minutes,via]=info
      hint='约'+minutes+'分钟'+(key==='bian'?' · 请选白天，夜间落闸':'')
      tags.push(via)
      topics.add('近城')
      if(key!=='palace'){topics.add('外城');topics.add('城郊')}
    }
  }else{
    const craft=family==='craft-circuit'||family==='trade-passage'
    // The route may cross both walls. Use the walking points, not the
    // gaze targets or the name of a distant landmark in the title.
    for(const [x,z,,,,,wait] of walk.path??[]){
      topics.add(contains(inner,x,z)?'近城':contains(circuit,x,z)?'外城':'城郊')
      if(craft&&wait){
        const lot=workshopAt(x,z)
        if(lot){
          topics.add('百工联游')
          tags.push(lot.id,lot.name)
        }
      }
    }
  }
  // Some outer gate approaches stay entirely beyond the wall.
  if(group.includes('外城'))topics.add('外城')
  if(topics.has('近城'))tags.push('内城')
  if(topics.has('城郊'))tags.push('郊外')
  if(topics.has('百工联游'))tags.push('作坊联游 行业联游')
  if(family==='trade-passage'&&!topics.has('百工联游'))tags.push('换街接驳')
  return {group,hint,topics,tags:[...tags,...topics].join(' ')}
}
