import * as T from 'three'
import {brocade} from './costume.js'

const {sin,cos,PI,abs}=Math
const {smoothstep}=T.MathUtils
// Width, depth, jaw, topknot, waist fullness, shoulder breadth, height, portraits.
// Each cut uses the original bind pose, hand positions and shoes.
const builds=[
  [1.09,1.12,1.09,.35, .04, .08,1.75,[1,4]],
  [.95,.94,.93,1.08,-.06,.02,1.82,[0,4]],
  [1.16,1.19,1.1,.46,.13,-.04,1.62,[6,1]],
  [.98,1.03,.96,.25,.045,-.04,1.60,[2,7]],
  [1.02,1,1.04,.84,-.025,.04,1.72,[0,4]],
  [.92,.92,.91,1.18,-.05,-.01,1.66,[1,0]],
  [.89,.94,.90,.29,-.08,-.04,1.65,[8,9]],
  [1.02,1.05,.97,.37,.04,-.045,1.60,[10]],
  [.94,.97,.94,.32,.025,-.06,1.53,[11]],
  [.94,1,.98,.19,.025,-.05,1.10,[3]],
  [.98,1.04,1.03,.15,.045,-.04,1.23,[5]]
]

// Use the full street roster index. Reducing crowd density must not
// change the height, family likeness or dress of the remaining walkers.
export function residentLook(kind,id,role,dye){
  const vendor=role==='摊主',official=role==='禁卫'||role==='内侍'
  const woman=kind==='woman',child=kind==='child'
  const seed=Math.imul(id+1,0x9e3779b1)>>>0
  const pick=list=>list[Math.floor(seed/4294967296*list.length)]
  const build=official?pick([0,1,4]):child?9+id%2:woman?(role==='宫人'?6:pick([6,7,6,8,7])):pick([0,1,2,4,3,5])
  const elder=build===3||build===8
  const [width,girth,,,,,height,faces]=builds[build]
  const variant=(seed>>>12)&1
  const portrait=faces[variant%faces.length]
  const age=child?'child':elder?'elder':'adult'
  const style=official?'robe':woman?(vendor?'skirt':'pleats'):child?(id%2?'coat':'short'):
    vendor?['apron','coat','robe','apron','short'][id%5]:
    role==='顾客'&&variant?'robe':['tucked','short','robe','coat','short','robe'][id%6]
  const hat=official?'cap':child?(id%2?'twins':'tuft'):elder?(woman?'wrap':variant?'cap':'straw'):
    woman?(role==='宫人'||!vendor&&id%5===0?'flower':vendor&&id%2?'wrap':'chignon'):
    style==='robe'?'cap':style==='tucked'||style==='apron'?'wrap':['wrap','cap','bun','straw'][(id+dye)%4]
  return {build,age,portrait,style,hat,width,girth,formal:official||role==='宫人',height:height+.048*sin(id*7.77)}
}

// The portrait and the sides of the head use separate UV islands. Accumulate
// normals across their common edge without welding UVs or changing skin weights.
function shapeNormals(g,bind){
  const {position,normal}=g.attributes
  const shared=new Map(),sums=[]
  for(let i=0;i<bind.count;i++){
    if(bind.getY(i)*1.86<1.47||abs(bind.getZ(i))*1.86>.115)continue
    const key=[bind.getX(i),bind.getY(i),bind.getZ(i)].join('/')
    if(!shared.has(key))shared.set(key,new T.Vector3())
    sums[i]=shared.get(key)
  }
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  const ids=g.index.array
  for(let i=0;i<ids.length;i+=3){
    const j=ids[i],k=ids[i+1],l=ids[i+2]
    if(!sums[j]&&!sums[k]&&!sums[l])continue
    a.fromBufferAttribute(position,j)
    b.fromBufferAttribute(position,k).sub(a)
    c.fromBufferAttribute(position,l).sub(a)
    b.cross(c).normalize()
    sums[j]?.add(b);sums[k]?.add(b);sums[l]?.add(b)
  }
  sums.forEach((v,i)=>{
    if(v.lengthSq()<1e-10)return
    v.normalize()
    normal.setXYZ(i,v.x,v.y,v.z)
  })
}

