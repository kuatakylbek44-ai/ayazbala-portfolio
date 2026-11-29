import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, CatmullRomCurve3, Color, ExtrudeGeometry, Matrix4, Quaternion, Shape, SRGBColorSpace, TubeGeometry, Vector3 } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Group, InstancedMesh, MeshBasicMaterial, Texture } from 'three'
import { Character } from './Character'
import { createSurfaceTextures } from './workspaceTextures'

type Point = [number, number, number]
const black = '#20242a'
const silver = '#aab0b5'

// Procedural surfaces and the owner's equipment labels need no external downloads.
function makeTexture(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = width; canvas.height = height
  draw(canvas.getContext('2d')!)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

function useWorkspaceTextures() {
  const textures = useMemo(() => {
    const surfaces = createSurfaceTextures()
    const wallpaper = makeTexture(768, 768, ctx => {
      ctx.fillStyle = '#02050c'; ctx.fillRect(0, 0, 768, 768)
      const haze = ctx.createRadialGradient(395, 385, 5, 384, 410, 300)
      haze.addColorStop(0, '#0c4380'); haze.addColorStop(.5, '#06172f'); haze.addColorStop(1, '#02050c')
      ctx.fillStyle = haze; ctx.fillRect(0, 0, 768, 768)
      // An original blue crowned silhouette, echoing the mood of the photographed screens.
      const robe = ctx.createLinearGradient(250, 350, 530, 650)
      robe.addColorStop(0, '#071c37'); robe.addColorStop(.35, '#1675bc'); robe.addColorStop(.6, '#051b37'); robe.addColorStop(1, '#061225')
      ctx.fillStyle = robe
      ctx.beginPath(); ctx.moveTo(260, 686); ctx.bezierCurveTo(275, 510, 272, 429, 342, 398); ctx.lineTo(422, 398); ctx.bezierCurveTo(502, 422, 507, 576, 533, 686); ctx.closePath(); ctx.fill()
      ctx.fillStyle = '#0e3b62'; ctx.beginPath(); ctx.ellipse(382, 349, 50, 64, -.12, 0, Math.PI * 2); ctx.fill()
      ctx.shadowColor = '#2d9af6'; ctx.shadowBlur = 20
      ctx.strokeStyle = '#59b2ee'; ctx.lineWidth = 3
      ctx.beginPath(); ctx.moveTo(329, 301); ctx.lineTo(322, 263); ctx.lineTo(345, 282); ctx.lineTo(357, 244); ctx.lineTo(377, 277); ctx.lineTo(393, 236); ctx.lineTo(409, 275); ctx.lineTo(435, 248); ctx.lineTo(430, 301); ctx.closePath(); ctx.stroke()
      ctx.shadowBlur = 9; ctx.strokeStyle = '#397dc3'; ctx.lineWidth = 8; ctx.lineCap = 'round'
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(325 + i * 13, 445); ctx.bezierCurveTo(341 + i * 9, 393, 337 + i * 10, 363, 355 + i * 8, 345); ctx.stroke()
        ctx.beginPath(); ctx.moveTo(451 - i * 12, 447); ctx.bezierCurveTo(423 - i * 8, 397, 418 - i * 8, 373, 402 - i * 8, 358); ctx.stroke()
      }
      ctx.shadowBlur = 0; ctx.strokeStyle = '#2866a1'; ctx.lineWidth = 2
      for (let i = 0; i < 9; i++) {
        ctx.beginPath(); ctx.moveTo(320 + i * 16, 470); ctx.quadraticCurveTo(300 + i * 24, 552, 286 + i * 29, 685); ctx.stroke()
      }
      // A quiet task bar gives the screens scale without introducing unreadable UI.
      ctx.fillStyle = 'rgba(3,8,17,.8)'; ctx.fillRect(0, 737, 768, 31)
      ;['#55b6e9', '#a6b6d4', '#7a9de3', '#9d8fd2', '#729ea0'].forEach((color, index) => {
        ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(320 + index * 26, 746, 12, 12, 3); ctx.fill()
      })
    })
    const rgb = makeTexture(512, 16, ctx => {
      const glow = ctx.createLinearGradient(0, 0, 512, 0)
      ;['#5effa0', '#20ddff', '#5476ff', '#cf44ff', '#ff497b', '#ffd277', '#5effa0'].forEach((color, index) => glow.addColorStop(index / 6, color))
      ctx.fillStyle = glow; ctx.fillRect(0, 0, 512, 16)
    })
    const labels = Object.fromEntries(['USH TANBA', 'SOTSU', 'Lenovo LOQ', 'FIFINE'].map(label => [label, makeTexture(512, 64, ctx => {
      ctx.clearRect(0, 0, 512, 64); ctx.fillStyle = '#deddda'; ctx.font = '500 39px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(label, 256, 47)
    })])) as Record<string, Texture>
    const mat = makeTexture(512, 256, ctx => {
      ctx.fillStyle = '#692b36'; ctx.fillRect(0, 0, 512, 256)
      ctx.strokeStyle = '#3d222b'; ctx.lineWidth = 46; ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(90, 193); ctx.bezierCurveTo(400, 280, 490, 77, 280, 53); ctx.bezierCurveTo(90, 31, 65, 180, 413, 183); ctx.stroke()
      ctx.strokeStyle = '#a5636b'; ctx.lineWidth = 1; ctx.setLineDash([2, 3]); ctx.strokeRect(5, 5, 502, 246)
    })
    return { ...surfaces, wallpaper, rgb, labels, mat }
  }, [])
  useEffect(() => () => { [textures.wood, textures.woodRoughness, textures.fabric, textures.grille, textures.wallpaper, textures.rgb, textures.mat, ...Object.values(textures.labels)].forEach(texture => texture.dispose()) }, [textures])
  return textures
}

