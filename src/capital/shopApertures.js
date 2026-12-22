import {rearOpening} from './shopBacks.js'
import {bindRoom,connectShopStair} from './roomApertures.js'
import {shopOpening,shopRoom} from './shopRoom.js'
import {hasLoft,loftOpening,lineLoft} from './zhouLofts.js'

// The shell closes the customer aisle behind both displays. Convert the
// door and ceiling shaft into the same world axes as the occlusion boxes.
export function bindShopRoom(group,materials,plot){
  const {w,d,yaw}=plot
  const {left,right,top,depth}=shopOpening(plot)
  const north=yaw===Math.PI
  const side=yaw===Math.PI/2?1:yaw===-Math.PI/2?-1:0
  if(!side&&!north&&yaw!==0)return
  const shop=shopRoom(plot),loft=hasLoft(shop)
  const edge=w/2-.197,rear=d/2-1.325+(loft?.94:0),front=d/2-depth
  const shell={children:group.children.filter(part=>!part.userData.household)}
  const sign=side||(north?-1:1)
  const [lo,hi]=sign>0?[-rear,front]:[-front,rear]
  const interior=side?[lo,hi,.2475,3.33,-edge,edge]:[-edge,edge,.2475,3.33,lo,hi]
  const openings=[[side?'x':'z',sign,...(side===1||north?[left,right]:[-right,-left]),.2475,top]]
  const back=rearOpening(shop)
  if(back)openings.push([side?'x':'z',-sign,...(side===1||north?[-back[1],-back[0]]:back),.2475,2.69])
  if(loft)openings.push(loftOpening(shop,sign,side))
  const lower=bindRoom(shell,[materials.wood,materials.lime],interior,openings,north,side)
  if(loft)connectShopStair(lower,lineLoft(group,materials,shop,north,side))
}