function tailor(source,index){
  const [,,jaw,bun]=builds[index]
  const g=source.clone(),p=g.attributes.position
  // Chin length, nose projection, eye spacing, tilt and cheek width.
  const [chin,nose,spacing,tilt,cheeks]=[
    [.015,.008,.09,-.004,.08],[-.005,-.004,-.055,.003,-.06],
    [.009,.004,-.03,.001,.135],[.022,.012,.065,-.003,-.04],
    [-.008,-.003,.1,.004,.06],[.018,.007,-.075,.002,-.09],
    [-.007,-.005,.05,.004,.01],[.004,.002,-.04,.002,.08],[-.012,-.004,.07,.001,.04],
    [-.018,-.01,.095,.001,.1],[-.014,-.008,.045,.003,.12]
  ][index]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)*1.86-.106,y=p.getY(i)*1.86,z=p.getZ(i)*1.86
    const cheek=(1-smoothstep(abs(z),.09,.134))*smoothstep(y,1.46,1.54)*(1-smoothstep(y,1.57,1.69))
    const knot=smoothstep(y,1.69,1.76)*(1-smoothstep(x,-.1,.005))
    // Only tuck projecting locks. A flat clipping plane here used to
    // push the whole forehead behind the brow ridge under a kerchief.
    const fringe=smoothstep(y,1.632,1.64)*(1-smoothstep(y,1.692,1.725))
    const hairline=.107-10*(z-.005)**2
    const forward=x+cheek*(jaw-1)*.044-fringe*Math.max(0,x-Math.max(.042,hairline))
    const collarBack=1-smoothstep(x,-.077,-.058)
    const collarSide=(1-smoothstep(x,-.028,.02))*smoothstep(abs(z),.05,.075)
    const oldCollar=Math.max(collarBack,collarSide)*smoothstep(y,1.415,1.474)*(1-smoothstep(y,1.535,1.552))
    const height=y+(y-1.716)*(Math.min(bun,.88)-1)*knot-.069*oldCollar
    const neck=(1-smoothstep(abs(z),.063,.09))*smoothstep(y,1.332,1.427)*(1-smoothstep(y,1.486,1.53))
    const breadth=z*(1-neck*(index>=6?.17:.075)+(jaw-1)*cheek)
    const face=smoothstep(x,.03,.083)
    const mask=(a,b)=>face*Math.exp(-a*a-b*b)
    const eye=mask((y-1.611)/.023,(abs(z-.005)-.032)/.024)
    const jawline=mask((y-1.512)/.047,z/.062)
    const bridge=mask((y-1.574)/.028,(z-.005)/.018)
    const cheekbone=mask((y-1.59)/.053,(abs(z)-.068)/.036)
    // Increase the head-to-body ratio continuously across the child's neck.
    const headScale=index>=9?smoothstep(y,1.46,1.54)*(index===9?.22:.16):0
    const brow=mask((y-1.628)/.015,(abs(z-.005)-.028)/.035)
    const lip=mask((y-1.542)/.012,(z-.005)/.022)
    const relief=.0025*cheekbone-.002*eye+.0015*lip-(index>=6?.006:.003)*brow
    // Draw the original raised collar under the folded cloth lining.
    const tuck=smoothstep(y,1.3,1.39)*(1-smoothstep(y,1.462,1.523))
    const taper=(1-.59*tuck*(1-smoothstep(abs(z),.15,.21)))*(1-.41*oldCollar)
    // Curve the root of the former braid into the back of the skull.
    const nape=smoothstep(y,1.54,1.576)*(1-smoothstep(y,1.686,1.755))
    const back=nape*Math.max(0,-x-.101+Math.min(.045,6*z*z)+.018*(1-smoothstep(y,1.576,1.615)))
    const underCuff=smoothstep(abs(z),.55,.6)*(1-smoothstep(abs(z),.625,.665))
    p.setXYZ(i,(.106+taper*(forward+back)+(.025-x)*.46*underCuff+x*headScale+nose*.78*bridge+.28*chin*jawline+relief)/1.86,
      (height+(.5*underCuff)*(1.355-y)+(y-1.53)*headScale-.42*chin*jawline+.38*tilt*eye*(abs(z-.005)-.032)/.018)/1.86,
      (taper*breadth+z*headScale+.64*z*(spacing*eye+cheeks*cheekbone))/1.86)
  }
  // Reuse the eight existing maps independently for garments and skin.
  const bind=source.attributes.position
  // Keep painted highlights aligned to the portrait even on a child's
  // enlarged head. All builds share this immutable source attribute.
  g.setAttribute('portraitBind',bind)
  const cloth=[],skin=[],indices=g.index.array
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    const y=(p.getY(a)+p.getY(b)+p.getY(c))*1.86/3
    const side=(bind.getZ(a)+bind.getZ(b)+bind.getZ(c))*1.86/3
    const z=abs(side)
    // Remove the remainder of the player's braid behind the right ear.
    const x=(bind.getX(a)+bind.getX(b)+bind.getX(c))*1.86/3-.106
    if(y>1.414&&y<1.583&&x<-.094&&side>.049)continue
    // Keep the footwear, fingertips and neck. The new cloth replaces
    // the hero's hard shoulder panels, bracers, coat tails and boots.
    if(y>.135&&z<.596&&(y<1.414||(y<1.496&&z>.069)||z>.142))continue
    // Use a single complexion down to the V of the collar. Face and
    // outfit indices are independent, including at the edge of the jaw.
    const target=(y>1.33&&z<(y>1.488?.134:Math.min(.069,(y-1.28)*.49)))||z>.651?skin:cloth
    target.push(a,b,c)
  }
  g.setIndex(cloth.concat(skin))
  g.clearGroups();g.addGroup(0,cloth.length,0);g.addGroup(cloth.length,skin.length,1)
  shapeNormals(g,bind)
  g.computeBoundingSphere();g.computeBoundingBox()
  return g
}

