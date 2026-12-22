// Random access by hour keeps previews, time skips and restores independent of
// how many frames ran or how often the player looked at the forecast.
export const defaultSeed=2950596
const weather=['clear','clear','clear','drizzle','drizzle','rain','fog','snow']
export function weatherAt(seed,index){
  if(index<=0)return 'clear'
  let x=Math.imul(seed^index,0x9e3779b1)
  x=Math.imul(x^(x>>>16),0x85ebca6b)
  return weather[(x>>>16)%weather.length]
}

export function forecastAt(seed,seconds,rate){
  const index=Math.floor(seconds/3600),age=seconds-index*3600
  const key=weatherAt(seed,index),from=weatherAt(seed,index-1)
  return {index,key,from,next:(index+1)*3600,blendSeconds:key===from?2:Math.min(2,age/rate)}
}
