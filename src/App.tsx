import { useCallback, useEffect, useMemo, useState } from 'react'
import AdSlot from './components/AdSlot'
import AmbientBackground from './components/AmbientBackground'
import FeaturedCarousel from './components/FeaturedCarousel'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Navbar from './components/Navbar'
import ToolGrid from './components/ToolGrid'
import Workspace from './components/Workspace'
import {
  getCategory,
  getTool,
  site,
  tools,
  type CategoryId,
  type ToolId,
} from './config/site'
import { useAccountData } from './hooks/useAccountData'
import { useAuth } from './hooks/useAuth'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import FaqPage from './pages/FaqPage'
import AddText from './tools/AddText'
import CompressPdf from './tools/CompressPdf'
import CropPdf from './tools/CropPdf'
import ImagesToPdf from './tools/ImagesToPdf'
import MergePdf from './tools/MergePdf'
import OrganizePages from './tools/OrganizePages'
import PageNumbers from './tools/PageNumbers'
import PdfInfo from './tools/PdfInfo'
import PdfToImages from './tools/PdfToImages'
import PdfToText from './tools/PdfToText'
import RedactPdf from './tools/RedactPdf'
import RotatePdf from './tools/RotatePdf'
import SanitizePdf from './tools/SanitizePdf'
import SignPdf from './tools/SignPdf'
import SplitPdf from './tools/SplitPdf'
import TextToPdf from './tools/TextToPdf'
import UnlockPdf from './tools/UnlockPdf'
import Watermark from './tools/Watermark'

function ToolView({ id }: { id: ToolId }) {
  switch (id) {
    case 'merge-pdf':
      return <MergePdf />
    case 'split-pdf':
      return <SplitPdf />
    case 'organize-pages':
      return <OrganizePages />
    case 'rotate-pdf':
      return <RotatePdf />
    case 'crop-pdf':
      return <CropPdf />
    case 'page-numbers':
      return <PageNumbers />
    case 'watermark':
      return <Watermark />
    case 'add-text':
      return <AddText />
    case 'sign-pdf':
      return <SignPdf />
    case 'compress-pdf':
      return <CompressPdf />
    case 'unlock-pdf':
      return <UnlockPdf />
    case 'redact-pdf':
      return <RedactPdf />
    case 'sanitize-pdf':
      return <SanitizePdf />
    case 'images-to-pdf':
      return <ImagesToPdf />
    case 'text-to-pdf':
      return <TextToPdf />
    case 'pdf-to-text':
      return <PdfToText />
    case 'pdf-to-images':
      return <PdfToImages />
    case 'pdf-info':
      return <PdfInfo />
    default:
      return null
  }
}

/** Static site pages that live at a clean path of their own. */
type PageId = 'about' | 'faq' | 'contact'

const pageMeta: Record<PageId, { title: string; description: string }> = {
  about: {
    title: 'About',
    description:
      'Why PDFGrid exists: free, dependable PDF tools that run 100% inside your browser. Built by one independent developer in Negombo, Sri Lanka.',
  },
  faq: {
    title: 'FAQ',
    description:
      'Answers about PDFGrid privacy, file size limits, password-protected PDFs, accounts, pricing, browser support and offline use.',
  },
  contact: {
    title: 'Contact',
    description:
      'Contact PDFGrid support. Report a bug, request a new PDF tool, or send feedback. Replies within 24 hours.',
  },
}

const pageIds = Object.keys(pageMeta) as PageId[]

/** Same value as the Vite `base`: '/' on Vercel. */
const BASE = import.meta.env.BASE_URL

function pathSegment(): string {
  const base = BASE.replace(/\/$/, '')
  let path = window.location.pathname
  if (base && path.toLowerCase().startsWith(base.toLowerCase())) {
    path = path.slice(base.length)
  }
  return path.replace(/^\/+|\/+$/g, '').toLowerCase()
}

function readPageFromLocation(): PageId | null {
  const segment = pathSegment()
  return pageIds.find((id) => id === segment) ?? null
}

/**
 * A tool lives at a clean path such as /merge-pdf. Older links that use
 * #merge-pdf still work, so shared URLs never break.
 */
