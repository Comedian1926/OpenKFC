import {facing} from './bearing.js'

// Long shop fronts face +Z in their own frame. Read both elevations from
// local left to right. D is a doorway, C a selling counter, W a lattice
// window and B a blind board wall. The few two-door fronts take a return
// route around a rear stair or a line of drying frames.
export const printMarketLots=[
  // West book court. Leave the transverse passage behind the original
  // shops open at both ends, with a narrow return around the west wing.
  ['quire','折帖铺',437.6,-124,0,10,5.6,'CDWW','BBDC',3.84,1.88,.24],
  ['register','书籍交引楼',450.6,-124.8,0,12.4,8.4,'WCDCW','WWDWB',7.35,2.86,.84,'right'],
  ['thread','装背线肆',464,-123.6,0,7.7,4.6,'CDC','BDB',3.55,1.52,.67],
  ['rule','界栏作',437.4,-138,1,9.6,5.2,'WDW','CDC',4.45,2.23,0],
  ['cut','裁纸间',448.8,-139,0,9.5,6.4,'WCDW','WDWB',4.16,2.18,.48],
  ['archive','藏版高阁',462,-139,0,11.6,8.6,'WDCDW','BBWWB',7.04,3.12,0,'back'],

  // R44, chainage 139. Two successive thresholds on the same axis.
  // The last, low range backs out onto the existing sloping towpath.
  ['stamp','朱记摊',575,-124.1,0,7.2,4.6,'DC','WD',3.42,1.45,.81],
  ['horse','岁朝纸马肆',585,-124,0,8.1,6,'CDC','WDW',4.66,2.26,.69],
  ['pearl','梨木雕版楼',585,-134,0,9.6,8.2,'WDW','BDC',6.83,2.56,.38,'left'],
  ['air','悬纸廊',585,-145,0,11.4,4.2,'CCDCW','WCDCC',3.72,1.67,.3],
  ['grind','研墨屋',574.8,-135.5,0,6.9,5.6,'WD','CD',4.18,2.21,0],
  ['wash','涤版棚',566.7,-144.2,0,7.4,4.6,'CD','DW',3.68,1.79,.6],
  ['paste','调糊小作',593.8,-134.5,3,6.9,3.3,'CDW','WDB',3.63,1.57,0],
  ['colour','分色画肆',599.2,-123.1,0,12,5,'CDWDC','WWBWW',4.07,1.91,.17],
  ['proof','套版试印堂',613.2,-123.2,0,10.8,6.8,'WDCW','BCDW',5.12,2.54,0],

  // Beyond the old tree at (633,-129), the third court turns towards
  // the moorings, leaving the old east-facing threshold uncovered.
  ['roll','画轴行',645,-120.7,0,9.6,5.2,'WDC','BDC',4.24,1.93,0],
  ['design','画稿楼',645.5,-131.4,0,11.2,8.4,'CDWW','WDCW',7.18,3.36,.91,'right'],
  ['pack','封函廊',650,-141.2,2,10.2,4.4,'WCDB','WDCC',3.58,1.62,.42]
].map(([use,name,x,z,side,w,d,front,rear,eave,rise,hip,stair])=>{
  const bays=front.length,pitch=w/bays,levels=stair?2:1
  const over=stair ? .82 : .66,wing=hip?Math.min(.84,hip*.88+.08):0
  const doors=[]
  for(const [sign,row] of [[1,front],[-1,rear]])
    for(let i=0;i<bays;i++)if(row[i]==='D')doors.push({sign,u:(i-(bays-1)/2)*pitch})
  return {id:'print-market/'+use,use,name,x,z,side,w,d,bays,pitch,width:pitch-.26,
    front,rear,doors,through:doors[1].sign<0,levels,stair,eave,rise,hip,wing,over}
})

const byUse=new Map(printMarketLots.map(l=>[l.use,l]))
export function printPoint(lot,u,v){
  const [c,s]=facing(lot)
  return [lot.x+c*u+s*v,lot.z-s*u+c*v]
}
export function printMarketDaylight(field){
  for(const l of printMarketLots){
    const [c,s]=facing(l)
    for(const {sign:t,u} of l.doors)
      field.opening(...printPoint(l,u,t*l.d/2),t*c,t*s,l.width,-l.w/2-t*u,l.w/2-t*u)
  }
}

