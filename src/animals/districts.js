import addresses from './addresses.json' with {type:'json'}

// Stable row IDs seed the whole family. Never construct distant skeletons or
// walk the complete address book per frame, even during a cross-city camera cut.
const size=96
const pages=new Map()
const key=(i,j)=>i*1024+j
for(const [id,[,x,z]] of addresses.entries()){
  const page=key(Math.floor(x/size),Math.floor(z/size))
  if(!pages.has(page))pages.set(page,[])
  pages.get(page).push(id)
}

export function districtAnimals(enter){
  const resident=new Map()
  let lastX=Infinity,lastZ=Infinity,lastRange=0
  function update({x,z},zoom){
    const range=32*Math.max(1,zoom)+12
    if(Math.hypot(x-lastX,z-lastZ)<6&&range===lastRange)return
    lastX=x;lastZ=z;lastRange=range
    for(const [id,leave] of resident){
      const [,a,b]=addresses[id]
      if(Math.hypot(x-a,z-b)>range+20){
        leave()
        resident.delete(id)
      }
    }
    for(let i=Math.floor((x-range)/size);i<=Math.floor((x+range)/size);i++)
      for(let j=Math.floor((z-range)/size);j<=Math.floor((z+range)/size);j++){
        const rows=pages.get(key(i,j))
        if(!rows)continue
        for(const id of rows){
          const [type,a,b,count]=addresses[id]
          if(resident.has(id)||Math.hypot(x-a,z-b)>range)continue
          resident.set(id,enter(id+100,type,a,b,count))
        }
      }
  }
  return update
}