function Part({ at = [0, 0, 0], size, color = black, metal = 0, radius = .015, roughness, shadow = true, ...props }: {
  at?: Point; size: Point; color?: string; metal?: number; radius?: number; roughness?: number; shadow?: boolean; rotation?: Point; name?: string
}) {
  return <RoundedBox position={at} args={size} radius={Math.min(radius, ...size.map(value => value / 2))} smoothness={2} castShadow={shadow} receiveShadow {...props}>
    <meshStandardMaterial color={color} roughness={roughness ?? (metal ? .32 : .56)} metalness={metal} />
  </RoundedBox>
}

function Rod({ from, to, radius = .025, color = black }: { from: Point; to: Point; radius?: number; color?: string }) {
  const start = new Vector3(...from), direction = new Vector3(...to).sub(start)
  const orientation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.clone().normalize())
  return <mesh position={start.add(direction.clone().multiplyScalar(.5))} quaternion={orientation} castShadow>
    <cylinderGeometry args={[radius, radius, direction.length(), 12]} /><meshStandardMaterial color={color} metalness={.65} roughness={.32} />
  </mesh>
}

function Cable({ points, color = '#24242a', radius = .009 }: { points: Point[]; color?: string; radius?: number }) {
  const geometry = useMemo(() => new TubeGeometry(new CatmullRomCurve3(points.map(point => new Vector3(...point))), 28, radius, 5, false), [points, radius])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry}><meshStandardMaterial color={color} roughness={.9} /></mesh>
}

function Label({ texture, at, width, rotation = [0, 0, 0] }: { texture: Texture; at: Point; width: number; rotation?: Point }) {
  return <mesh position={at} rotation={rotation}><planeGeometry args={[width, width / 8]} /><meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} /></mesh>
}

