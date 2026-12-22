import {bridgeBowls,lakeBents} from './immortalBridge.js'
import {deckWindow} from '../architecture/canalMaterials.js'
import {canalProfile} from './canalProfile.js'
import {Group} from 'three'
import {crossingRails} from './survey.js'
import {tiledRoof} from '../architecture/roof.js'
import {meshWriter} from '../architecture/mesh.js'
import {place} from '../craft.js'

const ash=0x99968a,slate=0x656862,limestone=0xc2bca9
const oak=0x5e3927,fir=0x906041,red=0xa53824,oxblood=0x722a1e,iron=0x332d29,brass=0xc69752

export function canalBridge(root,materials,site,obstacle){
  const [x,z,w,d]=site,alongX=w>d,width=Math.min(w,d),length=Math.max(w,d)
  const {style,height,rise,run,plateau,immortal}=canalProfile(site)
  const stone=style==='stone',painted=style==='lacquer',rope=style==='rope'
  const m=meshWriter(materials),edge=width/2-.21
  const {skew=0,length:rail=length}=crossingRails.get(site)??{}
  const bays=immortal?12:Math.ceil((rail-.6)/(stone?2.25:painted?2.6:3.35)),step=(rail-.6)/bays
  const layer=stone?'stone':'wood',frame=stone?ash:painted?oxblood:oak
  const group=place(root,new Group(),x,0,z,alongX?Math.PI/2:0)
  group.name=style
  const supports=meshWriter(materials),surface=meshWriter(materials)
  // Split at the springings and the two shoulders of a level crown.
  const n=immortal?48:Math.ceil(run/.62),cuts=new Set([-length/2,length/2])
  for(let i=-n;i<=n;i++)cuts.add(run*i/n)
  if(plateau)for(const s of [-1,1])cuts.add(s*run*plateau)
  const points=[...cuts].sort((a,b)=>a-b)
  const {u:texU,v:texV}=deckWindow(x,z,width,length,stone)
  for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],mid=(a+b)/2
    if(b-a<.001)continue
    // The mesh follows the arch. Only the atlas defines individual joints.
    const top=stone?.025:.029,bottom=stone?-.325:-.351,half=width/2
    const tint=stone?0xa6a69c:0xa07858
    const strips=[-half,.88-half,half-.88,half]
    for(let k=0;k<3;k++){
      const l=strips[k],r=strips[k+1]
      surface.quad(layer,tint,[l,top,b],[r,top,b],[r,top,a],[l,top,a],
        [texU(l),texV(b),texU(r),texV(a)])
    }
    surface.quad(layer,tint,[-half,bottom,a],[half,bottom,a],[half,bottom,b],[-half,bottom,b],
      [texU(-half),texV(a),texU(half),texV(b)],.64)
    for(const side of [-1,1]){
      const u=side*half,p=side>0?b:a,q=side>0?a:b
      surface.quad(layer,tint,[u,bottom,p],[u,bottom,q],[u,top,q],[u,top,p],[.02+.96*(p/length+.5),.89,.02+.96*(q/length+.5),.94],.83)
      const t=side*length/2
      if(Math.abs(mid-t)<(b-a)/2+.001)
        surface.quad(layer,tint,[-u,bottom,t],[u,bottom,t],[u,top,t],[-u,top,t],[.02,.9,.98,.95])
    }
    for(const s of [-1,1])m.box(s*edge,-.35,mid,.39,.35,b-a,frame,layer)
    if(stone){
      // A continuous vault with individual projecting facing stones.
      m.box(0,-.54,mid,width-.18,.51,b-a,slate,layer)
      for(const side of [-1,1])m.box(side*(width/2-.085),-.55,mid,.29,.6,b-a-.008,
        j%2?ash:limestone,layer)
    }
  }
  if(immortal){
    lakeBents(supports,width)
    bridgeBowls(supports,obstacle,x,z)
  }else if(painted){
    // Crossing timber chords leave the centre of the channel open.
    for(const u of [-edge,0,edge])for(const s of [-1,1]){
      const joint=run*.43*s
      supports.beam([u,-.48,s*run],[u,height(joint)-.68,joint],.39,.45,oxblood,'wood',true)
      supports.beam([u,height(joint)-.68,joint],[u,rise-.55,0],.39,.45,oak)
      if(u===0)supports.box(0,height(joint)-.58,joint,width+.48,.235,.26,red)
    }
  }
  const spans=Math.ceil(2*run/6)
  for(let i=0;!immortal&&i<=spans;i++){
    if((stone||painted)&&i>0&&i<spans)continue
    const t=run*(2*i/spans-1),y=height(t)
    supports.box(0,y-.58,t,width+.16,.26,.48,frame,layer)
    for(const s of [-1,1]){
      const u=s*(edge-.28)
      supports.box(u,y/2-1.41,t,stone?.77:.38,1.5+y,stone?.86:.38,stone?slate:oak,layer)
      if(stone)supports.box(u,y-.79,t,1.06,.25,1.18,ash,layer)
      else for(const dir of [-1,1]){
        const end=t+dir*1.32
        if(Math.abs(end)<run)supports.beam([u,y-1.33,t],[u,height(end)-.42,end],.19,.2,fir)
      }
    }
  }
  for(const s of [-1,1]){
    const u=s*edge,center=u*skew
    for(let i=0;i<=bays;i++){
      const t=center+(i-bays/2)*step,end=i===0||i===bays
      const top=rope?.85:painted&&end?1.68:1.1
      m.box(u,top/2,t,.214,top,.214,stone?ash:painted?red:oak,layer)
      m.box(u,.207,t,.292,.22,.292,stone?limestone:iron,layer)
      m.box(u,top-.052,t,.278,.081,.278,stone?limestone:painted?brass:iron,layer)
      if(stone||painted&&end){
        m.lathe(u,top-.016,t,[[.146,0],[.091,.07],[.136,.143],[.111,.21],[.001,.309]],stone?ash:brass,layer)
      }else m.box(u,top+.015,t,.226,.08,.226,painted?oxblood:fir)
      if(i===bays)continue
      const mid=t+step/2
      // Short rail pieces follow the camber; keep the posts vertical.
      const pieces=Math.ceil(step/.85)
      for(let k=0;k<pieces;k++){
        const len=step/pieces,c=t+(k+.5)*len
        m.box(u,.09,c,.31,.15,len,stone?slate:frame,layer)
        if(!rope){
          m.box(u,.94,c,.17,.135,len,stone?limestone:painted?red:fir,layer)
          m.box(u,.33,c,.127,.11,len,frame,layer)
        }
        obstacle(x+(alongX?c:u),z+(alongX?-u:c),alongX?len:.26,alongX?.26:len,height(c)+(rope?.8:1.04))
      }
      if(stone){
        m.box(u,.512,mid,.141,.398,step-.18,ash,layer)
        m.box(u,.71,mid,.18,.074,step-.18,limestone,layer)
        for(const dir of [-1,1])m.box(u,.805,mid+dir*step*.29,.123,.2,.112,slate,layer)
      }else if(rope){
        for(let j=0;j<6;j++){
          const point=k=>[u,.55+.23*(k/3-1)**2,t+k*step/6]
          m.beam(point(j),point(j+1),.056,.056,0xba925d)
        }
        m.box(u,.75,t,.24,.118,.24,0xb58e58)
      }else if(painted){
        m.beam([u+.033,.36,t],[u+.033,.92,t+step],.066,.079,red)
        m.beam([u-.033,.92,t],[u-.033,.36,t+step],.066,.079,red)
        m.box(u,.64,mid,.161,.142,.142,brass)
      }else{
        m.box(u,.624,mid,.098,.58,.14,fir)
        for(const dir of [-1,1])m.beam([u,.35,mid],[u,.9,mid+dir*step*.43],.088,.104,oak)
      }
    }
  }
  function lift(geometry){
    const p=geometry.attributes.position
    for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+height(p.getZ(i)))
    geometry.computeVertexNormals()
  }
  const deck=surface.finish('bridge paving'),rails=m.finish(style)
  for(const part of [deck,rails])for(const mesh of part.children)lift(mesh.geometry)
  // Darker, less worn margins under the rails. Interpolate vertex colour
  // across each edge strip instead of sampling another mask per pixel.
  for(const mesh of deck.children){
    const {position,color}=mesh.geometry.attributes
    for(let i=0;i<position.count;i++){
      if(Math.abs(position.getX(i))<width/2-.01)continue
      color.setXYZ(i,color.getX(i)*.57,color.getY(i)*.61,color.getZ(i)*.58)
    }
  }
  group.add(deck,rails)
  if(style==='pavilion'){
    const m=supports
    // Centre the posts on the rail joints, keeping the full riding lane clear.
    const seat=step*(bays%2?1.5:1),rw=width+1.52,rd=2*seat+2
    const eave=rise+4.25,roofRise=1.63
    for(const s of [-1,1]){
      m.box(0,rise+3.82,s*seat,width+.66,.29,.29,oxblood)
      m.box(s*edge,rise+4,0,.28,.26,rd-.52,oak)
      for(const dir of [-1,1]){
        const u=s*edge,t=dir*seat
        m.box(u,rise+1.94,t,.305,3.88,.305,red)
        m.box(u,rise+.31,t,.396,.55,.396,slate,'stone')
        m.box(u,rise+3.56,t,.47,.18,.53,fir)
        m.box(u,rise+3.68,t,.75,.12,.68,red)
        m.beam([u,rise+3,t],[u-s*.86,rise+3.78,t],.155,.165,oak)
        m.beam([u,rise+3,t],[u,rise+3.91,t-dir*.93],.155,.165,oak)
        obstacle(x+(alongX?t:u),z+(alongX?-u:t),.32,.32,rise+3.92)
      }
    }
    tiledRoof(m,rw,rd,roofRise,'slate',eave)
    obstacle(x,z,alongX?rd:rw,alongX?rw:rd,eave+roofRise,rise+3.67,
      {side:alongX,hw:rw/2,hd:rd/2,eave,rise:roofRise,hip:.49,wing:.68})
  }
  const structure=supports.finish('bridge supports')
  // Keep the joinery inside the unbroken strip, including mip margins.
  for(const part of [rails,structure])for(const mesh of part.children){
    const wood=mesh.material===materials.wood
    if(!wood&&mesh.material!==materials.stone)continue
    const uv=mesh.geometry.attributes.uv
    for(let i=0;i<uv.count;i++){
      const u=uv.getX(i),v=uv.getY(i)
      uv.setXY(i,.04+.92*u/(.6+Math.abs(u)),.894+.088*v/(.45+Math.abs(v)))
    }
  }
  group.add(structure)
  return group
}
