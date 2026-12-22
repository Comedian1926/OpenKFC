// Keep the small sky sign and the six hourly signs identical.
const cloud='M6 14a4 4 0 1 1 .8-8A6 6 0 0 1 18 7a3.5 3.5 0 1 1 .5 7Z'
const paths={
  clear:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0',
  fog:'M3 8h12a3 3 0 1 0-3-3M1 12h20M6 16h11a3 3 0 1 1-3 3',
  drizzle:cloud+'M9 17l-1 2m7-2-1 2',
  rain:cloud+'M7 17l-2 4m8-4-2 4m8-4-2 4',
  snow:'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1M6 19l1-4-4-1m18-4-4-1 1-4'
}
export function skySign(key){
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>'
}
