import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {nearestPond} from './poolBeds.js'

// Only the nearest small garden pond can be seen at grazing angles. Other
// ponds keep the sky probe. Share one render target across all gardens.
export function poolReflection(low){
  const mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:low?288:576,textureHeight:low?162:324,multisample:0})
  mirror.rotation.x=-Math.PI/2
  const uniforms={pondMirror:{value:mirror.getRenderTarget().texture},pondVP:{value:new T.Matrix4()},
    livePool:{value:new T.Vector3(0,-9999,0)}}
  const inverse=new T.Matrix4(),view=new T.Matrix4(),proj=new T.Matrix4()
  let last=-Infinity,source=null,skyColor=-1
  function reflect(renderer,scene,camera,x,z){
    if(!renderer?.isWebGLRenderer||!camera.isPerspectiveCamera||scene.overrideMaterial)return
    const pos=camera.position,site=nearestPond(pos.x,pos.z,low?34:48)
    if(!site||site.x!==x||site.z!==z||pos.y<site.level||pos.y-site.level>32)return
    const stamp=performance.now(),sky=scene.fog?.color.getHex()
    if(source===site&&sky===skyColor&&stamp-last<(low?440:195)&&view.equals(camera.matrixWorld)&&proj.equals(camera.projectionMatrix))return
    mirror.position.set(x,site.level-.032,z)
    mirror.updateMatrixWorld()
    const virtual=mirror.getReflectionCamera(camera)
    virtual.layers.set(0)
    virtual.layers.enable(2)
    // Only the river renders on layer zero. Do not recursively render its
    // own reflection inside the garden mirror.
    const river=scene.getObjectByProperty('isReflector',true),saved=river?.visible
    if(river)river.visible=false
    try{mirror.onBeforeRender(renderer,scene,camera)}
    finally{if(river)river.visible=saved}
    inverse.copy(mirror.matrixWorld).invert()
    uniforms.pondVP.value.multiplyMatrices(mirror.material.uniforms.textureMatrix.value,inverse)
    uniforms.livePool.value.copy(mirror.position)
    source=site;skyColor=sky;last=stamp
    view.copy(camera.matrixWorld)
    proj.copy(camera.projectionMatrix)
  }
  function apply(shader){
    Object.assign(shader.uniforms,uniforms)
    shader.fragmentShader='uniform highp sampler2D pondMirror;uniform mat4 pondVP;uniform vec3 livePool;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        float nearbyMirror=1.-smoothstep(22.,${low?'34.':'48.'},distance(livePool.xz,cameraPosition.xz));
        nearbyMirror*=1.-smoothstep(18.,32.,abs(cameraPosition.y-livePool.y));
        if(nearbyMirror>0. && distance(livePool.xz,cityPosition.xz)<11.){
          vec4 projected=pondVP*vec4(cityPosition,1.);
          vec2 coord=projected.xy/max(projected.w,.0001);
          vec2 wave=d.xz+vec2(ripple-.5,chop-.5)*.016;
          coord+=wave*vec2(.22,.58)*(.43+glint);
          float inside=smoothstep(.0,.046,min(min(coord.x,coord.y),min(1.-coord.x,1.-coord.y)));
          vec2 blur=vec2(.0005,.0013+.0021*climate.x);
          vec3 image=.5*texture2D(pondMirror,coord).rgb+
              .25*(texture2D(pondMirror,coord+blur).rgb+texture2D(pondMirror,coord-blur).rgb);
          float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          float opacity=(.089+.72*fresnel)*depth*nearbyMirror*inside;
          image*=1.-.26*smoothstep(.18,1.78,max(image.r,max(image.g,image.b)));
          if(!any(isnan(image))&&!any(isinf(image)))
            outgoingLight=mix(outgoingLight,image*vec3(.85,.93,.86),opacity);
        }
        #include <opaque_fragment>
      `)
  }
  return {apply,reflect}
}
