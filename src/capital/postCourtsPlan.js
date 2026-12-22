import {facing} from './bearing.js'

// Fictional relay station and service alleys off the existing Fengqiu road.
// Depth points towards the main door. All dimensions here are full spans.
export const postCourtsTypes={}
for(const [use,name,w,d,width,h,rise,hip,wing,over,levels=1] of [
  ['gate','双旌驿门',7.4,3.9,4.1,5.32,2.21,.7,.65,.94],
  ['stable','分栏通马厩',11.6,8.6,4.6,4.53,2.42,0,0,.79],
  ['hitch','解鞍饮马棚',10.2,5.4,4.2,4.03,1.64,.36,.26,.72],
  ['link','候骑连廊',11.4,3.2,3.6,3.72,1.32,.6,.26,.73],
  ['office','北城官驿楼',17.2,9.4,4,10.98,3.82,.84,.94,1.31,3],
  ['lodging','值宿楼',11,8.6,2.7,7.49,2.8,.46,.53,.86,2],
  ['dispatch','勘合房',8.2,5.2,2.48,4.45,2.17,.78,.39,.81],
  ['fodder','草料栈',9.8,5.8,3.3,4.62,2.11,0,0,.74],
  ['kitchen','驿厨',7.8,4.9,2.4,4.21,1.73,.23,.21,.76],
  ['saddle','鞍鞯作',7.2,4,2.28,3.76,1.7,0,0,.68],
  ['quiver','箭箙铺',6,3.8,2.1,3.6,1.47,.42,.19,.64],
  ['tea','候更茶屋',8.6,4.4,2.6,3.96,1.98,.82,.53,.74]
]){
  const open=['stable','hitch','link'].includes(use),ride=open||use==='gate'
  postCourtsTypes[use]={use,name,w,d,width,h,rise,hip,wing,over,levels,open,ride}
}
export const postCourtsLots=[],postCourtsPaths=[],postCourtsWalls=[]
const rooms=new Map()
function lot(key,use,x,z,side){
  const l={...postCourtsTypes[use],id:'post-courts/'+key,x,z,side}
  postCourtsLots.push(l)
  rooms.set(key,l)
}
function line(width,points){
  const lines=width?postCourtsPaths:postCourtsWalls
  for(let i=1;i<points.length;i++){
    const a=[...points[i-1],...points[i]]
    a.id='post-courts/'+(width?'path/':'wall/')+a.join('/')
    if(width)a.push(width)
    lines.push(a)
  }
}
const way=(w,...p)=>line(w,p)
const wall=(...p)=>line(0,p)

// The old alley bends at (499,-3744). Deflect the two horse lanes around
// the old tree, then open out into a formation ground before the high hall.
lot('yard/east','gate',490.7,-3747.4,1)
lot('yard/stalls','stable',472.7,-3745.2,1)
lot('yard/wash','hitch',459.5,-3741.8,1)
lot('yard/hall','office',432.8,-3736.25,1)
lot('yard/south','link',446.8,-3727.8,2)
lot('yard/return','link',431.3,-3717.5,1)
way(2.9,[495.7,-3746.6],[493,-3747.4])
way(3.5,[488.45,-3747.4],[483,-3747.4],[477.35,-3745.2])
way(2.8,[468.05,-3745.2],[463.4,-3741.8],[462.55,-3741.8])
way(3.6,[456.45,-3741.8],[451,-3741.8],[446.8,-3736.25])
way(9.8,[440,-3736.25],[454.5,-3736.25])
way(3.8,[437.8,-3736.25],[440,-3736.25])
way(2.8,[446.8,-3731.35],[446.8,-3729.7])
way(2.1,[440.8,-3727.8],[439.4,-3727.8],[439.4,-3725.7],[431.3,-3725.7],[431.3,-3723.5])
wall([486.9,-3751.8],[480,-3751.8])
wall([465.35,-3738.5],[465.35,-3725.1],[454.3,-3725.1])
wall([454.4,-3747.1],[444.1,-3747.1])
wall([427.1,-3724.6],[427.1,-3709.4])
wall([435,-3722],[435,-3712])

