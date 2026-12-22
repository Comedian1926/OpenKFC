// One incoming sample by the ledger matches the stock on the opposite rack.
// The bottom shelf holds closed cases, the upper two are in active use.
export function storeGoods(m,variant,wood,jar){
  const ink=0x38241b,paper=0xe2cca2
  // The loom texture contains four separate designs. Keep a gutter on
  // both sides of each strip and wrap the selected design around the fold.
  function bolt(x,y,z,strip){
    const u=strip*.25+.012,v=u+.226,cloth=0xfff4dc
    const l=x-.24,r=x+.24,b=z-.285,f=z+.285
    const profile=[[l,0,.04],[r-.025,0,.29],[r,.025,.32],[r,.083,.4],
      [r-.025,.108,.43],[l,.108,.96],[l,0,1]]
    for(let i=1;i<profile.length;i++){
      const [a,h,t]=profile[i-1],[c,k,w]=profile[i]
      m.quad('loom',cloth,[a,y+h,f],[a,y+h,b],[c,y+k,b],[c,y+k,f],[u,t,v,w])
    }
    for(const end of [f,b]){
      const point=i=>[profile[i][0],y+profile[i][1],end]
      for(const ids of [[0,1,4,5],[1,2,3,4]]){
        if(end===b)ids.reverse()
        m.quad('loom',cloth,...ids.map(point),[u,.14,v,.27])
      }
    }
  }
  function stack(x,y,z,row){
    if(variant===0){
      const n=row===0?1:row+1
      for(let k=0;k<n;k++){
        const a=x+.013*(k%2)
        bolt(a,y+.108*k,z,[2,1,2,0,3][k+row])
        m.box(a+.244,y+.054+.108*k,z,.008,.058,.058,0xe9c280)
      }
    }else if(variant===1){
      // Small plugged jars, one lid removed at the receiving end.
      for(const side of row?[-1,1]:[0]){
        const h=.26+row*.037,b=z+side*.154
        jar(x,y,b,.13,h,side<0?0x966045:0x48685f)
        if(row)m.lathe(x,y+h,b,[[.093,0],[.093,.03],[.032,.036],[.022,.064],[0,.064]],wood,'wood',10)
      }
    }else{
      for(let k=0;k<=row;k++){
        const h=y+.114*k
        m.box(x,h+.048,z,.44,.096,.55,paper,'fibrePaper')
        m.box(x,h+.105,z,.454,.018,.55,k%2?0x795343:0x37475a)
        for(const side of [-1,1])m.box(x+.225,h+.049,z+side*.16,.01,.098,.034,ink)
      }
    }
  }
  for(const sign of [-1,1]){
    const z=-.36+sign*.37
    m.box(-2.46,.43,z,.54,.36,.64,wood)
    for(const s of [-1,1])m.box(-2.46,.43,z+s*.17,.56,.38,.048,ink)
    m.box(-2.18,.47,z,.02,.12,.19,paper,'fibrePaper')
    for(let i=1;i<=2;i++)stack(-2.46,.25+i*.54,z,sign<0?i:3-i)
  }
  stack(2.31,.79,-.785,0)
}
