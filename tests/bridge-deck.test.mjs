import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {readBuildings} from '../src/architecture/buildingArchive.js'
import {surfaces} from '../src/landmarks/surfaces.js'
import {placeBoxes,placeRoofs} from '../src/landmarks/contact.js'
import {rainbow,ferryJobs} from '../src/capital/bridgeMarket.js'
import {createTravel} from '../src/travel.js'
import {makeBridge} from '../src/river.js'
import {bridges,deckY} from '../src/layout.js'

// The six ordinary crossings share makeBridge. Hong Bridge has its own builder.
// Probe actual meshes away from the seams between adjacent deck planks.
for(const x of [0,-82,82,-195,195,316]){
  test('桥面与行走高度相符，栏杆在通道两侧 x='+x,()=>{
    const bridge=bridges.find(b=>b.x===x)
    assert.ok(bridge)
    const root=new Group(),edge=bridge.width/2
    makeBridge(root,bridge,{brick:new MeshStandardMaterial(),plank:new MeshStandardMaterial()},()=>new Group())
    root.updateMatrixWorld(true)
    for(const fraction of [-.93,-.4,.013,.4,.93]){
      const z=bridge.run*fraction,y=deckY(bridge,bridge.z+z)
      for(const lane of [.5-edge,0,edge-.5]){
        const ray=new Raycaster(new Vector3(x+lane,y+2.1,z),new Vector3(0,-1,0),0,3)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit&&Math.abs(hit.point.y-y)<.04,'桥面缺失或通道被遮挡 z='+z+' lane='+lane)
      }
      for(const side of [-1,1]){
        const ray=new Raycaster(new Vector3(x,y+.92,z),new Vector3(side,0,0),0,edge+.3)
        const hit=ray.intersectObject(root)[0]
        assert.ok(hit&&hit.distance>=edge-.36,'栏杆缺失或侵入通道 z='+z+' side='+side)
      }
    }
  })
}

// The custom span installs the mid-distance archive's contacts at every
// detail level. A terrain-only crossing would miss the market stalls.
const archive=await readBuildings(readFileSync(new URL('../src/landmarks/models/rainbow/base.bin',import.meta.url)))
const market=archive.get('mid',surfaces())
const {contacts,roofs}=market.children[0].userData
const solids=[]
const obstacle=(x,z,w,d,h,min,roof,axis)=>solids.push({x,z,w:w/2,d:d/2,h,min,roof,axis})
placeBoxes(contacts,rainbow.x,0,rainbow.z,obstacle)
placeRoofs(roofs,rainbow.x,0,rainbow.z,obstacle)

function onBridge(dx,dz){
  const travel=createTravel(solids,null)
  const x=rainbow.x+dx,z=rainbow.z+dz
  travel.state.p.set(x,deckY(rainbow,z),z)
  travel.state.yaw=0
  return travel
}

for(const side of [-1,0,1]){
  test('虹桥实景沿桥面往返，摊位不占用通道 side='+side,()=>{
    const edge=rainbow.run+1,lane=side*(rainbow.width/2-.5)
    const {state,keys,move}=onBridge(lane,edge)
    const {p}=state
    for(const direction of [-1,1]){
      const key=direction<0?'KeyW':'KeyS'
      keys.add(key)
      for(let i=0;i<720&&direction*(p.z-rainbow.z)<edge;i++){
        move(1/60)
        assert.equal(state.pressure,0,'桥面受阻 z='+p.z)
        assert.ok(!state.air&&!state.swimming&&Math.abs(p.y-deckY(rainbow,p.z))<.04)
        assert.ok(Math.abs(p.x-rainbow.x-lane)<.01)
      }
      keys.delete(key)
      assert.ok(Math.abs(p.z-rainbow.z-direction*edge)<.12,'未走到对岸')
    }
  })
}

test('虹桥保留桥心护栏和两侧摊具的实体碰撞',()=>{
  for(const side of [-1,1]){
    for(const dz of [0,side<0?14:-14]){
      const {state,keys,move}=onBridge(0,dz)
      keys.add(side<0?'KeyA':'KeyD')
      for(let i=0;i<120;i++)move(1/60)
      const x=(state.p.x-rainbow.x)*side
      assert.ok(state.pressure>.5)
      if(dz===0)assert.ok(Math.abs(x-(rainbow.width/2-.37))<.1)
      else assert.ok(x>2.4&&x<3.7,'摊位位置异常 x='+x)
    }
  }
})

test('虹桥摊市避开常住行人的双向路线',()=>{
  const walks=[]
  ferryJobs(rainbow,false,false,walks,[])
  const travel=onBridge(0,0)
  const routes=walks.filter(({route})=>route[0]==='z')
  assert.ok(routes.length)
  for(const {route:[,a,b,x,r]} of routes){
    for(const lane of [x-r,x+r]){
      for(let z=Math.max(a,rainbow.z-rainbow.run);z<Math.min(b,rainbow.z+rainbow.run);z+=.1){
        const y=deckY(rainbow,z)
        assert.ok(Math.abs(travel.height(lane,z,y)-y)<.04,'行人路线受阻 x='+lane+' z='+z)
      }
    }
  }
})

test('虹桥远、中、近景的实体模型均留出步行净空',async()=>{
  const detail=await readBuildings(readFileSync(new URL('../src/landmarks/models/rainbow/near.bin',import.meta.url)))
  for(const model of [archive.get('far',surfaces()),market,detail.get('near',surfaces())]){
    for(const side of [-1,1]){
      const x=side*(rainbow.width/2-.5)
      for(let z=1-rainbow.run;z<rainbow.run;z+=.5){
        const y=deckY(rainbow,rainbow.z+z)
        const ray=new Raycaster(new Vector3(x,y+1.84,z),new Vector3(0,-1,0),0,1.77)
        assert.equal(ray.intersectObject(model).length,0,model.name+' 摊具挡路 x='+x+' z='+z)
      }
    }
  }
})
