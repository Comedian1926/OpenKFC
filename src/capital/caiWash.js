// The small craft use shorter Kelvin crests than the Bian carriers.
// Both renderers read the very same two moving positions and velocities.
export const caiWakeScale=1.88
export const grainWakeScale=1.56
export const grainBounds={minX:-722,maxX:-622,minZ:-4871,maxZ:-2219}
export const caiWash=/* glsl */`
#ifndef OPEN_LAKE
  uniform vec4 caiTracks[2];
  uniform vec4 grainTracks[2];
  vec3 caiWaves(vec2 p){
    vec3 wake=vec3(0.);
    bool cai=abs(p.x)<125.&&p.y>380.&&p.y<1205.;
    bool grain=p.x>${grainBounds.minX}.&&p.x<${grainBounds.maxX}.&&p.y>${grainBounds.minZ}.&&p.y<${grainBounds.maxZ}.;
    if(cai||grain){
      vec2 local=p*(cai?${caiWakeScale}:${grainWakeScale});
      for(int i=0;i<2;i++){
        vec4 f=cai?caiTracks[i]:grainTracks[i];
        vec2 q=local-f.xy;
        float speed=length(f.zw);
        if(speed<=.003||dot(q,q)>=484.)continue;
        vec2 heading=f.zw/speed,side=vec2(-heading.y,heading.x);
        float x=dot(q,heading),z=dot(q,side);
        float crest=abs(z)-(-.192*x+1.69);
        float mask=1.-smoothstep(.08,1.08,abs(crest));
        float envelope=smoothstep(-21.,-6.,x)*(1.-smoothstep(3.1,5.42,x))*speed;
        float wave=cos(12.*crest+uTime*3.86);
        float froth=(1.-smoothstep(.1,1.33,abs(z)))*(1.-smoothstep(-5.,-3.,x));
        wake+=vec3(side*sign(z)*wave*mask*.032, (wave+1.7)*mask*.087+froth*.133)*envelope;
      }
    }
    return wake;
  }
#endif
`
