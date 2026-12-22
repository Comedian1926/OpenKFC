// The lotus clock follows the mechanism attributed to Yan Su, not an
// identification of an instrument at this address. See court-sources.md.
const copper=0x958049,bronze=0x68745a,gold=0xefbc59,stone=0xb7b3a1
const elm=0xa06c42,red=0x8d3020,dark=0x42241c,paper=0xe3cea0,ink=0x292321
const sides=[-1,1]
function pipe(m,x,y,z,points,width){
  for(let i=1;i<points.length;i++){
    const p=j=>[x+points[j][0],y+points[j][1],z]
    m.beam(p(i-1),p(i),width,width,copper,'gilt',true)
  }
}

export function lotusClock(m,h,z){
  const x=-.686
  // A small platform carries the reservoir above the receiving cup.
  for(const a of sides)for(const b of sides){
    m.box(.576+a*.337,h+.303,z+b*.243,.074,.606,.075,red)
    m.box(.576+a*.337,h+.08,z+b*.243,.081,.16,.081,copper,'gilt')
  }
  for(const s of sides){
    m.box(.576,h+.271,z+s*.243,.67,.078,.056,elm)
    m.box(.576+s*.337,h+.271,z,.068,.078,.49,elm)
  }
  m.box(.576,h+.64,z,.927,.076,.68,elm)
  for(const side of sides){
    m.box(.576+side*.407,h+.953,z,.04,.55,.58,bronze,'gilt')
    m.box(.576,h+.953,z+side*.27,.78,.55,.04,bronze,'gilt')
    for(const dx of sides)m.box(.576+side*.394,h+.951,z+dx*.27,.069,.56,.067,copper,'gilt')
  }
  m.box(.576,h+.71,z,.877,.045,.609,copper,'gilt')
  for(const dy of [.78,1.21])for(const side of sides){
    m.box(.576,h+dy,z+side*.284,.877,.045,.041,copper,'gilt')
    m.box(.576+side*.418,h+dy,z,.041,.045,.527,copper,'gilt')
  }
  m.box(.576,h+1.147,z,.775,.014,.51,0x375052,'glaze')
  // The siphon arches over the rim and ends inside the copper lotus cup.
  pipe(m,0,h,z,[[.285,.838],[.285,1.27],[.239,1.34],[.084,1.34],[.031,1.27],[.031,1.004]],.042)
  pipe(m,0,h,z,[[.031,1.013],[.031,.496],[-.435,.496]],.056)
  m.lathe(.031,h+.959,z,[[.046,0],[.147,.067],[.165,.123],[.151,.125],[.114,.092],[.024,.035]],gold,'gilt',16)
  m.lathe(x,h,z,[[.23,0],[.24,.067],[.306,.101],[.309,.513],[.332,.57],
    [.332,.62],[.294,.63],[.277,.57],[.269,.19],[0,.19]],stone,'stone',24)
  m.lathe(x,h+.532,z,[[.278,0],[0,0]],0x3f615b,'glaze',20)
  for(const y of [.114,.57])m.lathe(x,h+y,z,[[.313,0],[.338,.014],[.334,.036]],copper,'gilt',24)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    const p=(r,b,t)=>[x+r*Math.cos(a)-b*Math.sin(a),h+t,z+r*Math.sin(a)+b*Math.cos(a)]
    for(const side of sides){
      const q=[p(.045,0,.696),p(.201,.089*side,.683),p(.31,0,.645),p(.175,0,.724)]
      if(side<0)q.reverse()
      m.quad('gilt',i%2?gold:0xd39a43,...q)
      m.quad('gilt',copper,...q.reverse())
    }
  }
  m.lathe(x,h+.677,z,[[.084,0],[.067,.06],[.043,.064],[.037,.024]],gold,'gilt',16)
  m.box(x,h+1.038,z,.061,.907,.042,0xd4a463)
  for(let j=0;j<16;j++)m.box(x,h+.77+j*.045,z+.023,j%4?.031:.056,.009,.006,ink)
  m.box(x,h+1.49,z,.082,.047,.06,red)
}

export function reportDesk(m,h,z){
  // Plaques awaiting use, with the report ledger open in front.
  m.box(.49,h+.05,z-.145,1.19,.10,.378,red)
  for(const a of sides){
    m.box(.49+a*.53,h+.491,z-.263,.062,.883,.068,dark)
    m.box(.49,h+(a<0?.31:.752),z-.208,1.158,.071,.057,elm)
  }
  for(let i=0;i<6;i++){
    const x=.49+(i-2.5)*.167
    m.box(x,h+.526,z-.147,.128,.852,.052,paper,'stone')
    m.box(x,h+.959,z-.147,.104,.027,.049,paper,'stone')
    m.box(x,h+.875,z-.119,.064,.047,.006,red)
    for(let j=0;j<=i;j++)m.box(x,h+.746-j*.046,z-.118,.051,.014,.006,ink)
  }
  m.box(.49,h+.238,z-.078,1.17,.053,.052,red)
  for(const s of sides){
    const x=-.633+s*.212
    m.box(x,h+.043,z+.046,.426,.086,.602,0xbb934d)
    m.box(x,h+.096,z+.046,.414,.021,.598,paper,'stone')
    for(let i=0;i<6;i++){
      const a=x+(i-2.5)*.056
      m.box(a,h+.108,z+.04,.006,.004,.518,red)
      for(let j=0;j<5;j++)m.box(a+.023,h+.11,z-.141+j*.091,.013,.004,j===i?.021:.067,ink)
    }
  }
  for(let i=0;i<2;i++)m.box(.43,h+.026,z+.191+i*.082,.91,.052,.052,elm)
  m.lathe(1.055,h,z+.192,[[.109,0],[.119,.072],[.094,.082],[.088,.058],[0,.058]],ink,'stone',16)
}
