import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer } from '@react-three/drei'
import { Camera, Maximize2, Minimize2, MoveHorizontal, Pause, Play, RotateCcw } from 'lucide-react'
import { Component, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ACESFilmicToneMapping, Group, PCFShadowMap, PerspectiveCamera, SRGBColorSpace, Vector3 } from 'three'
import { Workspace } from './Workspace'
import { listenToMediaQuery } from '../utils/mediaQuery'

type Props = { reducedMotion: boolean; label: string; language?: 'kk' | 'ru' | 'en'; onStudioView?: () => void }
const sceneCopy = {
  kk: { title: 'Менің жұмыс кеңістігім', drag: 'Сүйреп, айналдырып көріңіз', keys: 'Айналдыру: ← → пернелері', fallback: 'Жұмыс орнымның дайын көрінісі', pause: 'Тоқтату', play: 'Анимация', reset: 'Бастапқы көрініс', portrait: 'Жақыннан', workspace: 'Толық көрініс' },
  ru: { title: 'Моё рабочее пространство', drag: 'Потяните, чтобы осмотреть', keys: 'Поворот: клавиши ← →', fallback: 'Готовый вид рабочего места', pause: 'Пауза', play: 'Анимация', reset: 'Начальный вид', portrait: 'Крупный план', workspace: 'Общий вид' },
  en: { title: 'My creative space', drag: 'Drag to explore the space', keys: 'Rotate with the ← → keys', fallback: 'Workspace preview', pause: 'Pause', play: 'Animate', reset: 'Reset view', portrait: 'Close-up', workspace: 'Full view' },
}

function HorizontalRotation({ reducedMotion, portrait, children }: { reducedMotion: boolean; portrait: boolean; children: ReactNode }) {
  const rig = useRef<Group>(null)
  const angle = useRef(0)
  const { gl, invalidate } = useThree()
  useLayoutEffect(() => {
    angle.current = 0
    if (rig.current) rig.current.rotation.y = 0
    invalidate()
  }, [portrait, invalidate])
  useEffect(() => {
    const canvas = gl.domElement
    const shell = canvas.closest('.scene-shell') as HTMLElement
    let gesture: { id: number; x: number; y: number; start: number; horizontal: boolean } | null = null
    const start = (event: PointerEvent) => {
      if (!event.isPrimary || event.button !== 0) return
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, start: angle.current, horizontal: false }
    }
    const move = (event: PointerEvent) => {
      if (!gesture || event.pointerId !== gesture.id) return
      if (event.pointerType === 'mouse' && event.buttons !== 1) { end(); return }
      const dx = event.clientX - gesture.x
      const dy = event.clientY - gesture.y
      if (!gesture.horizontal) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 6) return
        if (event.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) { gesture = null; return }
        gesture.horizontal = true
        canvas.setPointerCapture(event.pointerId)
        canvas.classList.add('is-dragging')
      }
      angle.current = gesture.start + dx / canvas.clientWidth * Math.PI * 2
      invalidate()
    }
    const end = () => {
      if (gesture && canvas.hasPointerCapture(gesture.id)) canvas.releasePointerCapture(gesture.id)
      gesture = null
      canvas.classList.remove('is-dragging')
    }
    const key = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('button')) return
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      angle.current += event.key === 'ArrowLeft' ? -Math.PI / 8 : Math.PI / 8
      invalidate()
    }
    // Capture horizontal gestures only; native vertical scrolling stays available.
    canvas.addEventListener('pointerdown', start)
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerup', end)
    canvas.addEventListener('pointercancel', end)
    canvas.addEventListener('lostpointercapture', end)
    const reset = () => { angle.current = 0; invalidate() }
    shell.addEventListener('scene-reset', reset)
    shell.addEventListener('keydown', key)
    return () => {
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', end)
      canvas.removeEventListener('pointercancel', end)
      canvas.removeEventListener('lostpointercapture', end)
      shell.removeEventListener('keydown', key)
      shell.removeEventListener('scene-reset', reset)
    }
  }, [gl, invalidate])
  useFrame((_, delta) => {
    if (!rig.current) return
    const remaining = angle.current - rig.current.rotation.y
    rig.current.rotation.y = reducedMotion || Math.abs(remaining) < 0.001
      ? angle.current
      : rig.current.rotation.y + remaining * (1 - Math.exp(-12 * Math.min(delta, 0.1)))
    if (Math.abs(angle.current - rig.current.rotation.y) > 0.001) invalidate()
  })
  // In close-up mode the portrait turns around its own center rather than orbiting out of frame.
  return <group ref={rig} name="horizontal-workspace-rig" position={portrait ? [2.57, 0, -.31] : [0, 0, 0]}>
    <group position={portrait ? [-2.57, 0, .31] : [0, 0, 0]}>{children}</group>
  </group>
}

