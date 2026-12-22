import * as T from 'three'
import {paint} from '../craft.js'
import {relief} from '../lighting/surfaceWeather.js'

// Keep the original bind coordinates across all eleven cuts. The UV islands
// of the portraits are separate, but skin response should cross the seams.
export function dyed(map,portrait){
  const m=new T.MeshStandardMaterial({name:portrait?'市民·面容':'市民·染衣',map,roughness:portrait?.64:.83})
  m.userData.resident=true
  m.userData.wardSurface=true
  m.customProgramCacheKey=()=>portrait?'face-light-2':'shirt-light-1'
  m.onBeforeCompile=shader=>{
    const attribute=portrait?'attribute vec3 portraitBind;\n':''
    shader.vertexShader=attribute+'varying vec3 cutPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      cutPoint=${portrait?'portraitBind':'position'}*1.86-vec3(.106,0.,0.);
    `)
    shader.fragmentShader='varying vec3 cutPoint;\n'+shader.fragmentShader
    // The neck crosses the cut between the head and tunic triangles.
    // Give both groups the same overlapping linen lining in bind space.
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float neckSide=abs(cutPoint.z);
      float neckLine=cutPoint.y-1.428-neckSide*.67;
      float facing=smoothstep(-.008,.014,cutPoint.x);
      float innerEdge=neckSide-(cutPoint.y-1.264)*.446;
      float lining=facing*(1.-smoothstep(-.003,.004,innerEdge))*
        (1.-smoothstep(-.001,.005,neckLine))*(1.-smoothstep(1.472,1.493,cutPoint.y));
      float overlap=abs(cutPoint.z+.88*(cutPoint.y-1.426));
      float seam=1.-smoothstep(.001,.0035,abs(overlap-.008));
      seam*=1.-smoothstep(-.012,.004,neckLine);
      float bindingShade=.61+.32*smoothstep(.001,.018,overlap)-.24*seam;
      bindingShade*=.96+.04*cos(225.*innerEdge);
      bindingShade+=.22*(1.-smoothstep(.001,.003,abs(innerEdge+.009)));
      bindingShade*=1.-.38*smoothstep(-.012,.001,innerEdge);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.505,.404,.28)*bindingShade,lining);
    `)
    if(!portrait){
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 threads=vec2(cutPoint.y,cutPoint.x+cutPoint.z)*1520.;
        float threadAA=1.-smoothstep(.6,3.,length(fwidth(threads)));
        float twill=sin(threads.x)*cos(threads.y)*threadAA;
        // Tonal seam along the linen lining.
        float hem=abs(cutPoint.z+(cutPoint.y-1.282)*.54);
        float tape=smoothstep(.036,.065,cutPoint.x)*smoothstep(.988,1.032,cutPoint.y)
          *(1.-smoothstep(1.451,1.49,cutPoint.y))*(1.-smoothstep(.019,.023,hem));
        float threadEdge=1.-smoothstep(.001,.0028,abs(hem-.015));
        float cord=1.-smoothstep(.005,.008,hem);
        vec3 binding=diffuseColor.rgb*(.81+.16*threadEdge+.08*cord);
        diffuseColor.rgb=mix(diffuseColor.rgb,binding,tape)*(1.+.095*twill);
        float pleat=tape*(.45+.39*threadEdge+.35*cord);
      `).replace('#include <normal_fragment_maps>',relief('.00012*twill+.0016*pleat'))
      return
    }
    shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 cheekUV=vec2(abs(cutPoint.z-.005),cutPoint.y);
      float faceMask=smoothstep(.018,.068,cutPoint.x)*(1.-smoothstep(1.665,1.705,cutPoint.y));
      vec2 lid=(cheekUV-vec2(.032,1.611))/vec2(.016,.006);
      float eyeGloss=exp(-dot(lid,lid))*faceMask;
      vec2 mouth=(cheekUV-vec2(0.,1.542))/vec2(.025,.009);
      float vermilion=exp(-dot(mouth,mouth))*faceMask;
      vec2 blushUV=(cheekUV-vec2(.056,1.59))/vec2(.032,.024);
      float cheekLight=exp(-dot(blushUV,blushUV))*faceMask;
      roughnessFactor=clamp(roughnessFactor-.37*eyeGloss-.105*vermilion-.061*cheekLight,.24,.85);
      diffuseColor.rgb*=1.+vec3(.105,-.029,-.023)*cheekLight+vec3(.057,-.072,-.04)*vermilion;
    `).replace('#include <opaque_fragment>',`
      // A soft grazing response around the cheek and the bridge of the nose.
      float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight+=diffuseColor.rgb*vec3(.13,.062,.036)*faceMask*(.25+grazing*grazing);
      #include <opaque_fragment>
    `)
  }
  return m
}

