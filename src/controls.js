import {pastimePanel} from './game/pastimePanel.js'
import {bianFishing} from './game/bianFishing.js'
import {boatPanel} from './game/boatPanel.js'
import {windGuide} from './game/windMenus.js'
import {tourGateHint} from './capital/tourHours.js'
import {northPalacePaths} from './capital/northPalacePlan.js'
import {windCompass} from './game/windCompass.js'
import {scrollHud} from './game/scrollHud.js'
import {exchange} from './game/exchange.js'
import {almanac} from './game/almanac.js'
import {journal} from './game/journal.js'
import {seasons} from './seasons.js'
import {voyageSections} from './capital/bianVoyage.js'
import {streetNote} from './capital/streetNotes.js'
import {shots,seconds} from './cityFilm.js'
import {districts,facingWard} from './capital/neighbourhoods.js'
import {forecasts} from './weather.js'
import {createWalk,walks} from './walks.js'
import {mountTourMenu} from './tourMenu.js'
import './tourMenu.css'
import {facingShop,notes} from './fairNotes.js'
import {MathUtils,Vector3} from 'three'
import {times} from './horizon.js'
import {district,destinations,pharmacyStreetRange} from './layout.js'
import {createSound} from './sound.js'
import {createAtlas} from './atlas.js'

