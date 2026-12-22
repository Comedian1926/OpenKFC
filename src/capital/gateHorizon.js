import {regaliaCourts} from './eastRegaliaPlan.js'
import {halls,courtGates} from './courtPlan.js'
import {floorsFor} from './courtLofts.js'
import {privyCourts} from './privyGardenPlan.js'
import {royalGalleries} from './royalSkylinePlan.js'

const red=0x953421,jade=0x325950,stone=0xb9ac95,cream=0xdfcea9
const stores={id:'east-regalia'},palace={id:'palace'},privy={id:'privy'},axis={id:'royal-galleries'}

// hallCrown records only the upper pitch as a travel surface. Reconstruct
// its skirts from the actual loft cuts, keeping the central wells open.
function tiers(hall,top){
  const levels=floorsFor(hall)
  const over=top.hw-(levels.at(-1)??hall).w/2
  const result=[]
  let {w,d}=hall
  for(const level of levels){
    const rise=hall.type==='state'?1.89:1.18,hw=w/2+over,hd=d/2+over
    result.push({hw,hd,eave:level.floor,rise,collar:[level.w/2,level.d/2],
      wing:Math.min(1.08,Math.min(hw,hd)*.25,rise*1.49),tint:0x808882})
    w=level.w
    d=level.d
  }
  return [...result,top]
}

// Each panel faces out along local +Z. A quarter turn rotates the whole
// elevation, including the open bay, about the same pivot as its pitch.
function elevation(lot,draw){
  const {x,z,side=0}=lot
  return (quad,paint)=>{
    function face(turn,depth){
      const a=(side+turn)*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const p=(u,h,v)=>[x+c*u+s*v,h,z-s*u+c*v]
      return (l,r,b,t,color,v=depth)=>{
        paint.setHex(color)
        quad(p(l,b,v),p(r,b,v),p(r,t,v),p(l,t,v))
      }
    }
    function deck(w,d,h,color){
      const a=(side%2?d:w)/2,b=(side%2?w:d)/2
      paint.setHex(color)
      quad([x-a,h,z+b],[x+a,h,z+b],[x+a,h,z-b],[x-a,h,z-b])
    }
    draw(face,deck)
  }
}

function garden(l){
  const {w,d,bays,pitch,roof:{eave},deck}=l
  return elevation(l,(face,floor)=>{
    if(deck[1])floor(w,d,deck[1],0x865335)
    for(const k of [0,2]){
      const panel=face(k,d/2),row=k?l.rear:l.front
      const r=deck[1]&&!l.bridge ? .16 : .128
      for(let i=0;i<=bays;i++){
        const u=i*pitch-w/2
        panel(u-r,u+r,0,eave-.6,red)
        if(i<bays&&'BW'.includes(row[k?bays-1-i:i]))
          panel(u+r,u+pitch-r,0,deck[1]?deck[1]-.4:eave-.6,cream)
      }
      panel(-w/2,w/2,eave-.6,eave,jade)
      if(deck[1]){
        panel(-w/2,w/2,deck[1]-.38,deck[1],jade,d/2+.23)
        panel(-w/2,w/2,deck[1]+.84,deck[1]+1,red,d/2+.075)
      }
    }
    if(!l.ends&&!l.bridge)for(const k of [1,3])
      face(k,w/2)(-d/2,d/2,0,deck[1]??eave,cream)
  })
}

function body(l,forms,quiet){
  return elevation(l,face=>{
    let {w,d,h=0}=l
    for(const f of forms){
      for(let i=0;i<4;i++){
        const a=(i%2?d:w)/2,b=(i%2?w:d)/2,panel=face(i,b)
        const head=f.eave-.76
        if(l.gate){
          if(i%2)continue
          for(const s of [-1,1]){
            panel(s*a-.18,s*a+.18,0,head,red)
            panel(s*(a-.66)-.61,s*(a-.66)+.61,0,head,red,b-.12)
            if(l.main)panel(s*w*.18-.18,s*w*.18+.18,0,head,red)
          }
        }else{
          const front=!i&&f===forms[0]
          const half=front?(l.type==='state'?3:1)*a/l.bays:0
          const shade=quiet?0xe4d7bb:i===2?0x68291e:red
          if(half){
            panel(-a,-half,h,head,shade)
            panel(half,a,h,head,shade)
            if(l.type==='state')for(const s of [-1,1]){
              const u=s*a/l.bays
              panel(u-.24,u+.24,h,head,red)
            }
          }else panel(-a,a,h,head,shade)
          if(front||f!==forms[0]){
            const n=front?l.bays:Math.ceil(a*2/2.1)
            for(let j=0;j<n;j++){
              const u=a*((2*j+1)/n-1)
              if(Math.abs(u)<half)continue
              panel(u-.78*a/n,u+.78*a/n,h+(head-h)*.31,h+(head-h)*.79,cream,b+.06)
            }
          }
        }
        panel(-a,a,head,f.eave,jade)
      }
      if(f.collar){
        w=f.collar[0]*2
        d=f.collar[1]*2
        h=f.eave+f.rise-.1
      }
    }
  })
}

