import {facing} from './bearing.js'
import {rainbowSouthLots} from './rainbowSouthPlan.js'
import {waterGateWardLots,waterGateWardPaths} from './waterGateWardPlan.js'
import {walk,courtWalk,towExchangePoint} from './towExchangeVisits.js'

export {towExchangePoint}
export const towExchangeLots=[],towExchangeWalls=[],towExchangePaths=[],towExchangeWalks=[]

// These are the original local frames, including the original cache keys.
// In particular do not carry a river parcel's bearing into a new street.
const frames=new Map()
for(const l of [...rainbowSouthLots,...waterGateWardLots]){
  const {prototype,use,name,w,d,h,rise,front,rear,through,levels,over,pitch,roof,rooms,deck}=l
  const gate=prototype.startsWith('water-gate/')
  frames.set(gate?'gate-'+use:use,{prototype,use,name,w,d,h,rise,front,rear,through,levels,
    over,pitch,roof,rooms,deck,gate,freight:gate||l.freight})
}
frames.set('cross',{
  use:'cross',prototype:'tow-exchange/cross',name:'双梯分茶阁',
  w:18,d:12,h:11.7,rise:4.25,levels:3,over:1.4,front:'WODOW',rear:'BWDWB',
  pitch:3.6,through:true,deck:[.16,3.76,7.36],rooms:[['cups','pot'],['tea'],['tea']],
  roof:{hw:10.4,hd:7.4,eave:11.7,rise:4.25,hip:.86,wing:.87,sweep:.45,tint:0x485f63}
})

function line(width,...points){
  for(let i=1;i<points.length;i++){
    const edge=[...points[i-1],...points[i]]
    if(edge[0]===edge[2]&&edge[1]===edge[3])continue
    edge.id='tow-exchange/'+(width?'path/':'wall/')+edge.join('/')
    if(width)edge.push(width)
    const list=width?towExchangePaths:towExchangeWalls
    list.push(edge)
  }
}
const wall=(...points)=>line(0,...points)

// Old south towpath mitres are the junctions. Trim the new paving to
// the verge, but take walkers and horses all the way onto the old track.
function bank(x){
  const [a,b,c,d]=waterGateWardPaths.find(([a,b,c,d])=>a<x&&x<c&&b>500&&d>500&&c-a>20)
  return [x,b+(d-b)*(x-a)/(c-a)]
}
const west=[bank(3420),[3420,550],[3431,561],[3478,561],[3485,580],[3496,590],
  [3555,590],[3566,579],[3566,571],[3596,571],[3606,580],[3659,580]]
const east=[[3659,580],[3783,580],[3798,565],[3798,556],[3897,556]]
export const towExchangeRoad=[...west,...east.slice(1)]
line(3.8,[3420,west[0][1]+2.9],...west.slice(1),...east.slice(1,-1),[3895.2,556])
towExchangeWalks.push(walk('gate','出东水门南堤绕交牌巷至分茶阁',west),
  walk('road','从分茶阁挑担过麻场后巷入虹市旅舍',east))

// Lay out one range against each lane. Secondary lanes start at the
// through-bays and return to the street past the end of the range.
function yard(site,name,lanes,exit,...ranges){
  const rows=ranges.map((pins,i)=>pins.map(([key,x,z])=>{
    const side=z>lanes[i]?2:0,dir=side?-1:1
    const l={...frames.get(key),site,id:'tow-exchange/'+site+'/'+key,x,z,side,yaw:side*Math.PI/2}
    towExchangeLots.push(l)
    const width=Math.min(2.5,l.pitch-.84),lip=l.d/2+.26
    line(width,[x,lanes[i]],[x,z+dir*lip])
    if(l.through)line(width,[x,z-dir*lip],[x,lanes[i+1]])
    return l
  }))
  for(let i=1;i<lanes.length;i++){
    const xs=[exit,...rows[i-1].filter(l=>l.through).map(l=>l.x),...(rows[i]??[]).map(l=>l.x)]
    if(site!=='landing')line(2.8,[Math.min(...xs),lanes[i]],[Math.max(...xs),lanes[i]])
  }
  line(2.7,[exit,lanes[0]],[exit,lanes.at(-1)])
  towExchangeWalks.push(courtWalk(site,name,lanes,rows,exit))
}

// The upstream cut skirts the old gate wall. Leave the gap north of
// the signal room unbuilt for the sightline down to the embankment.
yard('relay','换搭膊穿歇担廊到脚客卧房',[561,579],3473,
  [['gate-pole',3436,569],['gate-belts',3452,568],['gate-mend',3465,568]],
  [['gate-sleep',3436,586.4],['rest',3452,587.3],['gate-wash',3466,585.8]])
yard('flags','沿旗亭巷登宿渡楼',[561],3475,
  [['gate-signal',3436,552],['night',3452,552.4],['gate-meal',3468,553.4]])
wall([3427,593.8],[3474,593.8],[3474,583])
line(2.8,[3425,555],[3425,579],[3436,579])

// The two orchard crowns around the old shift houses leave a short
// dogleg for riders. The storage court lies entirely beyond the bend.
yard('packs','卸瓮复秤过吊包楼看寄货',[590,608],3551,
  [['gate-cradle',3503.8,598],['rain',3520.4,599.2],['gate-scale',3538,598.2]],
  [['gate-crib',3505,615.7],['gate-clerk',3522,616.5],['gate-oil',3539,615.2]])
yard('tally','进领筹棚在麻包间点货',[590],3551,
  [['tag',3502,582.4],['gate-sack',3514,582.4],['gate-rack',3527,583.3]])
