// P4.1 pilot. Centimetre addresses follow the same grid as the ward skyline.
// Keep assignments explicit so changing a neighbour never restyles the street.
// Each record is [world X, world Z, house type, appearance].
const page=(j,rows)=>rows.map(([x,z,type,style])=>({i:1,j,x,z,type,style}))

export const terraceSites=[
  ...page(5,[
    [200.79,742.76,21,4],
    [202.1,760.08,20,0],
    [203.03,770.82,18,1],
    [209.47,810.46,21,3],
    [209.83,823.58,1,4],
    [210.93,837.18,2,2],
    [211.02,856.55,21,1],
    [169.28,798.53,20,1],
    [189.2,797.57,18,4],
    [198.58,784.25,5,2],
    [264.27,804.86,5,2],
    [276.99,805.69,4,0],
    [228.31,825.59,18,0],
    [240.59,826.45,1,1],
    [178.64,770.46,15,3],
    [199.95,797.69,5,0],
    [219.72,760.07,3,2],
    [220.08,777.48,3,5],
    [174.72,786.39,5,5],
    [249.6,803.76,5,4]
  ]),
  ...page(6,[
    [230.36,889.24,1,3],
    [246.55,938.87,5,0],
    [246.67,949.01,15,3],
    [248.13,960.07,2,4],
    [248.76,980.45,19,3],
    [167.41,933.66,2,1],
    [181.25,931.93,1,0],
    [181.38,948.33,5,3],
    [199.06,967.65,14,4],
    [211.89,968.18,1,5],
    [226,967.11,2,1],
    [276.38,952.48,1,5],
    [256.5,926.46,19,5],
    [257.36,940.12,20,2],
    [229.36,871.76,15,0],
    [239.88,871.32,5,4],
    [243.06,887.82,19,1],
    [243.65,899.69,15,2],
    [212.99,873.48,2,5],
    [233.19,976.93,5,2],
    [233.19,988.64,0,0],
    [274.35,937.59,5,1],
    [257.96,883.68,0,5]
  ])
]

// Z fits in 17 bits throughout these two pages. No string allocation in the
// visible-lot loop, and no reference identity required after a Worker copy.
const key=o=>Math.round(o.x*100)*131072+Math.round(o.z*100)
const byAddress=new Map(terraceSites.map(o=>[key(o),o]))
export function terraceStyle(o){
  if(o.x<144||o.x>=288||o.z<720||o.z>=1008)return -1
  if((o.group!==undefined&&o.group!=='terrace')||o.courtBay!==undefined||o.trade||o.guard||o.house)return -1
  const site=byAddress.get(key(o))
  return site&&site.type===o.type?site.style:-1
}
