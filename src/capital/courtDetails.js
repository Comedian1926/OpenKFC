import {wardDetails} from './wardDetails.js'
import {courtBlocks} from './courtPilotSites.js'

export function courtDetails(batch,createWorker,low){
  return wardDetails(batch,createWorker,low,[
    {i:5,j:-3,url:new URL('./p8-assets/courts-5-3.bin',import.meta.url),blocks:courtBlocks(5)},
    {i:6,j:-3,url:new URL('./p8-assets/courts-6-3.bin',import.meta.url),blocks:courtBlocks(6)}
  ],'深宅·门巷')
}
