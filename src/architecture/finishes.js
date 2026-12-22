import {paintWatchChart} from '../capital/watchChart.js'
import {paintMedicineTags} from './medicineTags.js'
import {paintInvitations} from '../capital/household.js'
import {paintFiles} from './prefectureFiles.js'
import {paintFolds} from './sutra.js'
import {paintRoll} from './academyRoll.js'
import {paintStele} from './prefectureStele.js'
import {paintSurvey} from '../capital/liuChart.js'
import {SurfaceLoader} from '../loading/surfaceLoader.js'
import {sharedSurface} from './sharedSurfaces.js'
import {kilnAddress,kilnWear} from './kiln.js'
import {roomPaper} from '../lighting/rooms.js'
import {streetPaper} from '../gpu/streetFinish.js'
import {quayMaterials} from './quayMaterials.js'
import {inlayMaterial} from './inlay.js'
import {bakedSurfaces} from './baked.js'
import {relief} from '../lighting/surfaceWeather.js'
import {paintPaper} from './mulberry.js'
import {windMaterials} from '../breeze.js'
import {streetFinishes} from './patina.js'
import {shadeTexture} from '../craft.js'
import {lettering} from './lettering.js'
import {signFinish} from './signboard.js'
import {paintLamp} from './silkLamp.js'
import {innFinish} from './inn.js'
import * as T from 'three'
import {paintSilk} from './frontage.js'