function readToolFromLocation(): ToolId | null {
  const segment = pathSegment()
  const fromPath = segment ? getTool(segment) : undefined
  if (fromPath) return fromPath.id

  const fromHash = window.location.hash.replace(/^#\/?/, '').toLowerCase()
  return fromHash ? (getTool(fromHash)?.id ?? null) : null
}

export default function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<'all' | CategoryId>('all')
  const [activeId, setActiveId] = useState<ToolId | null>(readToolFromLocation)
  const [page, setPage] = useState<PageId | null>(readPageFromLocation)
  const { user } = useAuth()
  const { favorites, recent, toggleFavorite, track } = useAccountData(user)

  const activeTool = getTool(activeId)

  const filteredTools = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return tools.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false
      if (!needle) return true
      const haystack = [
        tool.name,
        tool.short,
        tool.description,
        getCategory(tool.category).label,
        ...tool.keywords,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(needle)
    })
  }, [query, category])

  /** One place that changes the URL: a tool, a page, or the home page. */
  const navigate = useCallback(
    (path: string) => {
      const clean = path.replace(/^\/+|\/+$/g, '')
      const nextPage = pageIds.find((id) => id === clean) ?? null
      const nextTool = nextPage ? null : (getTool(clean)?.id ?? null)

      setPage(nextPage)
      setActiveId(nextTool)
      if (nextTool) track(nextTool)
      window.history.pushState({}, '', clean ? `${BASE}${clean}` : BASE)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [track],
  )

  const openTool = useCallback((id: ToolId) => navigate(id), [navigate])

  const closeTool = useCallback(() => {
    setActiveId(null)
    setPage(null)
    window.history.replaceState(null, '', BASE)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const changeCategory = useCallback(
    (next: 'all' | CategoryId) => {
      setCategory(next)
      if (page) navigate('/')
    },
    [navigate, page],
  )

  // Browser Back and Forward switch tools and pages without a page reload.
  useEffect(() => {
    const onPopState = () => {
      const nextPage = readPageFromLocation()
      setPage(nextPage)
      setActiveId(nextPage ? null : readToolFromLocation())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('popstate', onPopState)
    window.addEventListener('hashchange', onPopState)
    return () => {
      window.removeEventListener('popstate', onPopState)
      window.removeEventListener('hashchange', onPopState)
    }
  }, [])

  useEffect(() => {
    document.title = page
      ? `${pageMeta[page].title} | ${site.name}`
      : activeTool
        ? `${activeTool.name} — Free, Private, No Upload | ${site.name}`
        : `${site.name} — ${site.tagline}`
    const description = document.querySelector('meta[name="description"]')
    description?.setAttribute(
      'content',
      page
        ? pageMeta[page].description
        : activeTool
          ? `${activeTool.description} ${site.privacyBadge}.`
          : site.description,
    )
  }, [activeTool, page])

  useEffect(() => {
    if (!activeId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeTool()
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeId, closeTool])

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AmbientBackground />

      <Navbar category={category} onCategoryChange={changeCategory} onNavigate={navigate} />

      <main className="relative">
        {page === 'about' ? (
          <AboutPage onNavigate={navigate} />
        ) : page === 'faq' ? (
          <FaqPage onNavigate={navigate} />
        ) : page === 'contact' ? (
          <ContactPage />
        ) : (
          <>
            <Hero
              query={query}
              onQueryChange={setQuery}
              onOpenTool={openTool}
              results={filteredTools}
              recent={recent}
              favorites={favorites}
            />

            <FeaturedCarousel onOpenTool={openTool} />

            <div id="tools" className="mx-auto w-full max-w-6xl scroll-mt-28 px-4 pb-8 pt-6 sm:px-6">
              <ToolGrid
                tools={filteredTools}
                query={query}
                category={category}
                onOpen={openTool}
                favorites={favorites}
                onToggleFavorite={user ? toggleFavorite : undefined}
                onReset={() => {
                  setQuery('')
                  setCategory('all')
                }}
              />

              <AdSlot position="home-bottom" className="mt-10" />
            </div>
          </>
        )}
      </main>

      <Footer onOpenTool={openTool} onNavigate={navigate} />

      {activeTool && (
        <Workspace tool={activeTool} onClose={closeTool}>
          <ToolView id={activeTool.id} />
        </Workspace>
      )}
    </div>
  )
}