function Keys({ laptop = false }: { laptop?: boolean }) {
  const ref = useRef<InstancedMesh>(null)
  const keycaps = useMemo(() => {
    const columns = laptop ? 14 : 15
    const pitch = laptop ? .063 : .066
    const depth = laptop ? .05 : .066
    const keys: { x: number; z: number; width: number; color: string }[] = []
    for (let row = 0; row < 4; row++) {
      for (let column = 0; column < columns; column++) {
        keys.push({ x: (column - (columns - 1) / 2) * pitch, z: (row - 2) * depth, width: 1,
          color: laptop ? '#262b32' : column === 0 || column === columns - 1 ? '#afbdc9' : '#e7e5df' })
      }
    }
    // A real spacebar and modifier row keep the keyboard from reading as a grid of cubes.
    ;[-6, -4.8, -3.6, 3.6, 4.8, 6].forEach(column => keys.push({ x: column * pitch, z: 2 * depth, width: 1.12, color: laptop ? '#262b32' : '#b3bdc6' }))
    keys.push({ x: 0, z: 2 * depth, width: 5.5, color: laptop ? '#30353b' : '#e4e1d9' })
    return keys
  }, [laptop])
  const geometry = useMemo(() => new RoundedBoxGeometry(laptop ? .054 : .056, laptop ? .012 : .031, laptop ? .039 : .054, 1, laptop ? .002 : .004), [laptop])
  useEffect(() => () => geometry.dispose(), [geometry])
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const matrix = new Matrix4()
    keycaps.forEach((key, index) => {
      matrix.makeScale(key.width, 1, 1).setPosition(key.x, 0, key.z)
      mesh.setMatrixAt(index, matrix)
      mesh.setColorAt(index, new Color(key.color))
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [keycaps])
  return <instancedMesh ref={ref} args={[geometry, undefined, keycaps.length]} receiveShadow>
    <meshStandardMaterial roughness={.42} metalness={.05} />
  </instancedMesh>
}

function Display({ width, height, texture, label }: { width: number; height: number; texture: Texture; label?: Texture }) {
  return <group>
    <Part size={[width, height, .065]} radius={.018} color="#12171d" metal={.32} roughness={.29} />
    <Part at={[0, 0, -.038]} size={[width * .84, height * .77, .035]} radius={.016} color="#242a32" metal={.18} shadow={false} />
    <mesh position={[0, .012, .035]}>
      <planeGeometry args={[width - .055, height - .068]} />
      <meshPhysicalMaterial map={texture} emissiveMap={texture} emissive="#c7ddff" emissiveIntensity={.42} color="#d3dbe8" roughness={.18} metalness={.08} clearcoat={1} clearcoatRoughness={.12} envMapIntensity={.35} />
    </mesh>
    <mesh position={[width / 2 - .035, -height / 2 + .017, .035]}><circleGeometry args={[.0035, 8]} /><meshBasicMaterial color="#a0d4e0" toneMapped={false} /></mesh>
    {label && <Label texture={label} at={[0, -height / 2 + .023, .039]} width={.22} />}
  </group>
}

function Laptop({ wallpaper, label, grille }: { wallpaper: Texture; label: Texture; grille: Texture }) {
  return <group name="Lenovo-LOQ" position={[-.55, 2.01, -.17]}>
    <Part size={[1.13, .055, .78]} color="#7a848e" metal={.55} roughness={.29} radius={.021} />
    <Part at={[0, .029, -.05]} size={[.97, .006, .295]} color="#343b43" radius={.003} shadow={false} />
    <group position={[0, .037, -.05]}><Keys laptop /></group>
    <Part at={[0, .031, .26]} size={[.33, .004, .17]} color="#626d78" metal={.3} radius={.004} shadow={false} />
    <Part at={[0, .034, .26]} size={[.316, .002, .156]} color="#929ba3" metal={.4} radius={.004} shadow={false} />
    <mesh position={[0, .029, -.275]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[.86, .04]} /><meshStandardMaterial map={grille} color="#626970" roughness={.7} /></mesh>
    <group position={[0, .46, -.36]} rotation={[-.12, 0, 0]}>
      <Display width={1.12} height={.8} texture={wallpaper} />
      <Label texture={label} at={[0, -.365, .039]} width={.34} />
      <Label texture={label} at={[.24, .24, -.039]} width={.4} rotation={[0, Math.PI, 0]} />
    </group>
    <mesh position={[0, .034, -.36]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.018, .018, 1.03, 12]} /><meshStandardMaterial color="#abb4bb" metalness={.65} roughness={.27} /></mesh>
    {[-.22, -.08].map(z => <Part key={z} at={[.568, 0, z]} size={[.003, .016, .065]} color="#111820" radius={.001} shadow={false} />)}
  </group>
}