wall([3496,622],[3511,622])
wall([3531,622],[3548,622],[3548,612])

yard('supper','过姜汤棚穿食肆院汲水',[580,598],3625,
  [['gate-rice',3599,588.7],['well',3615,588]],
  [['gate-tea',3601,604.8],['cake',3614,604.2]])
line(3,[3599,580],[3606,580])
wall([3594,610],[3622,610])
yard('bend','双梯登分茶阁北望汴河',[580,602],3653,
  [['cross',3638,591]],
  [['bowl',3636,608.8],['gate-water',3649,608.8]])
wall([3629,614],[3657,614])
yard('rain','循雨廊入邸楼寄放行李',[580,599],3694,
  [['guest',3664,589.5],['shed',3683,588.3],['basket',3685,573.2]],
  [['mat',3661,605.5],['quilt',3674,605.5]])
wall([3656,611],[3680,611])
yard('landing','循茶烟上楼看转弯的河面',[566,580],3659,
  [['tea',3670,572.7]])
line(2.3,[3659,564],[3659,566],[3670,566])
towExchangeWalks.push(walk('cut','沿南堤由柳湾下茶巷至雨廊',[
  [3628,563.3],[3660,562.1],[3659,566],[3659,580],[3683,580],[3683,599],[3694,599],[3694,580]
]))

// Behind the hemp merchants: an open unloading yard, a second covered
// weighing lane, then a dry upper store. Keep both ends of the yard open.
yard('hemp','穿晒帛楼入缀肩垫作',[580,597],3729.5,
  [['loom',3720,588.5],['brush',3705,587]],
  [['gate-mend',3725,603]])
yard('bales','从麻场后街过束包廊上栈楼',[580,598],3751,
  [['bind',3739,588],['gate-pulley',3760,587.7],['gate-eye',3774,587.3]],
  [['store',3740,606.4],['gate-crib',3759,605.7],['seal',3774,605]])
yard('tools','沿拣麻行背街看修钩和编席',[580],3780,
  [['gate-hook',3740,574.1],['gate-cloth',3756,571.6],['straw',3772,572.7]])
wall([3732,613],[3752,613])
wall([3769,612],[3784,612])
line(2.8,[3774,598],[3783,598],[3783,580])
line(2.8,[3729.5,597],[3739,598])

// Branches around the willow. The northern lane is the front door of
// the tea tower, the southern door leads straight into the inn street.
line(3.1,[3798,556],[3798,536],[3831,536])
line(2.8,[3798,536],[3798,529.3])
yard('tea','入听桨楼循酒廊朝南出巷',[536,553],3831,
  [['tea',3807.8,544.6],['brew',3823,544]])
line(2.8,[3831,553],[3831,556])
line(2.9,[3855,556],[3855,527],[3886,527])
line(2.75,[3855,527],[3855,526])
yard('water','登双梯阁听舟过苫布行',[527,549],3886,
  [['cross',3871,538]])
line(2.75,[3886,549],[3886,556])
line(2.75,[3871,549],[3871,556])
towExchangeWalks.push(walk('link','从虹市旅舍循分茶阁西绕柳荫回南堤',[
  [3897,556],[3871,556],[3871,527],[3855,527],bank(3855),[3843,525.2],[3823,527.1],
  bank(3798),[3798,536],[3798,556],[3798,565],[3783,580]
]))
yard('inn','入脚店过汤院到铺被房',[556,575,592],3850,
  [['guest',3813,565.6],['shoe',3829,563],['gate-tea',3841,563.4]],
  [['wash',3814,582.5],['bath',3830,581.7],['stove',3842,582.1]],
  [['quilt',3813,598.9],['bunk',3828.1,600.8],['gate-clock',3843.7,599]])
yard('night','夜行灯下穿歌楼宿枕河客舍',[556,575],3886,
  [['music',3862,565.2],['lamp',3877,562.8]],
  [['gate-pillow',3862,583.7],['mat',3878,582.7]])
wall([3806,607],[3848,607])
wall([3855,591],[3886,591])
line(2.65,[3850,575],[3862,575])

export function towExchangeDaylight(field){
  for(const l of towExchangeLots){
    const [c,s]=facing(l)
    for(const t of l.through?[1,-1]:[1])
      field.opening(...towExchangePoint(l,0,t*l.d/2),c*t,s*t,l.pitch-.42,-l.w/2,l.w/2)
  }
}

// Only grass/crop masking, never alter the existing parcel or tree seeds.
const cells=new Map()
function protect(x,z,w,d,c=1,s=0){
  const r=Math.abs(w*c)+Math.abs(d*s)
  for(let i=Math.floor((x-r)/24);i<=Math.floor((x+r)/24);i++){
    if(!cells.has(i))cells.set(i,[])
    cells.get(i).push({x,z,w,d,c,s})
  }
}
for(const l of towExchangeLots)protect(l.x,l.z,l.roof.hw+.46,l.roof.hd+.46,...facing(l))
for(const [x,z,a,b,w=.7] of [...towExchangePaths,...towExchangeWalls]){
  const length=Math.hypot(a-x,b-z)
  protect((x+a)/2,(z+b)/2,length/2+.48,w/2+.42,(a-x)/length,(z-b)/length)
}
export function towExchangeClearing(x,z){
  if(x<3300||x>4360||z<480||z>840)return false
  const local=cells.get(Math.floor(x/24))
  if(local)for(const o of local){
    const u=x-o.x,v=z-o.z
    if(Math.abs(u*o.c-v*o.s)<o.w&&Math.abs(v*o.c+u*o.s)<o.d)return true
  }
  return false
}