function SceneFallback({ label, description }: { label: string; description: string }) {
  return <div className="scene-fallback" role="img" aria-label={`${label}. ${description}`}>
    <img className="scene-fallback-portrait" src={`${import.meta.env.BASE_URL}images/workspace-studio.webp`} alt="" width={1448} height={1086} />

    <p>{label}</p><small>{description}</small>
  </div>
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2')
    if (!context) return false
    context.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch { return false }
}

function WorkspaceCamera({ portrait, reducedMotion }: { portrait: boolean; reducedMotion: boolean }) {
  const { camera, size, invalidate } = useThree()
  const destination = useRef(new Vector3())
  const target = useRef(new Vector3())
  const currentTarget = useRef(new Vector3())
  const initialized = useRef(false)
  useLayoutEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return
    const aspect = size.width / size.height
    if (portrait) {
      const distance = aspect < 1 ? 4.1 / Math.max(aspect, .72) : 4.1
      destination.current.set(2.57 + distance * .1, .91 + distance * .065, -.31 + distance)
      target.current.set(2.57, .91, -.31)
    } else {
      const distance = aspect < 1 ? 11.8 / Math.max(aspect, .68) : 11.3
      destination.current.set(distance * .29, .05 + distance * .255, distance * .925)
      target.current.set(.15, .05, 0)
    }
    if (!initialized.current || reducedMotion) {
      camera.position.copy(destination.current)
      currentTarget.current.copy(target.current)
      camera.lookAt(currentTarget.current)
      initialized.current = true
    }
    camera.updateProjectionMatrix()
    invalidate()
  }, [camera, size.width, size.height, portrait, reducedMotion, invalidate])
  useFrame((_, delta) => {
    if (camera.position.distanceToSquared(destination.current) < .000001 && currentTarget.current.distanceToSquared(target.current) < .000001) return
    const amount = reducedMotion ? 1 : 1 - Math.exp(-8 * Math.min(delta, .1))
    camera.position.lerp(destination.current, amount)
    currentTarget.current.lerp(target.current, amount)
    camera.lookAt(currentTarget.current)
    invalidate()
  })
  return null
}

function StudioLighting({ mobile }: { mobile: boolean }) {
  return <>
    {/* Local softboxes provide reflections without downloading an HDR environment. */}
    <Environment resolution={mobile ? 64 : 128} frames={1} environmentIntensity={.65}>
      <Lightformer position={[-4, 5, 4]} target={[0, 0, 0]} scale={[5, 5, 1]} intensity={3} color="#fff2e2" />
      <Lightformer position={[4, 3, -3]} target={[0, 0, 0]} scale={[2, 5, 1]} intensity={2.4} color="#b9d4ff" />
      <Lightformer position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[6, 3, 1]} intensity={1.8} color="#f3f5ff" />
      <Lightformer position={[1, 1, 6]} target={[0, 0, 0]} scale={[4, 2, 1]} intensity={.6} color="#e5eeff" />
    </Environment>
    <hemisphereLight args={['#dce7f9', '#25222c', .55]} />
    <directionalLight position={[-3.5, 6, 4.5]} intensity={2.7} color="#fff0dc" castShadow
      shadow-mapSize={[mobile ? 1024 : 2048, mobile ? 1024 : 2048]} shadow-radius={3}
      shadow-normalBias={.012} shadow-bias={-.0001} shadow-camera-near={.5} shadow-camera-far={18}
      shadow-camera-left={-4.5} shadow-camera-right={4.5} shadow-camera-top={4.5} shadow-camera-bottom={-4.5} />
    <directionalLight position={[4, 3, -3]} intensity={1.8} color="#a9c9ff" />
    <directionalLight position={[3, 1, 5]} intensity={.55} color="#e7edff" />
    <pointLight position={[-.2, 1.5, -.5]} intensity={1.5} distance={4} decay={2} color="#ffdfb5" />
  </>
}

