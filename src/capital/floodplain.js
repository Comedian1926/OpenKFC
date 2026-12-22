// Interpolate surveyed end points exactly. A reach starts and finishes
// tangent to its original centre line, outside gate and bridge aprons.
// Distances along X for eastbound reaches, Z for north/south reaches.
// Each tuple is [start, end, lateral displacement, crest fraction].
const reaches=[
  // Bian. The ferry and the fixed timber arch occupy the last eastern quay.
  [[-5690,-4710,99,.58],[-4570,-4120,33],[-3500,-3150,9,.42],
   [-2540,-2240,13],[-2110,-1870,9],[-1720,-1570,6],[-1190,-995,8],
   [985,1200,15],[1575,1730,10],[1860,2140,-19],[2260,2520,10],
   [2660,3200,-45,.62],[3390,3830,48],[3830,4310,-46],[4630,5630,112,.43]],
  // Wuzhang. A broad flood bend north of town, smaller bends inside.
  [[-5710,-5400,31],[-4960,-4070,20,.34],[-4070,-3300,-44,.64],
   [-3150,-2800,-8],[-2650,-2490,10],[-2070,-1320,-58,.39],[-1190,-860,11],
   [740,1190,-14],[1570,1730,-8],[1870,2130,-16],[2260,2510,-22],
   [2650,3280,-42,.59],[3470,4360,-86,.38],[4770,5720,109]],
  // Jinshui
  [[-5620,-4580,-94,.39],[-4410,-3740,54],[-3430,-2670,41,.61],
   [-2540,-2240,17],[-2120,-1860,-14],[-1730,-1560,11],[-1200,-804,-16]],
  // The two arms of Cai have independent courses.
  [[680,1070,-24],[1210,1550,19],[1690,1828,-7],[1960,2190,-9],
   [2330,2610,20],[2790,3150,-37],[3180,3630,26],[3800,4680,-56],[4730,5640,31]],
  [[670,1070,9],[1210,1550,-16],[1680,1780,6],[1970,2180,13],
   [2330,2620,-17],[2810,3440,42],[3500,3640,-8],[3820,4790,75],[4800,5540,-28]]
]

export function riverCourse([name,width,path],index){
  const points=[path[0]]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    const axis=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?0:1
    const start=a[axis],end=b[axis],side=1-axis
    const arm=index===3&&a[0]>0?4:index
    const bends=reaches[arm].filter(([l,r])=>l>=Math.min(start,end)&&r<=Math.max(start,end))
    if(start>end)bends.reverse()
    for(const [l,r,d,peak=.5] of bends){
      const n=Math.max(6,Math.ceil((r-l)/70))
      for(let j=0;j<=n;j++){
        const t=start>end?1-j/n:j/n
        const k=l+(r-l)*t,f=t<peak?t/peak:(1-t)/(1-peak)
        if(points.at(-1)[axis]===k||k===end)continue
        const p=[]
        p[axis]=k
        p[side]=a[side]+(b[side]-a[side])*(k-start)/(end-start)+d*f*f*(3-2*f)
        points.push(p)
      }
    }
    points.push(b)
  }
  return [name,width,points]
}

// Long deposits curve across the plain. A dry ridge and the adjoining
// lower ground share a centreline, so the hollows follow each bend.
// Centre X/Z, heading, half-length, width, crest gain and swale depth.
const deposits=[
  [-1940,-3750,.36,1670,305,1.68,.46],
  [1190,-3320,.61,1740,326,1.46,.52],
  [2310,-1910,.4,1330,265,.98,.44],
  [-2120,-1560,-.36,1310,279,.95,.41],
  [-1920,1040,.29,1420,282,.97,.36],
  [1660,1540,.44,1240,254,.92,.39],
  [-3730,-3810,.77,1260,254,5.6,1.34],
  [-1610,-5500,.28,1180,199,4.3,1.02],
  [1960,-5150,.16,1560,213,6.1,1.08],
  [4470,-2490,.82,1710,226,6.2,1.22],
  [4130,1790,.31,1130,236,4.6,.83],
  [-4380,920,-.32,1050,215,4.38,.86],
  [-3300,2990,-.36,1060,185,3.8,.75],
  [3460,3360,.89,910,205,3.2,.75]
].map(([x,z,a,length,width,lift,depth])=>({x,z,c:Math.cos(a),s:Math.sin(a),length,width,lift,depth}))

const crown=t=>Math.abs(t)>=1?0:(1-t*t)**2
export function alluvium(x,z,outer,bend){
  let y=0
  for(const r of deposits){
    const dx=x-r.x,dz=z-r.z
    if(Math.abs(dx)>r.length+r.width*3||Math.abs(dz)>r.length+r.width*3)continue
    const t=(dx*r.c+dz*r.s)/r.length
    if(Math.abs(t)>=1)continue
    const across=(dz*r.c-dx*r.s)/r.width
    if(Math.abs(across)>3)continue
    const v=across-.31*Math.sin(t*6)-.12*bend
    const shape=r.lift*(crown(v)+.32*crown((v+1.14)*1.66))-r.depth*crown((v-1.17)*.91)
    y+=shape*crown(t)*(r.lift>2?outer:1)
  }
  return y
}
