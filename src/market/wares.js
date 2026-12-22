import * as THREE from 'three'
import { loft, surface } from './craft.js'
import { band } from './finishes.js'

const { sin, cos, PI } = Math
const ochre = 0xbf884b, cane = 0xe1b371, umber = 0x5e3925, iron = 0x393032
// Profiles include the turned foot, bead at the lip and return inside the neck.
const profiles = {
  wine: [[0,.139],[.012,.144],[.034,.146],[.053,.132],[.165,.187],[.24,.217],
    [.303,.227],[.36,.222],[.403,.202],[.443,.148],[.461,.112],[.49,.112],
    [.507,.135],[.533,.135],[.534,.106],[.43,.095]],
  pear: [[0,.08],[.018,.083],[.028,.08],[.032,.067],[.052,.082],[.089,.118],
    [.13,.142],[.168,.151],[.222,.153],[.271,.139],[.318,.11],[.36,.076],
    [.401,.057],[.463,.043],[.54,.044],[.586,.052],[.61,.069],[.617,.067],
    [.617,.057],[.588,.043],[.511,.033],[.464,0]],
  plum: [[0,.084],[.017,.09],[.026,.079],[.059,.081],[.135,.096],[.236,.139],
    [.313,.161],[.386,.171],[.423,.165],[.455,.146],[.477,.111],[.487,.064],
    [.496,.045],[.534,.041],[.549,.058],[.564,.061],[.568,.053],[.566,.035],
    [.506,.033],[.477,0]],
  bowl: [[0,.045],[.018,.044],[.023,.054],[.033,.077],[.063,.109],[.108,.135],
    [.128,.14],[.138,.145],[.141,.141],[.138,.135],[.118,.131],[.073,.107],
    [.049,.082],[.038,.048],[.036,0]],
  canister: [[0,.106],[.02,.109],[.031,.098],[.076,.133],[.151,.155],[.201,.154],
    [.262,.137],[.276,.108],[.287,.106],[.292,.121],[.307,.119],[.318,.073],
    [.324,.022],[.343,.023],[.349,.033],[.367,.028],[.372,0]],
  gourd: [[0,.079],[.019,.079],[.024,.061],[.054,.095],[.104,.132],[.172,.143],
    [.213,.138],[.272,.103],[.308,.055],[.337,.045],[.362,.061],[.397,.088],
    [.438,.091],[.472,.078],[.51,.051],[.548,.033],[.581,.035],[.593,.046],
    [.6,.037],[.597,.025],[.526,.021],[.511,0]],
  kettle: [[0,.104],[.009,.109],[.013,.096],[.043,.153],[.083,.175],
    [.14,.182],[.192,.158],[.211,.126],[.221,.102],[.223,.111],
    [.236,.109],[.261,.041],[.266,.021],[.275,.019],[.284,.035],[.302,.031],[.311,0]],
}

