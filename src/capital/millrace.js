// The water wheels live in the x/y plane of each mill. Use the same local
// origin, angle and shaft height as fieldLift. The mirror is an analytic
// intersection with the near rim, not a second render of the countryside.
import {Vector4} from 'three'
import {fieldLifts} from './liftPlan.js'

export function millrace(farm){
  const lift=fieldLifts.find(o=>o.farm===farm)
  if(!lift)return
  const {x,z,yaw,radius,axle,count,phase,speed}=lift
  return {
    centre:new Vector4(x,z,radius,axle),
    axis:new Vector4(Math.cos(yaw),-Math.sin(yaw),phase,speed),
    paddles:count
  }
}

// Local +X points downstream. At each blade passage the exiting paddle
// sheds one short wave train. The millrace expands from the actual wet chord.
const wash=/* glsl */`
  vec2 millDelta=cityPosition.xz-millCentre.xy;
  vec2 streamAxis=millAxis.xy,across=vec2(-streamAxis.y,streamAxis.x);
  vec2 millPoint=vec2(dot(millDelta,streamAxis),dot(millDelta,across));
  float millAngle=millAxis.z+weatherSeconds*millAxis.w;
  float millRadius=millCentre.z,millAxle=millCentre.w;
  float millRange=1.-smoothstep(26.,69.,length(vViewPosition));
  float froth=0.;
  if(millRange>0. && dot(millDelta,millDelta)<100.){
    float reach=sqrt(max(.001,millRadius*millRadius-millAxle*millAxle));
    vec2 tail=millPoint-vec2(reach,0.);
    vec2 arc=vec2(tail.x*.72,tail.y*1.37);
    float ring=length(arc);
    float washGain=(1.-smoothstep(.17,4.31,ring))*smoothstep(-.89,.04,tail.x)*millRange;
    float pulse=(ring*12.-(millAngle-asin(reach/millRadius))*millPaddles);
    vec2 slope=arc/max(.024,ring)*sin(pulse)*washGain*.051;
    d.xz+=streamAxis*slope.x+across*slope.y;
    froth=washGain*(1.-smoothstep(.28,1.86,ring))*(.53+.31*cos(pulse)+.24*chop);
  }
`

const image=/* glsl */`
  if(millRange>0. && dot(millDelta,millDelta)<81.){
    vec3 ray=reflect(normalize(cityPosition-cameraPosition),normalize(vec3(d.x,1.,d.z)));
    float side=dot(cameraPosition.xz-millCentre.xy,across)>=0.?1.:-1.;
    float rz=dot(ray.xz,across);
    float hit=(.376*side-millPoint.y)*(rz>=0.?1.:-1.)/max(.001,abs(rz));
    if(hit>0. && hit<28. && ray.y>0.){
      vec2 polar=vec2(millPoint.x+dot(ray.xz,streamAxis)*hit,ray.y*hit-millAxle);
      float r=length(polar);
      float aa=.026+.008*hit+.045*climate.x;
      float a=atan(polar.y,polar.x+.00001)-millAngle;
      float spoke=abs(sin(a*millPaddles*.5))*2.*r/millPaddles;
      float tie=abs(r-(millRadius-.32))-.065;
      float gap=min(min(tie,r-.285),spoke-mix(.045,.105,smoothstep(millRadius-.46,millRadius-.22,r)));
      float timber=(1.-smoothstep(-aa,aa,gap))*(1.-smoothstep(millRadius-aa,millRadius+aa,r));
      float weight=timber*millRange*depth*smoothstep(.033,.22,abs(rz))*(.44+.32*glint);
      outgoingLight=mix(outgoingLight,outgoingLight*.19+vec3(.023,.013,.006)*(1.-.96*lampPower),weight);
    }
    outgoingLight+=vec3(.134,.158,.138)*froth*depth*(1.-.95*lampPower);
  }
`

export function applyMillrace(shader,wheel){
  const {centre,axis,paddles}=wheel
  shader.uniforms.millCentre={value:centre}
  shader.uniforms.millAxis={value:axis}
  shader.uniforms.millPaddles={value:paddles}
  shader.fragmentShader='uniform vec4 millCentre,millAxis;uniform float millPaddles;\n'+shader.fragmentShader
    .replace('normal=normalize(normal+d*mat3(viewMatrix));',wash+'\n normal=normalize(normal+d*mat3(viewMatrix));')
    .replace('#include <opaque_fragment>',image+'\n #include <opaque_fragment>')
}
