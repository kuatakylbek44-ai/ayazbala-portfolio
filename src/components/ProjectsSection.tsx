import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { BookOpen, Braces, CakeSlice, Flower2, Globe2, GraduationCap, Laptop, LayoutDashboard, Network, Palette, TreePalm } from 'lucide-react'
import { legacyProjects, projects } from '../data/projects'
import type { Project, ProjectCategory } from '../data/projects'
import { translations } from '../i18n/translations'
import type { Language } from '../i18n/translations'
import './ProjectsSection.css'

const categories: ('all' | ProjectCategory)[] = ['all', 'apps', 'education', 'business', 'personal']
const artworkIcons = { study: BookOpen, laptop: Laptop, teacher: GraduationCap, kids: Flower2, resort: TreePalm, code: Braces, media: Palette, ml: Network, birthday: CakeSlice, portfolio: LayoutDashboard }

function ProjectArtwork({ project }: { project: Project }) {
  const Icon = artworkIcons[project.cover]
  return <div className={`work-art work-art--${project.cover}`} aria-hidden="true">
    <div className="work-art-orbit" />
    <div className="work-art-window">
      <div className="work-art-toolbar"><span className="work-window-dots"><i /><i /><i /></span><span>{new URL(project.url).pathname.replaceAll('/', '')}</span><Globe2 size={12} /></div>
      <div className="work-art-canvas">
        {project.cover === 'study' ? <>
          <div className="work-study-sidebar"><span>✦</span><i /><i /><i /><i /></div>
          <div className="work-study-main"><strong>AQYL<span>STUDY SPACE</span></strong><div className="work-study-panels"><div><BookOpen size={23} /><i /><i /></div><div className="work-study-chart"><i /><i /><i /><i /><i /></div></div><div className="work-study-lines"><i /><i /></div></div>
        </> : project.cover === 'laptop' ? <>
          <div className="work-laptop-word">Nout<span>FIND YOUR MATCH</span></div><div className="work-laptop"><div className="work-laptop-display"><span>N</span><i /></div><div className="work-laptop-base" /></div>
        </> : <><div className="work-art-emblem"><Icon strokeWidth={1.25} /></div><strong className="work-art-name">{project.name}</strong><div className="work-art-lines"><i /><i /><i /></div></>}
      </div>
    </div>
    <span className="work-art-spark work-art-spark--one">✦</span><span className="work-art-spark work-art-spark--two">+</span>
  </div>
}

export function ProjectsSection({ language }: { language: Language }) {
  const [category, setCategory] = useState<'all' | ProjectCategory>('all')
  useEffect(() => {
    if (window.location.hash !== '#projects') return
    const frame = window.requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'instant', block: 'start' }))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  const t = translations[language].projects
  const visible = projects.filter(project => category === 'all' || project.category === category)
  return <section id="projects" className="section projects-section work-section" aria-labelledby="projects-title">
    <div className="container">
      <div className="section-index">{t.kicker}</div>
      <div className="work-heading">
        <div><h2 id="projects-title">{t.title}</h2><p>{t.text}</p></div>
        <div className="work-total"><span>{projects.length.toString().padStart(2, '0')}</span><p>{t.published}</p><Globe2 size={22} aria-hidden="true" /></div>
      </div>
      <div className="work-toolbar">
        <div className="work-filters" role="group" aria-label={t.viewAll}>
          {categories.map(item => <button key={item} type="button" className={item === category ? 'is-active' : ''} aria-pressed={item === category} aria-controls="project-gallery" onClick={() => setCategory(item)}>{t[item]}<span>{item === 'all' ? projects.length : projects.filter(project => project.category === item).length}</span></button>)}
        </div>
        <p className="work-results" role="status" aria-live="polite">{visible.length} {language === 'ru' && visible.length < 5 ? 'проекта' : t.results}</p>
      </div>
      <div id="project-gallery" className={`work-gallery ${category === 'all' ? 'work-gallery--all' : ''}`}>
        {visible.map(project => <article className={`work-card ${['study', 'laptop'].includes(project.cover) ? 'work-card--featured' : ''}`} key={project.id} style={{ '--work-accent': project.accent } as CSSProperties}>
          <ProjectArtwork project={project} />
          <div className="work-card-body">
            <div className="work-card-meta"><span>{project.label[language]}</span>{['study', 'laptop'].includes(project.cover) && <span className="work-featured-label">{t.featured}</span>}</div>
            <h3>{project.name}</h3>
            <p className="work-description">{project.description[language]}</p>
            <ul className="work-tags">{project.features[language].map(feature => <li key={feature}>{feature}</li>)}</ul>
            <a className="work-open" href={project.url} target="_blank" rel="noopener noreferrer" aria-label={`${project.name}: ${t.open}`}><Globe2 size={17} aria-hidden="true" />{t.open}<span className="work-link-host">github.io</span></a>
          </div>
        </article>)}
      </div>
      <div className="work-more"><div><h3>{t.moreTitle}</h3><p>{t.moreText}</p></div><div className="work-legacy">{legacyProjects.map(project => <span key={project.name}>{project.name}</span>)}</div></div>
    </div>
  </section>
}