export const printMarketPaths=[],printMarketWalls=[]
function line(width,...points){
  const list=width?printMarketPaths:printMarketWalls
  for(let i=1;i<points.length;i++){
    const segment=[...points[i-1],...points[i]].map(v=>+v.toFixed(4))
    segment.id='print-market/'+(width?'way/':'wall/')+segment.join('/')
    if(width)segment.push(width)
    list.push(segment)
  }
}
const wall=(...points)=>line(0,...points)
// Stop at the apron rather than paving through the ground floor. Signed
// endpoints refer to absolute coordinates on the adjoining cross lane.
function joins(key,front,rear){
  const l=byUse.get(key)
  for(const [i,{sign,u}] of l.doors.entries()){
    const stop=i?rear:front
    if(stop==null)continue
    const p=printPoint(l,u,sign*(l.d/2+.25))
    line(Math.min(l.width-.43,2.06),p,l.side%2?[stop,p[1]]:[p[0],stop])
  }
}
joins('quire',-118.6,-131.6)
joins('register',-118.6,-131.6)
joins('thread',-118.6,-131.6)
joins('rule',442.3,432.8)
joins('cut',-131.6,-145.4)
joins('archive',-131.6,-131.6)
line(1.94,[432.8,-131.6],[469.05,-131.6])
line(1.54,[469.05,-131.6],[469.05,-118.6])
line(1.6,[442.3,-131.6],[442.3,-145.4],[447.6125,-145.4])
line(1.55,[432.8,-138],[432.8,-131.6])
wall([442.75,-129.5],[442.75,-128.1])
wall([458.6,-120],[458.6,-127.4],[459,-127.4])
wall([454.6,-134],[454.6,-143.4],[452,-143.4])
wall([459,-145],[469.5,-145],[469.5,-141])

joins('stamp',-118.8,-130.7)
joins('horse',-118.8,-128.5)
joins('pearl',-128.5,-140.5)
joins('air',-140.5,-149.4)
joins('grind',-130.7,-140.5)
joins('wash',-140.5,-149.4)
joins('paste',590.87,null)
joins('colour',-118.8,-118.8)
joins('proof',-118.3,-131.4)
line(1.45,[568.55,-140.5],[590.87,-140.5],[590.87,-128.5],[585,-128.5])
line(1.52,[576.525,-130.7],[579.12,-130.7],[579.12,-128.5],[585,-128.5])
line(1.54,[590.87,-128.5],[590.87,-118.8])
line(1.56,[614.55,-131.4],[606.5,-131.4],[606.5,-118.3])
wall([571,-127.8],[571,-131.5],[573.5,-131.5])
wall([561.65,-146],[561.65,-139.1],[566,-139.1])
wall([580,-141.7],[576.5,-141.7])
wall([592.4,-142.4],[595.7,-142.4],[595.7,-140.1])
wall([598,-126.8],[604,-126.8])
wall([619.9,-121],[619.9,-129.8])

joins('roll',-115.3,-125.6)
joins('design',-125.6,-137.1)
joins('pack',-144.8,-137.1)
line(1.64,[644.1,-125.6],[652.6,-125.6],[652.6,-137.1],[644.1,-137.1])
wall([638.4,-118],[638.4,-128])
wall([655.9,-130],[655.9,-136],[654,-136])

const clear=printMarketLots.map(({x,z,w,d,side,over})=>
  [x,z,(side%2?d:w)/2+over+.25,(side%2?w:d)/2+over+.25])
for(const [x,z,a,b,w=.56] of [...printMarketPaths,...printMarketWalls])
  clear.push([(x+a)/2,(z+b)/2,(Math.abs(x-a)+w)/2+.42,(Math.abs(z-b)+w)/2+.42])
export function printMarketClearing(x,z){
  return x>430&&x<658&&z> -152&&z< -113&&clear.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)
}

// Stair coordinates are independent of the shop orientation. The archive
// climbs across the back wall. The pearwood workshop climbs towards R44.
export function printFlight(l){
  const cross=l.stair==='back',hand=l.stair==='left'?-1:1
  const a=(cross?l.d:l.w)/2,b=(cross?l.w:l.d)/2
  const run=hand*(a-1.38)
  const turn=(u,v)=>cross?[v,-u]:[u,v]
  return {a,b,run,hand,cross,turn}
}
export function printMarketVisit(l){
  const [first,last]=l.doors
  const outside=door=>[door.u,door.sign*(l.d/2+1)]
  const points=[outside(first),[first.u,0]]
  if(first.u)points.push([0,0])
  if(l.stair){
    const {run,hand,turn}=printFlight(l),landing=hand*3.22
    const up=[[0,landing],[run,landing],[run,-landing],[0,-landing]].map(([u,v])=>turn(u,v))
    points.push(...up,[0,0])
    if(l.use==='register')points.push([0,l.d/2+.55],[0,0])
    points.push(...up.reverse(),[0,0])
  }
  if(last.u)points.push([last.u,0])
  points.push(outside(last))
  return points.map(([u,v])=>printPoint(l,u,v))
}

