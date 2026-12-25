import { wordToVocabulary } from '../data/user.js'
import { grade } from '../logic/grade.js'
import { schedule } from '../logic/srs.js'

const minutesSince = (startedAt) => Math.max(1, Math.round((Date.now() - startedAt) / 60000))

/** Nghiệp vụ học tập dùng chung cho web và mobile. */
export function createStudyService(collections) {
  const { vocabulary, activities, lessonProgress, exerciseResults, translations } = collections

  const log = (type, title, { minutes = 1, count = 1, xp }) =>
    activities.create({ type, title, minutes, count, xp: xp ?? minutes * 3 })

  return {
    reviewCard: (card, rating) => vocabulary.update(card.id, schedule(card, rating)),
    finishReview: ({ startedAt, count }) =>
      log('flashcards', 'Ôn thẻ từ vựng', { minutes: minutesSince(startedAt), count, xp: count * 5 }),

    async saveWord(word, folderId) {
      if (vocabulary.getSnapshot().status !== 'ready') await vocabulary.load()
      const existing = vocabulary.getSnapshot().items.find((item) => item.word.toLowerCase() === word.word.toLowerCase())
      if (existing) return { item: existing, added: false }
      return { item: await vocabulary.create(wordToVocabulary(word, folderId)), added: true }
    },

    async completeLesson(lesson) {
      if (lessonProgress.getSnapshot().status !== 'ready') await lessonProgress.load()
      if (lessonProgress.getSnapshot().items.some((item) => item.lessonId === lesson.id)) return false
      await lessonProgress.create({ id: `progress-${lesson.id}`, lessonId: lesson.id })
      await log('lesson', lesson.title, { minutes: lesson.minutes, xp: 30 })
      return true
    },

    async finishExercise({ exercise, questions, responses, startedAt }) {
      const correct = questions.filter((question) => grade(question, responses[question.id])).length
      const result = await exerciseResults.create({ exerciseId: exercise.id, correct, total: questions.length })
      await log('exercise', exercise.title, { minutes: minutesSince(startedAt), count: questions.length, xp: correct * 10 })
      return result
    },

    saveTranslation: ({ from, to, source, result }) => translations.create({ from, to, source, result, saved: false }),
  }
}
