// Both the alley survey and the garden builder work in the parcel frame.
// Keep this index independent of localPlan so generating a street never
// recursively constructs a garden on the same page.
import sites from './garden-sites.json' with {type:'json'}

const index=new Map(),empty=[]
export const gardenKey=(i,j)=>i*1024+j
for(const row of sites){
  const key=gardenKey(row[0],row[1])
  if(!index.has(key))index.set(key,[])
  index.get(key).push(row)
}
export const gardenSites=(i,j)=>index.get(gardenKey(i,j))??empty
export function gardenPlot(frame,[,,,x,z,w,d,side]){
  const [a,b]=frame.local(x,z)
  return {x:a,z:b,w:(side%2?d:w)+.8,d:(side%2?w:d)+.8}
}
