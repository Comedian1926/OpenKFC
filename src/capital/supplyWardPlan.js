import {facing,yawOf} from './bearing.js'

// Fictional private stores and contractors on the actual Wuzhang towpath
// and the road to 新酸枣门. One address per frame. Widths are clear bay
// pitches in the local street elevation, +Z outwards, in metres.
const frames=new Map()
function frame(use,name,spans,d,h,rise,hip,over,front,rear,stock,stair=0,upper=''){
  const posts=[0]
  for(const span of spans)posts.push(posts.at(-1)+span)
  const w=posts.at(-1)
  for(let i=0;i<posts.length;i++)posts[i]-=w/2
  const door=row=>{
    const i=row.indexOf('D')
    return i<0?null:(posts[i]+posts[i+1])/2
  }
  const deck=stair?[.14,3.34]:[.14]
  const roof={hw:w/2+over,hd:d/2+over,eave:h,rise,hip,cap:.179,wing:hip*.66,
    tint:stair?0x515f62:hip>.4?0x757568:0x726859}
  if(!hip)Object.assign(roof,{gable:'brick',local:true,lined:true})
  if(stair)roof.sweep=.17
  const rooms=stock.split('/').map(pair=>pair.split(' '))
  frames.set(use,{use,name,w,d,h,rise,roof,over,posts,bays:spans.length,front,rear,upper,
    entry:door(front),exit:door(rear),through:rear.includes('D'),rooms,levels:deck.length,deck,stair,
    prototype:'supply-ward/'+use})
}
// D open bay, C trading sill, R rail, B infill, W lattice.
frame('pass','担夫穿廊',[1.8,2.6,1.8],4,3.91,1.54,.71,.55,'RDR','BDR','yoke tags')
frame('ticket','入库筹门',[2.52,2.76,2.52],4.6,4.28,1.9,0,.6,'CDW','WDW','tally slips')
frame('bid','看样议价行',[2.6,2.9,2.6],4.6,4.14,1.83,.34,.6,'CDC','WBW','samples scale')
frame('cell','客寄边仓',[2.1,2.4,2.1],4.2,4.18,1.81,0,.55,'WDW','BWB','crib sacks')
frame('bulk','分廒大库',[1.94,1.86,2.8,1.86,1.94],5.3,4.85,2.21,0,.65,'BWDWB','WBWBW','crib crib')
frame('sieve','风筛棚',[2.4,2.6],3.6,3.53,1.31,.32,.5,'RD','BW','sieve -')
frame('mat','苫席铺',[2.6,2.4],3.7,3.71,1.47,0,.5,'DC','WR','- mats')
frame('meal','运夫食店',[2.2,2.6,2.2],4.4,4.02,1.61,.65,.55,'CDR','BWC','rice bowls')
frame('rest','脚店通铺',[2.7,2.5,2.7],4.5,3.8,1.67,.16,.55,'RDW','WBW','bunk bed')
frame('watch','望仓台',[2,1.9,2.8,1.9,2],6.2,7.06,2.6,.73,.72,'WCDWB','BWDWB','book -/signal -',1,'RRRRR')
frame('inn','歇担楼',[3.52,2.66,3.52],6,6.92,2.22,0,.65,'BDR','WBC','- cups/- bunk',-1,'WRW')
frame('bolt','衣料交引楼',[3.6,2.8,3.6],6.1,7.21,2.42,.45,.7,'CDB','WDB','bolts -/tally -',1,'RRW')
frame('cut','裁衣作',[2.33,2.5,2.33],4.24,3.95,1.74,0,.57,'WDC','CWW','pattern cloth')
frame('coat','袄袍库',[2.5,2.58,2.5],4.7,4.29,1.98,.22,.56,'WDW','WBB','coats bolts')
frame('sew','缝补铺',[2.34,2.66],3.54,3.62,1.35,0,.49,'CD','WW','sew -')
frame('boot','军履作',[2.66,2.34],3.68,3.63,1.52,.53,.5,'DW','BC','- shoes')
frame('issue','支领取物廊',[2.08,2.74,2.08],4.3,4.02,1.8,.46,.55,'WDC','RDW','belts tally')
frame('pack','装驮间',[2.35,2.5,2.35],4.1,3.87,1.46,.59,.56,'RDC','WRB','yoke coils')

