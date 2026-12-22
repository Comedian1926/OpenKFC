import {Matrix4,Vector3} from 'three'
import {bridges,deckY} from '../layout.js'
import {rainbow,quayHalls,storehouses,passengerPiers} from './bridgeMarket.js'
import {bridgeFrame} from './bridgeFrame.js'
import {riverPosts} from './riverPosts.js'
import {address} from './courtHorizonPlan.js'
import {datum} from './relief.js'
import levels from '../architecture/fanlouPlan.json' with {type:'json'}

// Supplemental entries for courtHorizon. All switches refer to the live
// group or page record. A page's mesh may be replaced by packBlocks.
const group={id:'bian'}
const visible=p=>p.mesh.visible
// kilnOffset and instanceMatrix both quantize the pivot before lookup.
// Quantize single meshes and source transforms on the same side of a cm cut.
const tileKey=(x,z)=>address(Math.fround(x),Math.fround(z))
function site(lot,roofs,covered,joinery){
  const {x,z,id,y=0}=lot
  let radius=lot.radius??0
  for(const r of roofs)radius=Math.max(radius,Math.hypot(x-r.x,z-r.z)+Math.hypot(r.f.hw,r.f.hd,r.f.eave+r.f.rise+2))
  return {lot,id,x,y,z,radius,group,roofs,covered,joinery}
}

// Only the original nested bridge market disappears with this parent.
// Backstreet, hostel courts, Rainbow Ward and the southern expansion all
// have independent row/shell gates already tracked by courtHorizon.
function oldQuays(sites,root,contacts){
  if(!root)return
  const covered=()=>root.visible
  const lots=[...quayHalls,
    ...passengerPiers.map(l=>({...l,id:'rainbow/pier/'+l.x,open:true,w:7.08,d:3.88,bays:1})),
    ...storehouses.map((l,i)=>({...l,id:'rainbow/store/'+i,open:i===2,through:i!==2}))]
  const pitches=contacts.filter(o=>o.roof?.rise>0)
  for(const l of lots){
    const x=rainbow.x+l.x,z=rainbow.z+l.z
    const roofs=pitches.filter(o=>Math.abs(o.x-x)<l.w/2&&Math.abs(o.z-z)<l.d/2)
      .map(({x,z,roof:f})=>({x,z,f,yaw:f.side?Math.PI/2:0}))
    if(!roofs.length)continue
    const lot={...l,x,z}
    // Lantern vents and turned shed wings are roofs, not additional
    // buildings. Give the entire address just one set of walls.
    const main=roofs.find(r=>r.x===x&&r.z===z)??roofs.at(0)
    if(roofs.length===1)sites.push(site(lot,roofs,covered))
    else{
      const body=site(lot,[main],covered)
      const extras=site({...lot,id:l.id+'/caps'},roofs.filter(r=>r!==main),covered)
      extras.roofOnly=true
      sites.push(body,extras)
    }
  }
  sites.push(span(rainbow,-1,1,covered))
}

// The deck and rails above the open arch follow
// the same parabolic travel section as makeBridge and wovenBridge.
function span(b,start,end,covered){
  const {x,z,width,run}=b,w=width/2,stone=x===0||x===-82||b.name==='金梁桥'
  const lot={x,z,id:'bian/bridge/'+x+'/'+start,radius:run+3}
  return site(lot,[],covered,(quad,paint)=>{
    const p=(u,t,h)=>[x+u,deckY(b,z+t)+h,z+t]
    if(b===rainbow){
      // Take the four real outer chords from the far frame, keeping its
      // mitres and the daylight between alternating ribs. Omit hardware.
      const world=([u,y,t])=>[x+u,y,z+t]
      bridgeFrame({box(){},beam(){},quad(layer,tint,a,b,c,d){
        paint.setHex(tint)
        quad(world(a),world(b),world(c),world(d))
      }},null,t=>deckY(b,z+t))
    }
    for(let i=start*8;i<end*8;i++){
      const a=i*run/8,c=(i+1)*run/8
      paint.setHex(stone?0xa6a69c:0xa07858)
      quad(p(-w,a,0),p(-w,c,0),p(w,c,0),p(w,a,0))
      paint.setHex(0x583929)
      quad(p(w,a,-.54),p(w,c,-.54),p(-w,c,-.54),p(-w,a,-.54))
      for(const s of [-1,1]){
        const l=s>0?a:c,r=s>0?c:a
        function edge(h,k,color){
          paint.setHex(color)
          quad(p(s*w,l,h),p(s*w,l,k),p(s*w,r,k),p(s*w,r,h))
        }
        edge(b===rainbow?-.54:-.87,0,b===rainbow?0x822e1b:0x754832)
        edge(.86,1.09,stone?0x998775:0xa73321)
        paint.setHex(0x623a28)
        const u=s*w
        quad(p(u,l,0),p(u,l,1),p(u,l+s*.18,1),p(u,l+s*.18,0))
      }
    }
  })
}

