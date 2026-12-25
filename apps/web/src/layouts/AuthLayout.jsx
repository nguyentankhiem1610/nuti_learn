import { Check } from 'lucide-react'
import { Suspense } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Logo, PageSkeleton, Sticker } from '../components/ui/index.js'

const points = ['Tra từ có phiên âm và ví dụ', 'Flashcard nhắc đúng lúc sắp quên', 'Khóa học và bài tập theo trình độ']

export function AuthLayout() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(420px,44%)]">
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <Link to="/" className="self-start"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10"><Suspense fallback={<PageSkeleton />}><Outlet /></Suspense></div>
      </main>
      <aside className="hidden flex-col justify-center bg-[#1d4ed8] p-14 text-white lg:flex">
        <Sticker mood="celebrate" className="size-52" animation="float" />
        <p className="mt-8 text-4xl font-bold leading-tight tracking-tight">Learn More.<br />Grow Further.</p>
        <ul className="mt-8 space-y-3 text-lg text-blue-100">
          {points.map((point) => <li key={point} className="flex items-center gap-3"><Check className="size-5 text-[#4ade80]" aria-hidden />{point}</li>)}
        </ul>
      </aside>
    </div>
  )
}
