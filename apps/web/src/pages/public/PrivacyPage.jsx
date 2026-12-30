import { Link } from 'react-router-dom'
import { Logo } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

// Google và Facebook yêu cầu trang này. Đặt VITE_CONTACT_EMAIL để hiện email liên hệ.
const email = import.meta.env.VITE_CONTACT_EMAIL?.trim()
const issues = 'https://github.com/nguyentankhiem1610/nuti_learn/issues'
const linkClass = 'font-semibold text-primary-ink hover:underline'

const sections = [
  ['Nuti lưu những gì', [
    'Tên và email của bạn. Mật khẩu chỉ được lưu ở dạng đã băm, không ai đọc lại được.',
    'Khi bạn đăng nhập bằng Google hoặc Facebook: mã tài khoản, tên và email mà bên đó gửi sang. Nuti không nhận mật khẩu, danh bạ hay bài đăng của bạn.',
    'Dữ liệu học: từ vựng, thư mục, tiến độ, kết quả bài tập, lịch sử dịch và cài đặt.',
  ]],
  ['Dùng để làm gì', [
    'Để bạn đăng nhập, học tiếp trên nhiều thiết bị và được nhắc ôn đúng lúc.',
    'Nuti không bán dữ liệu và không dùng dữ liệu của bạn để quảng cáo.',
  ]],
  ['Dữ liệu nằm ở đâu', [
    'Dữ liệu lưu trên MongoDB Atlas, trang web chạy trên Vercel.',
    'Văn bản, tệp và ảnh bạn gửi đi dịch được xử lý bởi máy dịch của Nuti chạy trên Modal.',
    'Câu bạn hỏi Trợ lý Nuti, cùng vài tin nhắn ngay trước đó và trình độ của bạn, được gửi tới Gemini của Google để trả lời, không kèm tên hay email. Google có thể dùng nội dung này để cải thiện sản phẩm, nên đừng nhập thông tin riêng tư.',
    'Từ và cụm từ ngắn đã dịch có thể được lưu vào kho từ dùng chung, không kèm tên người dịch.',
  ]],
]

export default function PrivacyPage() {
  usePageTitle('Quyền riêng tư')
  return (
    <>
      <div className="mx-auto max-w-2xl px-5 py-6">
        <Link to="/"><Logo /></Link>
        <h1 className="mt-10 text-3xl font-extrabold tracking-tight">Chính sách quyền riêng tư</h1>
        {sections.map(([title, lines]) => (
          <section key={title} className="mt-8">
            <h2 className="text-xl font-bold">{title}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">{lines.map((line) => <li key={line}>{line}</li>)}</ul>
          </section>
        ))}
        <section id="delete" className="mt-8">
          <h2 className="text-xl font-bold">Xóa dữ liệu</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>Xóa dữ liệu học: vào Cài đặt, mục Tài khoản, chọn Xóa dữ liệu.</li>
            <li>
              Xóa hẳn tài khoản: {email
                ? <>gửi email tới <a className={linkClass} href={`mailto:${email}`}>{email}</a> từ địa chỉ bạn dùng để đăng nhập.</>
                : <>nhắn cho người quản lý Nuti tại <a className={linkClass} href={issues}>trang GitHub của dự án</a>. Trang đó công khai, nên đừng ghi email hay mật khẩu.</>}
            </li>
            <li>Bỏ quyền của Nuti ở phía Google hoặc Facebook: vào phần ứng dụng đã kết nối trong cài đặt tài khoản của bên đó.</li>
          </ul>
        </section>
      </div>
    </>
  )
}
