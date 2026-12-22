import {rng} from '../craft.js'

// Recessed seal with a raised moulded rim. The earthen fracture cuts through
// both rings, so the chip is visible from below as well as from the front.
function castEnd(m,base,stamp,random,broken){
  if(broken){
    // A broken end exposes bedding mortar and an uneven ring of fired
    // clay. The recessed core closes the eave even where the seal is lost.
    const n=16, start=Math.floor(random()*n)
    const depth=Array.from({length:n},(_,j)=>((j+start)%n<6?.069:.018)+.017*random())
    const point=(j,r,d)=>[base[0]+r*Math.cos(2*Math.PI*j/n),base[1]-.014+r*Math.sin(2*Math.PI*j/n),base[2]+d]
    const center=point(0,0,.019)
    for(let j=0;j<n;j++){
      const k=(j+1)%n
      const a=point(j,.085,depth[j]),b=point(k,.085,depth[k])
      const c=point(k,.06,depth[k]-.009),d=point(j,.06,depth[j]-.009)
      m.quad('stone',0x56504b,point(j,.085,0),point(k,.085,0),b,a)
      m.quad('stone',depth[j]>.05?0x78766a:0xad815f,a,b,c,d,[0,0,.042,.025])
      m.quad('stone',0x473b32,d,c,center,center,[0,0,.08,.08],.66)
    }
    return
  }
  const n=16, chip=random()<.26?Math.floor(random()*n):-1
  const roll=(random()-.5)*.45, radius=.085+random()*.006
  const z=.101+(random()-.5)*.023, shift=(random()-.5)*.011
  const shade=[0x747872,0x666a62,0x85857b,0x6a706e][Math.floor(random()*4)]
  const scale=.8+.27*random()
  const ring=Array.from({length:n},(_,j)=>{
    const gap=chip===j
    const a=j*2*Math.PI/n
    const r=gap?.58:.982+random()*.034
    const x=r*Math.cos(a),y=r*Math.sin(a)
    const pt=(s,d)=>[base[0]+radius*s*x,base[1]-.014+shift+radius*s*y,base[2]+d]
    return {back:pt(.96,.004),lip:pt(1,z-(gap?.033:0)),inset:pt(.81,z+.006-(gap?.029:0)),
      face:pt(.737,z-.008),uv:[(stamp+.5+.292*r*Math.cos(a+roll))/8,.643+.291*r*Math.sin(a+roll)]}
  })
  const center=[base[0],base[1]-.014+shift,base[2]+z-.002]
  for(let j=0;j<n;j++){
    const p=ring[j],q=ring[(j+1)%n]
    const clay=j===chip||(j+1)%n===chip?0x947758:shade
    m.quad('stone',clay,p.back,q.back,q.lip,p.lip,[0,0,.06,.12],.71)
    m.quad('stone',clay,p.lip,q.lip,q.inset,p.inset,[0,0,.054,.022],1.21)
    m.quad('stone',clay,p.inset,q.inset,q.face,p.face,[0,0,.05,.02],.59)
    m.quad('drip',0xb7b8ab,p.face,q.face,center,center,[...p.uv,...q.uv,(stamp+.5)/8,.643,0,0],scale)
  }
}

function waterTongue(m,pt,u,random){
  // A pointed drip tile bridges each joint. Vary projection and tip loss.
  const [x,y,z]=pt(u,0)
  const drop=random()<.11?.084:.133+random()*.023
  const peak=z+.082+random()*.022
  const point=(i,lift=0,out=0)=>[x+.092*i,y+lift-drop*(1-Math.abs(i)**1.36),peak+out]
  for(let j=-3;j<3;j++){
    const a=j/3,b=(j+1)/3
    m.quad('stone',0x69716d,point(a),point(b),point(b,drop*(1-Math.abs(b)**1.36)+.013,-.029),point(a,drop*(1-Math.abs(a)**1.36)+.013,-.029),[0,0,.04,.12])
    m.quad('detail:stone',0x88877b,point(a,0,.002),point(b,0,.002),point(b,.014,.006),point(a,.014,.006),[0,0,.04,.017])
    m.quad('stone',0x434641,point(a,0,-.102),point(b,0,-.102),point(b),point(a),[0,0,.04,.103])
  }
}

