// Input spans are [pixel count, blue channel value] pairs, in row-major
// order. The other three channels already carry the light and contact mask.
export function writeShelterBase(pixels,size,spans){
  if(!spans||pixels.length!==4*size*size||spans.length%2!==0)return false
  let end=2
  for(let i=0;i<spans.length;i+=2){
    const count=spans[i],height=spans[i+1]
    if(!Number.isInteger(count)||count<=0||!Number.isInteger(height)||height<0||height>255)return false
    const start=end
    end+=count*4
    if(end>pixels.length+2)return false
    for(let k=start;k<end;k+=4)pixels[k]=height
  }
  return end===pixels.length+2
}
