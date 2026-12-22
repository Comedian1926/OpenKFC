// 《东京梦华录》卷四·会仙酒楼. One pair of guests across the runner.
// The pouring vessel and its bath are a set; the silhouette is inferred.
const silver=0xd4dce4,rim=0xf8f3df,shadow=0x89939b
export function wineService(m,x,y,z){
  const metal=(a,b,h,profile,tint=silver,n=16)=>m.lathe(x+a,y+h,z+b,profile,tint,'detail:gilt',n)
  const ring=(h,r)=>metal(0,0,h,[[r,0],[r+.003,.003],[r,.007]],rim,24)
  metal(0,0,0,[[.098,0],[.098,.018],[.13,.036],[.175,.136],[.177,.152],
    [.169,.15],[.134,.086],[.09,.04],[0,.04]],silver,24)
  ring(.146,.176)
  metal(0,0,.042,[[.076,0],[.11,.074],[.119,.174],[.104,.228],[.051,.246],
    [.042,.3],[.05,.32],[.064,.325],[.058,.336],[.016,.359],[.021,.376],[0,.386]],silver,24)
  for(const [h,r] of [[.219,.118],[.266,.105],[.363,.058]])ring(h,r)
  function curve(points,width){
    for(let i=1;i<points.length;i++){
      const p=k=>[x+points[k][0],y+points[k][1],z]
      m.beam(p(i-1),p(i),width,width*.72,rim,'detail:gilt',true)
    }
  }
  curve([[-.103,.231],[-.156,.248],[-.187,.286],[-.209,.339],[-.253,.363]],.035)
  curve([[.042,.34],[.114,.366],[.177,.347],[.199,.292],[.171,.227],[.108,.212]],.022)
  for(const side of [-1,1]){
    const b=side*.35
    metal(0,b,0,[[.076,0],[.079,.012],[.134,.032],[.13,.038],[.069,.022],[0,.022]])
    metal(0,b,.022,[[.038,0],[.029,.023],[.069,.086],[.064,.09],[.052,.074],[0,.074]],rim)
    m.lathe(x,y+.098,z+b,[[.054,0],[0,0]],0x963f17,'detail:glaze',12)
    for(let i=0;i<5;i++){
      const a=side*(.372+i*.156),v=(i%2?1:-1)*.099
      metal(a,v,0,[[.04,0],[.04,.012],[.091,.038],[.088,.043],[.056,.023],[0,.023]],silver,12)
      for(let j=0;j<4;j++){
        const angle=j*2.095,c=side>0?[0xae4124,0xe69332,0x8f3221]:[0x627037,0x92a555,0x99ad62]
        const u=x+a+(j===3?0:.036*Math.cos(angle)),w=z+v+(j===3?0:.036*Math.sin(angle))
        m.lathe(u,y+(j===3?.059:.023),w,[[.014,0],[.029,.019],[.021,.044],[0,.049]],
          c[(j+i)%3],'detail:dough',7)
      }
    }
    const a=side*.55
    for(const offset of [-.026,.026]){
      m.beam([x+a-.178,y+.01,z+b+offset],[x+a+.178,y+.01,z+b+offset],.012,.012,0x502720,'detail:wood',true)
    }
  }
  for(const [a,b] of [[-.94,-.359],[-.94,.359],[.94,.359]]){
    metal(a,b,0,[[.067,0],[.067,.02],[.133,.104],[.129,.11],[.111,.093],[0,.093]],shadow)
    m.lathe(x+a,y+.096,z+b,[[.111,0],[0,0]],0xa87231,'detail:glaze',16)
  }
}