// Run the clay cylinders straight uphill. Each lane stops where it intersects
// the hip, so the courses stay parallel even as the roof narrows.
export function barrelTiles(m,pt,a,r,len,tint,streetSeed=null) {
  const random=rng(streetSeed)
  const leaves=rng((streetSeed??0)*83+19)
  const faults=rng((streetSeed??0)*973+11)
  const stamp=streetSeed===null?0:streetSeed%8
  const count=2*Math.round(a/.306)
  const span=(2*a-.072)/count
  const aged=streetSeed!==null
  // Eight intervals follow the arch. The straight shoulders at either
  // end are intentionally split from the cylindrical surface.
  const arc=Array.from({length:9},(_,j)=>{
    const a=Math.PI*j/8
    return [.5-.255*Math.cos(a),.012+.066*Math.sin(a)]
  })
  const section=aged?[[0,0],...arc,[1,0]]:[[0,0],[.245,.012],[.335,.052],[.5,.077],[.665,.052],[.755,.012],[1,0]]
  for(let i=0;i<count;i++){
    const loss=aged && random()<.41?Math.floor(random()*(section.length-2))+1:-1
    const tilt=aged?(random()-.5)*.023:0
    const left=-a+.036+i*span
    const base=pt((left+.5*span)/a,0)
    const tone=1.18+.19*Math.sin(i*139.2)+.09*Math.sin(i*.379)
    // Give each overlapping tile a slightly raised rounded lip. All sections
    // follow the same cut plane at the hip, including the short corner tiles.
    const courses=Math.ceil(len/.328)
    const phase=i*7.69+(streetSeed??0)*.49
    const seam=j=>j===0||j===courses?j:j+.104*Math.sin(phase)+.062*Math.sin(phase*5.7+j*2.31)
    for(let j=0;j<courses;j++){
      const a0=seam(j),b0=seam(j+1)
      const row=(k,h,t,lip)=>{
        // Warped clay stays registered at both channel edges. Adjacent
        // pieces share the displacement at their common overlap.
        const edge=k===0||k===1
        const fraction=(t-a0)/(b0-a0)
        const bow=edge?0:Math.sin(k*Math.PI)
        const x=left+k*span+.011*bow*Math.sin(phase+1.64*t)
        const limit=a===r?1:Math.min(1,(a-Math.abs(x))/(a-r))
        const along=edge?j+fraction:t
        const v=Math.max(0,Math.min(limit,along/courses))
        const warp=.008*bow*Math.sin(phase*3.3+1.83*t)
        const pos=pt(x/Math.max(.001,a*(1-v)+r*v),v,h+lip+warp)
        if(v===0)pos[2]+=.047+h*.45
        // Eight repeats per map. Keep the physical slope fraction separate
        // from the texture's course number when a hip clips a tile.
        const clay=edge?v*courses:j+(v*courses-a0)/(b0-a0)
        return {pos,v,uv:[(i+k)/8,clay/8],clipped:limit*courses<along-.001}
      }
      const ends=[[a0,.001],[a0+.028,.024+.006*Math.sin(i*34+j*17)],[b0,.001]]
      const verts=ends.map(([v,lip],end)=>section.map(([k,h],ix)=>{
        const nick=ix===loss&&j===0&&end<2
        const p=row(k,h,v+(nick?.112:0),lip)
        if(aged){
          p.pos[1]+=tilt*Math.sin(k*Math.PI)*(1-p.v)
          if(nick)p.pos[1]-=.015
        }
        return p
      }))
      const stain=.98+.193*Math.sin(17.113*j+15.21*i)+.058*Math.sin(j*11.69)
      if(aged){
        // Never break a cut hip tile. Two irregular fracture fronts expose
        // the underlay without touching the shared edges of adjoining courses.
        const fault=faults()
        if(fault<.049&&j>0&&j<courses-1&&verts[2].every(p=>!p.clipped)){
          const gap=.26+faults()*.36
          const top=[],bottom=[],bed=[],lower=[]
          for(const [ix,[k,h]] of section.entries()){
            const strength=Math.max(0,Math.sin(k*Math.PI))
            const cut=a0+.122+.153*faults()+.074*Math.cos(ix*2)
            const end=Math.min(b0-.053,cut+gap*(.35+.65*strength)+.082*faults())
            // Finish flush with the neighbouring drainage pan.
            const edge=ix===0||ix===section.length-1
            const left=row(k,h,cut,edge?.001:.005),right=row(k,h,end,edge?.001:.006)
            left.pos[1]+=tilt*strength*.63
            right.pos[1]+=tilt*strength*.63
            bottom.push(left);top.push(right)
            bed.push(row(k,0,end,edge?.001:-.008));lower.push(row(k,0,cut,edge?.001:-.008))
          }
          for(const [first,last] of [[0,1],[1,9],[9,10]]){
            m.tileStrip(tint,verts[0],verts[1],first,last,tone*stain*.47)
            m.tileStrip(tint,verts[1],bottom,first,last,tone*stain)
            m.tileStrip(tint,top,verts[2],first,last,tone*stain*.87)
          }
          for(let k=0;k<10;k++){
            const strip=(a,b,col,v)=>m.quad('stone',col,a[k].pos,a[k+1].pos,b[k+1].pos,b[k].pos,[0,0,.032,.086],v)
            strip(lower,bed,0x53493e,.65)
            strip(bottom,lower,0x956948,.89)
            strip(bed,top,0xbb9069,.94)
          }
          continue
        }
        const patch=fault>.93&&j>0?0x59676b:fault>.875&&j>0?0xaa9072:tint
        if(verts[0].some((p,k)=>p.uv[1]!==verts[2][k].uv[1])){
          for(const [first,last] of [[0,1],[1,9],[9,10]]){
            m.tileStrip(tint,verts[0],verts[1],first,last,tone*stain*.47)
            m.tileStrip(patch,verts[1],verts[2],first,last,tone*stain)
          }
        }
      }else for(let k=0;k<section.length-1;k++)for(let t=0;t<2;t++){
        const p=verts[t][k],q=verts[t][k+1],s=verts[t+1][k+1],u=verts[t+1][k]
        if(p.uv[1]===u.uv[1]&&q.uv[1]===s.uv[1])continue
        m.quad('tiles',tint,p.pos,q.pos,s.pos,u.pos,[...p.uv,...q.uv,...s.uv,...u.uv],tone*stain*(t?1:.47))
      }
      // Windblown ginkgo leaves are caught inside the channels of the eaves.
      if(aged&&leaves()<.047&&j>0&&j<courses-2&&!verts[2][0].clipped){
        const cx=.102+.04*leaves(),cy=.22+leaves()*.45
        const scale=.076+leaves()*.048,angle=(leaves()-.5)*1.39
        const leaf=(x,y,h)=>{
          const k=cx+scale*(x*Math.cos(angle)-y*Math.sin(angle))
          return row(k,.016+h,j+cy+scale*(x*Math.sin(angle)+y*Math.cos(angle)),0).pos
        }
        const stem=leaf(0,-.7,.004)
        const hue=[0xa77a39,0xbf903d,0xd8aa49,0x7b642d][Math.floor(4*leaves())]
        const tips=[[-.84,.14],[-.69,.58],[-.22,.78],[0,.49],[.23,.74],[.63,.51],[.83,.08]]
        for(let n=1;n<tips.length;n++){
          const tip=j=>leaf(...tips[j],.008+.012*Math.abs(j-3))
          m.quad('detail:stone',hue,tip(n),tip(n-1),stem,stem,[0,0,.063,.05],n%2?.91:1.09)
        }
      }else if(!aged&&Math.sin(i*102+j*79.2)>.958&&j<courses-3&&j>0){
        const leaf=(u,v,h)=>row(u,h,j+v,0).pos
        const hue=i%2?0xb88738:0xd8a447
        const centre=leaf(.114,.399,.051)
        m.quad('stone',hue,leaf(.04,.26,.041),leaf(.23,.47,.055),leaf(.12,.57,.072),centre)
        m.quad('stone',hue,leaf(.04,.26,.041),centre,leaf(.12,.57,.072),leaf(.002,.493,.048))
      }
    }
    if(aged){
      castEnd(m,base,stamp,random,(i+streetSeed)%11===3||faults()<.04)
      if(i>0)waterTongue(m,pt,left/a,random)
      continue
    }
    // The ceramic face projects beyond the timber fascia. Map the flower seal
    // from the same texture as the distant eaves.
    const rim=(j,z)=>{
      const t=j*Math.PI/4
      const x=Math.cos(t), y=Math.sin(t)
      return [[base[0]+x*.087,base[1]-.012+y*.087,base[2]+z],[(i+.5+x*.363)/8,.643+y*.354]]
    }
    const center=[base[0],base[1]-.012,base[2]+.108]
    for(let j=0;j<8;j++) {
      const [p,u]=rim(j,.101),[q,v]=rim(j+1,.101)
      m.quad('drip',0xb3b1a3,p,q,center,center,[...u,...v,(i+.5)/8,.643,0,0])
      m.quad('stone',0x606760,rim(j,0)[0],rim(j+1,0)[0],q,p)
    }
  }
}

