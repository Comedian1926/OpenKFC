// Measured in the local frames of the work yards. Route footprints follow
// the material across the lane: wet sheets, clay, fuel, spokes and timber.
import {extents} from '../capital/bearing.js'
import {span} from '../capital/compounds.js'

const yards={
  抄纸槽({patch,trail}){
    patch(-1.35,.4,1.57,.93,1,.94,.78)
    patch(.65,-1.54,.46,.27,1,.84,.9)
    trail([[-3.77,-.8],[-1.63,-2.36],[.68,-2.66],[1.67,-3.81],[.42,-6.94],[.31,-8.13]],.34,.88)
    trail([[3.72,.72],[4.77,-.16],[4.51,-2.41],[3.29,-3.12]],.19,.71)
  },
  树下修书案({patch,trail}){
    patch(.12,.63,.79,.54,0,1.2,.85)
    patch(1.21,.62,.39,.6,1,.68,.71)
    trail([[-2.11,.34],[-2.62,-1.19],[-1.8,-2.62],[-2.11,-4.6],[-2.99,-7.52]],.27,.83)
  },
  沉泥池({patch,trail}){
    patch(-.88,-.33,2.81,.93,1,1.32,.86)
    trail([[-4.19,-.3],[-4.97,-1.86],[-5.1,-4.5],[-6.19,-6.45]],.48,.96)
    trail([[-1.11,-1.76],[.68,-2.69],[1.49,-3.81],[1.97,-4.83]],.27,.74)
    trail([[2.63,-1.43],[3.9,-2.05],[4.19,-3.23]],.12,.87,.42,3)
  },
  候火场({patch,trail}){
    patch(-.84,-.49,2.64,.83,0,1.47,.83)
    trail([[3.43,-.23],[2.48,-2.43],[-.06,-3.42],[-3.77,-3.71],[-5.76,-6.39],[-6.65,-8.26]],.36,.96)
    patch(-2.89,-1.73,.739,.21,3,.56,.79)
    patch(-4.4,-6.52,.95,1.15,0,.98,.9)
  },
  退窑角({patch,trail}){
    patch(1.4,-.3,.92,.37,3,.83,.67)
    trail([[-2.2,-1.37],[-.43,-2.14],[1.03,-3.72],[1.98,-4.58]],.18,.76)
  },
  吊车修轴坪({patch,trail}){
    patch(-.62,.2,1.93,1.18,0,1.41,.99)
    // Paired tracks converge into a turn out of the open repair shed.
    for(const offset of [-.846,.846]){
      trail([[2.77,.47+offset],[4,-.16+offset],[5.54+offset*.67,-1.83+offset*.61],
        [6.2+offset,-3.84],[6.26+offset*.78,-5.06],[5.01+offset*.4,-6.39-offset*.54],
        [3.64,-6.43-offset]],.083,.92,.48,3)
    }
    trail([[-2.67,-1.73],[-3.66,-3.65],[-3.26,-5.01]],.34,.84)
  },
  试席棚({patch,trail}){
    patch(-1.13,1.18,1.43,.21,1,.57,.56)
    trail([[5.83,-1.34],[4.18,-.25],[2.62,.097],[.21,.14],[-1.89,.41]],.37,.82)
    trail([[-.23,.27],[.987,1.036],[1.329,2.738],[2.506,4.786],[5.41,6.777]],.24,.73)
  },
  晒料场({patch,trail}){
    patch(-2.83,-.53,.51,.97,1,.94,.83)
    trail([[3.48,-.22],[3.44,-2.64],[2.23,-4.01],[-2.11,-4.48],[-4.12,-5.82]],.21,.89)
    trail([[-2.99,-1.63],[-1.05,-2.97],[.79,-3.23]],.24,.66)
  }
}

// Index every affected page, including the soft edge of a footprint.
// Both soil textures can then replay their current clipping window only.
export function workshopSoil(courts){
  const pages=new Map()
  for(const {name,x,z,c,s,boxes} of courts){
    function patch(u,v,w,d,ch,spread,strength,axis=[c,-s]){
      const X=x+u*c+v*s,Z=z-u*s+v*c
      const [rx,rz]=extents(w,d,axis),pad=spread+.51
      const params=[X,Z,w,d,ch,spread,strength,axis]
      for(let i=Math.floor((X-rx-pad)/span);i<=Math.floor((X+rx+pad)/span);i++)
        for(let j=Math.floor((Z-rz-pad)/span);j<=Math.floor((Z+rz+pad)/span);j++){
          const id=i+','+j
          if(!pages.has(id))pages.set(id,[])
          pages.get(id).push(params)
        }
    }
    function trail(path,r,strength,spread=.99,ch=2){
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[u,v]=path[i],du=u-a,dv=v-b,len=Math.hypot(du,dv)
        patch((a+u)/2,(b+v)/2,r,len*.5,ch,spread,strength,[(dv*c-du*s)/len,(-dv*s-du*c)/len])
      }
    }
    for(const [l,r,b,f,low] of boxes)if(low<.12)
      patch((l+r)/2,(b+f)/2,(r-l)*.42,(f-b)*.42,3,.46,.77)
    yards[name]?.({patch,trail})
  }
  return (i,j,mark)=>{
    const cells=pages.get(i+','+j)
    if(cells)for(const cell of cells)mark(...cell)
  }
}
