// Only host-selected file names and actual added or removed lines can expand coverage.
const persistence=/^src\/game\/(?:save|session|journal)\.(?:js|css)$/
const delivery=/^src\/game\/(?:actors|characters|errand|exchange|interaction|inventory|schedule|windCompass)\.(?:js|css)$/
const clock=/^src\/(?:game\/(?:almanac|clock|forecast|timeWheel|weatherGlyph)|weather)\.(?:js|css)$/

export function changedSystems(files,patch){
  // Deleting a save or reward call matters just as much as adding one.
  // Do not classify unchanged context or file headers as changed source.
  const edits=patch.split('\n').filter(line=>/^[+-]/.test(line)&&!/^(---|\+\+\+) /.test(line)).join('\n')
  // Shared entry points and new modules can affect a route without touching
  // its registered files. Signals only add coverage. Bridge includes map.
  const routes=[]
  const deck=/\b(?:makeBridge|nearBridge|deckY|zhouRail|bianRail|bridgeApproaches|bianPassages)\b/.test(edits)
  if(deck||/\b(?:bianPassenger|pierDeck|passengerStops|boatPanel|onPunt)\b/.test(edits))routes.push('bridge')
  if(/\b(?:visitLinks|trackPlace|atlasView|atlasCamera|windReading|roadMarkers|wallPassages|fixedContactIndex|resolveContact)\b/.test(edits))routes.push('map')
  const save=files.some(path=>persistence.test(path))||
    /(?:save|load|export|import)Game|(?:read|write)Save|save(?:Data|State)|createSession|\bsession\b|\bgame\.(?:serialize|restore)\b|localStorage|sessionStorage|indexedDB/.test(edits)
  const rewards=save||files.some(path=>delivery.test(path)||path==='src/capital/fireRoom.js'||path==='src/capital/dispensary.js')||
    /inventory|coins|receipt|reward|payment|economy|wallet|transaction|purchase|errandTarget/i.test(edits)
  const time=save||files.some(path=>clock.test(path))||
    /gameSeconds|createClock|worldAt|forecastAt|weatherAt|dialTime|waitConfirm|hourLabel|timeWheel|\bworld\.(?:seconds|forecast)\b/.test(edits)
  const movement=/\b(?:obstacle|collision|collider|resolveContact|fixedContactIndex|wallPassages|nearBridge)\b/.test(edits)
  return {routes,save,rewards,time,deck,movement}
}