// A bed of mortar, interlocking edge pieces, and rounded glazed coping.
export function crown(m,half,base,hero,lift=()=>0){
  if(lift(half)!==0){
    for(const [h,d,w,c] of [[.08,.358,.21,0x666961],[.196,.29,.054,0x8c8a74]]){
      const p=i=>{const x=(half+.14)*(i/8-1);return [x,base+h+lift(x),0]}
      for(let j=0;j<16;j++)m.beam(p(j),p(j+1),d,w,c,'stone',true)
    }
  }else{
    m.box(0,base+.08,0,half*2+.32,.21,.358,0x666961,'stone')
    m.box(0,base+.196,0,half*2+.28,.054,.29,0x8c8a74,'stone')
  }
  const n=Math.ceil(half*2/(hero ? .312 : .59))
  const width=half*2/n
  for(let j=0;j<n;j++){
    const x=j*width-half
    const color=[0x636b66,0x6b746e,0x706f64,0x606863,0x7f796a][(j*j+j*7+1)%5]
    const edge=(p,t)=>[p,base+lift(p)+.203+.101*Math.sin(t),.145*Math.cos(t)]
    for(let k=0;k<5;k++) {
      const a=k*Math.PI/5,b=(k+1)*Math.PI/5
      m.quad('stone',color,edge(x,a),edge(x+width,a),edge(x+width,b),edge(x,b),[x,.2*k,x+width,.2*k+.2])
    }
    if(hero)m.box(x,base+lift(x)+.139,0,.018,.137,.369,0x54584d,'stone')
  }
  // Inward-curling chiwei, with a broad ceramic base and a fluted taper.
  for(const dir of [-1,1]){
    const x=dir*half,y=base+lift(x)
    const path=[[0,.124,.27],[.15,.26,.252],[.211,.473,.172],[.14,.656,.121],[-.039,.83,.086],[-.248,.917,.021]]
    for(let k=0;k<path.length-1;k++){
      const pos=(i,j)=>{
        const [d,h,r]=path[i],a=j*Math.PI/4
        return [x+dir*d+Math.cos(a)*r,y+h,Math.sin(a)*r]
      }
      for(let j=0;j<8;j++){
        m.quad('stone',j%2 ? 0x67706a : 0x787e72,pos(k,j+1),pos(k,j),pos(k+1,j),pos(k+1,j+1))
      }
    }
    for(let j=0;j<3;j++){
      m.beam([x-dir*.045,y+.248+j*.115,0],[x+dir*(.58-j*.06),y+.39+j*.16,0],
        .196-j*.027,.127-j*.018,j===0?0xa18b60:0x65736b,'stone',true)
    }
    for(const s of [-1,1]) {
      m.lathe(x+dir*.073,y+.286,s*.192,[[.087,0],[.099,.073],[.058,.127],[0,.153]],0xb29560,'stone')
    }
  }
}

