import {facing} from './bearing.js'
import {lakeHamletLots,lakeHamletPaths,lakeHamletWalks} from './lakeHamletPlan.js'

const rooms=new Map(lakeHamletLots.map(l=>[l.id,l]))

// In kit coordinates +Z opens onto the yard. Watch the working end of
// the tool from the central aisle, never walk up to the gaze target.
function interior(path,lot,side){
  const [c,s]=facing(lot)
  function pose(u,v,a,b,pitch,wait=0){
    path.push([lot.x+c*u+s*v,lot.z-s*u+c*v,lot.x+c*a+s*b,lot.z-s*a+c*b,pitch,0,wait])
  }
  switch(lot.use){
    case 'pound':
      pose(0,0,3.84*side,1.49,-.19,1.3)
      break
    case 'net':
      pose(0,0,4.03*side,.68*side,-.07,1.12)
      break
    case 'fry':
      pose(.68*side,.64,3.62*side,1.96,-.29,1.4)
      break
    case 'range':
      pose(0,.14,-1.87,-.65,-.24,1.12)
      break
    case 'loom':
      pose(0,.22,2.42*side,-.46,-.13,1.22)
      break
    case 'hall':
      pose(.52,0,3.65,.21,-.22,1.15)
      break
    case 'loft':
      // Turn at both landings. Come out through the open centre bay
      // upstairs for a view across the lane, then circle back to the stair.
      pose(0,0,-5.7,0,0)
      pose(-5.7,0,-5.7,-2.46,-.04)
      pose(-5.7,-2.46,1.5,-2.46,.24)
      pose(1.5,-2.46,3,-2.46,.41)
      pose(.1,2,0,17,-.23,1.65)
      pose(1.5,1,3.8,1.25,-.08)
      pose(1.5,-2.46,1.5,-3.8,-.17)
      pose(-5.7,-2.46,-7.2,-2.46,-.45)
      pose(-5.7,0,-5.7,2,-.12)
      pose(0,0,5.04,.21,-.15,1.05)
  }
}

function guide(name,plan){
  const path=[]
  function lane(x,z,a,b,pitch=.06,wait=0){
    const previous=path.at(-1)
    if(previous&&previous[0]===x&&previous[1]===z&&previous[2]===undefined)path.pop()
    path.push([x,z,a,b,pitch,0,wait])
  }
  function cross(address,side=1){
    interior(path,rooms.get('lake-hamlet/'+address),side)
  }
  function visit(address,side=1){
    const lot=rooms.get('lake-hamlet/'+address)
    const [u,v]=lot.entry
    const [,,x,z]=lakeHamletPaths.find(([a,b])=>a===u&&b===v)
    const last=path.at(-1)
    if(last[0]!==x||last[1]!==z)lane(x,z,lot.x,lot.z,lot.levels===2?.17:.07)
    lane(u,v,lot.x,lot.z,.03)
    interior(path,lot,side)
    const [c,s]=facing(lot)
    const offset=lot.use==='range'?-1.45:0
    lane(u,v,x+c*offset,z-s*offset,.02)
    lane(x,z)
  }
  plan(lane,visit,cross)
  // When opposite doorways line up to within a lane width, look
  // straight across at the far doorway instead of panning down the road.
  for(const [i,p] of path.entries())if(p[2]===undefined){
    const [x,z,a,b]=path[i+1]
    const across=Math.hypot(x-p[0],z-p[1])<=3
    p[2]=across?a:x
    p[3]=across?b:z
  }
  return {name,path}
}