export function ceramics({put, oval, rod, box, paper, glaze, cloth, wood, lettering}) {
  const forms = new Map()
  function vessel(g,name,dye,x,y,z,k=1,rotation=0) {
    const small=k<0.84 || name==='bowl' || name==='canister'
    const key=name+'-'+dye+'-'+small
    if (!forms.has(key)) {
      const outline=profiles[name]
      const height=Math.max(...outline.map(p=>p[0]))
      const mesh=loft(outline,small?14:24)
      // Inside faces catch less light and don't carry the outside decoration.
      const {uv,position}=mesh.attributes
      band(mesh,dye,5,height)
      for(let i=0;i<position.count;i++) {
        if (i>=(outline.findIndex(p=>p[0]===height)+1)*(small?15:25)) {
          uv.setY(i,1-(dye+.1+.12*(1-position.getY(i)/height))/5)
        }
      }
      forms.set(key,mesh)
    }
    const item=put(g,forms.get(key),0xffffff,x,y,z,glaze)
    item.scale.setScalar(k)
    item.rotation.y=rotation
    return item
  }

  function wine(g,x,y,z,scale,label) {
    const b=new THREE.Group()
    b.position.set(x,y,z)
    b.scale.setScalar(scale)
    g.add(b)
    vessel(b,'wine',3,0,0,0)
    put(b,loft([[.456,.134,.134,0,.106],[.482,.129],[.524,.147],[.544,.121],[.549,0]],18),
      0x9a412c,0,0,0,cloth)
    put(b,loft([[.475,.14],[.484,.14],[.495,.141]],14),0xc7a373)
    if(label) put(b,surface(6,6,(u,v)=>{
      const a=(u-.5)*.721
      const r=.234-.035*(2*v-1)**2
      return [r*sin(a),.182+.224*v,r*cos(a)]
    }),0xffdec0,0,0,0,lettering(label))
  }

  function kettle(g,x,y,z,k,dye,facing) {
    const b=new THREE.Group()
    b.position.set(x,y,z)
    b.rotation.y=facing
    b.scale.setScalar(k)
    g.add(b)
    vessel(b,'kettle',dye,0,0,0)
    put(b,new THREE.TorusGeometry(.167,.012,5,20,PI),iron,0,.167,0)
    put(b,new THREE.TorusGeometry(.167,.017,6,14,PI*.49),ochre,0,.167,0).rotation.z=.255*PI
    for(const s of [-1,1]) oval(b,ochre,.17*s,.177,0,.025,.027,.024)
    // A hollow curved spout with diminishing section and a rolled lip.
    const spout=[[.126,.089,.06],[.185,.118,.049],[.216,.165,.038],[.239,.217,.029],
      [.27,.248,.024],[.314,.263,.025],[.328,.267,.031],[.333,.273,.023],[.284,.256,.016]]
    put(b,surface(10,spout.length-1,(u,v,j)=>{
      const [x,y,r]=spout[j],a=2*PI*u
      return [x+r*cos(a)*.43,y-r*cos(a)*.903,-r*sin(a)]
    }),dye===3?0x71422c:0x5b4941)
  }

  function stove(g,x,y,z) {
    const wall=[[0,.212],[.028,.22],[.061,.194],[.245,.182],[.32,.207],[.352,.216],
      [.371,.207],[.37,.161],[.319,.157]]
    put(g,loft(wall,20),0x764534,x,y,z)
    for (const [yy,r] of [[0,.217],[.067,.198],[.317,.215],[.351,.221]]) {
      put(g,loft([[yy,r],[yy+.014,r+.002]],20),iron,x,y,z)
    }
    for(let j=-3;j<=3;j++){
      const a=j*.211
      const slot=box(g,0x211b19,x+.191*sin(a),y+.183,z+.191*cos(a),.029,.098,.008)
      slot.rotation.y=a
      const ember=new THREE.PlaneGeometry(.017,.035)
      const uv=ember.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,.444+.018*uv.getX(i),.468+.033*uv.getY(i))
      put(g,ember,0xc2390c,x+.198*sin(a),y+.168,z+.198*cos(a),paper).rotation.y=a
    }
    for(let i=0;i<3;i++){
      const a=i*2*PI/3
      box(g,iron,x+.16*sin(a),y+.379,z+.16*cos(a),.045,.05,.18).rotation.y=a
    }
    kettle(g,x,y+.404,z,1.075,2,-.219)
  }

  const bamboo=loft([[0,.202],[.013,.211],[.119,.218],[.132,.217],[.132,.203],
    [.041,.198],[.041,0]],20)
  function steamer(g,x,y,z,n,open) {
    for(let i=0;i<n;i++) {
      const h=y+i*.132
      put(g,bamboo,i%2 ? 0xad743e:ochre,x,h,z,wood)
      for(const dy of [.011,.108]) put(g,loft([[dy,.217],[dy+.016,.22]],20),cane,x,h,z)
      for(const s of [-1,1]) box(g,umber,x+.214*s,h+.056,z,.016,.075,.049)
      box(g,umber,x,h+.069,z+.217,.022,.055,.011)
    }
    const h=y+n*.132
    if(open) {
      for(let j=0;j<7;j++) {
        const r=j===6 ? 0 : .127,a=j*PI/3
        put(g,loft([[-.086,.039],[-.073,.055],[-.042,.062],[-.012,.053],
          [.009,.022,.022,0,.17],[.013,.001]],10),0xf5d9ad,x+r*sin(a),h+.005,z+r*cos(a))
      }
    } else {
      put(g,loft([[0,.219],[.025,.217],[.039,.184],[.039,0]],20),0xd0a567,x,h,z,wood)
      for(let i=-5;i<6;i++)box(g,cane,x+i*.033,h+.043,z,.025,.007,2*Math.sqrt(.182**2-(i*.033)**2),wood)
      put(g,new THREE.TorusGeometry(.041,.008,5,8,PI),umber,x,h+.046,z)
    }
  }

  function teaSet(g,y) {
    stove(g,-1.025,y,.55)
    steamer(g,.633,y,.395,3,false)
    steamer(g,1.077,y,.646,1,true)
    box(g,umber,-.126,y+.028,.495,.991,.056,.536,wood)
    for(let i=0;i<12;i++) box(g,0xa17247,-.566+i*.079,y+.06,.495,.069,.015,.481,wood)
    kettle(g,-.383,y+.069,.485,.872,3,.311)
    for(let i=0;i<4;i++){
      const x=-.031+(i%2)*.238,z=i<2?.372:.608
      vessel(g,'bowl',i===2?0:2,x,y+.068,z,.655)
      put(g,loft([[0,.075],[.001,0]],14),0x8c5024,x,y+.127,z)
    }
    vessel(g,'canister',4,-.665,y,.332,.691)
    vessel(g,'bowl',1,.524,y,.794,.756)
    const whisk=put(g,loft([[0,.017],[.124,.012],[.173,.023],[.218,.043],[.247,.032]],10),cane,.52,y+.042,.795)
    whisk.rotation.z=-.481
    for (const x of [-.54,-.517]) rod(g,ochre,[x,y+.005,.842],[x+.389,y+.005,.872],.006)
    wine(g,1.034,0,-.219,1.36,'茶')
  }

  function display(g,y,rng) {
    const jade=rng()<.5?4:0
    // Two levels of lacquered stands and a muted silk runner.
    box(g,0x98513a,.052,y+.003,.524,2.476,.006,.715,cloth)
    for(const [x,w,h] of [[-.967,.634,.132],[.048,.683,.204],[.988,.558,.098]]){
      for(const s of [-1,1])box(g,umber,x+s*(w/2-.068),y+h/2,.421,.067,h,.331,wood)
      box(g,0x4c3026,x,y+h,.421,w,.049,.414,wood)
      box(g,0xd0a059,x,y+h,.629,w-.039,.009,.006)
    }
    vessel(g,'pear',1,-.98,y+.157,.433,1.151,rng())
    vessel(g,'gourd',jade,-.493,y+.007,.359,.868,rng())
    vessel(g,'plum',4,.034,y+.229,.413,1.184,rng())
    vessel(g,'canister',1,.507,y+.007,.42,.883)
    vessel(g,'pear',0,1.007,y+.123,.431,.955)
    vessel(g,'canister',jade,-.768,y+.007,.789,.691)
    for(let i=0;i<3;i++) vessel(g,'bowl',i%2?0:1,-.271,y+.007+i*.037,.772,.82)
    vessel(g,'bowl',2,.154,y+.007,.768,.987)
    vessel(g,'bowl',1,.532,y+.007,.747,.748)
    vessel(g,'gourd',4,.941,y+.007,.779,.582)
    vessel(g,'plum',0,-1.134,0,-.209,1.65)
    vessel(g,'pear',4,1.036,0,-.25,1.913)
  }

  function stock(g,type,y,rng) {
    if (type===1) {
      steamer(g,-1.016,y,-.631,2,false)
      wine(g,-.456,y,-.631,.87,'茶')
      kettle(g,.039,y,-.627,.819,3,.23)
      for (let i=0;i<3;i++)vessel(g,'canister',[4,1,3][i],.446+i*.312,y,-.662,.68+rng()*.274)
    } else if(type===2) {
      const names=['plum','canister','gourd','pear','plum','canister','pear']
      names.forEach((name,i)=>vessel(g,name,[0,1,4,1,0,4,1][i],(i-3)*.36,y,-.661,.743+rng()*.233,rng()))
    } else for(let i=0;i<5;i++) wine(g,(i-2)*.466,y,-.662,.728+rng()*.235)
  }
  return {wine,teaSet,display,stock}
}
