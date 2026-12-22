// Art-direction starting points for a Y-up street. Pass the host's Three.js namespace.
export const looks = {
  day:  { air: 0xcbdde6, depth: 0.36, sky: 0xdfeeff, earth: 0xb69e85, fill: 1.15,
          light: 0xffefd3, direct: 2.55, direction: [0.45, 0.86, -0.43], lamp: 0 },
  mist: { air: 0xd2dddb, depth: 1.10, sky: 0xe4eef0, earth: 0x999b91, fill: 1.55,
          light: 0xffe5c4, direct: 0.95, direction: [0.8, 0.38, -0.4], lamp: 0.2 },
  dusk: { air: 0x8790a7, depth: 0.68, sky: 0xa7b9ec, earth: 0x99736b, fill: 0.85,
          light: 0xffb16f, direct: 0.68, direction: [-0.8, 0.24, -0.55], lamp: 2.2 },
}

export function createWuxiaEnvironment(THREE, scene, { preset = 'day', span = 100 } = {}) {
  if (!scene?.isScene || !Number.isFinite(span) || span <= 0) {
    throw new TypeError('Provide a Three.js scene and a positive view span in metres.')
  }
  const states = new Map(Object.entries(looks).map(([key, p]) => [key, {
    ...p,
    air: new THREE.Color(p.air),
    sky: new THREE.Color(p.sky),
    earth: new THREE.Color(p.earth),
    light: new THREE.Color(p.light),
    direction: new THREE.Vector3(...p.direction).normalize(),
  }]))
  const group = new THREE.Group()
  group.name = 'Blade.WuxiaEnvironment'
  const sun = new THREE.DirectionalLight()
  const fill = new THREE.HemisphereLight()
  // HemisphereLight uses its world position as a direction. Only move the sun and target.
  group.add(sun, sun.target)
  const fog = new THREE.FogExp2()
  const previousFog = scene.fog
  const previousBackground = scene.background
  const useSky = previousBackground == null || previousBackground.isColor
  let disposed = false

  // Returns a suggested emissiveIntensity for warm lantern paper.
  function set(from, to = from, mix = 0) {
    const a = states.get(from)
    const b = states.get(to)
    if (disposed) throw new Error('Environment already disposed.')
    if (!a || !b || !Number.isFinite(mix)) {
      throw new TypeError('Use day, mist or dusk, and a finite mix.')
    }
    const t = THREE.MathUtils.clamp(mix, 0, 1)
    const lerp = THREE.MathUtils.lerp
    fog.color.lerpColors(a.air, b.air, t)
    fog.density = lerp(a.depth, b.depth, t) / span
    fill.color.lerpColors(a.sky, b.sky, t)
    fill.groundColor.lerpColors(a.earth, b.earth, t)
    fill.intensity = lerp(a.fill, b.fill, t)
    sun.color.lerpColors(a.light, b.light, t)
    sun.intensity = lerp(a.direct, b.direct, t)
    sun.position.lerpVectors(a.direction, b.direction, t).setLength(span)
    return lerp(a.lamp, b.lamp, t)
  }

  set(preset)
  scene.add(group, fill)
  scene.fog = fog
  if (useSky) scene.background = fog.color

  function dispose() {
    if (disposed) return
    disposed = true
    group.removeFromParent()
    fill.removeFromParent()
    if (scene.fog === fog) scene.fog = previousFog
    if (useSky && scene.background === fog.color) scene.background = previousBackground
    sun.dispose()
    fill.dispose()
  }
  return { group, sun, fill, set, dispose }
}

// A shared gust signal in [-1, 1]. Sample with world anchors and simulation time.
export function breeze(seconds, x = 0, z = 0) {
  return 0.7 * Math.sin(seconds * 1.35 - x * 0.24 - z * 0.13)
       + 0.3 * Math.sin(seconds * 2.65 - x * 0.38 - z * 0.26)
}

// A close-up hanging cloth strip. Each edge in the hanging direction keeps its length.
// Local XY plane, top centre at (0,0,0), bending toward local Z. Caller owns geometry.
export function createHangingBanner(THREE, { width = 0.55, height = 1.4, x = 0, z = 0 } = {}) {
  if (![width, height, x, z].every(Number.isFinite) || width <= 0 || height <= 0) {
    throw new TypeError('Use positive dimensions and a finite XZ anchor.')
  }
  const rows = 12
  const step = height / rows
  const geometry = new THREE.PlaneGeometry(width, height, 1, rows)
  const position = geometry.getAttribute('position')
  position.setUsage(THREE.DynamicDrawUsage)
  // A fixed conservative envelope covers every bend, including raycast broad-phase tests.
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.hypot(width / 2, height))
  const reach = height * Math.sin(0.33)
  geometry.boundingBox = new THREE.Box3(
    new THREE.Vector3(-width / 2, -height, -reach),
    new THREE.Vector3(width / 2, 0, reach),
  )

  function update(seconds) {
    if (!Number.isFinite(seconds)) throw new TypeError('Expected simulation time in seconds.')
    let y = 0
    let offset = 0
    for (let i = 0; i <= rows; i++) {
      if (i > 0) {
        const s = i / rows
        const angle = (0.09 + 0.24 * s) * breeze(seconds - s * 0.48, x, z)
        y -= step * Math.cos(angle)
        offset += step * Math.sin(angle)
      }
      position.setXYZ(2 * i, -width / 2, y, offset)
      position.setXYZ(2 * i + 1, width / 2, y, offset)
    }
    position.needsUpdate = true
    geometry.computeVertexNormals()
  }
  update(0)
  return { geometry, update }
}
