// The observer records facts. Only this trusted side decides whether to offer a patch.
export function directionIsClear({tower}){
  return tower.visible && /(?:一[层楼]|底层)/.test(tower.detail) && !tower.detail.includes('面向巡卒')
}

export async function round({observe,generate,attempts=0,record,clear=directionIsClear,accept=(_,after)=>clear(after),goal,describe=o=>o.tower.detail}){
  const before=await observe('before')
  record({stage:'before',observation:before})
  if(clear(before))return 'clear'
  if(!attempts)return 'found'
  let feedback=goal??'缺少一楼指引'
  for(let i=1;i<=attempts;i++){
    const stage='attempt-'+i
    const source=await generate({before,feedback,stage})
    if(!source)return 'stopped'
    let observation
    try{
      observation=await observe(stage,source)
    }catch(error){
      record({stage,error:error.message})
      // A missing replay does not demonstrate a gameplay defect.
      if(!error.checkFailed)return 'unobserved'
      feedback=error.message
      continue
    }
    record({stage,observation})
    if(accept(before,observation))return 'review'
    feedback='目标未达成或其他场景退化 '+JSON.stringify(describe(observation))
  }
  return 'rejected'
}
