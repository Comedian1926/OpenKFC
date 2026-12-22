// Three stages of work in the same hearth bay. Heights here start on the
// annex paving, before the cell's local +0.2 m floor offset.
export function kitchenWork(m,variant,jar){
  const cane=0xc69b61,edge=0x93623d,dough=0xe8cc97,broth=0xb57536
  const stove=2.01,z=-1.23
  const round=(x,y,b,r,h,color)=>m.lathe(x,y,b,
    [[r*.82,0],[r,h*.43],[r*.84,h*.83],[0,h]],color,'wood',8)
  function basket(y,open){
    const profile=[[y===1.14?.343:.265,0],[y===1.14?.343:.271,.022],[.265,.034],[.265,.133],[.274,.145],[.251,.15]]
    if(open)profile.push([.246,.085],[0,.085])
    else profile.push([0,.15])
    m.lathe(stove,y,z,profile,cane,'wood',12)
    for(const s of [-1,1])m.box(stove+s*.294,y+.077,z,.069,.047,.097,edge)
  }
  const bowl=(x,b)=>{
    m.lathe(x,.82,b,[[.061,0],[.066,.022],[.123,.081],[.139,.119],[.128,.121],
      [.109,.079],[0,.033]],0xc6d0b4,'glaze',10)
    m.lathe(x,.91,b,[[.114,0],[0,.002]],broth,'wood',10)
  }
  if(variant===0){
    basket(1.14,true)
    for(const s of [-1,1])for(const k of [-1,1])
      round(stove+s*.089,1.225,z+k*.089,.077,.074,dough)
    for(const s of [-1,1])round(2.04+s*.092,.89,.772,.078,s>0?.027:.074,dough)
    m.beam([1.816,.919,.983],[2.368,.919,.983],.056,.056,edge,'wood',true)
    jar(2.25,.82,.25,.142,.183,0x87947b)
  }else if(variant===1){
    basket(1.14,false)
    basket(1.29,false)
    m.lathe(stove,1.44,z,[[.276,0],[.276,.032],[.074,.082],[0,.082]],edge,'wood',12)
    m.box(stove,1.534,z,.159,.027,.044,cane)
    m.box(2.06,.91,.77,.329,.04,.115,0x635d52,'stone')
    m.box(2.307,.912,.77,.167,.044,.057,edge)
    for(const x of [1.94,2.38])jar(x,.82,.27,.145,.2,0x8d977e)
  }else{
    m.lathe(stove,1.109,z,[[.305,0],[0,.004]],broth,'wood',12)
    m.lathe(stove-.09,1.105,z+.04,[[.064,0],[.081,.036],[.072,.038],[0,.008]],edge,'wood',9)
    m.beam([stove-.026,1.13,z+.04],[stove+.302,1.326,z+.234],.033,.036,edge)
    for(const x of [1.846,2.176,2.506])bowl(x,.253)
    for(let i=0;i<6;i++)m.box(1.922+i*.047,.902,.84,.018,.021,.41,edge)
  }
}