const $=id=>document.getElementById(id)
const {clamp}=MathUtils
export function controls(travel,city,time,setTime,photo,weather,setWeather,navigation,setSeason,game,candidate){
  const {state,keys,pad}=travel
  viewFocus()
  function viewFocus(){$('world').focus({preventScroll:true})}
  const view=$('world'),map=$('travel'),guide=$('guide'),display=$('displaySettings')
  let hadHiddenHud
  const walk=createWalk(travel,playing=>{
    const ui=$('hud').classList
    if(playing)hadHiddenHud=ui.contains('hide')
    ui.toggle('hide',playing||hadHiddenHud)
    mode()
  })
  const sound=createSound(city.structures,city.districts)
  let timer
  function toast(text){
    clearTimeout(timer)
    $('note').textContent=text
    $('note').classList.add('on')
    timer=setTimeout(()=>$('note').classList.remove('on'),1800)
  }
  function reset(){
    pointers.clear()
    travel.reset()
    $('stick').firstElementChild.style.transform=''
  }
  function toggleDialog(d){
    if(d.open)d.close()
    else{fishing?.leave();reset();d.showModal()}
  }
  const pointers=new Map()
  const fronts=city.structures.map(b=>b.frontage).filter(Boolean)
  const pharmacyStreet=pharmacyStreetRange(city.structures)
  // 北苑为游戏推演。两条支路均从门前路肩向房门铺设，铺面宽度沿南北方向。
  function gardenMouth(key){
    const line=northPalacePaths.find(p=>p.id==='north-palace/path/'+key+'/1')
    if(!line)return null
    const [x,z,,,width]=line
    return {x,north:z-width/2,south:z+width/2}
  }
  const seedMouth=gardenMouth('gate'),cloakMouth=gardenMouth('coat')
  function onGongchenRoad(x,z){
    return seedMouth&&cloakMouth&&x>seedMouth.x&&x<cloakMouth.x&&
      z>=cloakMouth.north&&z<=seedMouth.south
  }
  // 西斗棚的棚心采用游戏内点位，屋身宽深和朝向与舆图共用。
  function shedFootprint(x,z){
    const building=city.structures.find(b=>b.x===x&&b.z===z)
    if(building){
      const angle=building.angle??0
      return {x,z,w:building.w/2,d:building.d/2,axis:[Math.cos(angle),-Math.sin(angle)]}
    }
    // 分件建造的棚可由棚心上方的实际顶盖取得平面范围。
    const hit={}
    travel.height(x,z,Infinity,0,1.84,hit)
    const cover=hit.lot
    return cover&&(cover.roof||cover.min>=1.84)?cover:null
  }
  const westShed=shedFootprint(119,106)
  function insideWestShed(x,z){
    if(!westShed)return false
    const a=x-westShed.x,b=z-westShed.z
    const [u,v]=westShed.axis??[1,0]
    // 留出步行碰撞体的半径，经过棚外巷道时沿用街名。
    return Math.abs(a*u+b*v)+.24<=westShed.w&&Math.abs(b*u-a*v)+.24<=westShed.d
  }
  const shops=city.structures.filter(b=>b.south)
  const letter=$('letter'),read=$('read')
  let merchant=null,log,calendar,trade
  const active=()=>boats.panel.open||pastimes.panel.open||wind.panel.open||map.open||guide.open||letter.open||display.open||!!log?.book.open||!!calendar?.panel.open||!!trade?.panel.open
  read.onclick=()=>{
    if(!merchant||active()||$('hud').classList.contains('hide'))return
    const entry=districts[merchant.ward]
    letter.classList.toggle('history',!!entry||!!merchant.heading)
    const [title,body,author]=merchant.heading?[merchant.name,merchant.body,merchant.source]:entry?[merchant.ward,entry[2],entry[1]]:notes[merchant]
    letter.querySelector('small').textContent=merchant.heading?merchant.heading:entry?'坊巷志　·　東京夢華錄':'九月初九　·　'+merchant
    $('paperTitle').textContent=title
    letter.querySelector('p').textContent=body
    letter.querySelector('.signature').textContent=author
    toggleDialog(letter)
  }
  for(const dialog of [map,guide,letter,display]){
    dialog.querySelector('.close').onclick=()=>dialog.close()
    dialog.onclick=e=>{
      if(e.target!==dialog)return
      const r=dialog.getBoundingClientRect()
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    }
    dialog.onclose=()=>{
      if(dialog===map&&!map.open){interrupt();navigation?.cancel()}
      if(!active())viewFocus()
    }
  }
  let lastRide
  function mode(){
    lastRide=state.ride?.mode
    $('ride').textContent=lastRide==='calling'?'取消':lastRide?'下马':'召马'
    $('fly').hidden=!!lastRide
    $('up').textContent=lastRide?'跃马':state.flight?'上升':'轻功'
    $('fly').textContent=state.flight?'落地':'破空'
    $('down').hidden=!state.flight
    if(!state.flight)keys.delete('KeyQ')
  }
  const heading=map.querySelector('h2'),mapTitle=heading.textContent
  function interrupt(){
    if(!navigation?.pending)return
    navigation.cancel()
    heading.textContent=mapTitle
  }
  async function go(i){
    fishing?.leave()
    walk.stop()
    const open=map.open
    if(navigation){
      const label='前往'+destinations[i].name+'…'
      if(open)heading.textContent=label
      else toast(label)
      if(!await navigation.arrive(i))return
      heading.textContent=mapTitle
      if(open&&!map.open)return
    }
    map.close()
    viewFocus()
    wind.clear()
    travel.go(i)
    mode()
    toast(destinations[i].name+'　·　'+destinations[i].desc)
  }
  function startTour(){
    fishing?.leave()
    interrupt()
    map.close()
    guide.close()
    viewFocus()
  }
  function tour(i){
    startTour()
    walk.start(i)
    mode()
    toast((tourGateHint(walks[i].id)||walks[i].name)+'　·　移动可接手')
  }
  const menu=$('cityShots')
  menu.add(new Option('全城连播 · '+shots.length+' 镜',''))
  shots.forEach(([name],i)=>menu.add(new Option((i+1)+' · '+name+' · '+seconds+' 秒',i)))
  $('cityFilm').onclick=()=>{
    startTour()
    walk.filmCity(menu.value===''?shots:[shots[Number(menu.value)]])
  }
  const sailing=$('voyageSections')
  voyageSections.forEach(({name,duration},i)=>{
    const seconds=Math.round(duration)
    sailing.add(new Option(name+' · '+Math.floor(seconds/60)+'分'+seconds%60+'秒',i))
  })
  $('voyage').onclick=()=>{
    startTour()
    walk.voyage(Number(sailing.value))
  }
  $('riverFlight').onclick=()=>{
    startTour()
    walk.sail()
  }
  mountTourMenu($('walks'),walks,tour)
  for(const id of ['world','stick','actions','fly']){
    $(id).addEventListener('pointerdown',()=>{interrupt();walk.stop()},true)
  }
  $('openTours').onclick=()=>{
    map.close()
    $('tourGuide').open=true
    toggleDialog(guide)
    $('tourSearch').focus()
  }
  const atlas=createAtlas(city.structures,travel,go,navigation?.preview,d=>{
    interrupt()
    map.close()
    wind.follow(d)
  })
  $('atlas').onclick=()=>toggleDialog(map)
  $('help').onclick=()=>toggleDialog(guide)
  $('guideDisplay').onclick=()=>{
    guide.close()
    toggleDialog(display)
  }
  $('time').onclick=()=>{
    if(calendar)return calendar.show()
    time=(time+1)%times.length
    setTime(time)
    const {name,hour}=times[time]
    toast(hour+'　·　'+name)
  }
  $('season').onclick=()=>{
    const keys=Object.keys(seasons)
    const next=keys[(keys.indexOf(weather.year.key)+1)%keys.length]
    setSeason(next)
    toast('汴京'+seasons[next][0]+'景　·　'+forecasts[weather.key][0])
  }
  $('weather').onclick=()=>{
    if(calendar)return calendar.show()
    const keys=Object.keys(forecasts)
    const next=keys[(keys.indexOf(weather.key)+1)%keys.length]
    setWeather(next)
    toast(times[time].hour+'　·　'+forecasts[next][0])
  }
  $('audio').onclick=async()=>{
    try{
      const enabled=await sound.toggle()
      $('audio').setAttribute('aria-pressed',String(enabled))
      toast(enabled?'市声与琴音已开':'市声与琴音已关')
    }catch{toast('当前设备无法播放声音')}
  }
  $('shot').onclick=async()=>{
    try{await photo();toast('留影已下载')}
    catch{toast('留影失败，请稍后再试')}
  }
  $('expand').hidden=!document.fullscreenEnabled
  $('expand').onclick=async()=>{
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{toast('当前窗口无法全屏')}
  }
  $('ride').onclick=()=>{
    walk.stop()
    const message=travel.ride()
    mode()
    if(message)toast(message)
    viewFocus()
  }
  $('fly').onclick=()=>{
    if(state.onPunt){toast('请先下船');return}
    if(state.ragdoll){toast('请先起身');return}
    if(state.ride){toast('请先按 P 下马');return}
    travel.fly()
    mode()
    const touch=matchMedia('(pointer:coarse)').matches
    toast(state.flight?(touch?'破空':'破空　·　空格上升　Q 下降'):'返回地面')
  }
  function openGamePanel(panel){
    if(active()||walk.active)return false
    interrupt()
    panel.setAttribute('closedby','any')
    toggleDialog(panel)
    return true
  }
  if(game){
    trade=exchange(game,candidate,{open:openGamePanel,toast,focus:viewFocus})
    calendar=almanac(game,{open:openGamePanel,toast,focus:viewFocus})
    $('time').setAttribute('aria-label','等待至指定时辰')
    $('time').title='等待 T'
    $('errandKeys').hidden=false
    $('turnKeys').querySelector('span').textContent='第三人称站定后，Q 左转'
    $('weather').title='天候预报 Y'
    const help=guide.querySelector('.touchGuide')
    if(help)help.textContent='点小地图下的目标打开手记，靠近后点动作名交接药包。'+help.textContent.replace('切换阴晴雨雪','查看天候预报')
    const hint=[...guide.querySelectorAll('strong')].find(e=>e.textContent.includes('时辰'))
    if(hint)hint.textContent='等待 · 四季 · 预报 · 琴音'
  }
  if(game)log=journal(game,state,destinations,{
    toast,visit:go,open:openGamePanel,
    async restore({yaw},index){
      if(navigation&&!await navigation.arrive(index))throw Error('行程已取消')
      wind.clear()
      travel.go(index)
      if(yaw!==null)state.yaw=yaw
      mode()
    }
  })
  if(log)log.book.onclose=viewFocus
  windGuide(guide,game)
  const wind=windCompass(state,destinations,game,{open:openGamePanel,toast,focus:viewFocus})
  // 游艺继续使用原街区或渡船名，局部辨名只影响当前位置标题。
  let activityPlace=$('location').textContent
  const pastimes=pastimePanel({
    open:openGamePanel,focus:viewFocus,
    context:()=>({place:activityPlace,time:$('period').textContent,weather:$('weather').textContent.trim()})
  })
  $('openPastimes').onclick=pastimes.show
  const boats=boatPanel(travel,{
    open:openGamePanel,focus:viewFocus,toast,
    depart(){wind.clear();mode()}
  })
  $('openBoat').onclick=()=>{
    map.close()
    walk.stop()
    boats.show()
  }
  const fishing=game?bianFishing(travel,()=>!walk.active&&!active()&&!navigation?.pending,viewFocus):null
  function activateBoat(){
    fishing?.leave()
    boats.activate()
  }
  function leap(){
    fishing?.leave()
    travel.leap()
  }
  $('boatAction').onclick=activateBoat
  const updateHud=scrollHud($('hud'),state)
  const shortcuts={KeyR:'read',KeyM:'atlas',KeyF:'fly',KeyP:'ride',KeyK:'shot',KeyT:'time',KeyY:'weather',KeyU:'season',KeyB:'audio',Slash:'help'}
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey&&e.code!=='ControlLeft')return
    const k=e.code
    if(boats.panel.open){boats.key(e);return}
    if(pastimes.panel.open){pastimes.key(e);return}
    if(wind.panel.open){wind.key(e);return}
    if(trade?.panel.open){
      if(e.repeat&&(k==='Enter'||k==='Space'))e.preventDefault()
      return
    }
    if(log&&k==='KeyL'&&!e.repeat){log.toggle();return}
    if(calendar?.panel.open){
      if(!e.repeat&&(k==='KeyT'||k==='KeyY'))calendar.panel.close()
      return
    }
    if(display.open||log?.book.open)return
    if(letter.open){
      if(k==='KeyR'&&!e.repeat)letter.close()
      return
    }
    if(map.open&&k==='KeyM'||guide.open&&k==='Slash'){
      if(!e.repeat){map.close();guide.close()}
      return
    }
    if(!guide.open&&/^Digit[1-9]$/.test(k)){
      if(!e.repeat)go(+k.slice(-1)-1)
      return
    }
    if(active())return
    if(k==='KeyZ'&&fishing?.sync()){
      if(!e.repeat)fishing.act()
      return
    }
    if(k==='Escape'&&!e.repeat)fishing?.stop()
    if(k==='KeyC'){
      if(!e.repeat){
        walk.stop()
        $('hud').classList.remove('hide')
        activateBoat()
      }
      return
    }
    if(k==='KeyI'){if(!e.repeat)pastimes.show();return}
    if(k==='KeyX'){if(!e.repeat)wind.show();return}
    if(trade&&k==='KeyE'&&!state.flight){
      if(!e.repeat&&!walk.active&&!navigation?.pending&&!document.hidden&&!$('hud').classList.contains('hide')){
        if(trade.button.hidden)toast('请步行靠近并面向目标')
        else trade.button.click()
      }
      return
    }
    if(!e.repeat)interrupt()
    if(walk.filming&&['KeyV','KeyP','KeyM','Slash'].includes(k))walk.stop()
    if(k==='KeyJ'){
      if(e.repeat)return
      walk.stop()
      if(!travel.topple(e.shiftKey))toast(e.shiftKey?'四米内没有可选的行人':'请先站稳并下马')
      return
    }
    if(k==='KeyG'&&!e.repeat){
      if(state.ragdoll)return
      if(walk.active){walk.stop();toast('已停止游览')}
      else tour(0)
      return
    }
    if(/^(Key[WASDFQE]|Arrow.*|Shift.*|Control.*|Space|Escape)$/.test(k))walk.stop()
    if(k==='Enter')return
    if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
    keys.add(k)
    if(e.repeat)return
    if(k==='Space')leap()
    if(k==='KeyV'){
      if(state.ragdoll)return
      if(state.ride){toast('骑马时使用第三人称');return}
      state.thirdPerson=!state.thirdPerson
      state.zoom=1
      toast(state.thirdPerson?'第三人称':'第一人称')
    }
    if(k==='KeyH'){
      $('hud').classList.toggle('hide')
      fishing?.sync()
    }
    if(k==='Escape')$('hud').classList.remove('hide')
    if(shortcuts[k])$(shortcuts[k]).click()
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',reset)
  view.addEventListener('contextmenu',e=>e.preventDefault())
  view.onpointerdown=e=>{
    document.activeElement.blur()
    view.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,[e.clientX,e.clientY])
  }
  function zoom(factor){state.zoom=clamp(state.zoom*factor,.69,3.15)}
  const gap=()=>{
    const [a,b]=pointers.values()
    return Math.hypot(a[0]-b[0],a[1]-b[1])
  }
  view.onpointermove=e=>{
    const old=pointers.get(e.pointerId)
    if(!old)return
    const span=pointers.size>1?gap():0
    pointers.set(e.pointerId,[e.clientX,e.clientY])
    if(span>0){zoom(gap()/span);return}
    const scale=e.pointerType==='touch'?.0052:.004
    state.yaw+=(e.clientX-old[0])*scale
    state.pitch=clamp(state.pitch-(e.clientY-old[1])*scale,-1.19,.89)
  }
  view.onlostpointercapture=e=>pointers.delete(e.pointerId)
  view.addEventListener('wheel',e=>{
    e.preventDefault()
    if(walk.filming)walk.stop()
    zoom(Math.exp(clamp(-e.deltaY*.0016,-.45,.45)))
  },{passive:false})
  const stick=$('stick')
  const thumb=e=>{
    if(!stick.hasPointerCapture(e.pointerId))return
    const r=stick.getBoundingClientRect(),u=e.clientX-r.left-r.width*.5,v=e.clientY-r.top-r.height*.5
    const len=Math.max(r.width*.32,Math.hypot(u,v))
    pad.x=u/len;pad.y=-v/len
    stick.firstElementChild.style.transform='translate('+pad.x*r.width*.32+'px,'+(-pad.y*r.width*.32)+'px)'
  }
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);thumb(e)}
  stick.onpointermove=thumb
  stick.onlostpointercapture=()=>{pad.x=pad.y=0;stick.firstElementChild.style.transform=''}
  for(const [id,k] of [['up','Space'],['down','KeyQ']]){
    const b=$(id)
    b.onpointerdown=e=>{
      b.setPointerCapture(e.pointerId)
      keys.add(k)
      if(k==='Space')leap()
    }
    b.onlostpointercapture=()=>keys.delete(k)
  }
  const streetLine=$('streetLine'),anchor=new Vector3()
  function caption(speaker,camera,inspect){
    if(speaker&&!active()&&!walk.active){
      const {citizen,routine,saying}=speaker.userData
      const text=inspect?citizen.name+' · '+citizen.occupation+' · '+routine+'\n家住'+citizen.home.ward+
        (citizen.companion?(citizen.role==='孩童'?' · 随家人同行':' · 携幼同行'):''):saying
      anchor.copy(speaker.position)
      anchor.y+=1.98
      anchor.project(camera)
      const x=innerWidth*(.5+.5*anchor.x),y=innerHeight*(.5-.5*anchor.y)
      if(Math.abs(anchor.z)<1&&x>0&&x<innerWidth&&y>38&&y<innerHeight*.8){
        if(streetLine.textContent!==text)streetLine.textContent=text
        streetLine.style.left=clamp(x,106,innerWidth-106)+'px'
        streetLine.style.top=y+'px'
        streetLine.hidden=false
        return
      }
    }
    streetLine.hidden=true
  }
  function update(tick,jobs,speaker,camera,focus){
    boats.update(walk.active)
    fishing?.sync()
    caption(focus||speaker,camera,!!focus)
    if(lastRide!==state.ride?.mode)mode()
    const {x,z}=state.p
    const nearby=state.onPunt?null:facingShop(shops,state)??streetNote(state)??facingWard(fronts,state)
    if(nearby!==merchant){
      merchant=nearby
      read.hidden=!merchant
      if(merchant)read.querySelector('span').textContent=merchant.heading?merchant.name+' · 坊巷志':merchant.ward?(merchant.trade||'人家')+' · '+merchant.ward+'坊志':merchant+' · '+notes[merchant][0]
    }
    // 濠桥通行面相对当地地形的高度为零，飞越及站在桥栏上时沿用原门区提示。
    const grounded=!state.air&&!state.flight&&!state.swimming&&!state.onPunt
    const atGrade=state.p.y===0&&grounded
    activityPlace=state.ferry||district(x,z,pharmacyStreet,atGrade)
    const onFoot=grounded&&!state.ferry&&!state.ride&&!state.ragdoll&&!walk.active
    let where=activityPlace
    if(onFoot&&Math.abs(state.p.y)<=.45){
      if(insideWestShed(x,z))where='广盈仓西斗棚'
      else if(activityPlace==='北厢'&&onGongchenRoad(x,z))where='拱宸门外·北苑'
    }
    if($('location').textContent!==where)$('location').textContent=where
    if(state.splash)sound.step(state.splash)
    calendar?.update()
    const quest=log?.update()
    const target=wind.track()??quest
    updateHud(target,camera)
    sound.update(x,z,game?.world.phase??time,state.yaw,state.p.y,weather.climate.value.x,tick,jobs,
      weather.climate.value.z,state.lensHeight===undefined?undefined:state.lensHeight-state.worldY+state.p.y)
    atlas(target)
  }
  update()
  const link=location.hash.match(/^#walk-([1-9]\d*)$/)
  if(link&&Number(link[1])<=walks.length)tour(Number(link[1])-1)
  if(location.hash==='#city-film')walk.filmCity()
  if(location.hash==='#bian-film')walk.sail()
  const voyage=location.hash.match(/^#bian-voyage(?:-([1-9]\d*))?$/)
  if(voyage&&Number(voyage[1]??1)<=voyageSections.length){
    sailing.selectedIndex=Number(voyage[1]??1)-1
    walk.voyage(sailing.selectedIndex)
  }
  function move(dt){
    if(!walk.active){
      const result=travel.move(dt)
      fishing?.sync(dt)
      return result
    }
    fishing?.leave()
    const flight=state.flight
    const result=walk.tick(dt,city.closedEastGate)
    if(flight!==state.flight)mode()
    if(result==='curfew')toast(game?'东水门已落闸，可按 T 等到清晨再步行':'东水门已落闸，可按 T 切到晨雾再步行')
    else if(result)toast(result==='done'?'游览结束':'前方受阻，已停止游览')
  }
  return {update,active,move,walk,exchange:trade}
}
