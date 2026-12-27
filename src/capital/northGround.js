import {rng} from '../craft.js'
import {block,flake} from './southwestGround.js'

// Tread joints run from the wall to the street. Leave an unbroken
// block below each post and a single worn nose across each doorway.
// Stones are [x,z,width,depth,yaw] relative to the house centre.
const paving={
  酱灶长屋:{
    seed:131924,door:-2.04,tone:0x908577,chip:1.49,
    courses:[[-3.19,3.53],[-.91],[-.035,3.36],[1.49,3.36,3.73],[2.73,3.73],[3.94]],
    approach:[
      [-2.31,4.29,1.03,.41,.029],[-1.48,4.26,.57,.39,-.08],[-2.95,4.31,.21,.2,.27],
      [-2.62,4.75,.52,.4,.22],[-1.87,4.72,.92,.39,-.09],[-1.23,4.69,.19,.24,-.36],
      [-2.73,5.33,.39,.61,.14],[-2.05,5.36,.89,.78,-.046],[-1.38,5.29,.36,.55,-.18],
      [-5.67,4.32,1.19,.48,-.05],[-6.15,4.75,.37,.24,.07],[-5.56,4.78,.71,.36,.03],
      [-5.76,5.35,.81,.71,-.08],[-5.16,5.32,.37,.68,.02],
      [5.43,5.29,.78,.79,.06],[6.06,5.32,.42,.73,-.06]
    ],
    stones:[
      // Stone remnants run out before the sunlit centre of the yard.
      [-5.92,2.91,.78,.39,.19],[-5.21,2.87,.48,.42,-.22],[-5.71,2.44,.48,.33,-.4],
      [-5.26,2.29,.27,.28,.17],[-5.91,1.51,.16,.25,.49],[-5.38,-3.07,.34,.27,-.7],
      [-4.67,-4.71,.44,.28,.29],[-4.02,-5.72,.48,.37,-.47],[-4.46,-6.24,.63,.32,.26],
      [-3.87,-6.42,.45,.53,-.14],[-4.11,-6.83,.96,.25,.02],
      // An interrupted run through the passage. At the fork the wider
      // pieces turn west to the working face of the woodshed.
      [5.58,4.61,.72,.39,.1],[5.06,4.43,.22,.32,.54],[5.28,4.11,.51,.34,.31],
      [5.72,3.91,.29,.34,-.23],[5.34,3.41,.4,.26,-.08],[5.49,2.12,.29,.13,.61],
      [5.71,.75,.38,.46,-.17],[5.23,.64,.41,.34,.28],[5.47,.06,.71,.42,-.26],
      [5.61,-.59,.31,.29,.37],[5.07,-1.82,.22,.18,.11],[5.34,-2.78,.57,.43,.21],
      [5.08,-3.32,.31,.28,-.23],[5.5,-3.85,.54,.42,-.41],[5.17,-4.57,.59,.48,.18],
      [4.46,-5.18,.69,.37,-.17],[3.61,-5.43,.34,.26,.44],[2.42,-7.21,.41,.27,-.16],
      [1.7,-7.78,.71,.51,.19],[2.37,-7.81,.43,.51,-.17]
    ]
  },
  竹灯门楼:{
    seed:33973,door:-.93,tone:0x949081,chip:-2.96,
    courses:[[-2.96,3.34,3.75],[-1.94,3.42],[.07,3.42],[.99],[2.56,3.55],[3.94,3.55]],
    approach:[
      [-1.62,4.27,.48,.37,-.09],[-.75,4.29,1.16,.43,.01],
      [-1.19,4.84,.97,.53,-.12],[-.41,4.73,.47,.34,.08],[-1.87,4.64,.22,.29,-.39],
      [-1.34,5.48,.57,.63,.076],[-.74,5.39,.57,.78,-.031],[-.21,5.36,.34,.51,.13]
    ],
    stones:[
      [-4.74,-5.33,.49,.37,.37],[-4.25,-5.57,.25,.23,-.31],[-3.18,-5.57,.44,.36,-.53],
      [-2.68,-5.76,.41,.28,-.19],[-1.97,-6.21,.48,.29,.21],[-1.43,-6.02,.22,.19,-.31]
    ]
  }
}

export function northGround(m,front,fine){
  const site=paving[front]
  if(!fine||!site)return
  m.face(0)
  const {door,courses,tone,chip,seed}=site
  let left=-3.94
  for(const [right,...joints] of courses){
    let back=3.007
    for(const end of [...joints,4.055]){
      const edge=end===4.055
      const shade=door>left&&door<right?1.12:.94+.085*Math.sin(right*3.1+end*11)
      block(m,tone,left+.004,right-.004,back,end,edge?.119:.113,edge?-.101:.068,door,right===chip,shade)
      back=end+.007
    }
    left=right
  }

  // Local slopes fitted to datum over the two sites. The western porch
  // spans a terrain diagonal. Its fall eases towards the shared passage.
  const grade=front==='酱灶长屋'?(x,z)=>-.032+x*(x<0?-.00228:-.00168)+.00051*z:
    (x,z)=>-.032-.00119*x+.00033*z
  const rand=rng(seed)
  for(const [stones,dressed,palette] of [
    [site.approach,true,[0x998b7b,0xac9d84,0x958f84,0xa59b8b]],
    [site.stones,false,[0x838177,0x858176,0x93897a,0x76746e,0x91877a]]
  ])for(const [x,z,w,d,a] of stones){
    const tone=palette[Math.floor(rand()*palette.length)]
    flake(m,rand,x,grade(x,z),z,w,d,a,tone,dressed)
  }
}