// An overlay follows the same skeleton as the original shirt. Generate all
// pieces of one outfit in one draw, in metres in the source's +X bind pose.
function outfit(skeleton,build,style,hat,dye,formal){
  const [width,girth,,,fullness,shoulders]=builds[build]
  const palette=formal?[0x294560,0x842f25,0x925627,0x24625d,0xaf8d60,0x653555,0x4a5e3d,0x2e3138]:
    [0x556471,0x886050,0xaf9c7b,0x697975,0xc1b49a,0x796663,0x787c64,0x4d5155]
  const base=palette[dye],contrast=palette[[2,7,0,1,6,3,4,5][dye]]
  const edge=formal?0xcbab72:[0x737975,0x4c4139,0x706653,0x8a8875,0x756854,0x9f8a77,0x514c3c,0x796b5b][dye]
  const ink=0x403833
  const pos=[],uv=[],color=[],bones=[],weights=[],idx=[]
  let strawStart=0,strawEnd=0
  const bone=name=>skeleton.bones.findIndex(o=>o.name===name)
  const head=bone('Head'),waist=bone('Waist'),chest=bone('Spine02')
  const left=bone('L_ThighTwist01'),right=bone('R_ThighTwist01')
  function sheet(cols,rows,fn,tile=0,vertical=4){
    const start=pos.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const u=i/cols,v=j/rows
      const [x,y,z,colour,joint,second=joint,f=0,shade=1]=fn(u,v,j,i)
      const c=new T.Color(colour).multiplyScalar(shade)
      pos.push((x+.106)/1.86,y/1.86,z/1.86);color.push(c.r,c.g,c.b)
      uv.push(tile?u*tile:.025,tile?v*vertical:.025)
      bones.push(joint,second,0,0);weights.push(1-f,f,0,0)
      if(j&&i){
        const k=start+j*(cols+1)+i
        idx.push(k-cols-2,k-1,k,k-cols-2,k,k-cols-1)
      }
    }
  }
  function ring(profile,col,joint,flutes=0){
    sheet(flutes?72:48,profile.length-1,(u,v,j)=>{
      const [y,x,z,at=0,c=col]=profile[j],a=2*PI*u
      const t=1+flutes*cos(18*a)
      return [at+t*x*cos(a),y,t*z*sin(a),c,joint,joint,0,1+flutes*9*cos(18*a)]
    },flutes?22:12,flutes?3:.65)
  }
  // Keep pins, ribbons and hair on the same head joint, including on turns.
  function oval(x,y,z,rx,ry,rz,tint,rib=0){
    const small=Math.max(rx,ry,rz)<.027
    sheet(small?8:16,small?5:10,(u,v)=>{
      const a=2*PI*u,b=PI*v,r=sin(b)
      return [x+rx*r*cos(a),y-ry*cos(b),z+rz*r*sin(a),tint,head,head,0,1+rib*cos(a*8)]
    })
  }
  if(hat==='chignon'||hat==='flower'){
    const high=hat==='chignon'
    oval(-.115,1.635,0,.07,.13,.098,0x241a17,.1)
    oval(-.078,high?1.787:1.745,0,.084,high?.104:.075,.09,0x251b18,.12)
    oval(-.066,high?1.756:1.732,0,.088,.014,.096,base)
    oval(-.066,1.765,0,.006,.006,formal?.157:.107,formal?edge:0x5d4027)
    for(const side of [-1,1]){
      // Taper the locks behind the ear, tucking their tips into the nape.
      sheet(10,12,(u,v)=>{
        const a=u*PI*2,r=(1-v**3)*(.014+.004*sin(PI*v))
        return [-.024-.039*v+.018*sin(PI*v)+r*cos(a),1.691-.186*v,
          side*(.076+.016*sin(PI*v)-.014*v+r*sin(a)),0x271d19,head,head,0,.86+.12*cos(5*a)]
      })
      if(!formal&&(high||side===-1))continue
      if(formal)oval(-.065,1.765,.151*side,.008,.008,.016,edge)
      if(formal)oval(-.065,1.765,.163*side,.008,.009,.008,0x84b4a3)
      if(!high||side===1){
        // Overlapping curled silk petals on a gilt pin and a short
        // graduated string of seed pearls, all attached to the head.
        for(let layer=0;layer<2;layer++)for(let j=0;j<6;j++){
          const a=PI*j/3+layer*.45+side*.18
          sheet(6,5,(u,v)=>{
            const q=(2*u-1),w=q*(.002+.012*sin(PI*v)**.6)*(1-.26*layer)
            const r=.003+v*(.035-.014*layer)
            const x=.005+layer*.008+.004*q*q+.007*sin(v*PI)-.006*v
            return [x,1.72+r*sin(a)+w*cos(a),side*(.095+r*cos(a)-w*sin(a)),
              layer?0xd8a78b:0x985950,head,head,0,.42+.74*v+.13*cos(PI*q)]
          })
        }
        oval(.022,1.72,side*.095,.009,.008,.008,edge)
        if(!formal)continue
        oval(-.063,1.738,.155*side,.0015,.026,.0015,edge)
        for(let j=0;j<4;j++){
          const r=j===3?.005:.003
          oval(-.063,1.71-.009*j,.155*side,r,r*1.3,r,j===3?0x77aa98:0xf8deb2)
        }
      }
    }
  }else if(hat==='twins'||hat==='tuft'){
    for(const side of hat==='twins'?[-1,1]:[0]){
      const z=side*.122,y=side?1.747:1.817
      oval(-.032,y,z,.065,.067,.064,0x2b201c,.13)
      oval(-.032,y-.036,z*.87,.065,.013,.062,0x864537)
      if(side)sheet(3,7,(u,v)=>[-.04+.034*u-.027*v,1.714-.15*v,side*(.144+.017*sin(v*PI)),0x924d40,head])
    }
  }else if(hat==='straw'){
    strawStart=pos.length/3
    ring([[1.692,.32,.306,-.015],[1.708,.324,.31,-.015],[1.75,.214,.211,-.012],
      [1.801,.126,.121,-.012],[1.85,.045,.04,-.012],[1.852,0,0,-.012]],0x9c8059,head,.021)
    ring([[1.691,.324,.31,-.015],[1.704,.327,.313,-.015]],0x724325,head)
    for(let j=1;j<=9;j++){
      const t=j/10,r=.322-.272*t,y=1.709+.104*t+.04*t*t
      ring([[y,r,r-.009,-.013],[y+.002,r-.001,r-.01,-.013]],j%3===0?0x85572c:0xbda478,head)
    }
    ring([[1.779,.17,.165,-.012],[1.801,.131,.128,-.012]],ink,head)
    strawEnd=pos.length/3
  }else if(hat==='cap'){
    // Soft dark cap with two folded feet trailing behind the knot.
    ring([[1.653,.125,.104,-.01],[1.689,.127,.107,-.009],[1.74,.112,.097,-.026],
      [1.803,.091,.078,-.049],[1.836,.052,.053,-.067],[1.841,0,0,-.069]],0x303031,head,.013)
    ring([[1.649,.128,.107,-.01],[1.657,.131,.109,-.01],[1.687,.129,.108,-.01]],0x383532,head)
    for(const s of [-1,1])sheet(4,9,(u,v)=>[-.136-.037*sin(v*PI*.82),1.701-.159*v+.009*u,
      s*(.012+.04*u+.08*v),0x302f2c,head,head,0,.86+.1*cos(u*PI*3)],1,3)
  }else if(hat==='wrap'){
    // A gathered sash crosses itself off-centre. Rolled hems, the
    // compression at the knot and the loose ends share one bone.
    const kerchief=build>=6?contrast:dye%2?0x434446:0x797466
    sheet(48,16,(u,v,j)=>{
      const a=2*PI*u,skew=.012*sin(a+.32)+.004*cos(3*a)
      const fold=Math.sin(5*PI*v+1.4*sin(a)+.37*cos(3*a))
      const t=.004*sin(v*PI)+.0013*fold+.001*cos(5*a)-.012*v
      const braid=j===1||j===15
      return [-.009+(.126+t)*cos(a),1.65+.066*v+skew,(.106+t)*sin(a),
        kerchief,head,head,0,(braid?.71:.87)+.13*fold+.09*sin(a*9)]
    },15,1)
    oval(-.137,1.692,0,.024,.029,.039,kerchief,.18)
    for(const s of [-1,1])sheet(8,12,(u,v,j,i)=>{
      const k=u-.5
      return [-.137-.032*sin(v*PI)+.009*s+.006*sin(4*PI*u+3*v),
        1.695-(.176+s*.028)*v+.014*k*s,.043*k+s*(.02+.056*v),
        kerchief,head,head,0,.85+.14*sin(4*PI*u+3*v)]
    },1,4)
  }else{
    ring([[1.728,.051,.046,-.082],[1.748,.052,.045,-.082]],base,head)
    ring([[1.744,.052,.046,-.082],[1.753,.053,.046,-.082]],edge,head)
  }
  // Street dress follows the silhouettes in Zhang Zeduan's bridge scene.
  // The upper and lower panels share a waist ring and the same skin weights.
  const skirt=style==='skirt'||style==='pleats'
  const long=style==='robe'||skirt
  const working=style==='short'||style==='tucked'||style==='apron'
  const child=build>=9
  const round=style==='robe'
  const straight=style==='pleats'&&build!==8
  const darkBinding=dye===4||dye===2||style==='coat'||style==='apron'
  const linen=0xd0c3a7
  const collar=formal?edge:round?0x383b3d:darkBinding?0x62594d:0xb4ab94
  const sash=formal?ink:[0x574739,0x414444,0x504539,0x55423b,0x54585c,0x51453e,0x433b31,0x755941][dye]
  const beltX=.147*(girth+fullness),beltZ=.171*(width+fullness*.55),centre=-.006+.11*fullness
  const mix=T.MathUtils.lerp
  const tau=2*PI
  const lower=skirt?[0x7e6d5c,0x535e62,0x726855,0x514842,0x586960,0x665551,0x544e47,0x83735e][dye]:base
  const spine=bone('Spine01')
  const shoulderSpan=.195*width*(1+shoulders)
  const chestWidth=v=>mix(.077,shoulderSpan,1-(1-Math.min(v/.18,1))**2)
  // At the neck the opening dips in front. Use this same cross-section
  // for the lining, folded lapels and body so all three bend together.
  function jacket(a,v,offset=0){
    const spread=1-(1-Math.min(v/.27,1))**2,taper=smoothstep(v,.38,1)
    const rx=mix(mix(.082,.158*girth,spread),beltX,taper)
    const rz=mix(chestWidth(v),beltZ,taper)
    const fold=sin(10*a+3*v+2*sin(2*a+v))+.61*sin(18*a-4*v)+.78*v*cos(32*v+7*sin(a+v))
    const r=offset+.005*fold*sin(PI*v)
    const y=mix(1.483-.042*Math.max(0,cos(a))**2,1.021,v)
    const x=mix(-.016,centre,taper)+(rx+r)*cos(a)
    const z=(rz+r)*sin(a)
    const low=smoothstep(v,.59,.97)
    return [x,y,z,...(v<.59?[chest,spine,smoothstep(v,.24,.59)]:[spine,waist,low]),
      .91+.11*fold-.14*v**5]
  }
  function shirt(a,v,colour,offset=0,shade=1){
    const [x,y,z,b,c,t,f]=jacket(a,v,offset)
    return [x,y,z,colour,b,c,t,f*shade]
  }
  sheet(48,20,(u,v)=>{
    const a=(u-.5)*tau
    return shirt(a,v,base)
  },12,5)
  // Turn the collar in towards the neck, closing the opening above
  // the shirt. A narrow undyed lining shows inside the outer fold.
  sheet(48,4,(u,v,j)=>{
    const a=tau*u
    const [x,y,z]=jacket(a,0)
    return [mix(x*.30,x,v),y+.008*sin(PI*v)-.004*(1-v),mix(z*.26,z,v),
      j<3?linen:collar,chest,chest,0,.6+.34*v]
  },9,1)
  // Fold the back of the collar up and in around the nape. Taper
  // both ends into the lapels instead of raising the front opening.
  sheet(40,6,(u,v,j)=>{
    const a=.62+(tau-1.24)*u
    const [x,y,z]=jacket(a,0)
    const rise=smoothstep(Math.min(u,1-u),0,.22)
    const roll=smoothstep(v,.5,1)
    const radius=1+rise*(.055*sin(PI*v)-.46*roll)
    return [x*radius,y+rise*(.034*sin(PI*v)-.006*v),z*radius,
      j>=4?linen:collar,chest,chest,0,.76+.18*sin(PI*v)]
  },8,1)
  if(round){
    sheet(48,6,(u,v,j)=>shirt(u*tau,.043*v,j===1?linen:collar,.004+.003*sin(PI*v)),10,1)
    // A narrow fastening running to the wearer's right.
    sheet(3,9,(u,v)=>shirt(.06+v*1.04,.04+.12*v+.01*u,collar,.005),3)
  }else if(straight){
    // Straight fronts over a visible under-shirt, with a pair of ties.
    sheet(10,17,(u,v)=>shirt(Math.asin((u-.5)*.092/chestWidth(v)),v,linen,.004,.82+.08*cos(12*u)),2,5)
    for(const sign of [-1,1]){
      sheet(5,17,(u,v,j,i)=>{
        const z=.037+.03*u+.005*cos(5*v)
        return shirt(sign*Math.asin(z/chestWidth(v)),v,i===0?linen:collar,.01+.003*sin(u*PI),i===4?.74:1)
      },1,5)
      sheet(8,3,(u,v)=>shirt(sign*u*.34,.38+.024*v-.03*u,collar,.016),2,1)
    }
  }else{
    // Use a separate insert so the V meets the seam without jagged
    // edges from interpolating pale and dark colours across the torso.
    sheet(10,9,(u,v)=>{
      const t=.347*v
      const a=Math.asin((2*u-1)*.054*(1-v)/chestWidth(t))
      return shirt(a,t,linen,.003,.77+.14*u)
    },2,2)
    // The left panel crosses over the right. Tuck the inner lapel
    // underneath the diagonal instead of leaving two crossed tails.
    for(const side of [1,-1])sheet(6,20,(u,v,j,i)=>{
      const t=v*(side===1?.35:1)
      // Keep both edges inside the local radius at the neck.
      const a=Math.asin((side*(.054-.154*t)+(u-.5)*.034)/chestWidth(t))
      return shirt(a,t,i===1?linen:collar,(side===1?.005:.009)+.003*sin(u*PI),i===6?.54:.93)
    },1,5)
  }
  // A sleeve is a tube in the bind pose. The upper and lower twist
  // joints carry the folds through elbow flexion and forearm rotation.
  for(const side of [-1,1]){
    const joint=name=>bone((side===1?'R_':'L_')+name)
    const clavicle=joint('Clavicle'),upper=joint('UpperarmTwist01'),elbow=joint('UpperarmTwist02')
    const fore=joint('ForearmTwist01'),wrist=joint('ForearmTwist02')
    const loose=round||straight
    const end=working?.635:.652
    const profile=[
      [.048,.036,1.38],[.104,.069,1.386],[.166,.09,1.378],[.214,.099,1.37],[.254,.093,1.362],
      [.312,.095,1.354],[.369,.09,1.347],[.407,.094,1.342],[.447,.087,1.341],
      [.488,.084,1.345],[.518,.081,1.347],[end-.047,.083,1.348],
      [end-.033,.067,1.351],[end-.028,.071,1.351],[end-.008,.07,1.351],[end,.065,1.351],
      [end-.003,.044,1.356]]
    sheet(20,profile.length-1,(u,v,j)=>{
      const [z,r,h]=profile[j],a=u*tau
      const fold=sin(7*a+21*z)+.6*cos(4*a-38*z)
      const fullness=(loose?.035:working?.002:.013)*smoothstep(z,.18,.54)
      const radius=r*(working?.88:.99)+.004*fold
      const x=-.045+.071*smoothstep(z,.39,.65)+radius*cos(a)
      const y=h+radius*sin(a)+fullness*(sin(a)-1)+.005*cos(5*a+37*z)
      const bones=z<.15?[chest,clavicle,smoothstep(z,.048,.15)]:z<.24?[clavicle,upper,smoothstep(z,.15,.24)]:
        z<.342?[upper,elbow,smoothstep(z,.24,.342)]:
        z<.475?[elbow,fore,smoothstep(z,.342,.475)]:[fore,wrist,smoothstep(z,.475,.61)]
      const colour=j>=13?(working?linen:collar):base
      return [x,y,side*z,colour,...bones,.88+.12*fold+.08*sin(a)-(j===12||j===16?.31:0)]
    },4,6)
    // Loose trousers gather into calf wraps. Long hems cover the upper
    // leg, so only build the part visible below them.
    const thigh=joint('ThighTwist02'),calf=joint('CalfTwist01'),shin=joint('CalfTwist02')
    const pants=[0x8b826e,0x676561,0x6c6453,0x8f8a77,0x625c50,0x66605d,0x807966,0x777062][dye]
    const bound=working&&!child
    const wrap=dye%2?0x6a6151:0x968e79
    const leg=[[.061,.056],[.094,.071],[.16,.061],[.205,.061],[.26,.066],[.31,.07],
      [.35,.073],[.371,.075],[.382,.073],[.392,.083],[.41,.099],[.433,.103],
      [.46,.096],[.487,.102],[.53,.099],[.596,.108],[.68,.114],[.77,.126],[.87,.128],[.93,.11]]
    if(long)leg.length=8
    else if(style==='coat')leg.length=17
    sheet(20,leg.length-1,(u,v,j)=>{
      const [y,r]=leg[j],a=tau*u
      const gather=sin(6*a+9*y)+.6*cos(9*a-26*y)
      const lowHem=style==='coat'
      const ease=smoothstep(y,lowHem?.54:.722,lowHem?.68:.868)
      const radius=(r+.005*gather+(bound?0:.015*(1-smoothstep(y,.25,.39))))*(1-.59*ease)

      const x=mix(-.048,.009,smoothstep(y,.19,.87))+radius*cos(a)
      const z=side*(mix(.15,.081,smoothstep(y,.19,.82))-.048*ease)+radius*.89*sin(a)
      const bones=y<.372?[shin,calf,smoothstep(y,.19,.372)]:[calf,thigh,smoothstep(y,.39,.523)]
      return [x,y+.005*sin(3*a+29*y),z,bound&&j<9?wrap:pants,...bones,.83+.12*gather-(j===8?.24:0)]
    },5,7)
    if(bound)for(const winding of [-1,1])sheet(3,42,(u,v)=>{
      const a=winding*5*PI*v,y=.128+.225*v+.018*(u-.5)
      const r=.065+.014*v+.004*(sin(6*a+9*y)+.6*cos(9*a-26*y))
      const x=mix(-.048,.009,smoothstep(y,.19,.87))+r*cos(a)
      const z=side*mix(.15,.081,smoothstep(y,.19,.82))+r*.89*sin(a)
      return [x,y,z,sash,shin,calf,smoothstep(y,.19,.372)]
    },1,5)
  }
  const length={tucked:.267,short:.316,coat:.397,apron:.293,robe:.824,skirt:.773,pleats:.866}[style]
  const calf=[bone('L_CalfTwist01'),bone('R_CalfTwist01')]
  function panel(apron){
    const start=pos.length/3
    const cols=apron?16:48
    sheet(cols,16,(u,v,j,i)=>{
      if(j>13)v=[.953,.976,1][j-14]
      const a=apron?(u-.5)*(1.95-.34*v):tau*u
      const pleat=sin((skirt?16:11)*a+.4*v)+.35*sin(7*a-3*v)
      const flare=smoothstep(v,0,style==='tucked'?.57:.75)
      const extra=apron?.009+.022*smoothstep(v,.07,.23):0
      const tucked=style==='tucked'?.061*smoothstep(cos(a+.57),.26,1)*v**2:0
      const x=(beltX+(skirt?.098:long?.085:style==='coat'?.074:.045)*flare+.009*pleat*v+extra)*cos(a)+centre-.015*flare
      const z=(beltZ+(skirt?.126:long?.096:.092)*flare+.009*pleat*v+extra)*sin(a)
      const y=1.04-v*(apron?.432:length)+.009*sin(5*a)*v*v+tucked
      const f=smoothstep(1.04-y,0,.335)*(long?.86:.88)
      const trim=(j===15&&style!=='tucked')||(apron&&(i===0||i===cols))
      const colour=apron?(dye%2?0xb2a487:0x535a5a):lower
      const shade=(.87+.153*pleat-.12*v+.043*sin(17*a-8*v))*(.74+.26*smoothstep(v,0,.18))
      return [x,y,z,trim?edge:colour,waist,left,f,shade]
    },apron?4:12,6)
    // Two legs share the centre of each panel. Below the knees the
    // outer folds follow the shins, retaining a soft centre seam.
    for(let k=start;k<pos.length/3;k++){
      const z=pos[k*3+2]*1.86,y=pos[k*3+1]*1.86
      const split=smoothstep(z,-.115,.115)
      bones[k*4+2]=right
      weights[k*4+2]=weights[k*4+1]*split
      weights[k*4+1]*=1-split
      if(long){
        const follow=(1-smoothstep(y,.225,.575))*smoothstep(abs(z),0,.14)
        const side=Number(z>0),slot=k*4+1+side
        bones[k*4+3]=calf[side]
        weights[k*4+3]=weights[slot]*follow*.79
        weights[slot]-=weights[k*4+3]
      }
    }
  }
  panel(false)
  if(style==='apron')panel(true)

  // A cloth sash overlaps the top of the panels. Its knot sits off
  // centre, with both ends weighted to the nearer thigh.
  if(formal){
    ring([[.99,beltX,beltZ,centre],[.996,beltX+.005,beltZ+.005,centre,edge],
      [1.005,beltX+.006,beltZ+.006,centre],[1.065,beltX+.005,beltZ+.005,centre],
      [1.071,beltX+.006,beltZ+.006,centre,edge],[1.078,beltX,beltZ,centre]],sash,waist)
  }else{
    // Overlapping folds with a side knot. Anchor the two loose ends
    // to the hips, blending toward the nearer thigh below the sash.
    const side=dye%2?-1:1
    const knot=side*(skirt?.87:.64)
    sheet(40,8,(u,v)=>{
      const a=2*PI*u,fold=cos(5*PI*v+1.6*sin(a*2))
      const r=.021+.003*fold+.003*sin(v*PI)
      return [centre+(beltX+r)*cos(a),.986+.082*v+.011*sin(a+.8)+.007*cos(a-knot),
        (beltZ+r)*sin(a),sash,waist,waist,0,.92+.19*fold]
    },10)
    sheet(12,7,(u,v)=>{
      const a=knot+.15*cos(u*tau)*sin(v*PI)
      const r=.028+.023*sin(tau*u)*sin(v*PI)
      return [centre+(beltX+r)*cos(a),1.032-.039*cos(v*PI),
        (beltZ+r)*sin(a),sash,waist,waist,0,.84+.18*cos(11*v+3*u)]
    },1,1)
    for(const end of [-1,1])sheet(5,9,(u,v)=>{
      const a=knot+side*((u-.5)*.19+end*.20*v)
      const r=.031+(skirt?.066:.038)*v+.005*sin(9*v+end)+.004*sin(7*u)
      return [centre+(beltX+r)*cos(a),1.037-v*(end===1?.196:.145)*(skirt?1.48:1)+.011*(u-.5),
        (beltZ+r)*sin(a),sash,waist,side>0?right:left,v*.38,.92+.17*sin(7*u)+.08*cos(12*v)]
    },1,3)
  }
  const g=new T.BufferGeometry()
  for(const [name,data,size] of [['position',pos,3],['color',color,3],['uv',uv,2],['skinWeight',weights,4]])
    g.setAttribute(name,new T.Float32BufferAttribute(data,size))
  const straw=new Uint8Array(pos.length/3)
  straw.fill(1,strawStart,strawEnd)
  g.setAttribute('straw',new T.Uint8BufferAttribute(straw,1))
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}

