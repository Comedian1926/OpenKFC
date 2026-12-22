// Three stones across the opening (Yingzao Fashi III, 門砧限).
// Wide, shallow and worn for play. Dimensions and relief are original.
const slate=0x716b60,edge=0xb4a993,shadow=0x594f45
export function sill(m,block,span,base,depth,color){
  const w=span/3
  m.box(0,base+.012,0,span,.032,depth-.022,shadow,'stone')
  for(const k of [-1,0,1]){
    const x=w*k,h=k?.052:.044
    block(x,0,w,depth,base+h)
    m.box(x,base+.019,0,w-.006,.045,depth,k?color:slate,'stone')
    m.box(x,base+(h+.041)/2,0,w-.016,h-.041,depth-.026,k?edge:color,'stone')
  }
}

// Each petal rises from the round core to a ridge and folds back into
// the shoulder. Keep the top and bottom of the carved band embedded.
function petals(m,x,y,z,r,h,n){
  for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n
    function point(t,f,b){
      const angle=a+t*Math.PI/n
      return [x+r*b*Math.sin(angle),y+h*f,z+r*b*Math.cos(angle)]
    }
    let previous
    for(const [f,width,rim,peak] of [[0,.08,.93,.94],[.23,.67,.94,1.09],[.58,.95,.94,1.14],[.82,.66,.94,1.09],[1,.06,.93,.94]]){
      const row=[point(-width,f,rim),point(0,f,peak),point(width,f,rim)]
      if(previous)for(let i=0;i<2;i++)m.quad('stone',i?0x978e7b:edge,previous[i],previous[i+1],row[i+1],row[i])
      previous=row
    }
  }
}

export function dengStone(m,x){
  const z=.47
  m.lathe(x,.087,z,[[.298,0],[.298,.08],[.26,.116],[.26,.14],[.209,.175],
    [.209,.404],[.254,.45],[.254,.472],[.229,.49],[.186,.542],[.085,.58],[0,.58]],0x958e80,'stone',16)
  petals(m,x,.264,z,.209,.218,12)
  m.lathe(x,.215,z,[[.264,0],[.264,.018],[.242,.03]],slate,'stone',16)
}

export function panStone(m,x){
  const z=1.83
  for(const [low,high,w,d,c] of [[0,.116,.48,.79,slate],[.116,.16,.454,.754,edge],
    [.16,.196,.408,.711,shadow],[.196,.563,.39,.692,0x958e80],[.563,.601,.433,.736,slate],
    [.601,.66,.477,.786,edge]])m.box(x,(low+high)/2,z,w,high-low,d,c,'stone')
  // Inset field with a shallow, eight-petal rosette on the street face.
  m.box(x,.378,z+.349,.325,.305,.012,slate,'stone')
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4
    const p=(u,v,h)=>[x+u*Math.cos(a)-v*Math.sin(a),.378+u*Math.sin(a)+v*Math.cos(a),z+.354+h]
    const heart=p(.076,0,.026),rim=[p(.01,0,0),p(.078,-.035,0),p(.137,0,0),p(.078,.035,0)]
    for(let i=0;i<4;i++)m.quad('stone',i<2?edge:0x908675,rim[i],rim[(i+1)%4],heart,heart)
  }
  m.lathe(x,.66,z,[[.219,0],[.23,.036],[.196,.073],[.17,.096],[.17,.336],
    [.195,.36],[.195,.383],[.143,.432],[.114,.5],[.06,.544],[0,.56]],0xa99f89,'stone',20)
  petals(m,x,.76,z,.17,.231,10)
}