// The two narrow arms occupy the old seams between deep plots. Keep the
// through lane across the north wing and the rear of the inn unobstructed.
lot('north/check','dispatch',438.1,-3753.5,0)
lot('north/bunks','lodging',431.55,-3771.2,0)
lot('north/straw','fodder',414.88,-3752.5,3)
lot('north/cook','kitchen',405.4,-3771.5,0)
lot('north/arrows','quiver',416.4,-3762.5,1)
lot('north/tea','tea',433.4,-3786.8,0)
lot('north/record','dispatch',431.68,-3797.6,1)
way(2.4,[441.5,-3741.15],[441.5,-3748.5],[438.1,-3748.5],[438.1,-3750.1])
way(2.2,[438.1,-3756.9],[438.1,-3761.7],[431.55,-3761.7],[431.55,-3766.6])
way(1.8,[431.55,-3775.8],[431.55,-3781.1],[433.4,-3781.1],[433.4,-3784.3])
way(1.05,[433.4,-3789.3],[433.4,-3791.5],[435.27,-3791.5],[435.27,-3797.6],[434.7,-3797.6])
way(2.2,[431.55,-3761.7],[421.3,-3761.7],[421.3,-3762.5],[418.91,-3762.5])
way(1.6,[414.2,-3762.5],[411.1,-3762.5],[411.1,-3767],[405.4,-3767],[405.4,-3768.75])
way(1.32,[411.1,-3762.5],[411.1,-3758.6],[410.85,-3758.6],[410.85,-3752.5],[411.4,-3752.5])
wall([443.7,-3749.3],[443.7,-3753.2])
wall([427.4,-3783.2],[427.4,-3790.4])
wall([419.3,-3757.4],[419.3,-3748.8])
lot('south/desk','dispatch',432,-3704.2,2)
lot('south/rest','lodging',433.4,-3687.2,2)
lot('south/strings','quiver',432.4,-3673.6,2)
lot('south/tea','tea',433.6,-3663.6,2)
way(2,[431.3,-3711.5],[431.3,-3709],[432,-3709],[432,-3707.1])
way(2,[432,-3701.3],[432,-3694.2],[433.4,-3694.2],[433.4,-3691.8])
way(1.7,[433.4,-3682.6],[433.4,-3678.6],[432.4,-3678.6],[432.4,-3675.8])
way(1.7,[432.4,-3671.4],[432.4,-3669],[433.6,-3669],[433.6,-3666.1])
wall([425.1,-3705],[425.1,-3696.2])
wall([440,-3666.9],[440,-3661.4])

// Short cuts on either side of the untouched pair of camp gates. Only
// extend the paving up to the road edge, never over the old carriageway.
lot('west/tea','tea',309.7,-4172.6,2)
lot('west/quiver','quiver',296,-4174.1,2)
lot('west/saddle','saddle',282.2,-4169.1,2)
way(1.65,[363.8,-4178],[333.5,-4178.5],[309.7,-4178.5],[296,-4178])
way(1.6,[309.7,-4178.5],[309.7,-4175.1])
way(1.55,[296,-4178],[296,-4176.3])
way(1.15,[296,-4178],[292.02,-4177.8],[292.02,-4172.45],[282.2,-4172.45],[282.2,-4171.4])
wall([300.5,-4175.5],[300.5,-4170.2])
lot('turn/bows','quiver',322.6,-4315.3,0)
lot('turn/desk','dispatch',335.9,-4327.6,0)
way(1.42,[365.5,-4321],[335.9,-4321],[335.9,-4324.7])
way(1.6,[335.9,-4321],[335.9,-4315.3],[326.8,-4315.3])
wall([330.48,-4331.5],[330.48,-4324.3])

