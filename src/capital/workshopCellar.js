// B36 in workshop-sites.csv faces east. Depth runs west from the threshold.
// The whole cellar is on the flat canal bank, including the street approach.
export const cellarPlan={
  x:2193.3,z:-173,lip:2,toe:5,drop:.8,halfRamp:1,halfRoom:4.14,back:9.36
}

export function workshopCellarGround(x,z){
  const p=cellarPlan,d=p.x-x
  if(d<p.lip||d>p.back)return
  const cross=Math.abs(z-p.z)
  if(d>=p.toe)return cross<=p.halfRoom?-p.drop:undefined
  if(cross<=p.halfRamp)return -p.drop*(d-p.lip)/(p.toe-p.lip)
}

export function workshopCellar(id,collision){
  if(id!=='B36')return collision
  const {lip,toe,drop,halfRamp,halfRoom}=cellarPlan
  const [a,b,width]=collision.cellarRamp??[]
  if(a?.[0]!==0||a[1]!==0||a[2]!==-lip||b?.[0]!==0||b[1]!==-drop||b[2]!==-toe||width!==2*halfRamp)
    throw Error('B36 cellar ramp does not match the surveyed opening')
  const boxes=collision.boxes.slice()
  // The delivery includes the apron, flanking platforms, lower slab and
  // perimeter. Keep them all. The stone incline with 13 narrow grip strips
  // is continuous and lives in ground(), so the quay check works both ways.
  for(const sign of [-1,1]){
    // Inside face of the stone return, behind the end of the high platform.
    boxes.push({center:[sign*(halfRoom+.11),-.4,-7.25],size:[.22,.8,4.5]})
    // LOD0/1 M07 and M27 bodies and their weighted lids are absent from
    // the supplied boxes. Keep the 2.10 m aisle between the two banks.
    for(const x of [1.52,2.53,3.54])for(const depth of [5.75,7.13,8.51])
      boxes.push({center:[sign*x,-.24775,-depth],size:[.94,1.1045,.94]})
  }
  boxes.push({center:[0,2.566,-.085],size:[2.66,.093,.254]})
  return {...collision,boxes}
}

export function workshopCellarWalk(lot){
  if(lot.id!=='B36')return
  const {x,z,roadX,roadZ,side,name}=lot
  const c=Math.round(Math.cos(side*Math.PI/2)),s=Math.round(Math.sin(side*Math.PI/2))
  const point=(depth,u=0)=>[x+c*u-s*depth,z-s*u-c*depth]
  const street=Number.isFinite(roadX)&&Number.isFinite(roadZ)?[roadX,roadZ]:point(-4)
  const path=[
    [...street,...point(1),-.09],
    [...point(1),...point(5),-.39],
    [...point(3.5),...point(7),-.46],
    [...point(6),...point(8.5),-.32],
    [...point(7.8),...point(7.13,1.52),-.43,0,.8],
    [...point(5.6),...point(1),-.19],
    [...point(1),...street,-.06],
    [...street,...point(0),.06]
  ]
  return {id:'workshop/B36',name,path}
}
