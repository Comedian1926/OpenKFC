// The calendar ceremony and autumn offering are attested, the work rooms
// and arrangement of ritual implements are game staging. See court-sources.
const sides=[-1,1],oak=0x83492b,lacquer=0x67251c,ink=0x34221c,bronze=0x916735,flax=0xe3c995
const seasons=[0x406c59,0x9c3922,0xd5ba8d,0x384045]

export function seasonDesk(m,y,z){
  // Unfurled dispatch with two roller ends, two packets and a stamp.
  m.box(.14,y+.007,z,1.27,.014,.702,flax)
  for(const s of sides){
    const x=.14+s*.639
    m.beam([x,y+.043,z-.434],[x,y+.043,z+.434],.062,.062,ink,'wood',true)
    m.beam([x,y+.043,z-.356],[x,y+.043,z+.356],.085,.085,flax,'wood',true)
    const b=z+s*.193
    m.box(-.916,y+.073,b,.585,.146,.323,lacquer)
    m.box(-.916,y+.152,b,.595,.037,.337,oak)
    for(const a of sides)m.box(-.916+a*.161,y+.087,b,.029,.174,.346,bronze)
  }
  for(let j=0;j<9;j++){
    const x=.627-j*.121
    for(let k=0;k<(j===0?4:8-j%3);k++)
      m.box(x,y+.016,z-.268+k*.067,.023+.019*Math.cos(j*4+k),.004,.044,ink)
  }
  m.box(.984,y+.051,z+.176,.19,.102,.19,bronze,'gilt')
  m.box(.984,y+.145,z+.176,.082,.086,.061,bronze,'gilt')
}

function stand(m,x,y,z,scale){
  const profile=[[.184,0],[.182,.04],[.091,.094],[.06,.205],[.063,.26],[.281,.332],
    [.302,.389],[.279,.39],[.258,.354],[.113,.304],[0,.298]]
  m.lathe(x,y,z,profile.map(([r,h])=>[r*scale,h*scale]),bronze,'gilt',18)
}

export function ritesWall(m,y,z,upper){
  // Keep the posts and feet within the one continuous collision prism.
  const panel=(x,h,w,d,c)=>m.panel('courtSilk',x,y+h,z-.29,w,d,c,[0,0,2,3])
  m.box(0,y+.137,z,4.26,.274,.76,ink)
  for(const s of sides)m.box(s*2.056,y+1.34,z,.124,2.68,.715,lacquer)
  m.box(0,y+2.656,z,4.27,.126,.78,oak)
  if(upper){
    for(let j=-2;j<=2;j++){
      const x=j*.794
      panel(x,1.438,.773,2.214,j===0?0xb58942:0x743224)
      // Light paper inset within the brocade border. Leave the whole
      // foreground silhouette of the stem and shallow cup unobstructed.
      m.panel('fibrePaper',x,y+2.081,z-.282,.697,.792,0xffedcf,[.11,.12,.88,.91])
      m.box(x,y+2.532,z-.264,.786,.052,.057,bronze)
      m.box(x,y+.942,z,.709,1.336,.68,lacquer)
      m.box(x,y+1.63,z,.742,.074,.732,oak)
      m.box(x,y+.931,z+.342,.54,1.08,.02,ink)
      m.box(x,y+1.276,z+.367,.103,.151,.026,bronze)
      stand(m,x,y+1.667,z,1-.07*Math.abs(j))
    }
    return
  }
  m.box(0,y+1.423,z-.323,4,2.34,.085,ink)
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.985
    if(j)m.box(x-.4925,y+1.424,z,.061,2.34,.682,oak)
    for(let i=0;i<3;i++){
      const h=y+.32+i*.762
      m.box(x,h,z,.947,.078,.714,lacquer)
      m.box(x,h+.248,z+.018,.766,.418,.561,seasons[j])
      m.box(x,h+.481,z+.018,.794,.052,.592,seasons[j])
      for(const s of sides)m.box(x+s*.243,h+.276,z+.02,.03,.474,.601,oak)
      m.box(x,h+.308,z+.31,.117,.224,.018,flax)
      m.box(x,h+.315,z+.323,.014,.139,.009,ink)
    }
  }
}