export const supplyWardLots=[],supplyWardPaths=[],supplyWardWalls=[],courts=[]
export function supplyPoint(l,u,v){
  const [c,s]=facing(l)
  return [l.x+c*u+s*v,l.z-s*u+c*v]
}
function line(lines,kind,a,b,width){
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<.05)return
  const id='supply-ward/'+kind+'/'+a.join('/')+'/'+b.join('/')
  if(lines.some(l=>l.id===id||l[0]===b[0]&&l[1]===b[1]&&l[2]===a[0]&&l[3]===a[1]))return
  lines.push(Object.assign([...a,...b,...(width?[width]:[])],{id}))
}
function wall(...points){
  for(let i=1;i<points.length;i++)line(supplyWardWalls,'wall',points[i-1],points[i])
}
// First mark on an existing street, second at its shoulder. A blind room
// returns to its branch point. Through halls advance the spine to the rear.
function court(key,name,start,edge,...stops){
  let prev=edge,branch
  const route=[start,edge],lane=(a,b)=>line(supplyWardPaths,'lane',a,b,1.6)
  if(['south','sleep','quay','coats','tailor','repair'].includes(key))lane(start,edge)
  for(const stop of stops){
    if(typeof stop[0]==='number'){
      if(branch&&branch[0]===stop[0]&&branch[1]===stop[1]){
        // Retrace the open bay without laying a strip through the floor.
        route.push('return')
        branch=null
      }else lane(prev,stop)
      prev=stop
      route.push(stop)
      continue
    }
    const [use,x,z,side=0]=stop
    const l={...frames.get(use),x,z,side,yaw:yawOf({side}),id:'supply-ward/'+key+'/'+x+'/'+z}
    supplyWardLots.push(l)
    const {entry,exit,d}=l
    lane(prev,supplyPoint(l,entry,d/2+.61))
    route.push(l)
    if(l.through){
      branch=prev
      prev=supplyPoint(l,exit,-d/2-.61)
    }
  }
  courts.push({key,name,route})
}

// South bend. Thread the handcart lane between the crowns on the bank,
// then turn down the long narrow gap to the two porter dormitory yards.
court('sample','五丈河南湾·看样议价入客仓',[-654,-2881.5],[-649.8,-2881.5],
  [-629,-2881.5],['pass',-629,-2877.25,2],[-629,-2872],[-629,-2881.5],
  [-607.2,-2881.5],['cell',-607.2,-2875,2],[-597.5,-2881.5],['bid',-597.5,-2875,2],
  [-593,-2881.5],['mat',-591.8,-2885],[-586.6,-2881.5],['watch',-586.6,-2875,2],[-586.6,-2870],
  [-586.6,-2881.5],[-583,-2881.5],['ticket',-583,-2886],[-583,-2890],[-583,-2881.5])
court('south','寄仓后街·穿廊过风筛棚',[-583,-2881.5],[-576,-2881.5],[-576,-2878],
  ['pass',-576,-2874,2],[-576,-2868],[-577,-2849],[-577,-2843],['sieve',-570,-2844.2,3],
  [-577,-2835],['ticket',-578,-2829,2],[-578,-2824],
  ['cell',-578,-2818,2])
court('sleep','夹巷脚店·穿过担廊登歇担楼',[-578,-2824],[-581,-2824],
  [-585,-2823],[-585,-2816],[-585,-2809],
  ['pass',-585,-2804,2],[-585,-2799],['inn',-585,-2794,2])
wall([-611,-2870],[-600,-2870])
wall([-602.6,-2879],[-602.6,-2872])

// The middle bend has two street mouths. Keep the aisle open east to west.
court('carry','东纤道·担夫穿廊看边仓',[-682,-3746],[-678,-3746],
  ['pass',-674,-3745,3],[-668,-3745],[-662,-3746],
  ['ticket',-656,-3746,3],[-650,-3746],[-636,-3746],['cell',-636,-3752],
  [-626,-3746],['bid',-626,-3752],[-615,-3746],['bulk',-615,-3752],
  [-615,-3744],['mat',-613.7,-3740,2],[-615,-3746],[-605,-3746],['cell',-605,-3752])
court('quay','北湾里巷·支粮登台望仓',[-605,-3746],[-598,-3746],
  [-591,-3746],['meal',-591,-3740,2],[-578,-3746],['rest',-578,-3752],
  ['watch',-578,-3740,2],[-578,-3734],['pass',-578,-3729,2],[-578,-3725],
  ['cell',-578,-3720,2])
court('east','东巷·苫席与筛粮棚',[-533,-3745],[-536,-3745],
  [-543,-3745],['mat',-541.8,-3749],['sieve',-541.8,-3742,2],
  [-550,-3745],['pass',-554,-3745,1],[-559,-3745],[-567,-3745],
  ['bid',-567,-3751],['sew',-566,-3741,2],[-578,-3746])
wall([-640,-3756],[-607,-3756])
wall([-600,-3740],[-600,-3744])
wall([-584,-3734],[-584,-3719])

// Northern bend. Freight turns south behind the receiving hall. Garments
// move east via the bolt hall and the saddling room.
court('north','北纤道·穿筹门到分廒大库',[-635.5,-4465],[-631.5,-4465],
  [-627,-4465],['sieve',-628.2,-4471],[-608,-4465],['bid',-608,-4471],
  ['cell',-608,-4459,2],[-598,-4465],[-589,-4465],[-573,-4466],
  ['ticket',-573,-4472],[-573,-4476],[-573,-4466],['watch',-573,-4459,2],
  [-573,-4454],[-577,-4452],['bulk',-577,-4447,2])
