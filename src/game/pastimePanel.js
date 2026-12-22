import './pastime.css'

// Only accepted, bundled modules are available. Drafts live outside src.
const games=Object.values(import.meta.glob('./pastimes/*.js',{eager:true}))

export function pastimePanel({open,focus,context}){
  const panel=document.createElement('dialog')
  panel.id='pastimes'
  panel.setAttribute('aria-labelledby','pastimeTitle')
  panel.innerHTML=`
    <header><div><small>汴京游艺</small><h2 id="pastimeTitle"></h2></div>
      <select aria-label="选择游艺"></select><button aria-label="退出游艺" class="close">×</button></header>
    <p class="rules"></p>
    <img class="board" draggable="false" alt="">
    <div class="position"><strong></strong><span></span></div>
    <output aria-live="polite"></output>
    <div class="moves"></div>
    <footer><span></span><button class="retry">重试本局</button><button class="next">下一局</button></footer>`
  document.body.append(panel)
  const get=s=>panel.querySelector(s)
  const picker=get('select'),moves=get('.moves'),board=get('img')
  games.forEach((g,i)=>picker.add(new Option(g.title,i)))
  picker.hidden=games.length===1
  const records=games.map(()=>({round:0,wins:0,losses:0}))
  let game,record,state,initial,view
  function render(acted=false){
    view=game.view(state)
    const {status,actions,stats,message,art,alt}=view
    const playing=status==='playing'
    panel.dataset.status=status
    board.alt=alt
    board.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(art)
    get('.position strong').textContent=stats
    get('.position span').textContent=playing?'第 '+(record.round+1)+' 局':status==='won'?'胜出':'惜败'
    get('output').textContent=message
    if(acted&&!playing){
      if(status==='won')record.wins++
      else record.losses++
    }
    get('footer span').textContent='战绩　'+record.wins+' 胜 · '+record.losses+' 负'
    get('.next').hidden=playing
    // Keep existing buttons and keyboard focus across consecutive turns.
    if(moves.children.length!==actions.length){
      moves.replaceChildren()
      actions.forEach((_,i)=>{
        const b=document.createElement('button')
        b.type='button'
        b.innerHTML='<kbd>'+(i+1)+'</kbd><span></span>'
        b.onclick=()=>choose(i+1)
        moves.append(b)
      })
    }
    actions.forEach((label,i)=>{
      const button=moves.children[i]
      button.lastChild.textContent=label
      button.disabled=view.disabled?.includes(i+1)??false
    })
  }
  function choose(n){
    if(view.status!=='playing'||n<1||n>view.actions.length||view.disabled?.includes(n))return
    state=game.act(state,n)
    render(true)
    if(view.status!=='playing')get('.next').focus({preventScroll:true})
  }
  function retry(){
    state=game.start(initial)
    render()
    moves.firstChild?.focus({preventScroll:true})
  }
  function begin(){
    game=games[picker.selectedIndex]
    record=records[picker.selectedIndex]
    get('h2').textContent=game.title
    get('.rules').textContent=game.rules
    initial={...context(),round:record.round}
    retry()
  }
  function show(){
    if(!open(panel))return
    begin()
  }
  picker.onchange=begin
  get('.retry').onclick=retry
  get('.next').onclick=()=>{record.round++;begin()}
  get('.close').onclick=()=>panel.close()
  panel.onclose=focus
  function key(e){
    if(e.repeat){e.preventDefault();return}
    if(e.code==='KeyI'){panel.close();return}
    if(e.target===picker)return
    const digit=/^(?:Digit|Numpad)([1-6])$/.exec(e.code)
    if(digit){e.preventDefault();choose(Number(digit[1]))}
  }
  return {panel,key,show}
}
