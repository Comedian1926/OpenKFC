import {loadMarketPack} from '../loading/marketPack.js'

export function loadCrowns(){
  return loadMarketPack(new URL('./qingshi.bin',import.meta.url))
}
