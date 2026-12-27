import {
  BookA, Bookmark, ChartNoAxesCombined, Database, FileText, Flag, GraduationCap, History, Languages, Layers, LayoutDashboard, Library, Rocket, Settings, SquareCheckBig, Users,
} from 'lucide-react'

export const learnerNav = [
  { to: '/app', label: 'Tổng quan', icon: LayoutDashboard, end: true },
  { to: '/app/translate', label: 'Dịch thuật', icon: Languages },
  { to: '/app/dictionary', label: 'Từ điển', icon: BookA },
  { to: '/app/vocabulary', label: 'Từ vựng', icon: Bookmark },
  { to: '/app/flashcards', label: 'Flashcard', icon: Layers },
  { to: '/app/courses', label: 'Khóa học', icon: GraduationCap },
  { to: '/app/exercises', label: 'Bài tập', icon: SquareCheckBig },
  { to: '/app/history', label: 'Lịch sử học', icon: History },
  { to: '/app/settings', label: 'Cài đặt', icon: Settings },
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
