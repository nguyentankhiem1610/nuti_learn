import { courseCover, toDataUri } from '@nuti/assets'
import { useAuth } from '@nuti/shared/react'
import { ArrowRight, BookA, Brain, GraduationCap, Languages, SquareCheckBig } from 'lucide-react'
import { Link } from 'react-router-dom'
import { FlipCard } from '../../components/learning/FlipCard.jsx'
import { Button, Card, IconTile, Logo, Sticker } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

const sample = {
  word: 'resilient', ipa: '/rɪˈzɪl.jənt/', pos: 'adjective', meaning: 'kiên cường; mau phục hồi',
  example: 'Small businesses had to become more resilient after the storm.', exampleVi: 'Các doanh nghiệp nhỏ buộc phải kiên cường hơn sau cơn bão.',
}
const steps = [
  { icon: BookA, title: 'Gặp từ mới', text: 'Tra nghĩa, nghe phát âm và xem từ đó sống trong một câu thật.' },
  { icon: Brain, title: 'Ôn trước khi quên', text: 'Nuti tính ngày ôn cho từng thẻ dựa trên mức bạn nhớ.' },
  { icon: SquareCheckBig, title: 'Dùng được ngay', text: 'Sáu dạng bài tập biến từ đã học thành câu bạn tự viết và nói.' },
]
const tracks = [
  ['work', 'Công sở', 'Email, họp trực tuyến, thuyết trình'], ['speaking', 'Luyện thi', 'IELTS Speaking và từ vựng học thuật'],
  ['travel', 'Du lịch', 'Sân bay, khách sạn, hỏi đường'], ['grammar', 'Ngữ pháp', 'Các thì cơ bản qua ví dụ gần gũi'],
]

export default function LandingPage() {
  usePageTitle()
  const { user } = useAuth()
  return (
    <div className="bg-surface">
      <header className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5 py-4">
        <Link to="/"><Logo /></Link>
        <nav aria-label="Trang chủ" className="hidden gap-7 text-[15px] font-medium md:flex">
          <a href="#cach-hoc" className="hover:text-primary-ink">Cách học</a><a href="#lo-trinh" className="hover:text-primary-ink">Lộ trình</a><a href="#cong-cu" className="hover:text-primary-ink">Công cụ</a>
        </nav>
        <div className="flex gap-1">
          {user ? <Button to="/app" size="sm">Vào học</Button> : <><Button to="/login" variant="ghost" size="sm">Đăng nhập</Button><Button to="/register" size="sm" className="hidden sm:inline-flex">Đăng ký</Button></>}
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-12 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
          <div>
            <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight sm:text-6xl">Học tiếng Anh, lớn lên mỗi ngày.</h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed">Nuti gom từ điển, flashcard, khóa học và bài tập vào một nơi, giải thích bằng tiếng Việt và nhắc bạn ôn đúng lúc sắp quên.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to={user ? '/app' : '/register'} size="lg" iconEnd={ArrowRight}>{user ? 'Tiếp tục học' : 'Bắt đầu miễn phí'}</Button>
              {!user && <Button to="/login" size="lg" variant="secondary">Xem bản dùng thử</Button>}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <Sticker mood="hello" className="absolute -top-24 right-4 size-28" animation="float" />
            <FlipCard card={sample} />
          </div>
        </section>

        <section id="cach-hoc" className="border-y border-line bg-canvas py-20">
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="max-w-xl text-3xl font-bold tracking-tight">Một từ mới đi qua ba bước để ở lại</h2>
            <ol className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {steps.map(({ icon, title, text }) => <li key={title}><IconTile icon={icon} className="size-12" /><h3 className="mt-4 text-lg font-semibold">{title}</h3><p className="mt-1.5 text-[15px] leading-relaxed">{text}</p></li>)}
            </ol>
          </div>
        </section>

        <section id="lo-trinh" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold tracking-tight">Chọn lộ trình theo việc bạn cần</h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {tracks.map(([cover, title, text]) => (
              <Card key={cover} className="overflow-hidden"><img src={toDataUri(courseCover(cover))} alt="" className="h-36 w-full object-cover" /><div className="p-5"><h3 className="font-semibold">{title}</h3><p className="mt-1 text-sm">{text}</p></div></Card>
            ))}
          </div>
        </section>

        <section id="cong-cu" className="mx-auto max-w-6xl px-5 pb-20">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Card className="p-7">
              <IconTile icon={Languages} /><h2 className="mt-4 text-xl font-semibold">Dịch kèm giải thích ngữ pháp</h2>
              <p className="mt-5 text-lg text-ink">If it rains, we will stay home.</p><p className="mt-1 text-lg text-primary-ink">Nếu trời mưa, chúng tôi sẽ ở nhà.</p>
              <p className="mt-5 border-t border-line pt-4 text-[15px]"><strong className="text-ink">Câu điều kiện loại 1.</strong> Mệnh đề “if” dùng hiện tại đơn, mệnh đề chính dùng “will”.</p>
            </Card>
            <Card className="flex flex-col justify-between bg-[#1d4ed8]! p-7 text-blue-100">
              <div><GraduationCap className="size-10 text-white" aria-hidden /><h2 className="mt-4 text-3xl font-bold tracking-tight text-white">Năm phút hôm nay vẫn hơn hai tiếng vào cuối tuần.</h2><p className="mt-3 text-lg">Đặt mục tiêu nhỏ và giữ chuỗi ngày học của bạn.</p></div>
              <Button to={user ? '/app' : '/register'} variant="inverse" size="lg" className="mt-8 self-start">{user ? 'Vào học' : 'Tạo tài khoản'}</Button>
            </Card>
          </div>
        </section>
      </main>
      <footer className="border-t border-line py-8"><div className="mx-auto flex max-w-6xl px-5 flex-wrap items-center justify-between gap-4 text-sm text-muted"><Logo className="text-lg" /><span>Learn More. Grow Further. © 2026 Nuti</span></div></footer>
    </div>
  )
}
