import {distance,nearWater} from './plan.js'
import {occupiedLane} from './alleys.js'
import profiles from './portals.json' with {type:'json'}
import {addressKey} from './trades.js'

// The left wall owns the courtyard. All offsets are measured from the gate
// opening. Preserve the same seeded house, tree and trading plot sequence.
export function furnishYards(lots,cx,cz,forms,paths=[],fit){
  const used=[]
  for(const [index,p] of lots.entries()){
    if(p.yardMain===undefined)continue
    const right=lots[index+1],side=p.side,swap=!!(side%2)
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const x=p.x+6*c,z=p.z-6*s,id=addressKey(x,z)
    const variant=p.type===13?2:p.yardMain===10||id%3===0?1:0
    const profile=profiles[variant]
    function part(kind,u,v,w,d,h,min=0){
      return {kind,x:x+c*u+s*v,z:z-s*u+c*v,w:swap?d:w,d:swap?w:d,h,min,side}
    }
    function clear(item,margin,join=null){
      if(fit&&!fit(item.x,item.z,item.w,item.d,margin))return false
      if(occupiedLane(paths,item.x,item.z,item.w,item.d))return false
      if(Math.abs(item.x-cx)+item.w+margin>=72||Math.abs(item.z-cz)+item.d+margin>=72)return false
      const overlaps=q=>q!==p&&q!==right&&q!==join&&Math.abs(q.x-item.x)<item.w+q.w+margin&&Math.abs(q.z-item.z)<item.d+q.d+margin
      return !lots.some(o=>overlaps(o)||o.plot&&overlaps(o.plot))&&!used.some(q=>overlaps(q)&&!(q===arch&&item.kind==='path'))
    }
    const arch=part('portal',0,0,profile.hw+.21,profile.hd+.12,profile.eave+profile.rise+.15,profile.eave-.58)
    if(!clear(arch,.33))continue
    arch.roof={...profile,side:swap}
    arch.variant=variant
    const parts=[arch]
    used.push(arch)
    for(const sign of [-1,1]){
      parts.push(part('jamb',sign*1.59,-.31,.275,.661,profile.eave-.42))
    }
    // Return a front wall to the side of a real wing. Keep the alley
    // open when the original plot could only accommodate one wing.
    for(const sign of [-1,1]){
      const anchor=part('wing',sign*11,-9,0,0,0)
      const wing=lots.find(q=>q.group==='court'&&q.roof&&Math.hypot(q.x-anchor.x,q.z-anchor.z)<.01)
      if(!wing)continue
      const length=9-forms[wing.type][0]/2
      const link=part('return',sign*10.24,-length/2,.207,length/2,2.32)
      if(!clear(link,.27,wing))continue
      link.wallType=p.type
      link.length=length
      parts.push(link)
      used.push(link)
    }
    // Never obstruct the central route or place the work bench on a tree.
    const choices=variant===2?['basin','garden']:['woodpile','rack','garden','basin']
    for(const sign of [-1,1]){
      const kind=choices[((id>>>5)+(sign>0?1:0))%choices.length]
      const [w,d,h]=sizes[kind]
      for(const v of [-4.25,-11.6,-7.3]){
        const item=part(kind,sign*(3.73+((id>>>11)%6)*.18),v,w,d,h)
        if(!clear(item,.48))continue
        used.push(item)
        parts.push(item)
        break
      }
    }
    const end=22-forms[p.yardMain][1]/2-.94
    const path=part('path',0,(1.55-end)/2,.95,(end+1.55)/2,0)
    path.length=end+1.55
    if(clear(path,.08))parts.push(path)
    p.yard=parts
  }
}
const sizes={basin:[1.22,.74,1.13],woodpile:[1.33,.69,1.21],garden:[1.35,.76,1.36],rack:[1.48,.6,2.16]}

// Fit both legs together after all seeded plots are fixed. A partial
// return would leave a free end in an alley or against a missing wing.
export function finishYards(lots,cx,cz,forms,paths,lines,gates,fit){
  for(const owner of lots){
    if(!owner.yard)continue
    const [gate]=owner.yard,{side,x,z}=gate
    const c=[1,0,-1,0][side],s=[0,1,0,-1][side]
    const at=(u,v)=>lots.find(q=>q.group==='court'&&q.roof&&
      Math.abs(q.x-x-c*u-s*v)<.01&&Math.abs(q.z-z+s*u-c*v)<.01)
    const hall=at(0,-22)
    if(!hall)continue
    function piece(u,v,a,b,turn){
      return {x:x+c*u+s*v,z:z-s*u+c*v,w:s?b:a,d:s?a:b,side,turn,rear:true,min:0}
    }
    function free(item,join){
      const {x,z,w,d}=item
      if(fit?!fit(x,z,w,d,.6)||occupiedLane(paths,x,z,w+.3,d+.3):
        Math.abs(x-cx)+w>71.4||Math.abs(z-cz)+d>71.4||nearWater(x,z)||
        occupiedLane(paths,x,z,w+.3,d+.3)||lines.some(l=>distance(x,z,l)<l[4]+Math.max(w,d)+.3)||
        gates.some(g=>Math.abs(x-g.x)<21+w&&Math.abs(z-g.z)<21+d))return false
      const hit=q=>q!==join&&Math.abs(q.x-x)<(q.w??.4)+w+.5&&Math.abs(q.z-z)<(q.d??.4)+d+.5
      return !lots.some(q=>hit(q)||q.plot&&hit(q.plot)||q.yard?.some(hit)||q.stoops?.some(hit)||
        (q.passage&&hit(q.passage))||(q.apron&&hit(q.apron))||
        (q.stand&&(q.stand.parts.some(hit)||hit(q.stand.seller)||hit(q.stand.visitor))))
    }
    for(const sign of [-1,1]){
      const wing=at(sign*11,-9)
      if(!wing)continue
      const seed=addressKey(wing.x,wing.z)
      const u=10.65+(seed%7)*.21,end=21+((seed>>>6)%9)*.25
      const start=9+forms[wing.type][0]/2,width=forms[hall.type][0]/2
      const leg=piece(sign*u,-(start+end)/2,.21,(end-start)/2,1)
      const bend=piece(sign*(width+u+.21)/2,-end,(u+.21-width)/2,.21,0)
      if(!free(leg,wing)||!free(bend,hall))continue
      const wall={kind:'return',wallType:owner.type,h:2.32}
      const shed=piece(sign*(u-1.13),-(start+end)/2,.87,1.69,-sign)
      const fitted=(seed>>>10)%4!==0&&free(shed)
      owner.yard.push({...leg,...wall,length:end-start,solid:fitted},{...bend,...wall,length:u+.21-width,solid:true})
      if(fitted){
        const kind=owner.type===13?'pots':['fuel','wash','pots'][(seed>>>12)%3]
        owner.yard.push({...shed,kind,h:kind==='wash'?1.93:2.08})
      }
    }
  }
}
