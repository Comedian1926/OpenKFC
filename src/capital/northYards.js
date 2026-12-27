// Local to each house, +Z towards the street. The passage between the
// houses (X 4.00 to 6.865 in the west frame) continues past both sheds.
const wall=(x,z,w,h,turn=0)=>({kind:'wall',x,z,w,d:.32,h,turn})
const tree=(x,z,size,seed)=>({kind:'tree',x,z,size,seed,w:.44,d:.44,h:5.2,turn:0})
const shrub=(x,z,size,seed)=>({kind:'shrub',x,z,size,seed})

export const northYards={
  酱灶长屋:[
    // Side entrance from the street into a working court. The store
    // and fuel stack are offset to leave a way out behind the hearth.
    {kind:'gate',x:-5.65,z:3.59,w:2.86,d:.86,h:3.04,turn:0},
    {...wall(-8,3.59,2.02,1.54),vine:1},
    wall(-9,-2.095,11.03,1.68,1),wall(-8.08,-7.78,1.84,1.68),
    {kind:'tile',x:-4.68,z:-8.25,w:4.82,d:2.83,turn:0},
    {kind:'wood',x:1.44,z:-9.38,w:4.48,d:2.4,turn:0},
    tree(-7.68,1.35,7.24,314),
    shrub(-7.41,3.99,.64,491),shrub(-8.38,-3.69,.91,71),shrub(-3.14,-6.52,.73,14)
  ],
  竹灯门楼:[
    // Keep the trunk east of the passage. The branches overhang the
    // turn to the wall while the route north stays open behind them.
    tree(-3.16,-7.29,9.11,886),
    {...wall(-.45,-9.48,6.78,1.72),vine:1},
    wall(2.94,-7.39,3.86,1.42,1),
    shrub(-2.37,-8.75,.91,21),shrub(2.32,-5.64,.74,278)
  ]
}

// [x, z, half width]. Only the west house paints the shared passage.
// The two short forks lead to the wood stack and under the tall crown.
export const northPaths={
  酱灶长屋:[
    [[-5.91,6.24,.68],[-5.65,3.59,.45],[-5.82,.98,.39],[-5.46,-3.53,.27],
      [-4.21,-5.15,.47],[-4.12,-6.96,.56]],
    [[5.58,6.14,.71],[5.39,3.82,.52],[5.53,.42,.37],[5.24,-2.84,.43],
      [5.37,-5.3,.59],[5.14,-8.18,.34],[5.59,-11.22,.43]],
    [[5.31,-4.94,.4],[3.54,-5.62,.29],[2.23,-7.25,.43],[1.95,-8.12,.61]],
    [[3.54,-5.62,.27],[.27,-5.04,.31],[-2.29,-5.6,.25],[-4.21,-5.15,.44]]
  ],
  竹灯门楼:[
    [[-5.5,-5.14,.34],[-3.24,-5.46,.3],[-1.98,-6.1,.39],[-.22,-6.32,.52]]
  ]
}
