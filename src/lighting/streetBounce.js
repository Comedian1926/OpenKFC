import * as T from 'three'
import {unpack} from '../loading/archive.js'

// Three vertical bands hold inward-facing, upward and downward normals.
// Only the active time of day is uploaded to the 3D texture.
export function streetBounce(bytes){
  const width=96,height=32*3,depth=192
  const n=width*height*depth
  const raw=unpack(bytes)
  if(raw.length!==4*3*n)throw Error('Invalid street irradiance volume')
  const data=new Uint8Array(n*4)
  const map=new T.Data3DTexture(data,width,height,depth)
  map.name='南门大街·漫反射'
  map.minFilter=map.magFilter=T.LinearFilter
  let current=-1
  function set(phase){
    if(!Number.isInteger(phase)||phase<0||phase>3)throw RangeError('Invalid street time')
    if(current===phase)return
    for(let i=phase*3*n,j=0;j<4*n;j+=4,i++){
      data[j]=raw[i]
      data[j+1]=raw[i+n]
      data[j+2]=raw[i+2*n]
      data[j+3]=255
    }
    current=phase
    map.needsUpdate=true
  }
  return {map,set}
}

export const gatherStreet=`
  // Fall back gradually to the city solver near the cropped scene boundary.
  vec3 streetPoint=cityPosition+surfaceNormal*.205;
  vec3 streetGap=vec3(16.,10.666667,32.)-abs(streetPoint-vec3(0.,0.,66.));
  float insideStreet=smoothstep(.05,2.8,min(streetGap.x,min(streetGap.y,streetGap.z)));
  if(insideStreet>.0){
    vec3 loc=clamp((streetPoint+vec3(16.,0.,-34.))*vec3(1./32.,3./32.,1./64.),
        vec3(.00521,.015625,.00261),vec3(.99479,.984375,.99739));
    loc.y/=3.;
    vec3 inward=streetBake(loc).rgb;
    vec3 vertical=streetBake(loc+vec3(0.,surfaceNormal.y>0.?1./3.:2./3.,0.)).rgb;
    float tilt=surfaceNormal.y*surfaceNormal.y;
    vec3 measured=mix(inward*inward,vertical*vertical,tilt);
    float facing=-sign(streetPoint.x)*surfaceNormal.x;
    float confidence=mix(.47+.44*smoothstep(-.25,.8,facing),.88,tilt);
    // The existing sky, direct sun, lanterns and near-contact AO stay live.
    // The probes carry indirect energy only, at the calibrated game exposure.
    diffuseReturn=mix(diffuseReturn,measured*1.81,confidence*insideStreet);
  }
`
