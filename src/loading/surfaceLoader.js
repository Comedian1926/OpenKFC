import {ImageBitmapLoader,ImageLoader,Texture,TextureLoader} from 'three'

// WebGPU's external image copy applies flipY at upload. WebGL's pixel store
// ignores flipY on ImageBitmap, so leave its original ImageLoader path intact.
export class SurfaceLoader extends TextureLoader{
  static bitmaps=false

  load(url,onLoad,onProgress,onError){
    if(!SurfaceLoader.bitmaps||typeof createImageBitmap!=='function')
      return super.load(url,onLoad,onProgress,onError)
    const texture=new Texture()
    const ready=image=>{
      texture.image=image
      texture.needsUpdate=true
      onLoad?.(texture)
    }
    const load=loader=>loader.setPath(this.path).setCrossOrigin(this.crossOrigin)
    const fallback=()=>load(new ImageLoader(this.manager)).load(url,ready,onProgress,onError)
    load(new ImageBitmapLoader(this.manager)).setRequestHeader(this.requestHeader)
      .setOptions({premultiplyAlpha:'none'}).load(url,ready,onProgress,fallback)
    return texture
  }
}