// Cast ceramic end discs on the lower formal eaves. Centres use the same
// 24 cm spacing and UV phase as the flat fascia underneath the near layer.
export function eaveCaps(m,pt,a,gap) {
  const step=.24, count=Math.floor(a/step)
  for(let i=-count;i<count;i++){
    const x=(i+.5)*step
    if(Math.abs(x)<gap+.092)continue
    const [cx,cy,cz]=pt(x/a,0,-.079)
    const edge=(j,front)=>{
      const angle=j*Math.PI*.25, dx=Math.cos(angle),dy=Math.sin(angle)
      const r=front?.084:.091
      return {v:[cx+r*dx,cy+r*dy,cz+(front?.061:.001)],uv:[(.5+.367*dx)/8,.641+.364*dy]}
    }
    const middle=[cx,cy,cz+.074]
    const tint=[0xb4ad94,0xb0a888,0xa39f86,0xbeb197][(i+count)%4]
    for(let j=0;j<8;j++){
      const p=edge(j,true),q=edge(j+1,true)
      m.quad('detail:drip',tint,p.v,q.v,middle,middle,[...p.uv,...q.uv,.0625,.641,0,0])
      m.quad('detail:stone',0x77776a,edge(j,false).v,edge(j+1,false).v,q.v,p.v)
    }
  }
}
