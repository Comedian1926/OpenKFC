// Operational interpretations of wall maintenance in Dongjing Meng Hua Lu I.
// The four jobs use the recess between the pole rack and the night cot.
export function patrolDuty(k,portals,ring){
  const near=portals.find(g=>Math.abs(g.k-k)<245)
  return near?(near.water?'water':'gate'):ring?'joinery':'plaster'
}

export function patrolBench(job,m,add,floor){
  const x=2.52,z=-1.38,y=floor+.71
  add(x,z,1.74,.83,y+({water:.29,gate:.44,joinery:.29,plaster:.59})[job],floor)
  if(!m)return
  const oak=0x99643c,ink=0x45251c,red=0x923e26,brass=0xc7914e,paper=0xd8bd88
  const box=(a,b,c,w,h,d,col,mat)=>m.box(x+a,y+b,z+c,w,h,d,col,mat)
  const beam=(a,b,w,h,col)=>m.beam([x+a[0],y+a[1],z+a[2]],[x+b[0],y+b[1],z+b[2]],w,h,col)
  for(const s of [-1,1]){
    for(const t of [-1,1])box(.746*s,-.399,.302*t,.095,.622,.095,ink)
    box(0,-.203,.302*s,1.47,.093,.07,oak)
    box(0,-.045,.21*s,1.74,.09,.41,oak)
  }
  if(job==='plaster'){
    // Staved pail, mortar, carrying handle and a float.
    m.lathe(x+.426,y,z,[[.206,0],[.263,.432],[.229,.432],[.221,.34],[0,.34]],oak,'wood',14)
    for(const h of [.067,.367]){
      const r=.213+h*.132
      m.lathe(x+.426,y+h,z,[[r,0],[r+.005,.033]],ink,'wood',14)
    }
    m.lathe(x+.426,y+.341,z,[[.217,0],[.151,.036],[0,.029]],0xbea883,'stone',14)
    for(const s of [-1,1])box(.426+s*.238,.46,0,.039,.224,.051,ink)
    box(.426,.565,0,.53,.046,.062,oak)
    box(-.375,.031,0,.661,.062,.327,0xaa9578,'stone')
    for(const s of [-1,1])box(-.375+s*.161,.121,0,.056,.118,.058,ink)
    box(-.375,.184,0,.412,.046,.069,oak)
  }else if(job==='water'){
    // Laid line, coiled back on itself beside a pair of wooden pins.
    for(let i=0;i<3;i++){
      const r=.333-i*.027
      m.lathe(x-.375,y+i*.074,z,[[r-.069,0],[r,.012],[r,.065],[r-.064,.079],[r-.069,0]],0xb28a54,'loom',20)
    }
    beam([-.08,.185,.076],[.31,.035,.322],.056,.055,0xb28a54)
    for(const a of [.319,.557]){
      box(a,.055,-.045,.086,.11,.574,oak)
      box(a,.072,-.278,.148,.144,.105,ink)
    }
  }else if(job==='gate'){
    // A tied packet and its open receiving slip.
    box(.409,.176,0,.697,.352,.56,red)
    box(.409,.372,0,.737,.074,.593,ink)
    for(const s of [-1,1])box(.409+s*.196,.208,0,.047,.424,.615,brass)
    box(.409,.314,.311,.117,.148,.038,brass)
    box(-.401,.012,0,.678,.024,.58,paper,'fibrePaper')
    for(let i=0;i<5;i++)box(-.61+i*.1,.028,0,.017,.008,.21+.041*i,ink)
    beam([-.61,.056,.224],[-.137,.056,.083],.027,.026,red)
  }else{
    for(let i=0;i<3;i++)box(-.129,.042+i*.084,-.174,1.31-i*.126,.084,.26,i%2?oak:0xc8975d)
    box(.23,.053,.201,.879,.106,.079,oak)
    box(.572,.102,.201,.163,.204,.348,ink)
    for(const s of [-1,1])box(-.469,.041,.191+s*.077,.372,.082,.066,paper)
  }
}
