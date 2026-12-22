// Zhou Bridge is the origin. Rounded readings along the rotated axis of
// Meng Fanren, fig. 2 (see docs/kaifeng-metres.md), not surveyed GPS fixes.
export const axis={南薰门:2700,朱雀门:600,州桥:0,宣德门:-1400}
export const bounds={west:-5000,east:5000,north:-5700,south:4300}
export const courtOffset=axis.宣德门+106
const southWest=axis.南薰门-3965*910/6900
// Register the oblique southern edge at x=0, preserving all four spans.
export const circuit=[[-2935,-7550],[3965,-6640],[2935,910],[-3965,0]].map(([x,z])=>[x,z+southWest])
function enclosure(halfWidth,depth,south){
  return [[-halfWidth,south-depth],[halfWidth,south-depth],[halfWidth,south],[-halfWidth,south]]
}
export const inner=enclosure(1500,2775,axis.朱雀门)
export const palace=enclosure(285,690,axis.宣德门)
