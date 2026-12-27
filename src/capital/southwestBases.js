// Each course describes its height, projection beyond the post footprint
// and corner cut. The timber collar starts at .372 on all four porches.
const bases={
  酱灶长屋:{stone:0x8c7763,profile:[
    [.085,.016,.012],[.172,.016,.012],[.19,.007,.018],
    [.291,.007,.018],[.328,-.012,.024],[.372,-.012,.024]
  ]},
  竹灯门楼:{stone:0x8f8b82,profile:[
    [.085,.026,.023],[.169,.026,.023],[.191,.012,.052],[.239,.006,.069],
    [.257,.017,.071],[.301,.005,.068],[.33,.003,.053],[.354,.016,.025],[.372,.013,.026]
  ]},
  人字门厦:{stone:0x948776,profile:[
    [.085,.013,.018],[.153,.013,.018],[.178,-.004,.043],
    [.316,-.004,.043],[.342,.009,.021],[.372,.004,.019]
  ]},
  通檐廊:{stone:0x87857b,profile:[
    [.085,.004,.053],[.143,.004,.053],[.201,.013,.072],
    [.272,.013,.072],[.332,.001,.056],[.372,.005,.02]
  ]},
  竹帘半廊:{stone:0x877762,profile:[
    [.085,.013,.036],[.289,.009,.024],[.372,-.003,.016]
  ]},
  山面窗厦:{stone:0x807970,profile:[
    [.085,.013,.011],[.226,.013,.011],[.244,-.009,.016],
    [.34,-.009,.016],[.351,.004,.014],[.372,.004,.014]
  ]}
}

export function postBase(m,front,x,z,w,d,fine){
  if(!fine)return
  const {stone,profile}=bases[front]
  let low
  for(const [y,over,cut] of profile){
    const a=w/2+over,b=d/2+over
    const ring=[[-a+cut,b],[a-cut,b],[a,b-cut],[a,cut-b],
      [a-cut,-b],[cut-a,-b],[-a,cut-b],[-a,b-cut]].map(([u,v])=>[x+u,y,z+v])
    if(low)for(let i=0;i<8;i++){
      const j=(i+1)%8
      const span=Math.hypot(ring[i][0]-ring[j][0],ring[i][2]-ring[j][2])
      m.quad('stone',stone,low[i],low[j],ring[j],ring[i],
        [x+i*.17,low[i][1],x+i*.17+span,y],y<.23?.78:1)
    }
    low=ring
  }
  for(let i=1;i<7;i+=2){
    const cap=[low[0],low[i],low[i+1],low[i+2]]
    m.quad('stone',stone,...cap,cap.flatMap(([u,,v])=>[u,v]))
  }
}
