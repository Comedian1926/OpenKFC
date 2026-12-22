import {table,porcelain} from './shops.js'
import {volumes} from './sanctuary.js'
const ink=0x42281e,red=0x8d3422,gold=0xd1a454,elm=0x995c39,green=0x355449
const sides=[-1,1]

// Registers face the inner city. Keep the centre aisle and the stair
// approaches free of standing weapons or furniture.
export function fitGate(name,i,levels,m,block){
  const {floor:y,w,d}=levels[i]
  const put=(x,z,a,b,h,draw)=>block?block(x,z,a,b,y+h,y):draw()
  const water=name==='水关',large=levels.length>1
  function roster(x,z){
    put(x,z,2.57,1.03,1.33,()=>{
      const h=table(m,x,y,z,2.57,1.03)
      volumes(m,x-.839,h,z,3,green)
      m.box(x+.193,h+.013,z,1.237,.026,.712,0xdac698,'fibrePaper')
      for(let k=-3;k<=3;k++)m.box(x+.18+k*.129,h+.029,z,.019,.008,k%2?.42:.312,ink)
      m.beam([x+.089,h+.06,z+.22],[x+.39,h+.06,z-.22],.03,.028,red)
      porcelain(m,x+1.042,h,z,.118,.297,0x577262)
    })
    put(x,z+.941,1.11,.37,.446,()=>{
      for(const s of sides)m.box(x+s*.413,y+.192,z+.941,.092,.384,.271,ink)
      m.box(x,y+.406,z+.941,1.11,.081,.37,elm)
    })
  }
  function rack(x,z){
    put(x,z,2.35,.531,2.69,()=>{
      for(const a of sides){
        m.box(x+a*1.013,y+.83,z,.106,1.66,.151,elm)
        m.box(x+a*1.013,y+.103,z,.316,.206,.529,ink)
      }
      for(const h of [.23,1.454])m.box(x,y+h,z,2.35,.128,.235,red)
      for(let k=-2;k<=2;k++){
        const a=x+k*.389
        m.box(a,y+1.211,z+.087,.052,2.405,.054,ink)
        m.box(a,y+2.164,z+.087,.074,.171,.073,gold)
        if(water)m.box(a,y+2.385,z+.087,.17,.511,.051,elm)
        else{
          m.lathe(a,y+2.242,z+.087,[[.065,0],[.073,.156],[0,.448]],0x95958b,'wood',6)
          if(k%2===0)m.box(a+.143,y+2.046,z+.087,.265,.413,.027,i?green:red)
        }
      }
    })
  }
  if(name==='巡铺'){
    // A shift ledger and a narrow sleeping platform flank the night watch.
    roster(-2.708,-1.38)
    rack(2.636,-2.81)
    put(3.074,1.28,1.32,2.74,.875,()=>{
      for(const a of sides)for(const b of sides)
        m.box(3.074+a*.54,y+.248,1.28+b*1.19,.137,.496,.137,ink)
      m.box(3.074,y+.513,1.28,1.32,.117,2.74,elm)
      m.box(3.074,y+.621,1.28,1.247,.102,2.57,green,'loom')
      m.box(3.074,y+.767,.359,.887,.19,.412,0xe7c99b,'loom')
      m.box(3.074,y+.758,2.13,1.198,.174,.671,0x91502f,'loom')
    })
    put(-3.249,2.13,.92,.92,1.14,()=>{
      m.lathe(-3.249,y,2.13,[[.249,0],[.387,.248],[.43,.64],[.249,.898],[.267,.976],[.211,.988],[.193,.874],[0,.817]],0x846444,'glaze',14)
      m.box(-3.249,y+1.016,2.13,.562,.058,.562,elm)
      m.box(-3.249,y+1.084,2.13,.147,.078,.083,ink)
    })
    if(m)for(const s of sides){
      m.panel('wood',s*.499,y+1.883,-d/2+.331,.746,1.784,s<0?green:red)
      for(const h of [1.018,2.748])m.box(s*.499,y+h,-d/2+.364,.82,.052,.068,gold)
    }
    return
  }
  if(name==='角楼'){
    if(!i){
      roster(-4.62,1.15)
      rack(4.822,1.67)
    }else{
      // Keep the signalling bench, mallet and suspended gong on the window side.
      roster(-4.278,1.37)
      put(4.39,1.79,2.17,.78,2.66,()=>{
        for(const s of sides){
          const x=4.39+s*.96
          m.box(x,y+.082,1.79,.252,.164,.78,ink)
          m.box(x,y+1.35,1.79,.143,2.56,.143,red)
          m.beam([x,y+2,1.79],[4.39+s*.41,y+2.55,1.79],.094,.102,elm)
          m.beam([4.39+s*.371,y+2.51,1.79],[4.39+s*.256,y+1.97,1.79],.039,.039,ink)
        }
        m.box(4.39,y+2.56,1.79,2.32,.151,.187,elm)
        for(let j=0;j<32;j++){
          const p=(k,r,d)=>[4.39+Math.cos(k*Math.PI/16)*r,y+1.39+Math.sin(k*Math.PI/16)*r,1.79+d]
          const a=p(j,.692,0),b=p(j+1,.692,0)
          m.beam(a,b,.064,.071,gold)
          for(const s of sides){
            const u=p(j,.162,s*.112),v=p(j+1,.162,s*.112)
            m.quad('wood',0xa97c43,a,b,v,u)
            m.quad('wood',gold,u,v,p(j+1,0,s*.15),p(j,0,s*.15))
          }
        }
        m.beam([3.57,y+.48,1.68],[3.83,y+.961,1.61],.049,.049,elm)
        m.box(3.81,y+.947,1.61,.15,.21,.17,ink)
      })
    }
    return
  }
  if(large){
    for(const s of sides){
      const x=s*w*.338
      if((s>0)===!!i)rack(x,-.54)
      else roster(x,-.39)
      if(m)for(const a of [-1,0,1])m.panel('wood',x+a*1.03,y+1.69,-d/2+.335,.916,2.05,a?red:green)
    }
  }else{
    roster(-w*.291,-.525)
    rack(w*.308,-d*.31)
  }
  if(m){
    const z=-d/2+.293
    m.box(0,y+1.773,z,2.316,1.675,.12,ink)
    m.panel('fibrePaper',0,y+1.773,z+.073,2.15,1.511,0xdcc496)
    for(const s of sides){
      m.box(.75*s,y+1.773,z+.085,.041,1.227,.017,red)
      m.box(0,y+1.773+s*.51,z+.085,1.843,.027,.017,red)
      m.box(.48*s,y+1.772,z+.087,.177,.165,.015,green)
    }
    for(let k=-2;k<=2;k++)m.box(.29*k,y+1.77,z+.101,.024,1.08,.02,ink)
  }
}