function covers({min,max},x,z,w,d,h){
  return min.x<=x-w+.05&&max.x>=x+w-.05&&min.z<=z-d+.05&&max.z>=z+d-.05&&min.y<=h+.05&&max.y>=h-.05
}

// Stone parapets share the deck's material. Require the full deck width
// and the height of the crown, and track either bank independently.
function oldSpans(sites,core){
  const decks=core.filter(p=>['河桥·青石','河桥·榆木'].includes(p.mesh.material.name))
  for(const b of bridges)if(b!==rainbow)for(const side of [-1,1]){
    const pages=decks.filter(p=>covers(p.bounds,b.x,b.z+side*b.run*.4,b.width/2,b.run*.39,b.rise-.11))
    if(!pages.length)continue
    // A cell boundary can cut the last boards off the north end of
    // Jinliang. Conservatively retain the original half while any of
    // those boards are still up, even if its crown has just gone away.
    const tip=b.z+side*(b.run-.25)
    for(const p of decks)if(!pages.includes(p)&&covers(p.bounds,b.x,tip,b.width/2,0,deckY(b,tip)-.11))pages.push(p)
    sites.push(span(b,Math.min(0,side),Math.max(0,side),()=>pages.some(visible)))
  }
}

// One contact at the top of a normal shop or hall. The lower skirts
// are cut back at precisely the balcony openings in architecture.building.
function storeys(l){
  const {x,z,yaw,roof,kind,w,d,floors}=l,rich=kind==='hall'||kind==='inn'
  const roofs=[]
  if(kind!=='house')for(let i=0;i<floors-1;i++){
    const k=.885**i,over=(rich?1.46:.91)+(i?.455:0)
    roofs.push({x,z,yaw,f:{hw:w*k/2+over,hd:d*k/2+over,eave:i*4+3.563,rise:.477,
      collar:[w*k*.885/2+.725,d*k*.885/2+.725],wing:.477*(rich?1.49:.83),tint:rich?0x808882:roof.tint}})
  }
  roofs.push({x,z,yaw,f:{wing:Math.min(rich?1.08:.68,roof.rise*.5),tint:rich?0x808882:0x7c8080,...roof}})
  return roofs
}

// Outward elevations, optionally leaving a through bay open. The gallery
// at a water gate starts on the wall walk, never at the waterline.
function band(quad,paint,lot,w,d,bottom,top,tint,opening=0){
  const {x,z,y=0,yaw=0}=lot
  paint.setHex(tint)
  for(let i=0;i<4;i++){
    const a=yaw+i*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
    const u=(i%2?d:w)/2,v=(i%2?w:d)/2
    const p=(k,h)=>[x+k*c+v*s,y+h,z-k*s+v*c]
    const panel=(l,r)=>quad(p(l,bottom),p(r,bottom),p(r,top),p(l,top))
    if(opening&&!(i%2)){panel(-u,-opening);panel(opening,u)}
    else panel(-u,u)
  }
}