// Paint one set of repeatable surfaces for the whole city. Labels share a dynamic atlas.
export function finishes(inlay) {
  let seed = 5231
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
  function texture(w, h, paint, grain = 12) {
    if (typeof document === 'undefined') return null
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d',{willReadFrequently:true})
    paint(ctx)
    if (grain) {
      const pixels = ctx.getImageData(0, 0, w, h)
      const a = pixels.data
      for (let i = 0; i < a.length; i += 4) {
        const n = grain * (rand() + rand() - 1)
        a[i] += n; a[i + 1] += n; a[i + 2] += n
      }
      ctx.putImageData(pixels, 0, 0)
    }
    const tex = new T.CanvasTexture(canvas)
    tex.colorSpace = T.SRGBColorSpace
    tex.wrapS = tex.wrapT = T.RepeatWrapping
    tex.anisotropy = 4
    return tex
  }
  function surface(name, map, options = {}) {
    const m = new T.MeshStandardMaterial({map, vertexColors: true, roughness: 0.84, ...options})
    m.name = '木作·' + name
    return m
  }
  const stain = texture(128,128,c=>{
    c.fillStyle='#807965'
    c.fillRect(0,0,128,128)
  },215)
  function load(url) {
    if(typeof document==='undefined')return null
    const t=new SurfaceLoader().load(url.href)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=4
    return t
  }
  // Multiple scales of mineral staining. Reuse one noise field across the
  // material set and stretch it along the grain for painted timber.
  function weather(c,amount,stretch=1) {
    c.save()
    c.globalCompositeOperation='overlay'
    for(const size of [9,27,88]){
      c.globalAlpha=amount
      c.drawImage(stain.image,0,0,size/stretch,size,0,0,c.canvas.width,c.canvas.height)
    }
    c.restore()
  }
  const wood = surface('榆木', texture(512, 256, c => {
    c.fillStyle = '#dfd6c9'
    c.fillRect(0, 0, 512, 256)
    for (let i = 0; i < 650; i++) {
      const y = rand()*256, amp = rand()*6
      c.strokeStyle = rand() > .4 ? 'rgba(61,37,18,.115)' : 'rgba(255,250,234,.32)'
      c.lineWidth = rand() * 2.3 + .2
      c.beginPath()
      for (let j = 0; j <= 64; j++) {
        const t = j * Math.PI/32
        c.lineTo(j*8,y + amp*Math.sin(t) + 2*Math.cos(t*3 + y*.2))
      }
      c.stroke()
    }
    for (let i = 0; i < 80; i++) {
      c.fillStyle = 'rgba(38,26,21,.21)'
      c.fillRect(rand()*512,rand()*256,rand()**2*136,rand()*1.6)
    }
    weather(c,.36,3.2)
    for (let i=0;i<1200;i++) {
      c.fillStyle=i%3 ? 'rgba(64,34,17,.25)' : 'rgba(255,218,146,.56)'
      c.fillRect(rand()*512,rand()*256,rand()**4*51+1,rand()*1.55)
    }
  }, 33))
  wood.bumpMap=wood.map
  wood.bumpScale=.005
  const lacquer=typeof document==='undefined'?null:sharedSurface('lacquer')
  wood.customProgramCacheKey=()=>'aged-fir'
  wood.onBeforeCompile=shader=>{
    shader.uniforms.lacquer={value:lacquer}
    shader.fragmentShader='uniform sampler2D lacquer;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec3 finish=texture2D(lacquer,vMapUv*vec2(1.,.83)).rgb;
      float grain=dot(finish,vec3(.55,.38,.07));
      diffuseColor.rgb*=clamp(vec3(.47)+grain*4.9,vec3(.5),vec3(1.88));
      diffuseColor.rgb=mix(diffuseColor.rgb,finish,.17);
    `)
  }
  const stone = surface('石灰', texture(256, 256, c => {
    c.fillStyle = '#dedad2'
    c.fillRect(0,0,256,256)
    for (let i = 0; i < 4400; i++) {
      c.fillStyle = rand() > .5 ? 'rgba(83,65,45,.042)' : 'rgba(255,255,255,.105)'
      c.fillRect(rand()*256,rand()*256,rand()**4*23+1,rand()**4*42+1)
    }
    weather(c,.36)
  }, 39))
  stone.bumpMap=stone.map
  stone.bumpScale=.0037
  const tiles = surface('筒瓦', texture(512,512,c=>{
    for(let i=0;i<8;i++){
      const x=i*64
      for(let j=0;j<8;j++) {
        const y=j*64, t=Math.round(170+rand()*43)
        c.fillStyle='rgb('+t+','+(t+2)+','+(t-4)+')'
        c.fillRect(x,y,64,64)
        c.fillStyle='rgba(15,18,12,.58)'
        c.fillRect(x,y,64,3.8)
        c.fillStyle='rgba(255,240,214,.38)'
        c.fillRect(x,y+59,64,2.5)
        c.fillStyle='rgba(52,48,39,.12)'
        c.fillRect(x,y+6,64,rand()*8)
      }
      const g=c.createLinearGradient(x,0,x+64,0)
      for(const [k,v] of [[0,.07],[.18,.27],[.257,.54],[.28,.24],[.42,-.21],[.55,-.1],[.674,.16],[.75,.51],[.79,.32],[1,.07]]) {
        g.addColorStop(k,v<0?'rgba(255,255,250,'+-v+')':'rgba(0,0,0,'+v+')')
      }
      c.fillStyle=g
      c.fillRect(x,0,64,512)
    }
    weather(c,.5)
    for(let j=0;j<3400;j++){
      const x=rand()*512,y=rand()*512
      c.fillStyle=j%4?'#2624194d':'#ebddad73'
      c.fillRect(x,y,rand()**3*4+.55,rand()**4*12+.4)
    }
  },37), {roughness:.79})
  const clayRelief=texture(512,512,c=>{
    const image=c.createImageData(512,512),d=image.data
    for(let x=0;x<512;x++){
      const k=(x%64)/64-.5
      const nx=Math.abs(k)<.245 ? k*3.2 : Math.sin(k*Math.PI*2)*-.48
      for(let y=0;y<512;y++){
        const off=(y*512+x)*4
        const ny=(y%64<4 ? .56 : -.047)+(rand()-.5)*.14
        d[off]=128+125*nx+(rand()-.5)*16
        d[off+1]=128+125*ny
        d[off+2]=128+126*Math.sqrt(Math.max(.01,1-nx*nx-ny*ny))
        d[off+3]=255
      }
    }
    c.putImageData(image,0,0)
  },0)
  if(clayRelief)clayRelief.colorSpace=T.NoColorSpace
  tiles.normalMap=clayRelief
  tiles.normalScale.set(.53,.47)
  const barrel=typeof document==='undefined'?null:sharedSurface('tile')
  tiles.defaultAttributeValues={kilnOffset:[0,0]}
  tiles.customProgramCacheKey=()=>'unglazed-tiles-v3'
  tiles.onBeforeCompile=shader=>{
    shader.uniforms.barrel={value:barrel}
    kilnAddress(shader)
    shader.fragmentShader='uniform sampler2D barrel;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        // One texture repeat has seven complete pans between these UVs.
        // Keep the unwrapped derivatives to preserve the correct mip at seams.
        vec2 laneUV=vMapUv*vec2(8./7.,.823);
        vec2 textureScale=vec2(.813,.98);
        vec2 course=fract(laneUV)*textureScale+vec2(.098,.008);
        vec3 profile=textureGrad(barrel,course,dFdx(laneUV)*textureScale,dFdy(laneUV)*textureScale).rgb;
        // The clay wear pass already binds patina.webp as linear data.
        // Decode the colour sample here instead of binding the same file twice.
        vec3 dust=sRGBTransferEOTF(texture2D(rainTracks,vMapUv*2.6)).rgb;
        // Rain drains between the raised cylinders. Grow connected patches
        // along these channels, with a different exposure on each roof.
        vec2 units=vMapUv*8.;
        float detailAA=clamp(max(fwidth(units.x),fwidth(units.y)),.001,2.);
        float tileDetail=1.-smoothstep(.23,1.,detailAA);
        ${kilnWear}
        float channel=mix(.42,smoothstep(.19,.39,abs(fract(units.x)-.5)),tileDetail);
        float lip=mix(.057,1.-smoothstep(.012,.103,fract(units.y)),tileDetail);
        vec2 tileID=floor(units)+kilnBatch;
        vec3 hash=fract(vec3(tileID.xyx)*vec3(.1031,.103,.0973));
        hash+=dot(hash,hash.yzx+33.33);
        float firing=mix(.5,fract((hash.x+hash.y)*hash.z),tileDetail);
        vec2 runUV=cityPosition.xz*.127+vMapUv*vec2(.53,.17);
        vec3 deposits=texture2D(rainTracks,runUV).rgb;
        float damp=deposits.g;
        float bed=1.-smoothstep(.026,.127,profile.g);
        float growth=smoothstep(.274,.389,damp+.28*(dust.g-.072)+.035*bed);
        float seep=weatherNoise(vec2(units.x*.19,units.y*.042)+kilnBatch*.73);
        float wickLine=smoothstep(.37,.76,seep)*(1.-smoothstep(1.,17.,units.y));
        float repairDust=patchMask*(.36+.64*bed);
        float oxide=clamp(growth*(.14+.86*channel)*kilnAge+wickLine*kilnAge*.67,0.,1.)*(1.-patchMask*.92);
        float scaleChip=smoothstep(.62,.83,firing)*lip*
          smoothstep(.295,.45,deposits.r+.38*(dust.g-.09));
        float bloom=smoothstep(.35,.51,deposits.b+.17*dust.r)*(1.-oxide);
        // Grit in the fired clay sits across the larger rolled profile.
        // Gradually filter out both the normal and colour at subpixel size.
        vec2 gritUV=mat2(.8,.6,-.6,.8)*vMapUv*12.7+kilnBatch*.19;
        float tooth=texture2D(rainTracks,gritUV).g;
        float clayGrain=(tooth-.36)*(1.-smoothstep(.019,.25,detailAA));
        vec3 clayTint=mix(vec3(.76,.88,.99),vec3(1.18,1.024,.878),firing);
        vec3 ceramic=mix(profile,vec3(.089,.095,.098),.29);
        diffuseColor.rgb=mix(diffuseColor.rgb,ceramic*(.69+2.27*diffuseColor.rgb),.81)
          *clamp(.58+4.31*dust,.59,1.62)*clayTint*kilnTone;
        diffuseColor.rgb*=1.-.17*channel-.24*lip+.26*bloom-.33*wickLine
          +.49*clayGrain+.095*tileDetail*(firing-.5);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.63,.77,.95),repairDust*.78);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.206,.141,.089),.69*scaleChip);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.128,.046)*(.51+3.9*dust.g),oxide*.79);
      `)
      .replace('#include <normal_fragment_maps>',relief('.003*dust.g+.014*profile.g-.0018*oxide-.004*scaleChip+.00165*clayGrain'))
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.52+.19*bed+.17*oxide-.094*firing+.17*scaleChip+.073*bloom+.14*kilnAge-.15*patchMask+.36*clayGrain,.34,.96);
      `)
      .replace('#include <opaque_fragment>',`
        vec3 roofEye=normalize(vViewPosition);
        vec3 skyRay=inverseTransformDirection(reflect(-roofEye,normal),viewMatrix);
        float roll=pow(1.-clamp(dot(roofEye,normal),0.,1.),2.);
        float reflectedSky=smoothstep(-.22,.43,skyRay.y);
        #ifdef USE_FOG
        float polish=clamp(1.19-roughnessFactor-.38*oxide,.12,1.)*(1.-frost);
        outgoingLight+=fogColor*(.037+.218*roll)*reflectedSky*clamp(profile.g*7.,.12,1.)*polish;
        #endif
        #include <opaque_fragment>
      `)
  }
  const drip = surface('瓦当',texture(512,64,c=>{
    c.fillStyle='#393835'
    c.fillRect(0,0,512,64)
    for(let i=0;i<8;i++) {
      const x=i*64+32
      for(const [r,color] of [[24,'#b6ae9e'],[21,'#4a4740'],[19,'#958b73'],[17,'#56574c']]){
        c.fillStyle=color
        c.beginPath(); c.arc(x,23,r,0,Math.PI*2); c.fill()
      }
      const petals=[8,6,5,9,4,7,10,6][i]
      for(let j=0;j<petals;j++) {
        c.save()
        c.translate(x,23)
        c.rotate(j*Math.PI*2/petals)
        c.fillStyle=i%2?'#aba590':'#c0b092'
        c.beginPath()
        if(i%3===1){
          c.moveTo(0,3);c.lineTo(-4,10);c.lineTo(0,17);c.lineTo(4,10)
        }else c.ellipse(0,10,3,6,i%3===2?.53:0,0,Math.PI*2)
        c.fill(); c.restore()
      }
      c.fillStyle='#b5a88c'
      c.beginPath();c.arc(x,23,3.1,0,2*Math.PI);c.fill()
      c.fillStyle='#958a76'
      c.fillRect(x-18,50,36,6)
    }
  },34))
  const reed = surface('苇帘', texture(512, 256, c => {
    c.fillStyle = '#4b3122'
    c.fillRect(0,0,512,256)
    for(let y=0;y<256;y+=7) {
      c.fillStyle = ['#ad7f51','#ad8f68','#956540','#846148'][Math.floor(rand()*4)]
      c.fillRect(0,y,512,6)
      c.fillStyle = '#cead81'
      c.fillRect(0,y,512,1)
    }
    c.fillStyle = 'rgba(41,25,13,.52)'
    for(let x=9;x<512;x+=32)c.fillRect(x,0,2.5,256)
  },24))
  const lattice = texture(512, 2048, c => {
    const g = c.createLinearGradient(0,0,0,512)
    g.addColorStop(0,'#937757')
    g.addColorStop(.4,'#f5d9a4')
    g.addColorStop(.8,'#edce9c')
    g.addColorStop(1,'#af865c')
    c.fillStyle=g
    c.fillRect(0,0,512,512)
    for(let i=0;i<4;i++) {
      c.save()
      c.translate(i*128,0)
      c.strokeStyle='#38251b'
      c.lineWidth=8
      for (let j=0;j<8;j++) {
        const y = 64*j
        c.beginPath()
        c.moveTo(0,y+32); c.lineTo(128,y+32)
        c.moveTo(64,y); c.lineTo(64,y+64)
        c.stroke()
        if(i===1 || i===2) {
          c.beginPath()
          c.moveTo(64,y+5)
          c.lineTo(91,y+32)
          c.lineTo(64,y+59)
          c.lineTo(37,y+32)
          c.closePath()
          c.stroke()
        } else c.strokeRect(44,y+12,40,40)
      }
      c.lineWidth=15
      c.strokeRect(0,0,128,512)
      c.lineWidth=4
      c.strokeStyle='#684631'
      c.strokeRect(10,10,108,492)
      c.restore()
    }
    // Four exposures in a single vertically stacked atlas. The warmer blotch
    // follows the light source, letting adjoining rooms read as separate rooms.
    for(let row=3;row>=0;row--){
      const y=row*512
      if(row)c.drawImage(c.canvas,0,0,512,512,0,y,512,512)
      const x=128+rand()*256
      const shade=c.createRadialGradient(x,y+299,30,x,y+299,360)
      shade.addColorStop(0,['#1b1713c4','#281d1690','#241d1338','#29160504'][row])
      shade.addColorStop(1,['#191914e0','#17140fd2','#251c16a7','#28180d88'][row])
      c.fillStyle=shade
      c.fillRect(0,y,512,512)
    }
  },14)
  const paper = surface('窗纸', lattice, {side:T.DoubleSide,emissive:0xffb768,emissiveMap:lattice,emissiveIntensity:.1})
  paper.userData.glow=.48
  streetPaper(paper)
  const fibre=texture(1024,512,paintPaper,18)
  const mulberry=surface('楮纸',fibre,{side:T.DoubleSide,emissive:0xffb867,emissiveMap:fibre,roughness:.96})
  mulberry.userData.glow=.58
  const silk = texture(512,256,paintLamp,10)
  const lantern = surface('绢灯',silk,{emissive:0xffd996,emissiveMap:silk,emissiveIntensity:.8})
  lantern.userData.glow=1.23

  const {atlas,label}=lettering(texture)
  // Painted signs and cloth banners only reflect incident light.
  const plaque=surface('铺面题字',atlas,{roughness:.86,color:0xddd6c9})
  const damask=surface('锦帘',texture(512,512,paintSilk,27),{side:T.DoubleSide,roughness:.93})
  const ornament=load(new URL('../surfaces/yunwen.webp',import.meta.url))
  const beamPaint=surface('彩绘梁枋',ornament,{roughness:.73})
  const loomMap=load(new URL('../surfaces/loom.webp',import.meta.url))
  const loom=surface('织锦',loomMap,{side:T.DoubleSide,roughness:.89,bumpMap:loomMap,bumpScale:.013})
  const leaf=surface('桂花',null,{side:T.DoubleSide})
  const hall=innFinish()
  const scroll=surface('水墨屏',hall.map,{emissive:0xffba69,emissiveMap:hall.map})
  scroll.userData.glow=.36
  const mineral=typeof document==='undefined'?null:sharedSurface('pigment')
  const glaze=surface('青瓷',null,{roughness:.215,metalness:.014})
  glaze.customProgramCacheKey=()=>'celadon'
  glaze.onBeforeCompile=shader=>{
    shader.uniforms.kiln={value:mineral}
    shader.fragmentShader='uniform sampler2D kiln;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        // Floating ash specks and horizontal throwing rings. World mapping
        // avoids a seam where the last and first lathe segments share a vertex.
        vec2 coord=vec2(cityPosition.x+.81*cityPosition.z,cityPosition.y);
        vec3 ash=texture2D(kiln,coord*vec2(2.73,3.45)).rgb;
        float ring=sin(253.*cityPosition.y+ash.r*1.44)*(1.-smoothstep(.004,.015,fwidth(cityPosition.y)));
        diffuseColor.rgb*=clamp(.87+ash.g*1.76+.048*ring,.73,1.38);
        diffuseColor.rgb*=1.-.42*smoothstep(.28,.56,ash.r);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.23*ash.g+.026*ring,.17,.42);
      `)
  }
  glaze.userData.streetReflection=true
  const dough=surface("面食",null,{roughness:.89})
  const coals=new T.MeshBasicMaterial({vertexColors:true})
  coals.name="灶膛·炭火"
  const falloff=shadeTexture('#ffffff')
  const contact=new T.MeshBasicMaterial({map:falloff,color:0x100c08,transparent:true,opacity:.8,depthWrite:false})
  contact.name='桌面·器底阴影'
  const embers=new T.MeshBasicMaterial({map:falloff,color:0xff5714,opacity:.103,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
  embers.name='灶膛·余晖'
  const frieze=surface('浮雕彩枋',load(new URL('../surfaces/cycles/brocade.webp',import.meta.url)),{roughness:.64})
  frieze.bumpMap=frieze.map
  frieze.bumpScale=.0038
  const materials={...quayMaterials(),frieze,inlay:inlay??inlayMaterial(),mulberry,...streetFinishes(),...windMaterials(plaque,loom),contact,embers,dough,coals,loom,glaze,scroll,leaf,gilt:signFinish(), inn:hall, wood, stone, tiles, drip, paper, room:roomPaper(paper), lantern, plaque, label, reed, damask,beamPaint}
  materials.iron=surface('锻铁',null,{roughness:.63,metalness:.51})
  bakedSurfaces(materials)
  materials.liuChart=surface('刘宅河道图',texture(1024,512,paintSurvey,0),{roughness:.96})
  materials.fibrePaper=surface('植物纤维',texture(256,256,c=>{
    c.fillStyle='#fff3d6'
    c.fillRect(0,0,256,256)
    c.strokeStyle='#92592335'
    for(let i=0;i<1350;i++){
      const x=256*rand(),y=256*rand()
      c.beginPath()
      c.moveTo(x,y)
      c.lineTo(x+rand()*9,y+rand()*6-3)
      c.stroke()
    }
  },24),{roughness:.96})
  materials.academyRoll=surface('太学行艺簿',texture(768,512,paintRoll,0),{roughness:.92})
  materials.stele=surface('开封府题名记',texture(512,1024,paintStele,0),{roughness:.94})
  materials.sutra=surface('经折装',texture(512,512,paintFolds,0),{roughness:.96})
  materials.invitation=surface('潘府请书',texture(768,640,paintInvitations,9),{roughness:.96})
  materials.medicineTags=surface('南局药签',texture(768,768,paintMedicineTags,6),{roughness:.94})
  materials.fileTags=surface('开封府六曹签',texture(768,128,paintFiles,0),{roughness:.92})
  materials.watchChart=surface('望火楼巡街图',texture(768,768,paintWatchChart,8),{roughness:.96})
  // Receive ground bounce and directional window light on the same
  // surfaces in fixed courtyards and in streamed dwellings.
  for(const key of ['wood','timber','lime','stone','paper','beamPaint','loom','gilt'])
    materials[key].userData.wardSurface=true
  return materials
}