export function HeroScene({ reducedMotion, label, language = 'kk', onStudioView }: Props) {
  const shellRef = useRef<HTMLDivElement>(null)
  const [paused, setPaused] = useState(false)
  const [portrait, setPortrait] = useState(false)
  const [visible, setVisible] = useState(true)
  const [foreground, setForeground] = useState(!document.hidden)
  const [available, setAvailable] = useState(supportsWebGL)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 600px)').matches)
  const contextCleanup = useRef<(() => void) | null>(null)
  const copy = sceneCopy[language]
  useEffect(() => {
    if (!onStudioView) return
    const target = available ? shellRef.current : shellRef.current?.querySelector<HTMLButtonElement>('.scene-studio-return')
    target?.focus({ preventScroll: true })
  }, [available, onStudioView])
  useEffect(() => {
    const query = window.matchMedia('(max-width: 600px)')
    const update = () => setMobile(query.matches)
    const stopListener = listenToMediaQuery(query, update)
    return () => { stopListener(); contextCleanup.current?.() }
  }, [])
  useEffect(() => {
    const shell = shellRef.current
    const observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '80px' })
    if (shell) observer?.observe(shell)
    const visibility = () => setForeground(!document.hidden)
    document.addEventListener('visibilitychange', visibility)
    return () => { observer?.disconnect(); document.removeEventListener('visibilitychange', visibility) }
  }, [])
  const animated = !reducedMotion && !paused && visible && foreground
  const fallback = <SceneFallback label={label} description={copy.fallback} />
  return <div ref={shellRef} className="scene-shell" role="group" aria-label={`${label}. ${copy.drag}. ${copy.keys}`} tabIndex={available ? 0 : undefined} aria-keyshortcuts="ArrowLeft ArrowRight">
    {!available ? fallback : <SceneBoundary fallback={fallback}>
      <Canvas style={{ touchAction: 'pan-y' }} frameloop="demand" shadows={{ type: PCFShadowMap }} dpr={mobile ? 1 : [1, 1.75]} camera={{ position: [3.28, 2.93, 10.45], fov: 34, near: 0.1, far: 50 }} gl={{ alpha: true, antialias: true, powerPreference: 'low-power', toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.08, outputColorSpace: SRGBColorSpace }} fallback={fallback}
        onCreated={({ camera, gl }) => {
          camera.lookAt(.25, .18, 0)
          gl.setClearColor('#080b16', 0)
          const lost = (event: Event) => { event.preventDefault(); setAvailable(false) }
          gl.domElement.addEventListener('webglcontextlost', lost)
          contextCleanup.current = () => gl.domElement.removeEventListener('webglcontextlost', lost)
        }}>
        <WorkspaceCamera portrait={portrait} reducedMotion={reducedMotion} />
        <StudioLighting mobile={mobile} />
        <HorizontalRotation reducedMotion={reducedMotion} portrait={portrait}>
          <Workspace reducedMotion={reducedMotion} animated={animated} mobile={mobile} />
          <ContactShadows position={[.15, -1.79, .15]} opacity={.55} scale={[9, 6]} blur={2.8} far={5} resolution={mobile ? 128 : 256} frames={1} color="#02040a" />
        </HorizontalRotation>
      </Canvas>
    </SceneBoundary>}
    {available && <div className="scene-controls">
      <button type="button" className="scene-view-toggle" aria-label={portrait ? copy.workspace : copy.portrait} title={portrait ? copy.workspace : copy.portrait} aria-pressed={portrait} onClick={() => setPortrait(value => !value)}>{portrait ? <Minimize2 size={16} /> : <Maximize2 size={16} />}<span>{portrait ? copy.workspace : copy.portrait}</span></button>
      {!reducedMotion && <button type="button" className="scene-motion-toggle" aria-label={paused ? copy.play : copy.pause} title={paused ? copy.play : copy.pause} aria-pressed={paused} onClick={() => setPaused(value => !value)}>{paused ? <Play size={16} /> : <Pause size={16} />}</button>}
      <button type="button" aria-label={copy.reset} title={copy.reset} onClick={() => { setPortrait(false); shellRef.current?.dispatchEvent(new Event('scene-reset')) }}><RotateCcw size={16} /></button>
    </div>}
    {available && <div className="scene-interaction-hint" aria-hidden="true"><MoveHorizontal size={16} />{copy.drag}</div>}
    <div className="scene-tag">{onStudioView ? <button type="button" className="scene-studio-return" onClick={onStudioView}><Camera size={16} />{language === 'kk' ? 'Студия көрінісі' : language === 'ru' ? 'Вид студии' : 'Studio view'}</button> : copy.title}</div>
    <div className="scene-equipment" aria-label={language === 'kk' ? 'Жұмыс орнымдағы құрылғылар' : language === 'ru' ? 'Моё оборудование' : 'My equipment'}><span>USH TANBA</span><span>SOTSU</span><span>Lenovo LOQ</span><span>FIFINE</span></div>
  </div>
}