court('coats','仓后衣作·进料裁衣与装驮',[-573,-4466],[-566,-4466],
  [-562,-4466],['bolt',-562,-4472],[-562,-4476.14],[-562,-4466],
  [-551,-4466],['cut',-551,-4472],[-541,-4466],['coat',-541,-4472],
  [-532,-4466],['boot',-530.8,-4472],[-524,-4466],[-513,-4466],['pack',-513,-4472])
wall([-577,-4477],[-544,-4477])
wall([-580,-4460],[-580,-4454])

// 新酸枣门驿路. Offset the turn at the old stoop before entering the yard.
court('road','新酸枣门驿路·领料入军衣坊',[-392,-3887],[-384,-3887],
  [-377,-3888],[-369.33,-3888],['sew',-370.5,-3895],[-352,-3888],
  ['pass',-352,-3884,2],[-352,-3880],[-352,-3888],
  [-335,-3888.5],[-328,-3889],['issue',-328,-3894],[-328,-3897.5],
  [-328,-3889],[-316,-3889],['bolt',-316,-3896],[-316,-3901],[-316,-3889])
court('tailor','衣坊内院·缝袄打履到歇担楼',[-316,-3889],[-311,-3889],
  [-306,-3889],['cut',-306,-3896],['boot',-307.17,-3886,2],
  [-296,-3889.42],['coat',-296,-3896],['sew',-294.83,-3886,2],
  [-285,-3889.42],['inn',-285,-3896],['mat',-286.3,-3885.68,2])
wall([-310,-3902],[-280,-3902])
wall([-301,-3901],[-301,-3892])

court('lane','驿东巷·军履铺到衣料交引楼',[-240,-3745],[-245,-3745],
  [-254,-3745],[-263,-3745],['coat',-263,-3751],['boot',-264.17,-3740,2],
  [-273,-3745],['cut',-273,-3751],['meal',-273,-3740,2],
  [-284,-3745],['bolt',-284,-3751],[-284,-3756],[-284,-3745],
  ['rest',-284,-3740,2],[-295,-3745],['pack',-295,-3751])
court('repair','西夹道·改衣领袄与歇脚',[-295,-3745],[-301.83,-3746],
  ['sew',-303,-3751],[-310,-3747],[-320,-3747],['boot',-318.83,-3750],
  ['mat',-318.7,-3743,2],[-330,-3747],['issue',-330,-3743,2],[-330,-3740],
  [-330,-3747],[-341,-3747],['cell',-341,-3752],['inn',-341,-3741,2],
  [-352,-3747],['pack',-352,-3752])
wall([-289,-3735],[-269,-3735])
wall([-348,-3744],[-348,-3741])
export function supplyWardDaylight(field){
  for(const l of supplyWardLots){
    const [c,s]=facing(l)
    for(const sign of [1,-1]){
      const row=sign>0?l.front:l.rear
      for(let i=0;i<row.length;i++){
        if(!'DCR'.includes(row[i]))continue
        const u=(l.posts[i]+l.posts[i+1])/2
        field.opening(...supplyPoint(l,u,sign*l.d/2),sign*c,sign*s,
          l.posts[i+1]-l.posts[i]-.28,-l.w/2-sign*u,l.w/2-sign*u)
      }
    }
  }
}

const cells=new Map()
function reserve(x,z,w,d){
  for(let i=Math.floor((x-w)/32);i<=Math.floor((x+w)/32);i++)
    for(let j=Math.floor((z-d)/32);j<=Math.floor((z+d)/32);j++){
      const key=i*1024+j
      if(!cells.has(key))cells.set(key,[])
      cells.get(key).push([x,z,w,d])
    }
}
for(const {x,z,side,roof:{hw,hd}} of supplyWardLots)
  reserve(x,z,(side%2?hd:hw)+.21,(side%2?hw:hd)+.21)
for(const [x,z,a,b,width=.64] of [...supplyWardPaths,...supplyWardWalls]){
  const n=Math.ceil(Math.hypot(a-x,b-z)/2),r=width/2+.18
  for(let i=0;i<n;i++)reserve(x+(a-x)*(i+.5)/n,z+(b-z)*(i+.5)/n,Math.abs(x-a)/(2*n)+r,Math.abs(z-b)/(2*n)+r)
}
export function supplyWardClearing(x,z){
  return cells.get(Math.floor(x/32)*1024+Math.floor(z/32))?.some(([a,b,w,d])=>
    Math.abs(x-a)<w&&Math.abs(z-b)<d)??false
}