lot('east/strap','saddle',407.5,-4324.9,0)
lot('east/tea','tea',428.75,-4311.6,2)
lot('east/door','gate',430.9,-4300.5,2)
lot('east/bows','quiver',414.9,-4292.5,2)
lot('east/hitch','hitch',429.6,-4278.77,2)
lot('east/stay','lodging',438.2,-4265.8,2)
lot('east/feed','fodder',406.45,-4263.4,2)
lot('east/check','dispatch',395.7,-4262.38,1)
way(1.48,[377,-4319.9],[389.8,-4319.9],[392,-4319.1],[398.7,-4319.1],[402,-4317.2],[407.5,-4317.2],[407.5,-4322.6])
way(1.8,[407.5,-4317.2],[428.75,-4317.2],[428.75,-4313.9])
way(2,[428.75,-4309.1],[428.75,-4306],[430.9,-4306],[430.9,-4302.8])
way(1.54,[430.9,-4298.2],[430.9,-4294.5],[420.6,-4294.5],[420.6,-4292.5],[418.4,-4292.5])
way(1.1,[420.6,-4292.5],[420.6,-4284],[422.8,-4284],[422.8,-4282.45],[429.6,-4282.45])
way(2,[429.6,-4276.1],[429.6,-4273],[438.2,-4273],[438.2,-4270.4])
way(1.68,[429.6,-4273],[406.45,-4273],[406.45,-4266.6])
way(1.52,[406.45,-4260.2],[406.45,-4259.4],[400.4,-4259.4],[400.4,-4262.38],[398.6,-4262.38])
wall([424.9,-4306.2],[424.9,-4296])
wall([445.7,-4268.7],[445.7,-4260.4])

export function postCourtsDaylight(field){
  for(const l of postCourtsLots){
    const {x,z,w,d,width,open}=l,[c,s]=facing(l)
    for(const k of [-1,1]){
      field.opening(x+k*s*d/2,z+k*c*d/2,k*c,k*s,width,-w/2,w/2)
      if(open||l.use==='quiver')field.opening(x+k*c*w/2,z-k*s*w/2,-k*s,k*c,d-.32,-d/2,d/2)
    }
  }
}
const pads=postCourtsLots.map(({x,z,w,d,side,over})=>
  [x,z,(side%2?d:w)/2+over+.25,(side%2?w:d)/2+over+.25])
const strips=[...postCourtsPaths,...postCourtsWalls].map(([x,z,u,v,width=.6])=>{
  const a=u-x,b=v-z
  return {x,z,a,b,r2:(width/2+.36)**2,inv:1/(a*a+b*b)}
})
export function postCourtsClearing(x,z){
  if(x<275||x>502||z< -4335||z> -3655||z> -4160&&z< -3806)return false
  if(pads.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d))return true
  return strips.some(o=>{
    const u=x-o.x,v=z-o.z,t=Math.min(1,Math.max(0,(u*o.a+v*o.b)*o.inv))
    return (u-o.a*t)**2+(v-o.b*t)**2<o.r2
  })
}

