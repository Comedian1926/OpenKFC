import {Color} from 'three'
import {meshWriter} from '../architecture/mesh.js'
import {rng} from '../craft.js'
import {marshPages} from './marshPlan.js'

const {sin,cos,PI}=Math
const turn=2.39996
export const marshNames={reed:'青芦',plume:'芦雪',cattail:'香蒲',plantain:'泽泻',
  smartweed:'水蓼',osier:'杞柳',withe:'冬柳'}
export function marshModel({kind,age},season){
  if(season==='winter'){
    if(kind==='osier')return 'withe'
    if(kind==='reed'&&age>.36)return 'plume'
    return kind==='cattail'&&age>.64?kind:null
  }
  if(kind==='reed')return season==='autumn'&&age>.16?'plume':'reed'
  if(season==='spring'&&kind==='cattail')return 'reed'
  if(season==='spring'&&kind==='smartweed'&&age<.72)return null
  if(season==='autumn'&&kind==='plantain'&&age<.67)return null
  return kind
}

// The shared vine surface reads its wind weight from V. Derive it from
// elevation so a blade, its node and both sides of a seam move together.
function foliage(m,fine){
  function quad(color,a,b,c,d,light){
    const flex=p=>Math.min(1.45,Math.max(0,p[1]*.72))
    return m.quad('vine',color,a,b,c,d,[0,flex(a),1,flex(b),1,flex(c),0,flex(d)],light)
  }
  function blade([x,y,z],a,length,rise,arch,width,color){
    const c=cos(a),s=sin(a)
    function point(t,side){
      const w=side*width*(fine?1:1.65)*(1-t)*(.38+2.6*t)
      return [x+c*t*length-s*w,y+rise*t+4*arch*t*(1-t)+w*.43*sin(a+2*t),z+s*t*length+c*w]
    }
    const tip=point(1,0)
    if(!fine){
      quad(color,point(0,0),point(.49,-1),tip,point(.49,1),.93)
      return
    }
    m.shadowPatch('vine',()=>{
      const root=quad(color,point(0,-1),point(0,1),point(.32,1),point(.32,-1),.62)
      const mid=quad(color,point(.32,-1),point(.32,1),point(.7,1),point(.7,-1),.89)
      const end=quad(color,point(.7,-1),point(.7,1),tip,tip,1.08)
      return [root,mid+1,end+2,root,end+2,mid]
    })
  }
  // Tapered shoots spring in fans from below the soil. Each joint returns
  // the centre of the actual straight section, including on the coarse tier.
  function stem(x,z,a,lean,height,radius,color){
    const n=fine?3:1,c=cos(a),s=sin(a)
    function node(t){
      const k=Math.min(n-1,Math.floor(n*t)),f=n*t-k
      const run=lean*(.34*t+.66*(k*k+f*(2*k+1))/(n*n))
      return [x+c*run,-.09+(height+.09)*t,z+s*run]
    }
    function rim(t,i){
      const [u,y,v]=node(t),w=radius*(1-.64*t)*(fine?1:2.5)
      const angle=a+i*(fine?2*PI/3:PI)+1.1
      return [u+cos(angle)*w,y,v+sin(angle)*w]
    }
    for(let k=0;k<n;k++)for(let i=0;i<(fine?3:1);i++){
      const u=k/n,v=(k+1)/n
      quad(color,rim(u,i),rim(u,i+1),rim(v,i+1),rim(v,i),.55+.45*v)
    }
    return node
  }
  return {blade,stem,quad}
}

function reeds({blade,stem},fine,plume){
  const r=rng(3619)
  for(let i=0;i<(fine?8:5);i++){
    const a=i*turn+.38*r(),reach=.34*Math.sqrt(r()),h=i===0?1.91:1.16+r()*.66
    const node=stem(cos(a)*reach,sin(a)*reach,a,.09+.32*r(),h,.014,plume?0xb09753:0x8e9c45)
    for(let j=0;j<6;j++){
      if(!fine&&j%2===0)continue
      const t=.19+.136*j,side=a+j*3.38
      blade(node(t),side,.53-.04*j,.03+.037*j,.195-.014*j,.046,
        plume?[0x87813d,0xb4a456,0x928b48][j%3]:[0x456637,0x68913f,0x92a44c][j%3])
    }
    if(!plume||i===3||i===6)continue
    // The soft head arches out of the last leaf sheath. Short lower
    // spikelets spread to either side, the terminal spray bends downwind.
    for(let j=0;j<(fine?9:4);j++){
      const t=j/9,side=a+.57*sin(j*turn)
      blade(node(.91+.09*t),side,.19+.16*cos(j*turn),j===0?.39:.22+.13*sin(j*turn),
        .061,fine?.029:.044,[0xffefc8,0xd4ad79,0xe7cb9c][j%3])
    }
  }
}

function cattails({blade,stem,quad},fine){
  for(let i=0;i<(fine?26:12);i++){
    const a=i*turn,d=.06+.18*(1+sin(3.53*i))
    blade([d*cos(a),-.09,d*sin(a)],a,.41+.28*sin(i*1.7),1.54-d*1.7,.23,.035,
      [0x447046,0x799346,0x4d7941,0x809c54][i%4])
  }
  for(let i=0;i<3;i++){
    const a=turn*i,h=1.73-i*.167
    const node=stem(.21*cos(a),.21*sin(a),a,.17,h,.014,0x849343)
    const count=fine?6:2
    const at=(k,t,w)=>{
      const [x,y,z]=node(t),angle=a+2*PI*k/count
      return [x+w*cos(angle),y,z+w*sin(angle)]
    }
    for(let k=0;k<(fine?count:1);k++){
      const w=fine?.035:.064
      quad(0x6d3820,at(k,.78,w),at(k+1,.78,w),at(k+1,.94,w),at(k,.94,w))
      if(fine)for(const [t,u] of [[.78,.76],[.94,.956]])
        quad(0x91532d,at(k,t,w),at(k+1,t,w),node(u),node(u))
    }
  }
}

