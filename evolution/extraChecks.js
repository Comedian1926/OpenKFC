// 宿主在隔离环境中调用。只报告实际核对过的内容，无适用检查时返回空数组。
function check(game,plan,replay){
  const evidence=[]
  if(plan.kind==='world'){
    // 对照声明的检查点与实际可见反馈。原版允许失败，画面对照另行验收。
    const clean=text=>String(text??'').replace(/\s+/g,' ').trim()
    for(const path of ['play','control']){
      const trace=replay?.[path]?.trace
      if(!trace?.length)continue
      let count=0
      for(const {step,observed} of trace){
        const expected=clean(plan[path]?.[step-1]?.expect?.status)
        if(!expected)continue
        const where=path+' 第'+step+'步'
        if(!Array.isArray(observed?.statuses)||!observed.statuses.some(s=>clean(s)===expected))
          throw Error(where+' 缺少可见状态「'+expected+'」')
        if(typeof observed.text==='string'&&!clean(observed.text).includes(expected))
          throw Error(where+' 可见状态与正文不一致「'+expected+'」')
        count++
      }
      if(count)evidence.push(path+' 已核对 '+count+' 个可见状态')
    }
    return evidence
  }
  if(!game)return evidence

  // 预演负责判断胜负与结算时机。这里只检查接口承诺的只读语义和玩家反馈。
  const paths=[['胜局',plan.win],['负局',plan.lose],...(plan.extra??[]).map((p,i)=>['补充路径'+(i+1),p.steps])]
  let moves=0,invalid=0,disabled=0,finished=0
  function observe(state,where){
    const before=JSON.stringify(state)
    const view=game.view(state)
    if(JSON.stringify(state)!==before)throw Error(where+' 展示时修改了局面')
    for(const text of [view.stats,view.message,view.alt,...view.actions]){
      if(typeof text!=='string'||!text.trim()||/\bundefined\b/.test(text))
        throw Error(where+' 展示文字为空或出现 undefined')
    }
    return view
  }
  function act(state,key,where,allowed){
    const before=JSON.stringify(state)
    const next=game.act(state,key)
    if(JSON.stringify(state)!==before)throw Error(where+' 操作 '+key+' 改写了输入状态')
    if(!allowed&&JSON.stringify(next)!==before)throw Error(where+' 操作 '+key+' 应保持原局面')
    return next
  }
  for(const [name,steps] of paths){
    if(!steps?.length)continue
    let state=game.start({round:0,place:'',time:'',weather:''})
    let view=observe(state,name+' 初态')
    let buttons=0
    for(const [index,key] of steps.entries()){
      const where=name+' 第'+(index+1)+'步'
      buttons=Math.max(buttons,view.actions.length)
      for(const n of [0,view.actions.length+1]){
        act(state,n,where+' 越界',false)
        invalid++
      }
      for(const n of view.disabled??[]){
        act(state,n,where+' 禁用',false)
        disabled++
      }
      state=act(state,key,where,true)
      view=observe(state,where)
      moves++
    }
    if(view.status==='won'||view.status==='lost'){
      for(let n=1;n<=buttons;n++){
        act(state,n,name+' 终局后',false)
        finished++
      }
    }
  }
  if(moves)evidence.push('核对 '+moves+' 步的输入状态与展示文字')
  if(invalid)evidence.push('越界操作保持局面 '+invalid+' 次')
  if(disabled)evidence.push('禁用操作保持局面 '+disabled+' 次')
  if(finished)evidence.push('终局后操作保持局面 '+finished+' 次')
  return evidence
}