// Before the Fanlou GLB is merged, keep three courses from each original
// pitch. Local Z runs from the ridge down to the eave. In particular the
// two octagonal towers cannot be reconstructed from square travel extents.
// Copy points and tint only. Never retain the original scene or buffers.
export function fanPitches(model,tiles){
  model.updateWorldMatrix(true,true)
  const result=[],v=new Vector3()
  for(const m of model.children){
    if(m.material!==tiles||m.userData.nearDetail||!/[侧正]坡/.test(m.name))continue
    const {position:p,color}=m.geometry.attributes,rows=new Map()
    for(let i=0;i<p.count;i++){
      const z=p.getZ(i)
      if(!rows.has(z))rows.set(z,[])
      rows.get(z).push(i)
    }
    const keys=[...rows.keys()].sort((a,b)=>b-a)
    const points=[keys[0],keys[Math.floor(keys.length/2)],keys.at(-1)].map(z=>{
      const row=rows.get(z).sort((a,b)=>p.getX(a)-p.getX(b))
      const right=p.getX(row.at(-1))
      return [-1,-.58,.58,1].map(t=>{
        const index=row.reduce((a,b)=>Math.abs(p.getX(a)-t*right)<Math.abs(p.getX(b)-t*right)?a:b)
        return v.fromBufferAttribute(p,index).applyMatrix4(m.matrixWorld).toArray()
      })
    })
    const {x,z}=v.setFromMatrixPosition(m.matrixWorld)
    result.push({key:tileKey(x,z),points,tint:v.fromBufferAttribute(color,0).toArray()})
  }
  return result
}

function fanTiles(sites,lot,tiles){
  const parts=new Map()
  for(const pitch of lot.pitches){
    const gates=tiles.get(pitch.key)
    if(!gates)continue
    const key=gates.size===1?gates.values().next().value:gates
    if(!parts.has(key))parts.set(key,{pages:[...gates],list:[]})
    parts.get(key).list.push(pitch)
  }
  for(const {pages,list} of parts.values()){
    const id=lot.id+'/tile/'+list[0].key
    sites.push(site({id,x:lot.x,z:lot.z,radius:27},[],()=>pages.some(visible),(quad,paint)=>{
      for(const {points,tint} of list){
        paint.fromArray(tint)
        for(let j=1;j<points.length;j++){
          const a=points[j-1],b=points[j]
          for(let i=1;i<a.length;i++)quad(a[i-1],a[i],b[i],b[i-1])
        }
      }
    }))
  }
}

function frontages(sites,core,lots){
  const tiles=new Map(),matrix=new Matrix4(),lacquer=[],timber=[]
  for(const page of core){
    const {mesh}=page,name=mesh.material.name
    if(name==='樊楼·髹漆')lacquer.push(page)
    if(name==='木作·榆木')timber.push(page)
    if(name!=='木作·筒瓦')continue
    function add(x,z){
      const key=tileKey(x,z)
      if(!tiles.has(key))tiles.set(key,new Set())
      tiles.get(key).add(page)
    }
    const attr=mesh.geometry.attributes.kilnOffset
    if(mesh.isInstancedMesh){
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix)
        add(matrix.elements[12],matrix.elements[14])
      }
    }else if(attr){
      let x,z
      for(let i=0;i<attr.count;i++){
        const u=attr.getX(i),v=attr.getY(i)
        if(x!==u||z!==v)add(x=u,z=v)
      }
    }else add(mesh.position.x,mesh.position.z)
  }
  for(const l of lots){
    const {x,z,w,d,yaw}=l,lot={...l,id:'bian/front/'+address(x,z)}
    const pages=[...tiles.get(tileKey(x,z))??[]]
    const fan=l.pitches?.length
    if(!fan&&!pages.length)continue
    const roofs=fan?l.contacts.map(({x,z,roof:f})=>({x,z,yaw:f.side?Math.PI/2:0,f})):storeys(l)
    if(!roofs.length)continue
    const main=fan?roofs.filter(r=>!r.f.side):roofs
    if(fan)fanTiles(sites,lot,tiles)
    else sites.push({...site(lot,main,()=>pages.some(visible)),roofOnly:true})
    if(fan&&pages.length)sites.push({...site({...lot,id:lot.id+'/gables'},roofs.filter(r=>r.f.side),()=>pages.some(visible)),roofOnly:true})
    const turn=Math.abs(Math.sin(yaw))>.5
    const frames=fan?lacquer:timber.filter(p=>covers(p.bounds,x,z,(turn?d:w)*.39,(turn?w:d)*.39,2.9))
    if(!frames.length)continue
    const body={...lot,id:lot.id+'/body',radius:Math.hypot(w,d,fan?levels.at(-1).eave:main.at(-1).f.eave)}
    sites.push(site(body,[],()=>frames.some(visible),(quad,paint)=>{
      const rows=fan?levels:main.map(({f},i)=>({w:w*.885**i,d:d*.885**i,eave:f.eave}))
      let base=0
      for(const {w,d,eave} of rows){
        band(quad,paint,lot,w,d,base,eave-.45,fan?0x923e2b:0xc1ac8b,base?0:w*.1)
        band(quad,paint,lot,w+.16,d+.16,eave-.45,eave,0x69422d)
        base=eave
      }
      if(fan)for(const r of main)if(r.x!==x)band(quad,paint,r,5,5,9.47,r.f.eave,0x883522)
    }))
  }
}

