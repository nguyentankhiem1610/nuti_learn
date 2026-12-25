import { Menu } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ErrorCatcher } from '../components/ErrorCatcher.jsx'
import { Drawer } from '../components/navigation/Drawer.jsx'
import { NavList } from '../components/navigation/NavList.jsx'
import { IconButton, Logo, PageSkeleton } from '../components/ui/index.js'

/** Khung chung: thanh bên cố định, thanh trên và vùng nội dung. */
export function Shell({ nav, navLabel, home, badge, topbar, aside, bottom }) {
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  return (
    <div className="min-h-dvh lg:pl-64">
      <a href="#content" className="sr-only z-50 rounded-control bg-primary px-4 py-2 text-on-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Tới nội dung chính</a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface p-4 lg:flex">
        <Link to={home} className="mb-6 flex items-center gap-2 px-2 pt-1"><Logo />{badge}</Link>
        <div className="flex-1 overflow-y-auto"><NavList items={nav} label={navLabel} /></div>
        {aside && <div className="pt-4">{aside}</div>}
      </aside>
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 sm:px-6">
        <IconButton icon={Menu} label="Mở menu" onClick={() => setDrawer(true)} className="-ml-2 lg:hidden" />
        {topbar}
      </header>
      <main id="content" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-28 pt-6 outline-none sm:px-6 lg:pb-12 lg:pt-8">
        <ErrorCatcher key={pathname}><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></ErrorCatcher>
      </main>
      {bottom?.(() => setDrawer(true))}
      {drawer && <Drawer onClose={() => setDrawer(false)}><NavList items={nav} label={navLabel} onNavigate={() => setDrawer(false)} /></Drawer>}
      <ScrollRestoration />
    </div>
  )
}
