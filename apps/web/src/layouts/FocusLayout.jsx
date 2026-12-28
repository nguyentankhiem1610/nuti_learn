import { Suspense } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { ErrorCatcher } from '../components/ErrorCatcher.jsx'
import { PageSkeleton } from '../components/ui/index.js'

/** Toàn màn hình, không có thanh điều hướng, để người học tập trung làm bài. */
export function FocusLayout() {
  const { pathname } = useLocation()
  return (
    <main id="content" tabIndex={-1} className="flex min-h-dvh flex-col bg-surface outline-none">
      <ErrorCatcher key={pathname}><Suspense fallback={<div className="mx-auto w-full max-w-3xl p-6"><PageSkeleton /></div>}><Outlet /></Suspense></ErrorCatcher>
      <ScrollRestoration />
    </main>
  )
}
