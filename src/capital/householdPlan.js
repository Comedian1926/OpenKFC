// The six lanes fit between the hand-built core and the first streamed
// compounds. Addresses survive insertion, removal and reordering of lots.
export const householdLanes=[
  [-322.5,-382,-322.5,-282,5.4],[-322.5,-262,-322.5,-105,5],
  [-322.5,97,-322.5,258,4.6],[322.5,-362,322.5,-193,5.8],
  [322.5,-170,322.5,-114,4.9],[322.5,80,322.5,149,5.2]
]
export const dwellingTypes={
  hall:{name:'堂寝三间',w:13.2,d:7.2,h:4.03,bays:3},
  loft:{name:'前廊寝楼',w:16.4,d:7.8,h:7.24,bays:5},
  loom:{name:'织作厢',w:8.4,d:5.3,h:3.86,bays:3},
  range:{name:'灶棚',w:6.6,d:4.7,h:3.23,bays:2}
}
// Main range, side ranges, portal kit, gate offset, service gate side.
// Side wings can also be absent, leaving a drying yard or kitchen garden.
const forms={
  A:['hall','loom',null,0,2.5,1],
  B:['loft','range','loom',2,0,-1],
  C:['hall',null,'range',0,-2.5,-1],
  D:['loft','loom',null,1,2.5,1],
  E:['hall','range','loom',1,-1.25,-1],
  F:['loft',null,'range',2,1.25,1]
}
const sites=[
  [-342,[[-368,'C'],[-335,'E'],[-296,'A'],[-254,'D'],[-223,'C'],[-191,'B'],[-151,'E'],[-124,'A'],
    [108,'C'],[135,'D'],[172,'A'],[205,'F'],[244,'E']]],
  [-303,[[-364,'B'],[-333,'A'],[-290,'F'],[-251,'C'],[-220,'E'],[-190,'A'],[-152,'D'],[-124,'C']]],
  [303,[[-339,'B'],[-304,'C'],[-134,'E'],[92,'D'],[128,'A']]],
  [342,[[-344,'A'],[-311,'D'],[-272,'E'],[-234,'B'],[-201,'C'],[-161,'F'],[-133,'A'],[96,'B'],[131,'C']]]
]
export const households=[],householdRooms=[],householdWalls=[]
for(const [x,row] of sites)for(const [z,form] of row){
  const [main,left,right,variant,offset,exit]=forms[form],id='li/'+x+'/'+z
  const spine=Math.sign(x)*322.5,s=Math.sign(spine-x),side=s===1?1:3
  const point=(u,v)=>[x+s*v,z-s*u]
  const [gx,gz]=point(offset,12.3)
  households.push({id,x,z,form,side,gx,gz,variant,exit,offset})
  householdLanes.push([spine,gz,gx,gz,2.65])
  const wall=(a,b,c,d)=>householdWalls.push([...point(a,b),...point(c,d)])
  for(const t of [-1,1]){
    wall(t*12.45,-12.3,t*12.45,12.3)
    wall(t*12.45,12.3,offset+t*1.62,12.3)
    wall(t*12.45,-12.3,exit*10.37+t*1.16,-12.3)
  }
  function room(label,use,u,v,turn){
    if(!use)return
    const [a,b]=point(u,v)
    householdRooms.push({...dwellingTypes[use],use,side:(side+turn)%4,x:a,z:b,id:id+'/'+label})
  }
  room('main',main,main==='hall'?-exit*1.12:0,-7.67,0)
  room('left',left,-9.03,left==='loom'?3.42:3.92,1)
  room('right',right,9.03,right==='loom'?3.42:3.92,3)
}
