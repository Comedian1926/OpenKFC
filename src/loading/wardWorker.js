import {pageLots} from '../capital/compounds.js'

// One request in flight. The caller may change direction or teleport at
// any time without queuing dozens of stale pages behind the current one.
self.onmessage=({data:[i,j]})=>self.postMessage([i,j,pageLots(i,j)])