export function riverHorizon(scene,core,lots,contacts){
  const sites=[]
  oldQuays(sites,scene.children.find(o=>o.name==='东水门外'),contacts)
  oldSpans(sites,core)
  frontages(sites,core,lots)
  return sites
}

export function riverGateHorizon(pages,gateRooms,solid){
  const sites=[],targets=new Map(),rooms=new Map()
  for(const post of riverPosts)if(post.hall){
    targets.set(address(post.x,post.z),post)
    targets.set(address(post.gate.x,post.gate.z),post.gate)
  }
  for(const o of gateRooms.children)rooms.set(address(o.position.x,o.position.z),o)
  const tiles=pages.filter(p=>p.limit===435&&p.mesh.material.name==='木作·筒瓦')
  const stones=pages.filter(p=>p.limit===435&&p.mesh.material.name==='城垣·旧砌')
  for(const {x,z,roof} of solid){
    if(!roof?.rise)continue
    const key=address(x,z),t=targets.get(key)
    if(!t)continue
    targets.delete(key)
    const {yaw}=t
    if(t.hall){
      const records=tiles.filter(p=>covers(p.box,x,z,2,2,roof.eave+roof.rise-.1))
      if(records.length)sites.push(site({...t,w:7.76,d:3.6,open:true,bays:3},[{x,z,yaw,f:roof}],()=>records.some(visible)))
    }else{
      const room=rooms.get(key)
      if(!room)continue
      const lot={x,z,y:datum(x,z),yaw,id:'bian/'+t.name}
      const f={wing:1.08,tint:0x808882,...roof},top=f.eave-3.85
      sites.push(site(lot,[{x,z,yaw,f}],()=>room.visible,(quad,paint)=>{
        band(quad,paint,lot,11,7.8,top,f.eave-.55,0x953422,1.4)
        band(quad,paint,lot,11,7.8,f.eave-.55,f.eave,0x415d50)
      }))
      // The two gallery roofs live on the wall pages, separately from
      // the central lodge. Match their own ridge, including wall datum.
      if(t.w>17)for(const s of [-1,1]){
        const offset=s*(t.w/4+3.21),u=x+offset*Math.cos(yaw),v=z-offset*Math.sin(yaw)
        const eave=top+2.8,rise=1.36,hw=t.w/4-3.21
        const gates=tiles.filter(p=>covers(p.box,u,v,1,1,lot.y+eave+rise-.05))
        if(!gates.length)continue
        const wing={...lot,id:lot.id+'/gallery/'+s,x:u,z:v}
        sites.push(site(wing,[{x:u,z:v,yaw,f:{hw,hd:4.2,eave,rise,wing:.68}}],()=>gates.some(visible),(quad,paint)=>{
          for(let k=6.87;k<t.w/2;k+=2.4)for(const a of [-3,3]){
            const post={x:x+s*k*Math.cos(yaw)+a*Math.sin(yaw),y:lot.y,z:z-s*k*Math.sin(yaw)+a*Math.cos(yaw),yaw}
            band(quad,paint,post,.2,.2,top,eave,0x953622)
          }
        }))
      }
      const records=stones.filter(p=>covers(p.box,x,z,3,3,lot.y+top-.1))
      if(records.length)sites.push(site({...lot,id:lot.id+'/wall',radius:t.w/2+10},[],()=>records.some(visible),(quad,paint)=>{
        band(quad,paint,lot,t.w,8.5,6.2,top,0x999387)
        // Keep the original water opening clear down to both jambs.
        for(const s of [-1,1])band(quad,paint,{...lot,x:x+s*t.w/2*Math.cos(yaw),z:z-s*t.w/2*Math.sin(yaw)},.38,8.74,0,6.2,0x953622)
        paint.setHex(0x938d83)
        const p=(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),lot.y+top,z-a*Math.sin(yaw)+b*Math.cos(yaw)]
        const a=t.w/2
        quad(p(-a,4.25),p(a,4.25),p(a,-4.25),p(-a,-4.25))
      }))
    }
    if(!targets.size)break
  }
  return sites
}
