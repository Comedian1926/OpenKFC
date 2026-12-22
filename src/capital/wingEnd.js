// In the end wall's local frame +Z faces the room. A shallow work station
// occupies only the last metre of the aisle. The opposite end remains open.
const oak=0xa67242,cedar=0x794026,dark=0x42231c,red=0x952b20,gold=0xc69446
const paper=0xe7d4a7,jade=0x7c9c86,blue=0x385470
const sides=[-1,1]
export function wingEnd(m,block,half,s,use,tone){
  const stand=(w,h)=>{
    for(const a of sides){
      for(const b of sides)m.box(a*(w/2-.09),(h+.46)/2,.46+b*.198,.086,h-.62,.086,dark)
      m.box(0,h-.186,.46+a*.198,w-.156,.092,.07,cedar)
    }
    m.box(0,h-.04,.46,w,.08,.587,oak)
  }
  const width=1.67
  let height
  if(use==='仪仗'||use==='候朝'){
    const fans=use==='仪仗'
    stand(width,1.064)
    m.box(0,1.13,.46,1.47,.132,.374,red)
    for(const i of [-1,0,1]){
      const x=i*.465
      if(fans){
        const h=2.17+(i===0?.23:0)
        m.box(x,(h+1.196)/2,.441,.048,h-1.196,.048,oak)
        m.box(x,h,.441,.399,.522,.041,gold)
        // Use only one woven strip of the four-strip palace cloth atlas.
        m.panel('loom',x,h,.464,.352,.472,0xffeac6,i?[.258,0,.491,1]:[.508,0,.741,1])
        for(const j of [-1,0,1])m.beam([x,h-.21,.487],[x+.13*j,h+.213,.487],.014,.017,gold)
      }else{
        // Court tablets are put away upright in separate slots.
        m.box(x,1.21,.46,.27,.05,.185,dark)
        m.beam([x,1.235,.49],[x,1.794,.37],.138,.037,paper)
      }
    }
    height=fans?2.661:1.81
  }else if(use==='寝息'||use==='值守'){
    const rest=use==='寝息'
    stand(width,1.242)
    m.lathe(-.358,1.242,.46,[[.145,0],[.256,.139],[.276,.161],[.248,.177],[.211,.128],[.117,.034],[0,.034]],rest?jade:0x968359,rest?'glaze':'gilt',12)
    for(const a of sides)m.box(.387+a*.29,1.675,.299,.045,.866,.055,dark)
    m.box(.387,2.095,.299,.74,.056,.06,oak)
    m.box(.387,1.827,.344,.424,.591,.044,rest?paper:blue,'loom')
    m.panel('loom',.387,1.827,.368,.425,.594,rest?0xfff1d4:0xb7c2ca,
      rest?[.517,.25,.575,.362]:[.024,.39,.084,.505])
    for(const a of [1.58,1.63])m.box(.387,a,.37,.429,.018,.014,rest?blue:gold)
    height=2.13
  }else if(use==='典册'||use==='文牍'){
    const archive=use==='典册'
    const rows=archive?4:2
    for(const s of sides)m.box(s*.79,.68+rows*.212,.455,.079,rows*.424+.28,.497,dark)
    for(let j=0;j<=rows;j++){
      const y=.731+j*.424
      m.box(0,y-.037,.455,width,.074,.537,cedar)
      if(j===rows)break
      for(const a of sides){
        const x=a*.377
        m.box(x,y+.147,.449,.644,.294,.459,archive?(j%2?blue:tone):red)
        m.box(x,y+.298,.449,.661,.044,.471,dark)
        if(archive)m.box(x,y+.148,.687,.329,.093,.019,paper)
        else m.box(x,y+.217,.698,.073,.151,.021,gold)
      }
    }
    height=.731+rows*.424
  }else if(use==='书案'){
    stand(width,1.339)
    for(const s of sides)m.box(s*.56,1.641,.324,.061,.604,.061,cedar)
    m.box(0,1.962,.324,1.29,.06,.065,oak)
    for(let i=-2;i<=2;i++){
      m.box(i*.187,1.767,.365,.038,.386,.04,i%2?oak:dark)
      m.lathe(i*.187,1.469,.365,[[0,0],[.038,.066],[.028,.105]],paper,'wood',8)
    }
    m.box(0,1.377,.59,.457,.076,.239,0x393438,'stone')
    height=1.992
  }else{
    const ritual=use==='祭器',stock=use==='茶具'
    stand(width,1.298)
    if(stock)m.box(0,1.536,.308,1.47,.476,.25,cedar)
    for(const i of [-1,0,1]){
      const x=i*.514
      if(ritual){
        m.lathe(x,1.298,.46,[[.174,0],[.079,.173],[.109,.279],[.226,.349],[.214,.401],[.178,.391],[0,.327]],gold,'gilt',12)
      }else{
        const y=stock?1.774:1.298
        m.lathe(x,y,stock?.308:.46,[[.102,0],[.141,.167],[.089,.232],[.116,.258],[.046,.272],[0,.33]],i?jade:paper,'glaze',10)
        if(stock)m.lathe(x,1.298,.585,[[.052,0],[.106,.094],[.085,.094],[0,.028]],paper,'glaze',10)
      }
    }
    height=ritual?1.699:stock?2.104:1.628
  }
  block(s*(half-.72),-.48,.6,width,height,.54)
}