// Floors and guides share the stair centres. Both landings lead back to
// the middle of the building, clear of the next flight and of its rail.
export const postFloor=.14,postRise=3.4
export const stairX=l=>l.w/2-1.55
function visit(key,through=false){
  const l=rooms.get(key),[c,s]=facing(l),v=l.d/2+.76
  const out=[[0,v],[0,0]]
  if(l.levels>1){
    const x=stairX(l),a=l.d/2-.86
    const ascent=[[0,a],[x,a],[x,-a],[0,-a],[0,0]]
    if(l.levels===3)ascent.push([0,-a],[-x,-a],[-x,a],[0,a],[0,0])
    out.push(...ascent,...ascent.slice(0,-1).reverse(),[0,0])
  }
  out.push([0,through?-v:v])
  return out.map(([u,v])=>[l.x+c*u+s*v,l.z-s*u+c*v])
}
function tour(key,name,points){
  const path=[]
  for(let i=0;i<points.length;i++){
    const [x,z]=points[i],[u,v]=points[i+1]??points[i-1]
    const room=postCourtsLots.find(l=>l.x===x&&l.z===z)
    const n=i===points.length-1?1:Math.ceil(Math.hypot(x-u,z-v)/16)
    for(let j=0;j<n;j++){
      if(!j&&room){
        const [c,s]=facing(room)
        path.push([x,z,x-3*c,z+3*s,room.ride?.12:-.14,0,.65])
      }else path.push([x+(u-x)*j/n,z+(v-z)*j/n,u,v,.07])
    }
  }
  return {id:'post-courts/walk/'+key,name,path}
}
const across=key=>visit(key,true)
export const postCourtsRide=[
  [499,-3744],[495.7,-3746.6],[493,-3747.4],[490.7,-3747.4],[483,-3747.4],
  [477.35,-3745.2],[472.7,-3745.2],[468.05,-3745.2],[462.55,-3741.8],
  [459.5,-3741.8],[451,-3741.8],[446.8,-3736.25],[442,-3736.25]
]
export const postCourtsWalks=[
  tour('hall','循东巷穿马厩过列骑场登官驿楼',[
    ...postCourtsRide,...visit('yard/hall'),[446.8,-3736.25],[446.8,-3727.8],
    [439.4,-3727.8],[439.4,-3725.7],[431.3,-3725.7],[431.3,-3717.5],[431.3,-3709]
  ]),
  tour('night','南廊验契宿值房过更茶屋',[
    [431.3,-3709],[432,-3709],...across('south/desk'),[432,-3694.2],[433.4,-3694.2],
    ...across('south/rest'),[433.4,-3678.6],[432.4,-3678.6],...across('south/strings'),
    [432.4,-3669],[433.6,-3669],...visit('south/tea'),[433.6,-3669]
  ]),
  tour('north','列骑场入北翼登值宿楼送牒',[
    [446.8,-3736.25],[441.5,-3736.25],[441.5,-3748.5],[438.1,-3748.5],
    ...across('north/check'),[438.1,-3761.7],[431.55,-3761.7],...across('north/bunks'),
    [431.55,-3781.1],[433.4,-3781.1],...across('north/tea'),[433.4,-3791.5],
    [435.27,-3791.5],[435.27,-3797.6],...visit('north/record'),[435.27,-3791.5]
  ]),
  tour('stores','北翼支巷访箭箙作取粮草',[
    [431.55,-3761.7],[421.3,-3761.7],[421.3,-3762.5],...across('north/arrows'),
    [411.1,-3762.5],[411.1,-3767],[405.4,-3767],...visit('north/cook'),
    [405.4,-3767],[411.1,-3767],[411.1,-3758.6],[410.85,-3752.5],...visit('north/straw')
  ]),
  tour('west','封丘大街过两营访西巷鞍作',[
    [370,-4225],[370,-4211],[369,-4178],[363.8,-4178],[333.5,-4178.5],
    [309.7,-4178.5],...visit('west/tea'),[309.7,-4178.5],[296,-4178],...visit('west/quiver'),
    [296,-4178],[292.02,-4177.8],[292.02,-4172.45],[282.2,-4172.45],...visit('west/saddle'),[282.2,-4172.45]
  ]),
  tour('east','北横巷过更门折入东营外街',[
    [326.8,-4315.3],[322.6,-4315.3],[335.9,-4315.3],[335.9,-4321],...visit('turn/desk'),
    [335.9,-4321],[365.5,-4321],[371,-4321],[377,-4319.9],[389.8,-4319.9],
    [392,-4319.1],[398.7,-4319.1],[402,-4317.2],[407.5,-4317.2],...visit('east/strap'),
    [407.5,-4317.2],[428.75,-4317.2],...across('east/tea'),[428.75,-4306],
    [430.9,-4306],...across('east/door'),[430.9,-4294.5],[420.6,-4294.5],
    [420.6,-4292.5],[414.9,-4292.5],[420.6,-4292.5]
  ]),
  tour('shift','入饮马棚登东值楼巡草料栈',[
    [420.6,-4292.5],[420.6,-4284],[422.8,-4284],[422.8,-4282.45],[429.6,-4282.45],
    ...across('east/hitch'),[429.6,-4273],[438.2,-4273],...visit('east/stay'),[438.2,-4273],
    [406.45,-4273],...across('east/feed'),[406.45,-4259.4],[400.4,-4259.4],
    [400.4,-4262.38],...visit('east/check'),[400.4,-4262.38]
  ])
]
