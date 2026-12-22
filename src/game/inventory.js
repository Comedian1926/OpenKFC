// One consignment at a time. A returned seal is retired, never recycled.
// Publishing one immutable value keeps the owner, purse and receipt in sync.
export const fee=20
const seal=batch=>'nanju-'+batch
function ledger(batch,ownerId,at){
  const item=batch?Object.freeze({instanceId:seal(batch),definitionId:'sealed-medicine',
    ownerId,recipientId:'watchman',quantity:1}):null
  const receipt=ownerId==='watchman'?Object.freeze({instanceId:item.instanceId,recipientId:ownerId,at,amount:fee}):null
  return Object.freeze({batch,item,coins:receipt?fee:0,receipt})
}
export function emptyInventory(){return ledger(0)}

export function restoreInventory(data,seconds){
  const {batch,item,coins,receipt}=data??{}
  const invalid=()=>{throw Error('药包、铜钱或收据不一致')}
  if(!Number.isSafeInteger(batch)||batch<0||batch>=Number.MAX_SAFE_INTEGER)invalid()
  if(batch===0){
    if(item!==null||coins!==0||receipt!==null)invalid()
    return emptyInventory()
  }
  if(!['clerk','player','watchman'].includes(item?.ownerId)||item.definitionId!=='sealed-medicine'||
    item.instanceId!==seal(batch)||item.quantity!==1||item.recipientId!=='watchman')invalid()
  if(item.ownerId==='watchman'){
    if(coins!==fee||receipt?.instanceId!==item.instanceId||receipt.recipientId!==item.ownerId||
      receipt.amount!==fee||!Number.isFinite(receipt.at)||receipt.at<0||receipt.at>seconds)invalid()
  }else if(coins!==0||receipt!==null)invalid()
  return ledger(batch,item.ownerId,receipt?.at)
}

export function actionFor(inventory,target){
  if(target==='chart')return 'chart'
  if(inventory.receipt)return 'receipt'
  const held=inventory.item?.ownerId==='player'
  if(target==='counter')return held?'return':'take'
  if(target==='watchman')return held?'deliver':'directions'
}

export function transfer(inventory,{target,action,instanceId},seconds){
  const {item,batch}=inventory
  if(actionFor(inventory,target)!==action||instanceId!==item?.instanceId)return null
  switch(action){
    case 'take':return batch<Number.MAX_SAFE_INTEGER-1?ledger(batch+1,'player'):null
    case 'return':return ledger(batch,'clerk')
    case 'deliver':return ledger(batch,'watchman',seconds)
    default:return null
  }
}
