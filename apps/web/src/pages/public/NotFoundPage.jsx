import { Button, EmptyState } from '../../components/ui/index.js'
import { usePageTitle } from '../../hooks/usePageTitle.js'

export default function NotFoundPage({ crashed }) {
  usePageTitle(crashed ? 'Có sự cố' : 'Không tìm thấy trang')
  return (
    <EmptyState mood="think" className="min-h-dvh justify-center"
      title={crashed ? 'Nuti gặp sự cố khi mở trang' : 'Không tìm thấy trang này'}
      description={crashed ? 'Hãy tải lại trang. Dữ liệu học của bạn vẫn an toàn.' : 'Liên kết có thể đã thay đổi hoặc bị gõ sai.'}>
      {crashed ? <Button onClick={() => window.location.reload()}>Tải lại trang</Button> : <Button to="/">Về trang chủ</Button>}
    </EmptyState>
  )
}
