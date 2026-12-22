import {trays,armContact,holdTray} from './handContact.js'
import {streetHands} from './streetHands.js'
import {Group,MathUtils,Matrix4,Mesh,Vector3} from 'three'

const {sin,cos,PI}=Math
const jobs={
  撑伞女子:'shade',白发老翁:'stick',拄杖老人:'stick',行脚僧:'stick',
  宰执:'tablet',御史:'tablet',年迈朝臣:'tablet',
  翰林学士:'volume',书吏:'volume',货栈掌柜:'volume',富商:'volume',
  富家公子:'fold',词人:'fold',糖贩:'bundle',农妇:'bundle',江湖郎中:'bundle',道长:'bundle',
  铁匠:'tool',石匠:'tool',切肉师傅:'tool',厨师:'tool',马夫:'tool',农夫:'tool',
  禁军将领:'hilt',亲卫:'hilt',骑兵统领:'hilt',御前侍卫:'hilt',镖师:'hilt',刀客:'hilt',
  挑夫:'yoke',药铺伙计:'cloth',坐堂郎中:'cloth',刻书匠:'cloth',制笔娘:'thread',
  赤缨枪兵:'spear',掌旗兵:'flag',腰鼓手:'drum',琵琶乐师:'pipa',扇舞伎:'fan',
  竹编匠:'basket',花贩:'basket',卖饼人:'basket',染坊女工:'cloth',针线娘:'thread',
  舞狮人:'lion',说书人:'story',巡城刀手:'watch',城门盾卫:'watch',步弓手:'watch',禁军都头:'watch'
}

// The armour and pole share one primitive. The shaft starts at the
// first rear vertex behind the harness, after all the armour indices.
function separatePole(root){
  const armour=root.getObjectByName(root.name+'_Spine02')
  const g=armour.geometry,index=g.index.array
  const toBind=new Matrix4().copy(root.matrixWorld).invert().multiply(armour.matrixWorld)
  const p=new Vector3()
  let start=0
  while(start<index.length&&p.fromBufferAttribute(g.attributes.position,index[start]).applyMatrix4(toBind).x>-.068)start++
  start-=start%3
  if(!start||start>=index.length)throw Error('Missing pole on '+root.name)
  // Omit the two old back straps. Both are boxes between the long rod
  // and the spike. Keep the rod, collars, tassels and pennant.
  const pole=new Mesh(g.clone(),armour.material)
  pole.name=root.name+'·长杆'
  armour.geometry=g.clone().setIndex(Array.from(index.subarray(0,start)))
  const keep=[]
  for(let k=start;k<index.length;k+=3){
    let strap=false
    for(let n=k;n<k+3;n++){
      p.fromBufferAttribute(g.attributes.position,index[n]).applyMatrix4(toBind)
      if(p.x>-.04&&p.y<.71)strap=true
    }
    if(!strap)keep.push(index[k],index[k+1],index[k+2])
  }
  pole.geometry.setIndex(keep)
  armour.parent.add(pole)
  pole.updateWorldMatrix(true,false)
  return pole
}

// Work in the asset author's bind axes (+X forward, +Z right). Keep
// prop and targets under one moving frame so they follow the same breath.
function mount(root,mesh,x,y,z){
  const frame=new Group(),parent=mesh.parent
  const bind=new Matrix4().copy(root.matrixWorld).invert().multiply(mesh.matrixWorld)
  frame.matrix.copy(parent.matrixWorld).invert().multiply(root.matrixWorld)
  frame.matrix.decompose(frame.position,frame.quaternion,frame.scale)
  parent.add(frame)
  const pivot=new Group()
  frame.add(pivot)
  pivot.add(mesh)
  mesh.matrix.makeTranslation(-x,-y,-z).multiply(bind)
  mesh.matrix.decompose(mesh.position,mesh.quaternion,mesh.scale)
  pivot.position.set(x,y,z)
  frame.updateMatrixWorld(true)
  return pivot
}