function Fan({ at, rgb, animated }: { at: Point; rgb: Texture; animated: boolean }) {
  const rotor = useRef<Group>(null)
  const halo = useRef<Group>(null)
  const blades = useRef<InstancedMesh>(null)
  const geometry = useMemo(() => {
    const blade = new Shape()
    blade.moveTo(.038, -.021); blade.bezierCurveTo(.095, -.056, .172, -.047, .185, .01)
    blade.quadraticCurveTo(.125, .065, .062, .041); blade.lineTo(.038, -.021)
    return new ExtrudeGeometry(blade, { depth: .007, bevelEnabled: false, curveSegments: 5, steps: 1 })
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  useLayoutEffect(() => {
    if (!blades.current) return
    const matrix = new Matrix4()
    for (let i = 0; i < 7; i++) blades.current.setMatrixAt(i, matrix.makeRotationZ(i * Math.PI * 2 / 7))
    blades.current.instanceMatrix.needsUpdate = true
  }, [])
  useFrame((_, delta) => {
    if (!animated) return
    if (rotor.current) rotor.current.rotation.z -= Math.min(delta, .05) * 2.6
    if (halo.current) halo.current.rotation.z += Math.min(delta, .05) * .22
  })
  return <group position={at} scale={.84}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.214, .214, .025, 32]} /><meshStandardMaterial color="#080a10" /></mesh>
    <group position={[0, 0, .017]}>
      <group ref={halo}><mesh><torusGeometry args={[.195, .011, 8, 48]} /><meshBasicMaterial map={rgb} color="#adbac9" toneMapped={false} /></mesh></group>
      <group ref={rotor} position={[0, 0, -.009]}><instancedMesh ref={blades} args={[geometry, undefined, 7]}><meshStandardMaterial color="#323b46" metalness={.35} roughness={.33} /></instancedMesh></group>
      <mesh position={[0, 0, .005]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.046, .049, .018, 20]} /><meshStandardMaterial color="#303945" metalness={.5} roughness={.3} /></mesh>
    </group>
  </group>
}

function Computer({ rgb, animated }: { rgb: Texture; animated: boolean }) {
  return <group name="unbranded-RGB-computer" position={[1.6, .66, .04]}>
    <Part at={[-.273, 0, 0]} size={[.035, 1.22, .93]} radius={.012} metal={.55} />
    <Part at={[0, 0, -.445]} size={[.58, 1.22, .035]} radius={.012} metal={.55} />
    {[-.59, .59].map(y => <Part key={y} at={[0, y, 0]} size={[.58, .04, .93]} radius={.012} metal={.55} />)}
    <Part at={[0, 0, .452]} size={[.58, 1.18, .035]} color="#0f151d" radius={.014} metal={.35} />
    {[-.37, .0, .37].map(y => <Fan key={y} at={[0, y, .49]} rgb={rgb} animated={animated} />)}
    <Part at={[-.22, .08, -.045]} size={[.018, .86, .68]} color="#151c24" metal={.25} shadow={false} />
    <Part at={[0, -.26, -.02]} size={[.42, .11, .62]} color="#303945" metal={.7} roughness={.27} shadow={false} />
    <Part at={[0, -.47, 0]} size={[.49, .19, .79]} color="#181e27" metal={.3} shadow={false} />
    <mesh position={[.222, -.233, -.02]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[.5, .013]} /><meshBasicMaterial color="#8cb7d6" toneMapped={false} /></mesh>
    <mesh position={[.01, .23, -.16]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[.12, .012, 6, 32]} /><meshBasicMaterial map={rgb} color="#acb4c4" /></mesh>
    <mesh position={[.294, 0, -.015]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[.855, 1.125]} /><meshPhysicalMaterial color="#76889b" transparent opacity={.22} roughness={.12} metalness={.1} clearcoat={1} envMapIntensity={.6} depthWrite={false} /></mesh>
    {[-.525, .525].map(y => <Part key={y} at={[.297, y, -.015]} size={[.009, .014, .84]} color="#39434f" metal={.7} shadow={false} />)}
    <mesh position={[.16, .617, .3]}><sphereGeometry args={[.012, 8, 6]} /><meshBasicMaterial color="#9bddff" /></mesh>
    {[-.2, .2].map(x => <Part key={x} at={[x, -.637, .28]} size={[.07, .055, .48]} />)}
  </group>
}