function margin({blade,stem,quad},fine,red){
  const r=rng(517)
  for(let i=0;i<(fine?9:5);i++){
    const a=i*turn,d=.31*r(),x=d*cos(a),z=d*sin(a)
    const node=stem(x,z,a,.07+.26*r(),i===0?.93:.48+r()*.38,.009,red?0x9d5642:0x789244)
    for(let k=0;k<(fine?4:2);k++){
      const side=a+turn*k
      if(red)blade(node(.31+.13*k),side,.21,.09,.053,.051,k%2?0x70803c:0x8c903f)
      else blade([x,-.075,z],side,.18+.13*cos(i+k),.51+.14*sin(k+i),.12,.104,k%2?0x588549:0x3f7446)
    }
    if(!red&&i>3)continue
    for(let j=0;j<(fine?6:3);j++){
      const b=a+j*turn,t=1-j*.038
      const [u,y,v]=node(t)
      if(red){
        blade([u,y,v],b,.042,.073,.013,.024,j%2?0xe78475:0xc65358)
      }else{
        // White three-petal flowers borne on branching pedicels.
        const tip=[u+.101*cos(b),y+.06,v+.101*sin(b)]
        quad(0x91a452,[u-.005,y,v],[u+.005,y,v],tip,tip)
        for(let k=0;k<3;k++)blade(tip,b+k*2*PI/3,.04,.012,.009,.022,0xfff4cc)
      }
    }
  }
}

function willow({stem,blade,quad},fine,bare){
  // Flexible coppice shoots, not single-trunk trees. Keep the occupied
  // centre low and let the outer sprays hang beyond the upright stems.
  const r=rng(23539)
  for(let i=0;i<(fine?9:6);i++){
    const a=i*turn+.2*r(),d=.12+.24*r(),lean=.25+d*1.42
    const node=stem(d*cos(a),d*sin(a),a,lean,i===0?2.13:2.39-2.7*d+.17*r(),.017,0x83603b)
    for(let j=0;j<(fine?5:4);j++){
      const t=1-j*.12,side=a+turn*j
      const [x,y,z]=node(t),dx=.36*cos(side),dz=.36*sin(side)
      const lift=.18+.14*cos(i+j)
      const tip=[x+dx,y+lift,z+dz],w=fine?.011:.026
      const edge=s=>[x-s*w*sin(side),y,z+s*w*cos(side)]
      quad(0xb17b40,edge(-1),edge(1),tip,tip)
      if(bare)continue
      for(let k=0;k<(fine?5:3);k++){
        const f=1-k*.17
        blade([x+dx*f,y+lift*f,z+dz*f],side+(k%2?-1:1)*(.21+k*.21),
          .23+.091*sin(i+k),-.13+.052*k,.065,fine?.052:.079,
          [0x678247,0x859f58,0x517349,0x9aaa62][(i+j+k)%4])
      }
    }
  }
}

export function marshModule(art,key,fine){
  const m=meshWriter(art),f=foliage(m,fine)
  if(key==='reed'||key==='plume')reeds(f,fine,key==='plume')
  else if(key==='osier'||key==='withe')willow(f,fine,key==='withe')
  else if(key==='cattail')cattails(f,fine)
  else margin(f,fine,key==='smartweed')
  return m.finish('南郊·'+marshNames[key])
}

const year={
  spring:[.78,.53,1.03,1.28,.86],summer:[1,1,.93,1.07,.95],
  autumn:[1,.96,1.29,.94,.77],winter:[.85,.73,1.28,.94,.88]
}
export function marshKits(art,batch){
  const kits={},tint=new Color()
  for(const key of Object.keys(marshNames)){
    kits[key]=[batch(marshModule(art,key,true),192,true),batch(marshModule(art,key,false),512,false)]
  }
  return (i,j,p,view,low,focus,transform,place,season)=>{
    const cells=marshPages(i,j)
    if(!cells)return
    const [spread,growth,r,g,b]=year[season]
    const range=(low?108:168)*focus,near=(low?15:24)*focus
    for(const cell of cells){
      const distance=Math.hypot(cell.x-p.x,cell.z-p.z)
      if(distance>range+9||!view.inView(cell.x,cell.z,distance,11,true))continue
      for(const o of cell.parts){
        const model=marshModel(o,season)
        if(!model)continue
        const d=Math.hypot(p.x-o.x,p.z-o.z,p.y-1)
        const short=o.kind==='plantain'||o.kind==='smartweed'
        if(d>range*(short?.53:1)||!view.inView(o.x,o.z,d,2.7,true))continue
        const shrub=o.kind==='osier',width=o.width*(shrub?1:spread)
        // stream.place adds the terrain datum once to the copied matrix.
        transform.position.set(o.x,0,o.z)
        transform.rotation.y=o.yaw
        transform.scale.set(width,o.height*(shrub?1:growth),width)
        transform.updateMatrix()
        tint.setRGB(r*o.tone,g*(.15+.85*o.tone),b*(1.2-.2*o.tone))
        place(kits[model][d<near?0:1],tint)
      }
    }
  }
}
