// The island and Qionglin are authored outside the streamed parcel pages.
// Reserve their eaves as well as the walk from the bridge to the north door.
export function lakeCourt(x,z,w=0,d=0){
  if(Math.abs(x+4000)>22+w)return false
  return Math.abs(x+3996)<12+w&&Math.abs(z-53)<8+d||
    Math.abs(x+4000)<10+w&&Math.abs(z+28)<10+d||
    z>=-19-d&&z<=47+d&&Math.abs(x+4000-4*Math.min(1,Math.max(0,(z-8)/23)))<2.9+w+d*.18
}

// Local bridge is 6 m wide. Leave the entire landing between its cheek posts.
export function islandRails(x,z,emit){
  for(const s of [-1,1]){
    emit(x+s*9.73,z,.24,19.46)
    emit(x+s*6.37,z+9.73,6.72,.24)
  }
  emit(x,z-9.73,19.46,.24)
}
