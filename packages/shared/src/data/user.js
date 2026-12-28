import { addDays, dayKey } from '../utils/date.js'
import { slugify } from '../utils/text.js'
import { words } from './words.js'

export const demoUser = {
  id: 'demo-learner', name: 'Nguyễn Minh Anh', email: 'minhanh@nuti.demo', role: 'learner',
}
export const demoAdmin = {
  id: 'demo-admin', name: 'Trần Quốc Bảo', email: 'admin@nuti.demo', role: 'admin',
}

export const defaultSettings = {
  id: 'settings',
  phone: '', level: 'A1', bio: '',
  dailyMinutes: 30, dailyWords: 10, targetLevel: 'A2',
  remindDaily: true, remindTime: '20:00', notifyReview: true, notifyCourse: true, notifyEmail: false,
}

export const folders = [
  { id: 'folder-office', name: 'Giao tiếp công sở', color: 'primary' },
  { id: 'folder-ielts', name: 'IELTS 7.0+', color: 'secondary' },
  { id: 'folder-daily', name: 'Từ vựng hằng ngày', color: 'accent' },
]

const folderFor = (word) =>
  ({ 'Công việc': 'folder-office', 'Giao tiếp': 'folder-office', 'Đời sống': 'folder-daily', 'Du lịch': 'folder-daily' })[word.topic] ?? 'folder-ielts'

/** Từ điển thành thẻ từ vựng cá nhân. */
export function wordToVocabulary(word, folderId = folderFor(word)) {
  return {
    wordId: word.id, word: word.word, ipa: word.ipa, pos: word.pos,
    meaning: word.meanings.join('; '), example: word.example, exampleVi: word.exampleVi,
    folderId, note: '',
    interval: 0, ease: 2.5, reps: 0, lapses: 0, due: new Date().toISOString(),
  }
}

/** Dữ liệu mẫu neo theo ngày hiện tại để biểu đồ luôn có nội dung. */
export function buildUserSeed(now = new Date()) {
  const saved = words.filter((word, index) => word.status === 'published' && index % 4 !== 3)
  const vocabulary = saved.map((word, index) => {
    const stage = ['mastered', 'learning', 'mastered', 'new', 'learning', 'mastered'][index % 6]
    const srs = {
      mastered: { interval: 24 + index, reps: 6, ease: 2.6, due: addDays(now, 3 + (index % 9)).toISOString() },
      learning: { interval: 3, reps: 2, ease: 2.4, due: addDays(now, index % 2 ? -1 : 1).toISOString() },
      new: { interval: 0, reps: 0, ease: 2.5, due: addDays(now, -1).toISOString() },
    }[stage]
    return {
      id: `vocab-${slugify(word.word)}`, ...wordToVocabulary(word), ...srs,
      createdAt: addDays(now, -index).toISOString(),
    }
  })

  const minutesPlan = [20, 34, 28, 41, 25, 36, 31, 18, 26, 31, 22, 28, 24, 30, 0, 18, 24, 0, 27, 21, 32, 0, 15, 26, 30, 19, 0, 22]
  const kinds = [
    ['flashcards', 'Ôn thẻ từ vựng', 0.4, 12],
    ['lesson', 'Học bài trong khóa Tiếng Anh giao tiếp công sở', 0.35, 1],
    ['exercise', 'Luyện bộ bài Ôn tập tổng hợp', 0.25, 5],
  ]
  const activities = minutesPlan.flatMap((total, daysAgo) => {
    if (!total) return []
    const base = addDays(now, -daysAgo)
    return kinds.map(([type, title, share, count], slot) => ({
      id: `activity-${dayKey(base)}-${slot}`, type, title,
      minutes: Math.max(1, Math.round(total * share)),
      count, xp: Math.round(total * share * 3),
      createdAt: new Date(base.getTime() - (slot + 1) * 40 * 60000).toISOString(),
    }))
  })

  const done = ['office-english-l1', 'office-english-l2', 'office-english-l3', 'ielts-speaking-l1',
    'grammar-foundation-l1', 'grammar-foundation-l2', 'grammar-foundation-l3', 'grammar-foundation-l4']
  const lessonProgress = done.map((lessonId, index) => ({
    id: `progress-${lessonId}`, lessonId, createdAt: addDays(now, -(done.length - index)).toISOString(),
  }))

  const translations = [
    ['en', 'I am grateful for your support.', 'Tôi biết ơn sự hỗ trợ của bạn.', true],
    ['vi', 'Lịch của tôi kín đến thứ Năm.', 'My schedule is full until Thursday.', false],
    ['en', 'We need a pragmatic solution, not a perfect one.', 'Chúng ta cần một giải pháp thực tế, không phải một giải pháp hoàn hảo.', false],
  ].map(([from, source, result, isSaved], index) => ({
    id: `translation-${index + 1}`, from, to: from === 'en' ? 'vi' : 'en', source, result, saved: isSaved,
    createdAt: addDays(now, -(index + 1)).toISOString(),
  }))

  const exerciseResults = [
    { id: 'result-1', exerciseId: 'office-basics', correct: 4, total: 5, createdAt: addDays(now, -2).toISOString() },
    { id: 'result-2', exerciseId: 'grammar-check', correct: 5, total: 5, createdAt: addDays(now, -5).toISOString() },
  ]

  const notifications = [
    { id: 'notice-1', title: 'Đến giờ ôn tập', body: 'Có thẻ từ vựng đến hạn hôm nay.', to: 'flashcards', read: false, createdAt: now.toISOString() },
    { id: 'notice-2', title: 'Bài học tiếp theo', body: 'Thuyết trình và đặt câu hỏi đang chờ bạn.', to: 'courses', read: false, createdAt: addDays(now, -1).toISOString() },
  ]

  return { vocabulary, folders, activities, lessonProgress, translations, exerciseResults, notifications, settings: [{ ...defaultSettings, level: 'B2', targetLevel: 'C1', bio: 'Đang ôn IELTS và luyện tiếng Anh cho công việc.' }] }
}
