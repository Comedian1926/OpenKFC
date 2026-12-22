// A narrow east-flowing reach. Use the same dock centres for the wharf
// geometry and its submerged posts, so ripples start at the waterline.
export const centralLamps=[-1,1].flatMap(s=>[-9,0,9].map(z=>[s*4.51,7.37-z*z*.01296,z]))
export const wharves=[-45,30]
export const hullLimit=10
export const beamWidth=large=>large?1.85:1.18
export const keelLength=large=>large?13:8.4

// The long axis of a boat is local X. Sample two cross sections of the
// waterplane, then fit the heave, roll and pitch of one rigid hull.
export function floatHull(o,water,large){
  const {x,z}=o.position,yaw=o.rotation.y
  const a=keelLength(large)*.281,b=beamWidth(large)*.736
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const probe=(u,v)=>water.heightAt(x+c*u+s*v,z-s*u+c*v)
  const fl=probe(a,-b),fr=probe(a,b),bl=probe(-a,-b),br=probe(-a,b)
  o.position.y=(fl+fr+bl+br)*.25
  o.rotation.set(Math.atan2(fl+bl-fr-br,4*b),yaw,Math.atan2(fl+fr-bl-br,4*a),'YXZ')
}

export const riverFlow=/*glsl*/`
#ifndef OPEN_LAKE
  uniform vec4 hulls[${hullLimit}]; // centre, yaw and half-length
  uniform int hullCount;
  uniform vec2 extraPosts[2];
  uniform float daylight;

  // Distance to the nearest timber. The seven piles of each pier lie
  // on 2 m centres. Both banks use the same longitudinal plan.
  vec2 pileOffset(vec2 p){
    float a=p.x-(p.x<${(wharves[0]+wharves[1])/2}?${wharves[0].toFixed(1)}:${wharves[1].toFixed(1)});
    vec2 delta=vec2(a-2.*clamp(floor(.5*a+.5),-3.,3.),abs(p.y)-11.14);
    for(int i=0;i<2;i++){
      vec2 other=p-extraPosts[i];
      if(dot(other,other)<dot(delta,delta))delta=other;
    }
    return delta;
  }
  // Signed distance to the loaded hull section, following the flared
  // planks of makeBoat(). Only the boat underway throws a bow wave.
  vec3 hullWave(vec2 p,float time,float fp,out float shadow){
    vec3 ripple=vec3(0.);
    shadow=0.;
    for(int i=0;i<${hullLimit};i++){
      if(i>=hullCount)break;
      vec4 h=hulls[i];
      vec2 q=p-h.xy;
      if(dot(q,q)>100.)continue;
      float c=cos(h.z),s=sin(h.z);
      mat2 axes=mat2(c,s,-s,c);
      q=axes*q;
      float u=clamp(q.x/h.w,-1.,1.),u2=u*u;
      float w=h.w>5.?1.85:1.18;
      float beam=w*(.94-.63*u2*u2)*(1.-.25*(.32+.73*u2));
      float d=max(abs(q.y)-beam,abs(q.x)-h.w);
      shadow=max(shadow,1.-smoothstep(-.04,1.46,d));
      float drive=i==hullCount-1?1.:0.;
      float bow=smoothstep(.38,.97,u)*drive;
      float crest=exp(-max(d,0.)*(5.4-3.3*bow))*(1.-smoothstep(.18,.47,fp));
      float phase=d*19.-time*4.1+u*3.;
      vec2 outward=vec2(2.52*w*u2*u/h.w,sign(q.y));
      ripple.xy+=transpose(axes)*outward*(.025+.076*bow)*crest*cos(phase);
      ripple.z+=crest*(.045+.29*bow)*(.74+.26*sin(phase));
    }
    return ripple;
  }
#endif
`
