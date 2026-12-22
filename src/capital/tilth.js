// Two invertible shears carry the soil marks and living plants through
// exactly the same bends. No world-space sine waves painted across roads.
const a=.96,b=.28,width=48,depth=27
export const fieldGrid={a,b,width,depth}
export function fieldUV(x,z){
  const t=b*z+a*x,q=a*z-b*x
  const u=t+12*Math.sin(.017*q)+2.2*Math.sin(.049*q)
  return [u,q+8*Math.sin(.024*u)+1.54*Math.sin(.086*u)]
}
export function groundXZ(u,v){
  const q=v-8*Math.sin(.024*u)-1.54*Math.sin(.086*u)
  const t=u-12*Math.sin(.017*q)-2.2*Math.sin(.049*q)
  return [a*t-b*q,b*t+a*q]
}
export function parcel(u,v){
  // Stretch the boundaries, not the row spacing. The Jacobian stays
  // positive, including where the two frequencies coincide.
  const q=v+4.7*Math.sin(.086*v+.62),j=Math.floor(q/depth)
  const t=u+16.7*j+7*Math.sin(1.742*j)
  const w=t+6.6*Math.sin(t*.063)+2.5*Math.sin(t*.027),i=Math.floor(w/width)
  const k=i*13+j*17+i*j*3
  const crop=((k%23)+23)%23
  const du=24-Math.abs(w-i*width-24),dv=13.5-Math.abs(q-j*depth-13.5)
  return {i,j,crop,edge:Math.min(du,dv),across:crop>=13}
}
export const tilthGLSL=`
  float furrow=0.,ridge=0.,runoff=0.,tilled=0.;
  if(land.r<.999){
    vec2 farm=mat2(.96,-.28,.28,.96)*landXZ;
    farm.x+=12.*sin(.017*farm.y)+2.2*sin(.049*farm.y);
    farm.y+=8.*sin(.024*farm.x)+1.54*sin(.086*farm.x);
    float q=farm.y+4.7*sin(.086*farm.y+.62);
    float j=floor(q/27.);
    float w=farm.x+16.7*j+7.*sin(1.742*j);
    w+=6.6*sin(w*.063)+2.5*sin(w*.027);
    float i=floor(w/48.);
    float cropID=mod(i*13.+j*17.+i*j*3.,23.);
    vec2 inside=vec2(24.,13.5)-abs(vec2(w-i*48.-24.,q-j*27.-13.5));
    float rim=min(inside.x,inside.y)+.24*(soilPatch-.5)+.17*(shale-.5);
    float footprint=length(fwidth(landXZ));
    float rib=(cropID>=13.?farm.y:farm.x)/.75;
    float height=cos(6.2831853*(rib-.5));
    float rows=(1.-smoothstep(.09,.69,footprint))*(.75+.26*soilPatch);
    float unplanted=1.-step(4.,cropID);
    float mature=step(9.,cropID)*(1.-step(18.,cropID));
    float rainbed=smoothstep(.54,.82,swale*.42+weatherNoise(landXZ*.016)*.57);
    float outskirts=1.-smoothstep(5180.,6230.,max(abs(landXZ.x),abs(landXZ.y+630.)));
    tilled=outskirts*(1.-land.r)*(1.-smoothstep(.035,.51,ruralBank));
    float green=smoothstep(.18,.83,cropID/22.+.19*pasture);
    vec3 leaf=mix(vec3(.062,.091,.021),vec3(.134,.145,.036),green);
    vec3 straw=mix(vec3(.191,.121,.032),vec3(.365,.24,.064),smoothstep(.12,.84,crop+.2*pasture));
    vec3 fallow=mix(vec3(.071,.058,.027),vec3(.181,.127,.067),.17+.59*soilPatch+.24*shale);
    float crown=1.-smoothstep(.18,1.24+.24*footprint,rim);
    float low=1.-smoothstep(.08,.51+.21*footprint,abs(rim-1.14));
    float mound=smoothstep(.007,.64,.5+.5*height);
    furrow=tilled*(mound-.5)*rows*(1.-crown);
    ridge=tilled*crown;
    runoff=tilled*low*(.21+.79*swale);
    vec3 top=mix(leaf,straw,mature);
    top=mix(top,fallow,unplanted*.83);
    top=mix(top,fallow,rows*(.62-.45*mound));
    top=mix(top,vec3(.066,.088,.033)*(.58+.69*shale),rainbed*.64);
    top*=.62+.33*soilPatch+.35*shale+.11*pasture+.09*rows*height;
    top=mix(top,vec3(.085,.079,.029)*(.34+.96*shale+.46*soilPatch),crown*.95);
    top*=1.-low*(.27+.28*swale);
    // At altitude the plants fade before the parcel pattern. Carry the
    // field's maturity and its damp border through that transition.
    float distant=smoothstep(23.,81.,length(cameraPosition-cityPosition));
    vec3 leafMass=mix(vec3(.052,.082,.024),vec3(.161,.183,.052),cropID/22.);
    vec3 ears=mix(vec3(.197,.118,.034),vec3(.365,.258,.078),clamp((cropID-9.)/8.,0.,1.));
    vec3 parcelMass=mix(mix(leafMass,ears,mature),fallow,unplanted);
    parcelMass=mix(parcelMass,vec3(.067,.078,.028),crown)*(.88+.24*shale)*(1.-low*(.31+.21*swale));
    grass=mix(grass,mix(top,parcelMass,distant*.88),.94*tilled);
  }
`