export function wardrobe(){
  const bodies=new Map(),garments=new Map()
  const plain=brocade(false),court=brocade(true)
  return (root,dye)=>{
    const skin=root.getObjectByProperty('isSkinnedMesh',true)
    const {build,style,hat,formal}=root.userData.appearance
    root.userData.buildWidth=builds[build][0]
    const key=[build,style,hat,dye,formal].join('-')
    if(!bodies.has(build))bodies.set(build,tailor(skin.geometry,build))
    skin.geometry=bodies.get(build)
    if(!garments.has(key))garments.set(key,outfit(skin.skeleton,build,style,hat,dye,formal))
    const outer=new T.SkinnedMesh(garments.get(key),formal?court:plain)
    outer.name=style+'-'+hat;outer.receiveShadow=true
    outer.boundingSphere=skin.boundingSphere?.clone()??null
    outer.frustumCulled=!!outer.boundingSphere
    outer.bind(skin.skeleton,skin.bindMatrix)
    skin.add(outer)
  }
}

// Blend the planted legs toward their original stance without touching
// the player's idle clip or the walking footfalls.
export function marketIdle(model,clip){
  if(clip.userData?.key==='idle')return clip
  const idle=clip.clone()
  for(const track of idle.tracks){
    const name=track.name.split('.')[0]
    if(!/^(Hip|[LR]_(Thigh|Calf|Foot))$/.test(name))continue
    const joint=model.getObjectByName(name)
    const pos=track.name.endsWith('.position')
    const temp=pos?new T.Vector3():new T.Quaternion()
    for(let i=0;i<track.values.length;i+=track.getValueSize()){
      temp.fromArray(track.values,i)
      if(pos)temp.lerp(joint.position,.66)
      else temp.slerp(joint.quaternion,.66)
      temp.toArray(track.values,i)
    }
  }
  return idle
}
