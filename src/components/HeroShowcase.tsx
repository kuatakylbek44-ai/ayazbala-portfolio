import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Box, LoaderCircle } from 'lucide-react'
import type { Language } from '../i18n/translations'

const InteractiveScene = lazy(() => import('./HeroScene').then(module => ({ default: module.HeroScene })))

const copy = {
  kk: { title: 'Менің жұмыс кеңістігім', explore: '3D көру', loading: 'Жүктелуде', caption: 'Идеялар жүзеге асатын орын', alt: 'Қуаттың студиялық көрінісі: ағаш үстел, мониторлар, FIFINE микрофоны және жанында тұрған Қуат.' },
  ru: { title: 'Моё рабочее пространство', explore: 'Смотреть в 3D', loading: 'Загрузка', caption: 'Место, где идеи обретают форму', alt: 'Студийная визуализация рабочего места Куата: деревянный стол, мониторы, микрофон FIFINE и Куат рядом.' },
  en: { title: 'My creative space', explore: 'Explore in 3D', loading: 'Loading', caption: 'Where ideas take shape', alt: 'Studio visualization of Kuat and his workspace with a walnut desk, monitors and a FIFINE microphone.' },
}

function StudioPoster({ language, onExplore, loading = false, focusExplore = false }: { language: Language; onExplore?: () => void; loading?: boolean; focusExplore?: boolean }) {
  const text = copy[language]
  const exploreButton = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (focusExplore) exploreButton.current?.focus({ preventScroll: true }) }, [focusExplore])
  return <div className="scene-shell scene-studio-poster">
    <img className="studio-image" src={`${import.meta.env.BASE_URL}images/workspace-studio.webp`} alt={text.alt} width={1448} height={1086} decoding="async" fetchPriority="high" />
    <div className="studio-image-shade" aria-hidden="true" />
    <div className="scene-tag">{text.title}</div>
    <div className="scene-controls"><button ref={exploreButton} type="button" className="studio-explore" onClick={onExplore} disabled={loading}>
      {loading ? <LoaderCircle className="studio-loader" size={17} /> : <Box size={17} />}{loading ? text.loading : text.explore}
    </button></div>
    <div className="studio-caption"><span>{text.caption}</span><div className="studio-brands" aria-label={language === 'kk' ? 'Құрылғылар' : language === 'ru' ? 'Оборудование' : 'Equipment'}><span>USH TANBA</span><span>SOTSU</span><span>Lenovo LOQ</span><span>FIFINE</span></div></div>
  </div>
}

export function HeroShowcase({ reducedMotion, label, language = 'kk' }: { reducedMotion: boolean; label: string; language?: Language }) {
  const [interactive, setInteractive] = useState(false)
  const hasExplored = useRef(false)
  const returnToStudio = useCallback(() => setInteractive(false), [])
  if (!interactive) return <StudioPoster language={language} focusExplore={hasExplored.current} onExplore={() => { hasExplored.current = true; setInteractive(true) }} />
  return <Suspense fallback={<StudioPoster language={language} loading />}>
    <InteractiveScene reducedMotion={reducedMotion} label={label} language={language} onStudioView={returnToStudio} />
  </Suspense>
}
