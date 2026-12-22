import {decodePage} from './buildingStreams.js'

self.onmessage=async ({data})=>{
  try{
    const {buffer,arrays}=await decodePage(data)
    self.postMessage({id:data.id,arrays},[buffer])
  }catch{
    self.postMessage({id:data.id,error:true})
  }
}