// Commoners share a plain weave. Keep the floral brocade on court dress.
export function brocade(formal){
  const weave=paint(256,(ctx,n)=>{
    ctx.fillStyle='#f5f2ed';ctx.fillRect(0,0,n,n)
    if(!formal){
      for(let i=0;i<n;i+=3){
        ctx.fillStyle='rgba(78,69,57,'+(.065+.035*Math.sin(7*i))+')'
        ctx.fillRect(i,0,1,n)
        ctx.fillRect(0,i,n,1)
      }
      return
    }
    ctx.translate(128,128)
    function leaf(x,y,w,h,angle,colour){
      ctx.fillStyle=colour
      ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,2*Math.PI);ctx.fill()
    }
    for(let k=0;k<8;k++){
      ctx.rotate(Math.PI/4)
      leaf(45,0,30,10,0,'#b9ac94')
      leaf(42,0,26,6,0,'#f6eddb')
      leaf(58,0,14,2,0,'#b09772')
      leaf(75,31,15,5,.78,'#cfbda7')
      leaf(84,12,3,3,0,'#ad9677')
    }
    for(const r of [15,9,5])leaf(0,0,r,r,0,r===9?'#fff4da':'#b69c71')
    ctx.save();ctx.rotate(Math.PI/4)
    for(const d of [84,89]){
      ctx.lineWidth=d===84?2:4;ctx.strokeStyle='#cfbfa8';ctx.strokeRect(-d,-d,2*d,2*d)
    }
    ctx.restore()
    for(let i=-128;i<128;i+=4){
      ctx.fillStyle='rgba(73,47,24,.10)';ctx.fillRect(i,-128,1,n)
      ctx.fillStyle='rgba(75,55,36,.09)';ctx.fillRect(-128,i,256,1)
    }
  })
  const m=new T.MeshStandardMaterial({name:formal?'市民·绫锦':'市民·麻布',vertexColors:true,map:weave,roughness:formal?.79:.91,side:T.DoubleSide})
  m.userData.resident=true
  m.userData.wardSurface=true
  m.customProgramCacheKey=()=>'brocade-1'
  m.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float straw; varying float vStraw;\n'+
      shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStraw=straw;')
    shader.fragmentShader='varying float vStraw;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec3 plainFabric=diffuseColor.rgb;
      #include <map_fragment>
      float stitch=dot(sampledDiffuseColor.rgb,vec3(.299,.587,.114));
      // Alternate over and under along the radial ribs. Filter the two
      // frequencies before they alias when the wearer walks into the crowd.
      vec2 strips=vMapUv*vec2(9.,19.);
      vec2 filterWidth=fwidth(strips);
      if(vStraw>.5){
        vec2 lane=fract(strips);
        float over=mod(floor(strips.x)+floor(strips.y),2.);
        vec2 rib=sin(3.141593*lane);
        vec2 weight=1.-smoothstep(vec2(.21),vec2(.84),filterWidth);
        float reeds=mix((rib.x-.62)*weight.x,(rib.y-.62)*weight.y,over);
        float split=sin(6.283185*vMapUv.x)*.052+cos(12.56637*vMapUv.x)*.037;
        stitch=.84+.48*reeds+split;
        diffuseColor.rgb=plainFabric*vec3(1.,.97,.86)*stitch;
      }
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.54+.30*stitch,.5,.86);
    `).replace('#include <normal_fragment_maps>',relief('.00046*stitch'))
  }
  return m
}