// Keep the original three long walks once. From the end of the moat
// walk follow the new guides in sequence, branching at the rice fields
// (2826,3440) for the eastern farms or the southern lakeshore.
export const hamletVisits=[
  ...lakeHamletWalks,
  guide('折巷稻院穿碓棚回村',(lane,visit,cross)=>{
    lane(2686,3187,2686,3128,.13)
    visit('hook/mat',-1)
    visit('hook/home')
    visit('hook/sleep')
    visit('hook/east')
    visit('hook/stove')
    lane(2686,3187,2704,3187)
    cross('hook/entry',-1)
    lane(2732,3187,2718,3176)
  }),
  guide('濠头登楼到双埂舂米',(lane,visit,cross)=>{
    lane(2732,3187,2718,3176)
    visit('head/weaver',-1)
    visit('head/stove')
    visit('head/upper')
    lane(2732,3187,2747,3203)
    lane(2747,3203,2750,3246)
    lane(2750,3246,2778,3274)
    lane(2778,3274,2778,3290,.13)
    cross('fork/granary',-1)
    visit('fork/stove')
    lane(2778,3304,2793,3304,.07,.8)
  }),
  guide('双埂登楼看晒场与鱼槽',(lane,visit)=>{
    lane(2778,3304,2793,3304)
    visit('fork/family')
    visit('fork/weaver')
    lane(2778,3331,2763,3318,.17)
    visit('fork/north')
    visit('fork/sleep')
    visit('fork/vat',-1)
    visit('fork/south')
    lane(2778,3331,2770,3360)
  }),
  guide('桑曲两厢织作与晒网',(lane,visit)=>{
    lane(2778,3331,2770,3360)
    lane(2770,3360,2782,3368)
    visit('bend/silk')
    visit('bend/upper')
    visit('bend/hemp',-1)
    visit('bend/kitchen')
    visit('bend/brood')
    visit('bend/rack',-1)
    lane(2794,3427,2826,3440)
    lane(2826,3440,2866,3424,.08,.75)
  }),
  guide('横塘晒网穿碓棚上寝楼',(lane,visit,cross)=>{
    lane(2826,3440,2866,3424)
    lane(2866,3424,2874,3411)
    visit('east/west')
    visit('east/shade')
    visit('east/basket',-1)
    cross('east/mill',-1)
    visit('east/loft')
    visit('east/cook')
    lane(2940,3424,2980,3400)
  }),
  guide('东庄看分苗访堂灶',(lane,visit)=>{
    lane(2940,3424,2980,3400)
    lane(2960,3412,2980,3400)
    lane(2980,3400,3038,3385)
    lane(3004,3398,3036,3412)
    lane(3029,3396,3036,3412)
    visit('old/pond')
    visit('old/net',-1)
    visit('old/family')
    visit('old/stove')
    lane(3079.18,3396,3079.18,3383)
    lane(3079.18,3383,3079,3357,.09,1)
  }),
  guide('南埂舂米登楼望田',(lane,visit,cross)=>{
    lane(2826,3440,2850,3458)
    lane(2850,3458,2835,3462)
    visit('sieve/kitchen')
    cross('sieve/barn')
    visit('sieve/weaver')
    visit('sieve/rack')
    visit('sieve/sleep')
    visit('sieve/upper')
    lane(2850,3508,2810,3544,.02)
    lane(2830,3526,2810,3544,.02,.7)
  }),
  guide('榆下穿网廊串双宅',(lane,visit,cross)=>{
    lane(2830,3526,2810,3544,.02)
    lane(2810,3544,2794,3548)
    visit('elm/family')
    visit('elm/stove')
    lane(2810,3558,2823,3558)
    cross('elm/net',-1)
    lane(2834,3558,2846,3552)
    visit('elm/rear',-1)
    visit('elm/stalls')
    visit('elm/house')
    cross('elm/brood')
    visit('elm/loom')
    lane(2810,3590,2794,3615)
    lane(2794,3615,2779,3619)
    lane(2794,3619,2779,3619)
  }),
  guide('北汀访网户登楼过织厢',(lane,visit,cross)=>{
    lane(2794,3619,2779,3619)
    visit('bank/stove')
    visit('bank/home')
    visit('bank/nursery',-1)
    lane(2794,3642,2806,3657)
    lane(2806,3657,2827,3657,.12)
    cross('bank/mill',-1)
    visit('bank/loom',-1)
    visit('bank/upper')
    lane(2847,3657,2854,3681)
    lane(2854,3681,2866,3689)
    visit('bank/rack')
    lane(2854,3681,2897,3661)
  }),
  guide('东汀从织厢到鱼梁',(lane,visit)=>{
    lane(2854,3681,2897,3661)
    lane(2897,3661,2932,3653)
    lane(2932,3653,2945,3637,.17)
    visit('tail/loom')
    visit('tail/loft')
    visit('tail/vat')
    visit('tail/stove')
    visit('tail/long',-1)
    visit('tail/family')
    lane(2988,3653,3015,3638,.03,1)
  })
]
