/** Tên tập dữ liệu trong ứng dụng và collection MongoDB tương ứng. */
export const contentCollections = {
  words: 'words',
  wordSets: 'word_sets',
  courses: 'courses',
  chapters: 'chapters',
  lessons: 'lessons',
  exercises: 'exercises',
  questions: 'questions',
  users: 'users',
}

export const userCollections = {
  vocabulary: 'vocabulary',
  folders: 'folders',
  activities: 'activities',
  lessonProgress: 'lesson_progress',
  translations: 'translations',
  exerciseResults: 'exercise_results',
  notifications: 'notifications',
  settings: 'settings',
}

export const collections = { ...contentCollections, ...userCollections }
export const isUserCollection = (name) => Object.hasOwn(userCollections, name)
export const isValidCollection = (name) => Object.hasOwn(collections, name)
