import {atlasCategories,categoryOf,toggleCategory} from './atlasCategories.js'
import {atlasCamera,mapGestures} from './atlasCamera.js'
import {landmark,finishChart} from './atlasArt.js'
import {channels,circuit,inner,palace,portals} from '../capital/plan.js'

// Show the major gates and waterways first. As streets separate, smaller
// destinations can claim space without changing the geographic anchors.
const major=[1,9,11,13,19,20,25,22,23,24,21]
const districts=[15,10,12,14,29,2,18,6,0,31,28,5,8,46,3,7,16,26,30,32,34]
const symbols={tower:[0,2,14,18,29,47],gate:[4,7,13,16,19,20,21],bridge:[1,12,25],
  fair:[3,8,26,30],temple:[6,10,32],palace:[5,9,27],boat:[11,15]}
const symbol=i=>Object.keys(symbols).find(k=>symbols[k].includes(i))||'house'

export function atlasView({paper,core,world,detail,state,destinations,go,preview,follow}){
  const get=id=>document.getElementById(id)
  const map=get('map'),panel=get('travel'),canvas=map.querySelector('canvas'),ink=get('mapInk')
  const ctx=canvas.getContext('2d'),camera=atlasCamera(world)
  const pin=get('pin'),scaleBar=get('mapScale'),readout=get('mapReadout')
  const actions=get('mapAction').querySelectorAll('button'),picker=document.createElement('select')
  let tracking=false,inspecting=null,width,height,ratio,frame=0,timer,patch,opened=false
  let selected=new Set(atlasCategories)
  const action=()=>tracking?'追踪':'传送'
  // 大舆图以主门为锚，传送、追踪和里程沿用门外观景点。
  const gateMarks=new Map()
  for(const p of portals){
    if(!p.water&&(p.name==='南薰门'||p.name==='顺天门'))gateMarks.set(p.name,p)
  }
  const stopDescription=d=>gateMarks.has(d.name)?d.desc+'（门外观景点）':d.desc
  const gateStatus=document.createElement('span')
  gateStatus.setAttribute('role','status')
  const bearings=['北','东北','东','东南','南','西南','西','西北']
  let gateReading=''
  function gateOffset(name,east,north){
    const metres=Math.hypot(east,north)
    if(metres>100)return ''
    if(metres<1)return name+' · 距主门不足1米'
    const direction=Math.abs(east)<.5?(north>0?'正北':'正南'):
      Math.abs(north)<.5?(east>0?'正东':'正西'):
      bearings[(Math.round(Math.atan2(east,north)*4/Math.PI)+8)%8]
    return name+' · 主门在'+direction+'约'+Math.round(metres)+'米处'
  }
  const legend=document.createElement('div')
  legend.className='chartLegend'
  legend.setAttribute('role','group')
  legend.setAttribute('aria-label','地标类别，可多选')
  map.after(legend)
  const toggleAll=document.createElement('button')
  toggleAll.innerHTML='<i></i><span></span><small></small>'
  toggleAll.onclick=()=>toggle(null)
  legend.append(toggleAll)
  for(const group of atlasCategories){
    const button=document.createElement('button')
    button.style.setProperty('--hue',group.color)
    button.setAttribute('aria-label',group.name)
    button.innerHTML='<i></i><span>'+group.name+'</span><small>'+group.short+'</small>'
    button.onclick=()=>toggle(group)
    legend.append(button)
  }
  function toggle(group){
    selected=toggleCategory(selected,group)
    refresh()
    paint()
  }
  function refresh(){
    const full=selected.size===atlasCategories.length
    toggleAll.querySelector('span').textContent=full?'全部隐藏':'全部显示'
    toggleAll.querySelector('small').textContent=full?'全关':'全开'
    toggleAll.classList.toggle('showAll',!full)
    picker.replaceChildren(new Option('',''))
    picker.disabled=!selected.size
    for(const [index,group] of atlasCategories.entries()){
      legend.children[index+1].setAttribute('aria-pressed',String(selected.has(group)))
      if(!selected.has(group))continue
      const block=document.createElement('optgroup')
      block.label=group.name
      for(const i of group.places){
        const d=destinations[i]
        block.append(new Option(d.name+' · '+stopDescription(d),String(i)))
      }
      picker.append(block)
    }
    setAction(tracking)
  }
  function describe(i){
    inspecting=i
    const d=destinations[i],p=state.p
    if(!d&&opened&&gateReading){
      if(gateStatus.parentNode!==readout)readout.replaceChildren(gateStatus,'　·　菱形标主门，选点指向门外观景处')
      if(gateStatus.textContent!==gateReading)gateStatus.textContent=gateReading
      return
    }
    readout.textContent=d?d.name+'　·　'+stopDescription(d)+'　　'+Math.round(Math.hypot(p.x-d.x,p.z-d.z))+' 米':
      matchMedia('(pointer:coarse)').matches?'单指拖动　双指缩放':'拖动平移　·　滚轮缩放'
  }
  function choose(i){
    if(tracking)follow(destinations[i])
    else go(i)
  }
  picker.onchange=()=>{
    if(picker.value!=='')choose(Number(picker.value))
    picker.selectedIndex=0
  }
  panel.querySelector('.mapTools').prepend(picker)
  const spots=destinations.map((d,i)=>{
    const spot=document.createElement('button')
    spot.className='spot spot'+i
    spot.style.setProperty('--hue',categoryOf.get(i).color)
    spot.setAttribute('aria-description',categoryOf.get(i).name)
    spot.innerHTML=landmark(symbol(i))+'<span>'+d.name+'</span>'
    spot.hidden=true
    spot.onpointerenter=spot.onfocus=()=>{
      if(map.classList.contains('dragging'))return
      describe(i)
      if(!tracking)preview(i)
    }
    spot.onpointerleave=spot.onblur=()=>{
      if(!spot.matches(':hover,:focus')){
        if(inspecting===i)describe(null)
        if(!tracking)preview(null,i)
      }
    }
    spot.onclick=()=>choose(i)
    map.append(spot)
    return spot
  })
  function setAction(track){
    tracking=track
    actions.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(track))))
    picker.setAttribute('aria-label','按地名'+action())
    picker.options[0].text='按地名'+action()+' · '+(picker.options.length-1)+' 处'
    spots.forEach((b,i)=>b.setAttribute('aria-label',(track?'追踪':'前往')+destinations[i].name))
    describe(null)
  }
  actions.forEach((b,i)=>b.onclick=()=>setAction(i===1))
  refresh()
  const order=[...new Set([...major,...districts,...spots.keys()])]
  let furniture=[]
  function measure(){
    furniture=[...panel.querySelectorAll('.chartLegend,.chartCompass,.chartControls,.mapTools,#mapScale,.chartHeader,.close,#mapReadout')].map(el=>{
      const r=el.getBoundingClientRect()
      return [r.x+r.width/2,r.y+r.height/2,r.width/2+6,r.height/2+6]
    })
  }
  function labels(){
    gateReading=''
    const [px,py]=camera.project(state.p.x,state.p.z)
    pin.hidden=px<0||py<0||px>width||py>height
    pin.style.left=px+'px';pin.style.top=py+'px'
    pin.style.transform='translate(-50%,-50%) rotate('+state.yaw+'rad)'
    const small=width<650||height<500,font=small?13:16
    const reserved=[...furniture,[px,py,23,23]]
    const intersects=(x,y,w,h)=>reserved.some(([a,b,r,t])=>Math.abs(x-a)<r+w&&Math.abs(y-b)<t+h)
    const edge=small?48:68
    const offsets=[[0,-1],[0,1],[-1,0],[1,0],[-1,-1],[1,-1],[-1,1],[1,1]]
    let count=0
    const filtered=selected.size!==atlasCategories.length
    for(const i of order){
      const d=destinations[i],spot=spots[i]
      const gate=gateMarks.get(d.name),anchor=gate??d
      const [ax,ay]=camera.project(anchor.x,anchor.z)
      const hw=Math.max(25,d.name.length*font*.55)+6,hh=small?26:35
      let pos
      const visible=filtered?selected.has(categoryOf.get(i)):major.includes(i)||camera.scale>=(districts.includes(i) ? .12 : 3.6)||Math.hypot(ax-px,ay-py)<50
      if(visible&&ax>=0&&ax<=width&&ay>=0&&ay<=height){
        for(const [sx,sy] of offsets){
          const x=ax+sx*(hw+26),y=ay+sy*(hh+26)
          if(x<hw+6||x>width-hw-6||y<edge+hh||y>height-edge-hh||
            intersects(x,y,hw,hh))continue
          pos=[x,y,hw,hh]
          break
        }
      }
      if(!pos){
        if(!spot.hidden){
          spot.hidden=true
          if(inspecting===i){describe(null);preview(null,i)}
        }
        continue
      }
      const [x,y]=pos
      count++
      reserved.push(pos)
      spot.style.left=x+'px';spot.style.top=y+'px';spot.hidden=false
      ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(x,y)
      ctx.strokeStyle=categoryOf.get(i).color+'b0';ctx.lineWidth=1;ctx.stroke()
      ctx.save();ctx.translate(ax,ay);ctx.rotate(Math.PI/4)
      ctx.fillStyle=categoryOf.get(i).color;ctx.fillRect(-3.5,-3.5,7,7);ctx.restore()
      if(gate&&!gateReading&&!pin.hidden&&camera.scale>=.65){
        gateReading=gateOffset(d.name,(ax-px)/camera.scale,(py-ay)/camera.scale)
      }
    }
    if(inspecting===null){
      if(!selected.size)readout.textContent='地标已隐藏　·　点选类别显示'
      else if(!count&&filtered)readout.textContent='附近无此类地标　·　可纵览全城'
      else describe(null)
    }
  }
  function draw(){
    frame=0
    if(!panel.open||!width)return
    const scale=camera.scale,{x,z}=camera.center
    ctx.setTransform(ratio,0,0,ratio,0,0)
    ctx.fillStyle='#112b30';ctx.fillRect(0,0,width,height)
    ctx.save()
    ctx.translate(width/2-x*scale,height/2-z*scale)
    ctx.scale(scale,scale)
    ctx.drawImage(paper,world.left,world.top,world.right-world.left,world.bottom-world.top)
    // Blend in the street survey as the city fills the screen.
    ctx.globalAlpha=Math.max(0,Math.min(1,(scale-.2)*3))
    ctx.drawImage(core,-512,-527,1024,934)
    if(patch)ctx.drawImage(patch.image,patch.x,patch.z,patch.w,patch.h)
    ctx.globalAlpha=1
    if(scale<.65){
      function trace(points,pixels,color){
        ctx.beginPath()
        for(const [x,z] of points)ctx.lineTo(x,z)
        ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=pixels/scale;ctx.stroke()
      }
      ctx.globalAlpha=Math.min(1,(.65-scale)*3)
      for(const ring of [circuit,inner,palace]){
        trace([...ring,ring[0]],4,'#0d2223')
        trace([...ring,ring[0]],1.6,'#c0a670')
      }
      for(const [,r,path] of channels){
        trace(path,r*scale+5,'#0a3338')
        trace(path,r*scale+2.5,'#59ada9')
      }
    }
    ctx.restore()
    // Let the surveyed outline fade into the ink at the world's limits.
    const [left,top]=camera.project(world.left,world.top)
    const [right,bottom]=camera.project(world.right,world.bottom)
    const fade=Math.min(110,scale*470)
    function edge(a,b,horizontal){
      const g=horizontal?ctx.createLinearGradient(a,0,b,0):ctx.createLinearGradient(0,a,0,b)
      g.addColorStop(0,'#112b30');g.addColorStop(1,'#112b3000')
      ctx.fillStyle=g
      ctx.fillRect(0,0,width,height)
    }
    if(left>-fade)edge(left,left+fade,true)
    if(right<width+fade)edge(right,right-fade,true)
    if(top>-fade)edge(top,top+fade,false)
    if(bottom<height+fade)edge(bottom,bottom-fade,false)
    labels()
    const m=100/scale,unit=10**Math.floor(Math.log10(m))
    const metres=unit*(m/unit>=5?5:m/unit>=2?2:1)
    scaleBar.style.width=metres*scale+'px'
    scaleBar.textContent=metres+' 米'
    get('mapIn').disabled=scale>=8
    get('mapOut').disabled=scale<=camera.min
  }
  // Keep the overview responsive throughout a gesture. Render fine outlying
  // streets into a bounded overscan buffer only once the view settles.
  function refine(){
    if(!panel.open||camera.scale<.55)return
    const {x,z}=camera.center,w=width/camera.scale,h=height/camera.scale
    if(camera.scale*ratio<=3&&Math.abs(x)+w/2<=512&&Math.abs(z+60)+h/2<=467)return
    const density=Math.min(8,Math.max(3,camera.scale*ratio),2600/Math.max(w,h))
    if(patch&&patch.density>=density*.8&&x-w/2>=patch.x&&x+w/2<=patch.x+patch.w&&
      z-h/2>=patch.z&&z+h/2<=patch.z+patch.h)return
    const pw=Math.ceil(w*1.25),ph=Math.ceil(h*1.25)
    patch={image:detail(pw,ph,z,density,x),x:x-pw/2,z:z-ph/2,w:pw,h:ph,density}
    draw()
  }
  function paint(){
    if(!frame)frame=requestAnimationFrame(draw)
    clearTimeout(timer)
    timer=setTimeout(refine,180)
  }
  function home(){camera.locate(state.p);paint()}
  function all(){camera.overview();paint()}
  function zoom(factor){camera.move(factor);paint()}
  get('mapHome').onclick=home
  get('mapAll').onclick=all
  get('mapIn').onclick=()=>zoom(1.5)
  get('mapOut').onclick=()=>zoom(1/1.5)
  mapGestures(map,camera,paint)
  panel.addEventListener('keydown',e=>{
    if(e.target.tagName==='SELECT'||e.ctrlKey||e.altKey||e.metaKey)return
    const delta={ArrowLeft:[96,0],ArrowRight:[-96,0],ArrowUp:[0,96],ArrowDown:[0,-96]}[e.key]
    if(delta){camera.move(1,0,0,...delta);paint()}
    else if(e.key==='Home')home()
    else if(e.key==='-'||e.key==='_')zoom(1/1.3)
    else if(e.key==='+'||e.key==='=')zoom(1.3)
    else return
    e.preventDefault()
  })
  function resize(){
    if(!panel.open||!map.clientWidth||!map.clientHeight)return
    if(opened&&width===map.clientWidth&&height===map.clientHeight)return
    const fit=opened&&camera.scale===camera.min
    width=map.clientWidth;height=map.clientHeight
    ratio=Math.min(devicePixelRatio,2,3200/Math.max(width,height))
    camera.resize(width,height)
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio)
    if(ink.width!==canvas.width||ink.height!==canvas.height){
      ink.width=canvas.width;ink.height=canvas.height
      finishChart(ink.getContext('2d'))
    }
    measure()
    if(!opened)home()
    else if(fit)all()
    else paint()
    opened=true
  }
  new ResizeObserver(resize).observe(map)
  // Close and reopen can happen within one frame, with no resize in between.
  new MutationObserver(()=>{
    clearTimeout(timer)
    opened=false
    patch=null
    if(panel.open){tracking=false;refresh();resize()}
  }).observe(panel,{attributes:true,attributeFilter:['open']})
  return ()=>selected
}
