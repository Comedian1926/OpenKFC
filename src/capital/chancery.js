// Song shi 161–162 gives the business conducted by these offices, not
// their floor plans. All room dimensions and working arrangements are ours.
const ink=0x39241e,cedar=0x914d2e,brass=0xc19754,jade=0x547674
const paper=0xf1d9a9,red=0x9c3423,blue=0x496072
const sides=[-1,1]
export function chancery(m,{name,w,d,h},kit){
  const {box,rug,table,boundBooks,shelving}=kit
  const army=name==='枢密院',draft=name==='中书省'
  const x=w*.246,z=-d*.06,back=-d/2+.71,top=.842
  const tone=army?blue:draft?red:jade
  function packet(a,y,b,len,depth,height,color){
    box(a,y+height/2,b,len,height,depth,color,'fibrePaper')
    for(const s of sides)box(a+s*len*.31,y+height/2,b,.021,height+.004,depth+.008,ink)
    box(a,y+height+.003,b,.09,.006,depth*.68,paper,'fibrePaper')
  }
  function roll(a,y,b,width,color){
    const v=h+y+.065
    const point=(i,r,z)=>[a+r*Math.cos(i*Math.PI/6),v+r*Math.sin(i*Math.PI/6),b+z]
    const end=width/2
    for(let i=0;i<12;i++){
      function band(z,r,len,tone){
        const l=z-len/2,u=z+len/2
        m.quad('fibrePaper',tone,point(i,r,l),point(i+1,r,l),point(i+1,r,u),point(i,r,u))
      }
      band(0,.062,width,color)
      for(const s of sides){
        band(s*width*.27,.065,.019,red)
        const c=point(0,0,s*end)
        m.quad('fibrePaper',paper,point(i,.062,s*end),point(i+s,.062,s*end),c,c)
      }
    }
  }
  function tray(a,y,b,len,depth){
    box(a,y+.025,b,len,.05,depth,cedar)
    for(const s of sides){
      box(a+s*(len/2-.018),y+.085,b,.036,.092,depth,ink)
      box(a,y+.085,b+s*(depth/2-.018),len-.072,.092,.036,cedar)
    }
  }
  // The console at the back is a separately mounted furniture asset.
  const v=back+.19
  for(const s of sides){
    const a=s*(w*.25-.34)
    if(s<0||!army)shelving(a,back,Math.min(2.75,w*.19),draft?5:4,false)
    table(s*x,z,s<0?2.46:2.15,.96,top)
  }
  rug(-x,z+.25,3.2,2.72,tone)
  if(army){
    // Use a fictional river survey, without naming a historical campaign.
    m.panel('courtSilk',0,h+2.23,back-.18,3.59,1.93,0x8e9e8c,[0,0,8,4])
    m.panel('liuChart',0,h+2.23,back-.168,3.31,1.655,0xfff8e9)
    for(const s of sides)box(0,2.23+s*.966,back-.15,3.71,.071,.068,cedar)
    for(let j=-2;j<=2;j++)roll(j*.234,.76,v,.404,j%2?paper:jade)
    // Muster books and tied dispatches.
    for(const s of sides){
      boundBooks(-x+s*.78,top,z,3+s,2+s)
      tray(x+s*.475,top,z,.876,.717)
      packet(x+s*.475,top+.05,z,.65,.544,s<0?.18:.32,s<0?blue:0xb4895a)
    }
    packet(-x,top,z,.734,.65,.123,0xc29359)
  }else if(draft){
    // Stationery moves from the paper rolls to an open writing surface.
    for(let j=-1;j<=1;j++)packet(j*.58,.76,v,.5,.345,.11+.049*j,0xc68a54)
    tray(-x,top,z,2.05,.81)
    for(let j=-4;j<=4;j++)roll(-x+j*.209,top+.05,z,.61,[paper,0xc69c66,jade][(j+4)%3])
    for(let j=0;j<5;j++)box(x-.21+.015*j,top+.006+j*.012,z,1.23,.012,.678,paper,'fibrePaper')
    for(const s of sides)box(x-.15+s*.526,top+.088,z,.06,.056,.57,brass,'gilt')
    box(x+.745,top+.039,z+.14,.354,.078,.261,0x3c3938,'stone')
    box(x+.745,top+.081,z+.14,.264,.008,.192,0x161924,'glaze')
    m.lathe(x+.72,h+top,z-.222,[[.101,0],[.104,.227],[.073,.227],[.07,.178]],jade,'glaze',12)
    for(let j=-2;j<=2;j++)m.beam([x+.72,h+top+.184,z-.222],
      [x+.72+j*.067,h+top+.487+j*.026,z-.222+j*.014],.021,.021,cedar,'wood',true)
  }else{
    // Side by side originals and retained copies, sorted into separate trays.
    for(const s of sides){
      tray(-x+s*.526,top,z,.957,.786)
      for(let j=0;j<5;j++)box(-x+s*.526+.006*j,top+.063+j*.026,z,.781,.026,.604,
        s<0?paper:0xd5a84f,'fibrePaper')
      box(-x+s*.526+.229,top+.186,z+.204,.078,.012,.081,red)
      for(let j=0;j<3;j++)packet(x+s*.436,top+j*.107,z,.668,.582,.105,j%2?jade:0xc89657)
    }
    for(let j=0;j<=3;j++){
      box(0,.787+j*.392,v,1.86,.054,.417,cedar)
      if(j<3)for(let k=-1;k<=1;k++)packet(k*.592,.814+j*.392,v,.471,.321,.145+.045*(k+1),[blue,0xc69661,jade][j])
    }
    for(const s of sides)box(s*.89,1.373,v,.06,1.174,.402,ink)
  }
}