function Chair({ fabric }: { fabric: Texture }) {
  return <group name="unbranded-chair" position={[-1.65, 0, 1.16]} rotation={[0, Math.PI - .2, 0]}>
    <Part at={[0, .75, 0]} size={[.94, .06, .84]} color="#2c302d" metal={.3} radius={.025} />
    <RoundedBox position={[0, .845, 0]} args={[.99, .15, .91]} radius={.07} smoothness={3} castShadow receiveShadow><meshStandardMaterial map={fabric} bumpMap={fabric} bumpScale={.0015} roughness={.94} /></RoundedBox>
    <RoundedBox position={[0, 1.25, -.44]} rotation={[-.08, 0, 0]} args={[.95, .83, .145]} radius={.066} smoothness={3} castShadow receiveShadow><meshStandardMaterial map={fabric} bumpMap={fabric} bumpScale={.0015} roughness={.94} /></RoundedBox>
    <Cable points={[[-.37, .91, -.496], [-.4, 1.21, -.518], [-.37, 1.58, -.55], [0, 1.61, -.552], [.37, 1.58, -.55], [.4, 1.21, -.518], [.37, .91, -.496]]} color="#777c72" radius={.003} />
    {[-.41, .41].map(x => <group key={x}>
      <Rod from={[x, .83, .33]} to={[x, .08, .4]} radius={.033} color="#9d9da0" />
      <Rod from={[x, .84, -.36]} to={[x, .08, -.45]} radius={.033} color="#9d9da0" />
      <Rod from={[x, .83, -.36]} to={[x, 1.57, -.43]} radius={.026} color="#9d9da0" />
    </group>)}
  </group>
}

function DeskTop({ texture, roughness }: { texture: Texture; roughness: Texture }) {
  const geometry = useMemo(() => {
    const shape = new Shape()
    shape.moveTo(-2.22, -.86); shape.lineTo(2.22, -.86); shape.quadraticCurveTo(2.3, -.86, 2.3, -.78)
    shape.lineTo(2.3, .84); shape.quadraticCurveTo(2.3, .92, 2.22, .92)
    shape.lineTo(.83, .92); shape.quadraticCurveTo(.73, .92, .65, .82)
    shape.lineTo(.45, .65); shape.quadraticCurveTo(.39, .6, .27, .6)
    shape.lineTo(-.65, .6); shape.quadraticCurveTo(-.77, .6, -.86, .66)
    shape.lineTo(-1.22, .87); shape.quadraticCurveTo(-1.3, .92, -1.42, .92)
    shape.lineTo(-2.22, .92); shape.quadraticCurveTo(-2.3, .92, -2.3, .84)
    shape.lineTo(-2.3, -.78); shape.quadraticCurveTo(-2.3, -.86, -2.22, -.86)
    const result = new ExtrudeGeometry(shape, { depth: .085, bevelEnabled: true, bevelSize: .015, bevelThickness: .012, bevelSegments: 2, steps: 1, curveSegments: 8 })
    const uv = result.getAttribute('uv'), pos = result.getAttribute('position')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 2.3) / 4.6, (pos.getY(i) + .86) / 1.78)
    uv.needsUpdate = true
    return result
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  // Local shape Y is the front/back axis; extrusion points down from the top surface.
  return <mesh name="USH-TANBA-desk" geometry={geometry} rotation={[Math.PI / 2, 0, 0]} position={[0, 1.75, 0]} castShadow receiveShadow>
    <meshPhysicalMaterial attach="material-0" map={texture} roughnessMap={roughness} roughness={.73} bumpMap={roughness} bumpScale={.003} clearcoat={.23} clearcoatRoughness={.42} />
    <meshStandardMaterial attach="material-1" color="#634731" roughness={.4} />
  </mesh>
}

