// The host picks its checks from the actual patch. Neither a proposal nor an
// old review can provide a script, selector, route, image path or exemption.
import assert from 'node:assert/strict'
import {lstatSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {sha} from './iteration.mjs'
import {changedSystems} from './impact.mjs'

const bridgeFiles=new Set([
  'src/river.js','src/riverFlow.js','src/riverLights.js','src/travel.js','src/layout.js',
  'src/game/boatPanel.js','src/game/boat.css','src/freightLanding.js','src/architecture/bianRail.js','src/architecture/zhouRail.js',
  ...['plan','survey','course','bridgeApproaches','bridgeFrame','bridgeMarket','wovenBridge','canalBridges',
    'bianCourse','bianPassages','bianPassenger','bianTraffic','rainbowFerry','rainbowFerryView','canalProfile',
    'eastLandingPlan','eastLandings','eastLandingWater','riverCourseEast'].map(name=>'src/capital/'+name+'.js')
])
const mapFiles=new Set([
  'src/atlas.js','src/controls.js','src/walks.js','src/capital/visitLinks.json','src/game/atlas.css','src/game/wind.css',
  ...['atlasArt','atlasCamera','atlasView','atlasCategories','windCompass','windMenus','scrollHud'].map(name=>'src/game/'+name+'.js'),
  ...['streetNotes','wallPassages','walls','roadMarkersPlan','roadMarkers','moatPlan','imperialGate','bridgeQuarter',
    'innerEastStreetsPlan','innerWestStreetsPlan',
    'eastGatePlan','gateLeaves','gateReturnsPlan','northGateApproachPlan'].map(name=>'src/capital/'+name+'.js')
])

export function geographyProfile(files,checks=[]){
  if(checks.includes('bridge')||files.some(file=>bridgeFiles.has(file)))return 'bridge'
  if(checks.includes('map')||files.some(file=>mapFiles.has(file)))return 'map'
}

// Fixed control points in the shipped game, not historical coordinates.
// The central two unnamed bridges are identified only by position.
export const crossings=[
  // name, x, z, half length, width, crown elevation
  ['州桥',0,0,18,9,4.2],['x-82',-82,0,16,6.5,2.7],['x+82',82,0,16,6.5,2.7],
  ['金梁桥',-195,-41,17,8,3.1],['下土桥',195,37,17,8,3.2],
  ['东埠桥',316,199,18,9,4.2],['虹桥',4490,531,20,9.6,4.8]
]

// Cross the whole deck. A market obstruction on Hong Bridge's east side
// starts ~1.46 m beyond its north foot; the central approach stays wide.
export function bridgeLanes([name,x,z,run,width]){
  return [0,.5-width/2,width/2-.5].map(dx=>{
    const length=run+(name==='虹桥'&&dx?1:2)
    return [x+dx,z+length,z-length]
  })
}

export const streets=[
  // x, start Z, northbound checkpoints (backtrack over the same road).
  [0,22,[[0,'州桥'],[-32,'御街'],[-145],[-160]]],
  [93,-125,[[-145,'潘楼'],[-160]]],
  [-400,-2163,[[-2175,'景龙门'],[-2187]]],
  [0,656,[[600,'朱雀门'],[544]]]
]
// These are navigation targets in the UI, not bridge centres or gate bases.
// The last target remains selected for the walk to Imperial Street.
export const bearings=[['太学公井','西'],['东埠桥','东南'],['朱雀门','南'],['御街','北']]
export const roundTrip=(z,stops)=>[...stops,...stops.slice(0,-1).reverse(),[z]]
function fullRoute(profile){
  const bridge=profile==='bridge'
  return {streets:streets.map((_,i)=>i),bridges:bridge?crossings.map((_,i)=>i):[],sail:bridge,legacy:true}
}

// Narrow only known local changes. Shared coordinates, travel, mixed systems
// and extra checks retain the complete route for their profile.
export function geographyScope(files,patch='',checks=[]){
  const {routes,save,deck,movement}=changedSystems(files,patch)
  const profile=geographyProfile(files,[...routes,...checks])
  if(!profile)return
  const scope=fullRoute(profile)
  if(!checks.includes(profile)&&!save){
    if(profile==='map'&&!movement&&files.every(f=>mapFiles.has(f)&&
      (f==='src/capital/streetNotes.js'||f==='src/atlas.js'||f.startsWith('src/game/atlas')))){
      scope.streets=[0]
      scope.legacy=false
    }else if(profile==='bridge'&&!routes.includes('map')){
      if(!deck&&!movement&&files.every(f=>['src/game/boatPanel.js','src/game/boat.css','src/capital/bianPassenger.js'].includes(f))){
        scope.streets=[]
        scope.bridges=[]
        scope.legacy=false
      }else if(files.every(f=>['src/river.js','src/architecture/zhouRail.js','src/architecture/bianRail.js'].includes(f))){
        scope.streets=[0]
        if(!deck&&!movement&&files.every(f=>f==='src/architecture/zhouRail.js'))scope.bridges=[0]
        scope.legacy=false
      }
    }
  }
  return {profile,scope}
}

export function geoViews(profile,scope=fullRoute(profile)){
  const views=scope.streets.length?['atlas','street']:[]
  if(scope.bridges.length)views.push('arch')
  if(scope.bridges.includes(5))views.push('east')
  if(scope.sail)views.push('under')
  return views
}
export const deckViews=crossings.map((_,i)=>'deck-'+i)
export const geoImage=(stage,view)=>'geo-'+stage+'-'+view+'.jpg'
export const geoFile=stage=>'geo-'+stage+'.json'
// Mean absolute error per RGB channel in the centre of a 3D screenshot.
export const maxFrameDelta=12
// Two raw renders of the same pose have no JPEG or HUD differences.
export const maxFrameDrift=2
const phases=['before','after']
const near=(a,b,margin)=>Number.isFinite(a)&&Math.abs(a-b)<=margin
const digest=/^[0-9a-f]{64}$/
// Round for the review summary only. Canonicalize -0 across JSON round trips.
const rounded=value=>+value.toFixed(2)||0

// One sample per movement step. A plausible finish after a jump, a teleport,
// clipping a rail or a swim is not a completed pedestrian crossing.
export function checkWalk(run,x,start,end,span){
  return checkLeg('z',run,x,start,end,span)
}

function checkLeg(axis,{points,key},line,start,end,span){
  const along=axis==='z'?2:0,keys=axis==='z'?['w','s']:['a','d']
  const label=(span?.[0]??'街道')+(along?' x=':' z=')+line+' '+axis+'='+start+'→'+end
  assert.ok(points.length>1&&points.length<=2400,label+' 步数异常')
  const sign=Math.sign(end-start)
  assert.equal(key,keys[sign<0?0:1],label+' 方向不符')
  let peak=-Infinity,previous=start
  for(const [i,point] of points.entries()){
    const pos=point[along],y=point[1]
    assert.ok(near(point[2-along],line,.16)&&Number.isFinite(y)&&Number.isFinite(pos)&&point[3]===false,label+' 偏离路线或脱离地面')
    const step=(pos-previous)*sign
    assert.ok(step>=-.12&&step<=.15,label+' 移动不连续')
    if(i>=60)assert.ok((pos-points[i-60][along])*sign>.1,label+' 连续一秒未前进')
    if(span){
      const expected=span[5]*Math.max(0,1-((pos-span[2])/span[3])**2)
      assert.ok(near(y,expected,.08),label+' 桥面承托异常')
    }
    peak=Math.max(peak,y)
    previous=pos
  }
  assert.ok(near(previous,end,.12),label+' 未走到终点')
  return rounded(peak)
}

export function checkRail({points,key},span,side){
  const [name,x,z,,width,rise]=span
  assert.equal(points.length,120,name+' 缺少侧向碰撞记录')
  assert.equal(key,side<0?'a':'d',name+' 侧向输入错误')
  let previous=x
  for(const [px,y,pz,unsafe] of points){
    assert.ok(near(pz,z,.1)&&near(y,rise,.08)&&near(px,previous,.15)&&
      Math.abs(px-x)<width/2-.3&&unsafe===false,name+' 穿越侧栏')
    previous=px
  }
  const pressure=points.at(-1)[4]
  assert.ok(near((previous-x)*side,width/2-.37,.1)&&Number.isFinite(pressure)&&pressure>.5,name+' 栏边碰撞或净宽异常')
  return +(previous-x).toFixed(3)
}

export const piers=['州桥西埠','州桥东埠']
// Boarding planks and navigable berths are offset from one another.
const atBerth=([x,,z],west)=>near(x,west?-32.5:16.5,.4)&&near(z,-8.8,.4)
export function checkSail({from,to,points,landed,ashore},direction){
  const east=direction===1
  assert.deepEqual([from,to],east?piers:[...piers].reverse(),'上下船站点不符')
  assert.ok(points.length>2&&points.length<=1800,'客船航程异常')
  let previous,under
  for(const [x,y,z,remaining,aboard,eye,deck] of points){
    assert.ok([x,y,z,remaining].every(Number.isFinite)&&y<0&&remaining>=0&&aboard===true,'乘船状态异常')
    if(previous){
      assert.ok(Math.hypot(x-previous[0],z-previous[2])<.16&&remaining<=previous[3],'船位跳变或倒退')
    }
    if(Math.abs(x)<4.5){
      // The outer 36 cm on either side are outside nearBridge's walkable
      // footprint. The terrain query there returns the river, not the deck.
      const roof=4.2*(1-(z/18)**2)
      assert.ok(Math.abs(z)<8&&Number.isFinite(eye)&&eye>0&&eye<roof-1,'州桥桥下净空异常')
      if(Math.abs(x)<4.5-.36)assert.ok(near(deck,roof,.08),'州桥桥下对应桥面缺失')
      if(!under||Math.abs(x)<Math.abs(under[0]))under=[x,z,eye,deck]
    }
    previous=[x,y,z,remaining]
  }
  assert.ok(atBerth(points[0],east)&&atBerth(previous,!east)&&previous[3]===0&&
    under&&Math.abs(under[0])<.12,'未完整航经州桥')
  assert.ok(landed.pier===to&&landed.dry===true&&near(landed.x,east?30:-45,.2)&&near(landed.z,-12.6,1.7),'未在对岸安全下船')
  // The clear way through the east quay runs just east of the boarding
  // position. Test both turns and the walk back to the actual landing.
  const lane=landed.x+(east?1.4:0)
  if(east)checkLeg('x',ashore.out,landed.z,landed.x,lane)
  checkWalk(ashore.away,lane,landed.z,-18)
  checkWalk(ashore.back,lane,-18,landed.z)
  if(east)checkLeg('x',ashore.home,landed.z,lane,landed.x)
  assert.ok(ashore.offPier===true&&ashore.returned===to,'离开码头后无法返回乘船')
  return {from,to,steps:points.length,berths:[points[0],previous].map(([x,,z])=>[rounded(x),rounded(z)]),
    under:under.map(rounded),landed,returned:ashore.returned,
    shoreLane:lane,shoreSteps:[ashore.out,ashore.away,ashore.back,ashore.home].filter(Boolean).map(r=>[r.key,r.points.length-1])}
}

export function geographyImages({plan,files=[]},checks=[],patch=''){
  const route=plan?.kind==='world'&&geographyScope(files,patch,checks)
  if(!route)return []
  const views=geoViews(route.profile,route.scope)
  if(checks.includes('bridge'))views.push('decks')
  return phases.flatMap(stage=>views.map(view=>geoImage(stage,view)))
}

export function checkLegacy(legacy){
  assert.ok(legacy?.appearance==='traveler'&&legacy.seconds===975&&legacy.coins===0&&
    near(legacy.x,-164,.15)&&near(legacy.z,52,.15)&&legacy.dry===true&&legacy.location==='太学公井','旧存档落点或状态异常')
  assert.deepEqual(legacy.met,['clerk','watchman'],'旧存档相识记录异常')
}

// Validate the raw observations on the host. Only the compact result and
// named views go to the reviewer; the complete traces stay beside the report.
function mapSummary({atlas,road},indices){
  assert.ok(near(atlas.pin[0],480,1)&&near(atlas.pin[1],270,1)&&near(atlas.panX,384,1)&&
    near(atlas.homeX,480,1)&&atlas.zoom>atlas.scale&&atlas.scale>0,'舆图定位、缩放或平移异常')
  assert.ok(atlas.names.includes('州桥')&&atlas.names.includes('御街')&&atlas.names.includes('朱雀门')&&
    atlas.names.includes('东埠桥')&&atlas.markers.includes('州桥'),'舆图缺少地标')
  assert.equal(atlas.targets.length,bearings.length,'缺少舆图追踪记录')
  for(const [i,[name,direction]] of bearings.entries()){
    const {tracking,x,z,pointer:[left,top],bearing,distance}=atlas.targets[i]
    assert.ok(tracking===name&&near(x,0,.1)&&near(z,22,.1),name+' 追踪失败或误传送')
    assert.ok(near(left,50,50)&&near(top,50,50)&&Math.hypot(left-50,top-50)>1,name+' 缺少小地图指引')
    const angle=Math.atan2(left-50,50-top)
    const compass=['北','东北','东','东南','南','西南','西','西北']
    assert.ok(bearing===direction&&compass[(Math.round(angle*4/Math.PI)+8)%8]===direction&&
      Number.isSafeInteger(distance)&&distance>0,name+' 小地图、听风或预期方位不符')
    if(name==='御街')assert.ok(near(left,50,1)&&distance===54,'御街导航距离或方向异常')
  }
  const result={atlas:{pin:atlas.pin,panX:atlas.panX,homeX:atlas.homeX,scale:atlas.scale,zoom:atlas.zoom,
    targets:atlas.targets},streets:[]}
  let i=0
  const checkpoints=[]
  for(const index of indices){
    const [x,z,stops]=streets[index]
    const stopsSeen=[]
    let start=z
    for(const [end,expected] of roundTrip(z,stops)){
      const leg=road[i++]
      assert.ok(leg,'缺少正反向街巷回放')
      checkWalk(leg,x,start,end)
      const {location,tracking}=leg
      assert.ok(near(leg.at[0],x,.16)&&near(leg.at[1],end,.16),'当前位置与检查点不一致')
      assert.ok(location&&typeof location==='string'&&location.length<80,'缺少当前位置')
      if(expected)assert.equal(location,expected,'地名不符 x='+x+' z='+end)
      if(x===0&&z===22)assert.equal(tracking,stopsSeen.length?false:'御街','追踪状态异常')
      if(x===0&&end===-145)checkpoints.push(location)
      stopsSeen.push([rounded(leg.at[1]),location,leg.points.length-1])
      start=end
    }
    result.streets.push({x,startZ:z,stops:stopsSeen})
  }
  assert.equal(i,road.length)
  assert.equal(checkpoints.length,2)
  assert.equal(checkpoints[0],checkpoints[1],'御街往返地名不一致')
  result.imperial=checkpoints[0]
  return result
}

export function geographySummary(raw,scope=fullRoute(raw.profile)){
  const {spans,voyages,legacy}=raw
  const result=scope.streets.length?mapSummary(raw,scope.streets):{}
  if(scope.legacy){
    checkLegacy(legacy)
    result.legacy=legacy
  }
  if(scope.bridges.length){
    assert.equal(spans.length,scope.bridges.length,'缺少邻桥回放')
    result.bridges=scope.bridges.map((index,j)=>{
      const span=crossings[index]
      const [name,x,z]=span
      const {lanes,rails}=spans[j]
      assert.equal(lanes.length,3)
      assert.equal(rails.length,2)
      const paths=bridgeLanes(span).map(([lane,a,b],k)=>{
        assert.equal(lanes[k].length,2,'缺少双向桥面回放')
        const [north,south]=lanes[k]
        const peaks=[checkWalk(north,lane,a,b,span),checkWalk(south,lane,b,a,span)]
        return {x:lane,fromZ:a,toZ:b,steps:[north.points.length-1,south.points.length-1],peaks}
      })
      const edges=rails.map((rail,k)=>checkRail(rail,span,k?1:-1))
      return {name,x,z,paths,edges}
    })
  }
  if(scope.sail){
    assert.equal(voyages.length,2,'缺少往返航程')
    result.voyages=voyages.map((v,j)=>checkSail(v,j?-1:1))
  }
  return result
}

function regular(out,file){
  const path=join(out,file)
  assert.ok(lstatSync(path).isFile(),'专项证据必须是普通文件')
  return readFileSync(path)
}

export function verifyGeography(report,out,checks=[],patch=''){
  const route=geographyScope(report.files,patch,checks)
  if(!route)return
  const {profile,scope}=route
  const proof=report.geography
  assert.ok(proof?.profile===profile,'缺少对应的地图或桥梁专项复验')
  assert.deepEqual(proof.scope,scope,'专项复验范围不符')
  const baseline={}
  for(const stage of phases){
    const data=regular(out,geoFile(stage))
    const entry=proof[stage]
    assert.equal(sha(data),entry.digest,'专项轨迹已改变')
    const raw=JSON.parse(data)
    assert.ok(raw.stage===stage&&raw.profile===profile&&raw.base===report.base&&raw.candidate===report.candidate&&
      digest.test(raw.build)&&raw.build===entry.build,'专项复验版本不符')
    assert.deepEqual(geographySummary(raw,scope),entry.summary,'专项观测与报告不一致')
    const views=geoViews(profile,scope)
    if(checks.includes('bridge')){
      views.push(...deckViews)
      assert.equal(sha(regular(out,geoImage(stage,'decks'))),raw.decks,'邻桥对照图已改变')
    }
    for(const view of views){
      const {camera,hash,delta,drift}=raw.views[view]
      assert.equal(sha(regular(out,geoImage(stage,view))),hash,'专项截图已改变')
      if(view!=='atlas')assert.ok(near(delta,0,maxFrameDelta)&&delta>=0,'专项截图与当前渲染帧不符')
      if(view!=='atlas'&&checks.includes(profile))
        assert.ok(near(drift,0,maxFrameDrift)&&drift>=0,'补测机位未稳定')
      assert.ok(camera.length===10&&camera.every(Number.isFinite),'专项机位无效')
      const span=crossings[deckViews.indexOf(view)]
      if(span)assert.ok(near(camera[0],span[1],.16)&&near(camera[2],span[2]+9,.16),'桥面机位与基址不符')
      if(stage==='before')baseline[view]=camera
      else assert.deepEqual(camera,baseline[view],'专项对照机位不一致')
    }
  }
  // A known false label on the original map must remain visible in evidence.
  // Permit its correction without making it a prerequisite for unrelated fixes.
  const {before,after}=proof
  assert.ok(after.summary.imperial===before.summary.imperial||after.summary.imperial==='御街','御街中段地名回归')
}