const visit=key=>printMarketVisit(byUse.get(key))
// Local exhibit centres and eye-relative heights. Pause once downstairs
// and once above. Face the exit on returning to the foot of the stair.
const exhibits={
  quire:[[-3.36,.92,-.77]], register:[[-3.27,.74,-.75],[-3.11,1.46,-.25]],
  thread:[[2.64,0,-.69]], rule:[[2.97,.57,-.78]], cut:[[3.42,0,-.69]],
  archive:[[3.86,1.29,-.25],[0,2.39,-.78]], stamp:[[1.83,1.07,-.68]],
  horse:[[2.62,1.23,-.16]], pearl:[[2.77,1.11,-.78],[2.79,.25,-.16]],
  air:[[-3.6,0,-.16]], grind:[[-1.61,1,-.81]], wash:[[-1.78,1.13,-1.09]],
  paste:[[2.13,-.2,-1.08]], colour:[[0,-1.52,-.16]], proof:[[3.57,1.04,-.78]],
  roll:[[3,.41,-.16]], design:[[1.52,1.62,-.16],[1.5,.33,-.78]], pack:[[-3.55,0,-.75]]
}
function tour(key,name,points){
  const path=[],seen=new Map()
  for(const [i,[x,z]] of points.entries()){
    const [a,b]=points[i+1]??points[i-1]
    const room=printMarketLots.find(l=>l.x===x&&l.z===z)
    const index=seen.get(room)??0,focus=room&&exhibits[room.use][index]
    if(!focus){path.push([x,z,a,b,.08,0,0]);continue}
    seen.set(room,index+1)
    const [u,v,dy]=focus
    path.push([x,z,...printPoint(room,u,v),Math.atan2(dy,Math.hypot(u,v)),0,1.2])
  }
  return {id:'print-market/walk/'+key,name,district:'纸马市与书坊巷',path}
}
export const printMarketWalks=[
  tour('paper','穿折帖铺看裁纸登交引楼挑廊',[
    [430,-114],[436.35,-114],...visit('quire'),[438.85,-131.6],[432.8,-131.6],[432.8,-138],
    ...visit('rule').reverse(),[442.3,-138],[442.3,-145.4],[447.6125,-145.4],
    ...visit('cut').reverse(),[449.9875,-131.6],[450.6,-131.6],...visit('register').reverse(),[450.6,-114]
  ]),
  tour('boards','装背线肆登藏版高阁',[
    [450.6,-114],[464,-114],...visit('thread'),[464,-131.6],[459.68,-131.6],
    ...visit('archive'),[464.32,-131.6],[469.05,-131.6],[469.05,-114],[482,-114]
  ]),
  tour('horse','岁朝纸马入梨木楼穿悬纸廊至河巷',[
    [482,-114],[505,-114],[527,-114],[551,-114],[577,-114],[585,-114],...visit('horse'),...visit('pearl'),...visit('air'),[585,-152.7],[594,-152]
  ]),
  tour('black','从河巷过涤版棚研墨钤朱',[
    [594,-152],[585,-152.7],[564.85,-154.3],...visit('wash').reverse(),[568.55,-140.5],[576.525,-140.5],
    ...visit('grind').reverse(),[576.525,-130.7],[576.8,-130.7],...visit('stamp').reverse(),[573.2,-114]
  ]),
  tour('red','从分色肆入调糊作穿套版堂',[
    [573.2,-114],[585,-114],[596.8,-114],...visit('colour'),[601.6,-118.8],[590.87,-118.8],
    [590.87,-130],...visit('paste'),[596.45,-130],[596.45,-128],[590.87,-128],
    [590.87,-114],[606.5,-114],[606.5,-131.4],[614.55,-131.4],...visit('proof').reverse(),[611.85,-113.4]
  ]),
  tour('scrolls','自画轴行登画稿楼回封函廊',[
    [611.85,-113.4],[632,-111.3],[645,-109.92],...visit('roll'),[645,-125.6],[644.1,-125.6],...visit('design'),
    [644.1,-137.1],[651.275,-137.1],...visit('pack').reverse(),[648.725,-147.8],[640,-148.5]
  ])
]