export function streetWork(root){
  const tray=trays[root.name],job=tray?'tray':jobs[root.name]
  if(!job)return
  root.updateMatrixWorld(true)
  const left=armContact(root,'L'),right=armContact(root,'R')
  const prop=root.getObjectByName(root.name+'·随身物件')
  const poseHands=job==='flag'||job==='spear'||job==='pipa'||job==='yoke'?streetHands(root,job):null
  const bladeSide=['骑兵统领','刀客'].includes(root.name)?1:-1
  const toolSide=['厨师','石匠','农夫','铁匠'].includes(root.name)?-1:1
  const tip=job==='stick'?new Vector3():null
  let frame,fanLift=0
  if(job==='flag'||job==='spear'){
    frame=mount(root,separatePole(root),-.078,.57,0)
    frame.position.set(.158,.572,.186)
  }else if(job==='pipa'){
    frame=mount(root,prop,-.124,.583,0)
    frame.position.set(.108,.575,.026)
    frame.rotation.set(-.24,PI,0)
  }else if(job==='fan')frame=mount(root,prop,.11,.425,-.041)
  else if(prop)frame=mount(root,prop,0,0,0)
  return (time,w,turn,walk,detail,dt)=>{
    const beat=2*PI*time
    root.userData.work=w>.1?job:null
    if(job==='tray'){
      frame.position.y=w*.015+.003*sin(beat*.6)
      holdTray(tray,frame,left,right)
    }else if(job==='stick'||job==='shade'){
      const cane=root.name==='白发老翁'
      const y=cane?.553:job==='shade'?.636:.604
      if(job==='stick'){
        // Keep the tip clear of the paving during the recovery stroke.
        frame.position.set(.033*walk*cos(beat*.88),0,0)
        frame.localToWorld(tip.set(.157,0,.125))
        const lift=.003+walk*.046*(.5+.5*sin(beat*.88))
        // Project the tip onto the foot plane after waist pitch and bob.
        frame.position.y=(root.position.y-tip.y+lift*root.scale.y)/frame.matrixWorld.elements[5]
      }
      right(frame,.127,y-.008,.14,.92,.12,-.47)
    }else if(job==='tablet'||job==='volume'||job==='fold'||job==='bundle'){
      const x=job==='volume'?.106:.125,h=job==='tablet'?.595:job==='fold'?.535:.558
      frame.position.y=.018*w
      right(frame,x,h,.042,.58,.24,-.91)
      if(job!=='fold')left(frame,x,h-.031,-.044,.68,.24,.89)
    }else if(job==='yoke'){
      right(frame,.002,.749,.189,-1,0,0)
      poseHands(frame)
    }else if(job==='hilt'){
      const reach=bladeSide<0?left:right
      reach(frame,.095,.56,.123*bladeSide,.94,-.31,-.46*bladeSide,.88+.12*w)
    }else if(job==='tool'){
      const d=toolSide
      const reach=d<0?left:right
      reach(frame,.075,.559,.124*d,.77,-.37,-d*.58,w)
    }else if(job==='spear'||job==='flag'){
      frame.rotation.x=-Math.atan(job==='flag'?.21:.38)+.03*walk*sin(beat)-turn*.018
      frame.rotation.z=-.045-.045*w-.03*walk
      right(frame,-.039,.005,.013,1,.04,-.52)
      poseHands(frame)
    }else if(job==='pipa'){
      // The fretboard is tilted 0.42 radians in the original mesh.
      const h=.171+.023*w*sin(beat*.76)
      const pick=.18+w*(.32+.5*sin(beat*2.1-.6))
      const fret=.3+w*(.2+.5*cos(beat*1.52))
      left(frame,-.081-.007*fret,h*cos(.42)-.01,h*sin(.42)+.056,-.6,.45,-1)
      right(frame,-.081-.004*pick,.016+w*.014*sin(beat*2.1),-.064+w*.008*cos(beat*2.1),.06,-.24,1)
      poseHands(frame,pick*detail,fret*detail)
    }else if(job==='drum'){
      // Alternate the two leather heads, leaving the wrists outside the rims.
      for(const sign of [-1,1]){
        const lift=.5+.5*sign*cos(beat*1.65)
        const reach=sign<0?left:right
        reach(frame,.167,.551+.052*lift,sign*(.131+.042*lift),.55,-.48,-sign,w)
      }
    }else if(job==='fan'){
      // Keep the moving hand and prop on the same eased pivot through release.
      fanLift=MathUtils.damp(fanLift,w,12,dt)
      w=fanLift
      frame.position.set(.106+.041*w,.483+w*(.154+.035*sin(beat*.7)),-.079-w*(.085+.036*cos(beat*.65)))
      frame.rotation.set(.21+w*(.62+.34*sin(beat*.75)),.44*w,-.2*w)
      left(frame,-.01,-.021,-.013,.23,1,.32)
      right(root,.122,.65+.042*sin(beat*.7),.187,.55,.46,.78,w)
    }else if(job==='basket'){
      const x=root.name==='卖饼人'?.151:root.name==='花贩'?.113:.13
      const z=root.name==='竹编匠'?.043:-.013
      left(frame,x-.026,.493,z-(root.name==='卖饼人'?.103:.08),.54,.22,1)
      right(frame,x-.02,.564+.017*sin(beat),z+.064+.026*cos(beat*.53),.74,-.53,-.58,w)
    }else if(job==='thread'||job==='cloth'){
      right(frame,.113,.565+.02*sin(beat),.087,.67,-.61,-.36,w)
      left(frame,.116,.549,-.084,.61,-.46,.52,w)
    }else if(job==='lion'||job==='story'){
      right(root,.16,.69+.05*sin(beat),.155,.68,.71,-.25,w)
      if(job==='lion')left(root,.16,.69+.05*sin(beat),-.155,.68,.71,.25,w)
    }else if(job==='watch'){
      right(root,.091,.568,.123,.84,-.44,-.33,w)
    }
  }
}
