import {wardCell} from './wardCell.js'
import {span} from './compounds.js'

// When the view selection is unchanged, prepare only resident pages. Never
// acquire a missing neighbour or disturb LRU order for speculative work.
const offsets=[]
for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)offsets.push([i,j])
offsets.sort(([a,b],[c,d])=>a*a+b*b-c*c-d*d)

export function wardPrep(pages,grove,soil,now=()=>performance.now()){
  const resident={get:(i,j)=>pages.peek(i,j)}
  const done=new WeakSet()
  let cursor=0,active=null,index=0,incomplete=false,cx,cz
  const stats={trees:0,soil:0}
  function prepare(p){
    const i=wardCell(p.x,span),j=wardCell(p.z,span)
    if(cx!==i||cz!==j){
      cx=i;cz=j;cursor=0;active=null
    }
    const stop=now()+.8
    // One page at most per stable frame. A partially warmed area can
    // immediately fall back to the ordinary visible-page code on a turn.
    const [di,dj]=offsets[cursor],x=i+di,z=j+dj
    const lots=pages.peek(x,z)
    if(lots){
      if(active!==lots){
        active=lots;index=0;incomplete=false
        if(!soil.ready(x,z)){
          soil.visit(x,z,lots,pages.alleys(x,z))
          stats.soil++
          // Upload with the next ordinary field flush, never per tile.
          return
        }
      }
      if(!done.has(lots)){
        while(index<lots.length){
          const tree=lots[index++]
          if(tree.type>=0||grove.has(tree))continue
          if(grove.canFit(resident,tree)){
            grove.at(tree,undefined,resident)
            stats.trees++
          }else incomplete=true
          if(now()>=stop)return
        }
        if(!incomplete)done.add(lots)
      }
    }
    active=null
    cursor=(cursor+1)%offsets.length
  }
  return {prepare,stats}
}
