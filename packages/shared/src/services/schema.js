/** Tên tập dữ liệu và bảng Supabase tương ứng. */
export const contentTables = {
  words: 'words', wordSets: 'word_sets', courses: 'courses', chapters: 'chapters', lessons: 'lessons',
  exercises: 'exercises', questions: 'questions', users: 'profiles',
}
export const userTables = {
  vocabulary: 'vocabulary', folders: 'folders', activities: 'activities', lessonProgress: 'lesson_progress',
  translations: 'translations', exerciseResults: 'exercise_results', notifications: 'notifications', settings: 'settings',
}
export const tables = { ...contentTables, ...userTables }
export const isUserCollection = (name) => name in userTables

const mapKeys = (row, rename) => Object.fromEntries(Object.entries(row).map(([key, value]) => [rename(key), value]))
export const toRow = (item) => mapKeys(item, (key) => key.replace(/[A-Z]/g, (char) => `_${char.toLowerCase()}`))
export const fromRow = (row) => mapKeys(row, (key) => key.replace(/_([a-z])/g, (_, char) => char.toUpperCase()))