function dais(l,top){
  const w=l.w+(l.type==='state'?3.5:1.6),d=l.d+1.8
  return elevation(l,(face,floor)=>{
    floor(w,d,l.h,stone)
    for(let i=0;i<4;i++){
      const a=(i%2?d:w)/2
      face(i,(i%2?w:d)/2)(-a,a,0,l.h,stone)
      // The Ming Hall bronze finial belongs to the stone draw.
      if(l.type==='ritual'){
        const peak=top.eave+top.rise
        face(i,.43)(-.43,.43,peak,peak+.86,0xbd975c)
        face(i,.17)(-.17,.17,peak+.86,peak+3.61,0xbd975c)
      }
    }
  })
}

// Keep the records, not the pre-pack meshes. Streamed palace panels have
// no vertex attributes at bind time. Their shared coverage is the entire
// unsplit draw, including the highest ridge and the outermost eaves.
function capture(pages,l,w,d,y){
  const a=(l.side%2?d:w)/2-.05,b=(l.side%2?w:d)/2-.05
  return pages.filter(({box:{min,max}})=>min.x<=l.x-a&&max.x>=l.x+a&&
    min.z<=l.z-b&&max.z>=l.z+b&&min.y<=y+.05&&max.y>=y-.05)
}

export function gateHorizon(pages,art,solid,inner,royal,regalia){
  const sites=[]
  function add(group,lot,forms,covered,joinery,part=''){
    const {id,x,z,side=0}=lot,yaw=side*Math.PI/2
    const radius=Math.max(...forms.map(f=>Math.hypot(f.hw,f.hd,f.eave+f.rise+4)))
    const roofs=part?[]:forms.map(f=>({x,z,yaw,f}))
    sites.push({group,lot,id:id+part,x,y:0,z,yaw,radius,roofs,covered,joinery,roofOnly:group===palace&&!part})
  }
  for(const court of privyCourts){
    const group=inner.groups.find(g=>g.name===court.name)
    if(!group)continue
    const covered=()=>inner.root.visible&&(group.body.visible||group.shell.visible)
    for(const l of court.lots)add(privy,l,[l.roof],covered,garden(l))
  }
  if(regalia)for(const court of regaliaCourts){
    const group=regalia.groups.find(g=>g.name===court.name)
    if(!group)continue
    const covered=()=>regalia.root.visible&&(group.body.visible||group.shell.visible)
    for(const l of court.lots){
      // Open colonnades, passage doors and the inset ring on the stores
      // remain visible from above after their actual roof group retires.
      const closed='B'.repeat(l.bays)
      const door='B'.repeat(l.bays>>1)+'D'+'B'.repeat(l.bays>>1)
      const facade={...l,front:l.gallery?'D'.repeat(l.bays):door,
        rear:l.through?door:closed,ends:l.gallery}
      add(stores,l,l.skirt?[l.skirt,l.roof]:[l.roof],covered,garden(facade))
    }
  }
  for(const l of royalGalleries){
    const group=royal.groups.find(g=>g.host.court===l.court)
    if(group)add(axis,{...l,d:l.depth,open:true,formal:true},[l.roof],()=>royal.root.visible&&group.body.visible)
  }

  const byMaterial=mat=>pages.filter(p=>p.limit===435&&p.mesh.material===mat)
  const tiles=byMaterial(art.tiles),wood=byMaterial(art.wood),lime=byMaterial(art.lime),base=byMaterial(art.stone)
  const visible=p=>p.mesh.visible
  function mount(l,forms){
    const f=forms[0],top=forms.at(-1)
    const roof=capture(tiles,l,f.hw*2,f.hd*2,top.eave+top.rise-.1)
    if(!roof.length)return
    // The original stone, timber and ceramic batches have different
    // bounds and hysteresis. Never derive one gate from another.
    add(palace,l,forms,()=>roof.some(visible))
    const quiet=['office','study','service'].includes(l.type)
    const walls=capture(quiet?lime:wood,l,l.w-.6,l.d-.6,f.eave-1)
    if(walls.length)add(palace,l,forms,()=>walls.some(visible),body(l,forms,quiet),'/body')
    if(l.h){
      const platform=capture(base,l,l.w,l.d,l.h)
      if(platform.length)add(palace,l,forms,()=>platform.some(visible),dais(l,top),'/dais')
    }
  }
  const at=new Map(halls.map(l=>[l.x+','+l.z,l]))
  for(const {x,z,roof} of solid){
    if(!roof?.rise||roof.section)continue
    const key=x+','+z,l=at.get(key)
    if(!l)continue
    at.delete(key)
    mount({...l,id:'palace/'+l.name},tiers(l,roof))
    if(!at.size)break
  }
  for(const [name,x,z,w,side] of courtGates){
    const main=name==='大庆门',d=main?5:3.18,rise=main?2.64:1.75,hd=d/2+1.1
    mount({id:'palace/'+name,name,x,z,w,d,side,gate:true,main},[
      {hw:w/2+1,hd,rise,eave:main?6.35:4.69,hip:.72,wing:Math.min(1.08,hd*.25,rise*.5),tint:0x808882}
    ])
  }
  return sites
}
