import {
  BookA, Bookmark, ChartNoAxesCombined, Database, FileText, Flag, GraduationCap, History, House, Languages, Layers, LayoutDashboard, Library, Rocket, Settings, SquareCheckBig, Users,
} from 'lucide-react'

export const learnerNav = [
  { to: '/app', label: 'Học', icon: House, color: 'text-warning', end: true },
  { to: '/app/translate', label: 'Dịch thuật', icon: Languages, color: 'text-primary' },
  { to: '/app/dictionary', label: 'Từ điển', icon: BookA, color: 'text-accent' },
  { to: '/app/vocabulary', label: 'Từ vựng', icon: Bookmark, color: 'text-danger' },
  { to: '/app/flashcards', label: 'Flashcard', icon: Layers, color: 'text-secondary' },
  { to: '/app/courses', label: 'Khóa học', icon: GraduationCap, color: 'text-primary' },
  { to: '/app/exercises', label: 'Bài tập', icon: SquareCheckBig, color: 'text-accent' },
  { to: '/app/history', label: 'Lịch sử học', icon: History, color: 'text-warning' },
  { to: '/app/settings', label: 'Cài đặt', icon: Settings, color: 'text-muted' },
]

/** adminOnly: biên tập viên không thấy các mục này. */
export const adminNav = [
  { to: '/admin', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Người dùng', icon: Users, adminOnly: true },
  { to: '/admin/dictionary', label: 'Từ điển', icon: Database },
  { to: '/admin/reports', label: 'Báo dịch sai', icon: Flag, adminOnly: true },
  { to: '/admin/vocabulary', label: 'Bộ từ vựng', icon: Library },
  { to: '/admin/courses', label: 'Khóa học', icon: GraduationCap },
  { to: '/admin/lessons', label: 'Chương và bài học', icon: FileText },
  { to: '/admin/exercises', label: 'Bài tập và câu hỏi', icon: SquareCheckBig },
  { to: '/admin/statistics', label: 'Thống kê học tập', icon: ChartNoAxesCombined, adminOnly: true },
  { to: '/admin/publishing', label: 'Xuất bản', icon: Rocket },
]

export const mobileTabs = ['/app', '/app/translate', '/app/dictionary', '/app/flashcards']