function Microphone({ grille, label }: { grille: Texture; label: Texture }) {
  return <group name="FIFINE-microphone-on-boom">
    <Part at={[2.12, 1.725, .65]} size={[.16, .12, .13]} radius={.016} metal={.5} />
    <Rod from={[2.12, 1.77, .65]} to={[2.12, 1.93, .65]} radius={.033} />
    {[-.023, .023].map(offset => <group key={offset}>
      <Rod from={[2.12 + offset, 1.87, .65]} to={[2.03 + offset, 2.43, .66]} radius={.012} />
      <Rod from={[2.03 + offset, 2.43, .66]} to={[1.36 + offset, 2.29, .72]} radius={.012} />
    </group>)}
    {[[2.12, 1.89, .65], [2.03, 2.43, .66], [1.36, 2.29, .72]].map((point, index) => <mesh key={index} position={point as Point} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[.035, .035, .065, 16]} /><meshStandardMaterial color="#39414b" metalness={.65} roughness={.3} />
    </mesh>)}
    <Rod from={[1.36, 2.29, .72]} to={[1.375, 2.334, .75]} radius={.018} />
    <Cable points={[[2.12, 1.69, .67], [2.16, 2.02, .68], [2.07, 2.46, .69], [1.64, 2.4, .75], [1.33, 2.28, .77], [1.27, 2.03, .78]]} radius={.006} />
    <group position={[1.32, 2.12, .75]} rotation={[0, -.2, -.25]}>
      <Rod from={[-.117, .05, 0]} to={[-.117, .22, 0]} radius={.012} />
      <Rod from={[.117, .05, 0]} to={[.117, .22, 0]} radius={.012} />
      <Rod from={[-.117, .22, 0]} to={[.117, .22, 0]} radius={.012} />
      <mesh position={[0, -.045, 0]} castShadow><cylinderGeometry args={[.081, .073, .19, 24]} /><meshStandardMaterial color="#222832" roughness={.38} metalness={.45} /></mesh>
      <mesh position={[0, .105, 0]} castShadow><cylinderGeometry args={[.079, .081, .115, 24]} /><meshStandardMaterial map={grille} bumpMap={grille} bumpScale={.0012} color="#b3bdc8" metalness={.65} roughness={.5} /></mesh>
      <mesh position={[0, .162, 0]} scale={[1, .42, 1]}><sphereGeometry args={[.079, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial map={grille} color="#b3bdc8" metalness={.65} roughness={.5} /></mesh>
      <mesh position={[0, .047, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.081, .004, 6, 24]} /><meshStandardMaterial color="#697580" metalness={.75} roughness={.3} /></mesh>
      <Label texture={label} at={[0, -.044, .079]} width={.125} />
      <mesh position={[0, -.092, .076]}><circleGeometry args={[.004, 8]} /><meshBasicMaterial color="#8bb9c7" toneMapped={false} /></mesh>
    </group>
  </group>
}

function Lamp() {
  return <group name="overhead-light-bar">
    {[-2.01, 2.01].map(x => <group key={x}>
      <Part at={[x, 1.79, -.64]} size={[.18, .12, .13]} />
      <Rod from={[x, 1.83, -.64]} to={[x * 1.05, 2.6, -.64]} />
      <Rod from={[x * 1.05, 2.6, -.64]} to={[x * .81, 3.49, -.64]} />
      <Rod from={[x * 1.1, 2.6, -.64]} to={[x * .87, 3.47, -.64]} radius={.013} />
      <mesh position={[x * 1.05, 2.6, -.64]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.06, .06, .08, 12]} /><meshStandardMaterial color="#282a2d" /></mesh>
    </group>)}
    <Part at={[0, 3.48, -.64]} size={[3.36, .075, .075]} />
    <mesh position={[0, 3.448, -.622]}><boxGeometry args={[3.18, .009, .042]} /><meshStandardMaterial color="#fff2d6" emissive="#ffe3ba" emissiveIntensity={2} toneMapped={false} /></mesh>
    <pointLight position={[0, 3.22, -.24]} intensity={1.5} distance={4} color="#ffe5c5" />
    <Part at={[1.66, 3.11, -.63]} size={[.06, .66, .012]} color="#4b6244" radius={.005} />
    <group position={[.08, 3.6, -.62]} rotation={[0, -.25, .06]}>
      <mesh scale={[.24, .13, .11]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#8c7855" roughness={1} /></mesh>
      <mesh position={[-.19, .08, .025]} scale={[.11, .13, .1]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#958060" roughness={1} /></mesh>
      {[-.22, -.13].map(x => <mesh key={x} position={[x, .027, .099]} scale={[.055, .105, .028]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#514532" /></mesh>)}
      {[-.12, .18].map(x => <mesh key={x} position={[x, -.11, .07]} scale={[.055, .09, .048]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#958060" /></mesh>)}
      <mesh position={[-.215, .083, .12]}><sphereGeometry args={[.018, 8, 6]} /><meshStandardMaterial color="#201c16" /></mesh>
    </group>
  </group>
}

export function Workspace({ animated, reducedMotion, mobile = false }: { animated: boolean; reducedMotion: boolean; mobile?: boolean }) {
  const { wood, woodRoughness, fabric, grille, wallpaper, rgb, labels, mat } = useWorkspaceTextures()
  const glow = useRef<MeshBasicMaterial>(null)
  const elapsed = useRef(0)
  const { invalidate } = useThree()
  useEffect(() => {
    invalidate()
    if (!animated) return
    // Small idle effects need fewer redraws than direct dragging on a phone.
    const timer = window.setInterval(() => invalidate(), mobile ? 50 : 1000 / 30)
    return () => window.clearInterval(timer)
  }, [animated, mobile, invalidate])
  useFrame((_, delta) => {
    if (!animated) return
    elapsed.current += Math.min(delta, .05)
    if (glow.current) glow.current.color.setHSL(.54 + Math.sin(elapsed.current * .32) * .13, .6, .67)
  })
  return <group name="photo-inspired-workspace" position={[-.3, -1.65, 0]}>
    <group name="graphite-studio-plinth">
      <RoundedBox args={[6.55, .12, 3.7]} radius={.045} smoothness={3} position={[.45, -.08, .15]} receiveShadow><meshStandardMaterial color="#343941" roughness={.78} metalness={.08} /></RoundedBox>
      <Part at={[.45, -.148, .15]} size={[6.43, .035, 3.58]} radius={.017} color="#151b23" metal={.32} shadow={false} />
    </group>
    <DeskTop texture={wood} roughness={woodRoughness} />
    <Label texture={labels['USH TANBA']} at={[1.49, 1.685, .943]} width={.6} />
    {[-2.06, 2.06].map(x => <group key={x}>
      {[-.65, .7].map(z => <Part key={z} at={[x, .83, z]} size={[.075, 1.63, .075]} metal={.4} />)}
      <Part at={[x, .06, .025]} size={[.11, .07, 1.57]} metal={.4} />
      <Part at={[x, 1.59, .025]} size={[.1, .08, 1.55]} metal={.4} />
    </group>)}
    <Part at={[0, 1.54, -.64]} size={[4.18, .08, .07]} metal={.4} />
    <Part at={[-1.03, 1.97, -.18]} size={[2.43, .058, .92]} radius={.018} />
    <mesh position={[-1.03, 1.944, .255]}><boxGeometry args={[2.19, .009, .01]} /><meshBasicMaterial color="#e8bd8f" toneMapped={false} /></mesh>
    {[-2.12, .05].map(x => <Part key={x} at={[x, 1.86, -.18]} size={[.033, .22, .84]} rotation={[0, 0, -.16]} />)}
    <group name="SOTSU-portrait-monitor" position={[-1.75, 2.56, -.25]} rotation={[0, .09, -.055]}>
      <Display width={.68} height={1.13} texture={wallpaper} label={labels.SOTSU} />
      <Rod from={[0, -.53, -.025]} to={[.05, -.6, -.21]} radius={.016} />
    </group>
    <Laptop wallpaper={wallpaper} label={labels['Lenovo LOQ']} grille={grille} />
    <group name="unbranded-landscape-monitor" position={[1.14, 2.56, -.48]} rotation={[0, -.08, 0]}>
      <Display width={1.86} height={1.08} texture={wallpaper} />
      <Part at={[0, -.55, .002]} size={[1.82, .035, .072]} color={silver} metal={.65} radius={.005} />
      <Part at={[0, -.69, -.025]} size={[.045, .33, .045]} color={silver} metal={.65} />
      <Rod from={[0, -.82, -.02]} to={[-.46, -.83, .23]} radius={.019} color={silver} />
      <Rod from={[0, -.82, -.02]} to={[.46, -.83, .23]} radius={.019} color={silver} />
      <Part at={[0, .59, .016]} size={[.25, .085, .088]} radius={.038} />
      <mesh position={[.035, .59, .066]}><circleGeometry args={[.019, 16]} /><meshStandardMaterial color="#183d56" metalness={.6} roughness={.17} /></mesh>
      <group name="unbranded-headphones" position={[.98, .17, .02]} rotation={[0, .5, -.15]}>
        <mesh rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[.175, .026, 8, 24, Math.PI]} /><meshStandardMaterial color="#1c1f25" /></mesh>
        {[-.095, .095].map(z => <Part key={z} at={[0, -.15, z]} size={[.12, .2, .08]} radius={.037} />)}
        <mesh position={[.066, -.19, .095]}><boxGeometry args={[.005, .025, .09]} /><meshBasicMaterial color="#64c9e5" /></mesh>
      </group>
    </group>
    <group name="white-keyboard" position={[-.24, 1.803, .37]} rotation={[0, .015, 0]}>
      <Part size={[1.06, .045, .4]} color="#77848e" metal={.65} roughness={.29} />
      <Part at={[0, .025, 0]} size={[1.015, .008, .363]} color="#303943" radius={.004} shadow={false} />
      <mesh position={[0, -.016, .199]}><boxGeometry args={[1.0, .004, .004]} /><meshBasicMaterial ref={glow} color="#89c4d8" toneMapped={false} /></mesh>
      <group position={[0, .036, 0]}><Keys /></group>
    </group>
    <Part at={[1.27, 1.768, .41]} size={[1.59, .008, .69]} color="#28242a" radius={.003} shadow={false} />
    <mesh position={[1.27, 1.772, .41]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.57, .67]} /><meshStandardMaterial map={mat} roughness={.97} /></mesh>
    <group name="white-mouse" position={[1.26, 1.814, .4]} rotation={[0, -.1, 0]}>
      <Part at={[0, -.032, 0]} size={[.155, .016, .25]} color="#454b51" radius={.008} shadow={false} />
      <mesh scale={[.098, .051, .155]} castShadow><sphereGeometry args={[1, 24, 16]} /><meshPhysicalMaterial color="#d8dcdb" roughness={.3} clearcoat={.45} clearcoatRoughness={.27} /></mesh>
      <Part at={[0, .046, -.035]} size={[.018, .009, .045]} color="#303138" radius={.004} />
      <Cable points={[[0, .024, -.133], [0, .041, -.088], [0, .05, -.035], [0, .05, .005]]} color="#8b9396" radius={.0015} />
      <Part at={[-.094, .005, .003]} size={[.005, .009, .045]} color="#8f999e" radius={.002} shadow={false} />
    </group>
    <group name="black-bottle" position={[-2.12, 1.76, .26]}>
      <mesh position={[0, .24, 0]} castShadow><cylinderGeometry args={[.065, .09, .42, 20]} /><meshStandardMaterial color="#121719" metalness={.38} roughness={.32} /></mesh>
      <mesh position={[0, .48, 0]}><cylinderGeometry args={[.052, .038, .1, 16]} /><meshStandardMaterial color="#242a2d" metalness={.6} roughness={.4} /></mesh>
    </group>
    <group name="watch-on-stand" position={[-1.13, 1.8, .47]} rotation={[-.3, 0, 0]}>
      <Part at={[0, 0, 0]} size={[.19, .05, .2]} />
      <mesh position={[0, .13, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[.089, .016, 8, 20]} /><meshStandardMaterial color="#1b1e20" /></mesh>
      <mesh position={[0, .19, .045]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[.06, .06, .023, 20]} /><meshStandardMaterial color="#4e5459" metalness={.8} /></mesh>
      <mesh position={[0, .205, .058]}><circleGeometry args={[.047, 20]} /><meshStandardMaterial color="#060d13" roughness={.2} /></mesh>
    </group>
    <Lamp />
    <Microphone grille={grille} label={labels.FIFINE} />
    <Computer rgb={rgb} animated={animated} />
    <Chair fabric={fabric} />
    <group name="unbranded-floor-heater" position={[-.21, .33, -.31]}>
      <Part size={[.47, .59, .29]} color="#d8d3c3" radius={.045} />
      <mesh position={[0, -.04, .151]}><circleGeometry args={[.171, 24]} /><meshStandardMaterial color="#928d7e" /></mesh>
      {Array.from({ length: 9 }, (_, i) => <Part key={i} at={[-.16 + i * .04, -.04, .157]} size={[.008, .29, .008]} color="#d5cfbd" radius={.003} />)}
      {[0, 1, 2].map(i => <mesh key={i} position={[-.07 + i * .07, .19, .153]}><circleGeometry args={[.015, 8]} /><meshStandardMaterial color="#565349" /></mesh>)}
    </group>
    <Cable points={[[1.17, 2.1, -.51], [1.23, 1.7, -.65], [.87, 1.27, -.66], [1.06, .63, -.63], [1.55, .13, -.25]]} />
    <Cable points={[[.01, 2.03, -.5], [.17, 1.83, -.69], [.61, 1.67, -.75], [.39, .9, -.73], [.9, .39, -.5], [1.57, .24, -.32]]} />
    <Cable points={[[1.8, .28, -.41], [1.06, .06, -.69], [.16, .06, -.77], [-.28, .14, -.48]]} color="#cec8b6" />
    <Character position={[2.87, .015, -.31]} rotation={[0, -.12, 0]} reducedMotion={reducedMotion || !animated} />
  </group>
}
