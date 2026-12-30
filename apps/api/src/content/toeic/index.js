// Bài học cho khóa "TOEIC Cấp Tốc". Khóa và bảy chương do quản trị viên tạo trên web, nên ở đây chỉ có bài học,
// bộ bài tập và câu hỏi. Nạp bằng: npm run toeic. Mã (id) cố định, đừng đổi, vì tiến độ học gắn với mã bài.
import { stableShuffle } from '@nuti/shared'
import { part1, part2, part3, part4 } from './listening.js'
import { listeningNotes } from './notes-listening.js'
import { readingNotes } from './notes-reading.js'
import { part5, part6, part7 } from './reading.js'
import { recentPart1, recentPart2, recentPart3, recentPart4 } from './recent-listening.js'
import { recentPart5, recentPart6, recentPart7 } from './recent-reading.js'

export const COURSE_TITLE = 'TOEIC Cấp Tốc'
const LETTERS = ['A', 'B', 'C', 'D']
// Bài cũ để giải thích từng phương án ở tệp riêng, bài mới viết ngay trong câu.
const notesOf = { ...listeningNotes, ...readingNotes }

/** Xáo phương án rồi đưa đáp án vào vị trí đã chia đều cho cả bộ bài, để không có chuỗi dài cùng một chữ cái. */
const arrange = ({ id, slots, index }, answer, wrong) => {
  const options = stableShuffle(wrong, id)
  options.splice(slots.filter((slot) => slot <= wrong.length)[index], 0, answer)
  return options
}

/** Trắc nghiệm có chữ: xáo phương án, riêng các vị trí [1] đến [4] giữ đúng thứ tự. */
const written = (at, prompt, text, [answer, wrong, explanation, notes = at.notes], type = 'multiple_choice') => {
  const options = answer.startsWith('[') ? [answer, ...wrong].sort() : arrange(at, answer, wrong)
  return { type, prompt, text, answer, explanation, options, optionNotes: options.map((option) => ({ option, note: notes[[answer, ...wrong].indexOf(option)] })) }
}

/** Phương án chỉ được đọc lên: màn hình chỉ hiện chữ cái, giống đề thật. */
const spoken = (at, prompt, lead, [answer, wrong, explanation, notes = at.notes]) => {
  const options = arrange(at, answer, wrong)
  const letter = LETTERS[options.indexOf(answer)]
  return {
    type: 'listening', prompt, answer: letter, options: LETTERS.slice(0, options.length),
    text: [...lead, ...options.map((option, index) => `${LETTERS[index]}. ${option}`)].join('\n'),
    explanation: `${letter}. "${answer}" ${explanation}`,
    optionNotes: options.map((option, index) => ({ option: LETTERS[index], note: `"${option}" ${notes[[answer, ...wrong].indexOf(option)]}` })),
  }
}

const transcript = (lines) => (typeof lines === 'string' ? lines : lines.map(([speaker, line]) => `${speaker}: ${line}`).join('\n'))
const talkQuestions = (label) => ({ talks }) => talks.flatMap(({ lines, questions }, talk) =>
  questions.map(([question, ...rest]) => (at) => written(at, `${label} ${talk + 1}. ${question}`, transcript(lines), rest, 'listening')))

/** Ảnh Part 1 do scripts/toeic-images.mjs vẽ, web phục vụ ở /toeic. */
const imageOf = (id) => `/toeic/${id.replace('toeic-', '').replace('-q', '-')}.png`

/** Tên chương phải khớp tên quản trị viên đã đặt. build trả về danh sách hàm nhận mã câu cùng vị trí đáp án và tạo câu hỏi. */
const parts = [
  { title: 'Part 1 - Photographs', skill: 'Nghe', lessons: part1, recent: recentPart1, build: ({ scenes }) => scenes.map(([scene, ...rest]) => (at) => ({ ...spoken(at, `Hình dung bức ảnh: ${scene} Nghe bốn câu và chọn câu tả đúng.`, [], rest), image: imageOf(at.id) })) },
  { title: 'Part 2 - Question - Response', skill: 'Nghe', lessons: part2, recent: recentPart2, build: ({ items }) => items.map(([said, ...rest]) => (at) => spoken(at, 'Nghe câu nói và ba câu đáp, rồi chọn câu đáp hợp nhất', [said], rest)) },
  { title: 'Part 3 - Conversations', skill: 'Nghe', lessons: part3, recent: recentPart3, build: talkQuestions('Hội thoại') },
  { title: 'Part 4 - Talks', skill: 'Nghe', lessons: part4, recent: recentPart4, build: talkQuestions('Bài nói') },
  { title: 'Part 5 - Incomplete Sentences', skill: 'Ngữ pháp', lessons: part5, recent: recentPart5, build: ({ items }) => items.map(([text, ...rest]) => (at) => written(at, 'Chọn từ đúng để hoàn thành câu', text, rest)) },
  { title: 'Part 6 - Text Completion', skill: 'Tổng hợp', lessons: part6, recent: recentPart6, build: ({ texts }) => texts.flatMap(({ text, questions }) => questions.map((rest, index) => (at) => written(at, `Chọn phương án đúng cho chỗ trống (${index + 1})`, text, rest))) },
  { title: 'Part 7 - Reading Comprehension', skill: 'Tổng hợp', lessons: part7, recent: recentPart7, build: ({ texts }) => texts.flatMap(({ text, questions }) => questions.map(([question, ...rest]) => (at) => written(at, question, text, rest))) },
]

export const chapterTitles = parts.map((part) => part.title)

const entries = parts.flatMap((part, partIndex) => [...part.lessons, ...part.recent].map((lesson, index) => ({ part, lesson, number: partIndex + 1, id: `toeic-p${partIndex + 1}-${index + 1}` })))

/** chapterTitle được đổi thành mã chương thật lúc nạp. */
export const lessons = entries.map(({ part, lesson, id }, index) => ({
  id: `${id}-lesson`, chapterTitle: part.title, position: index + 1, title: lesson.title, minutes: lesson.minutes, summary: lesson.summary,
  phrases: lesson.phrases.map(([en, vi]) => ({ en, vi })), tip: lesson.tip, exerciseId: id,
}))

/** Thứ tự của các bài trong lần nạp đầu, trước khi có bài luyện đề. Lệnh nạp dùng để biết bài nào quản trị viên chưa tự xếp lại. */
export const firstPositions = new Map(entries.filter(({ part, lesson }) => part.lessons.includes(lesson)).map(({ id }, index) => [`${id}-lesson`, index + 1]))

export const exercises = entries.map(({ part, lesson, number, id }) => ({
  id, title: `TOEIC Part ${number}: ${lesson.title}`, description: lesson.description, skill: part.skill, level: 'Cơ bản', status: 'draft',
}))

export const questions = entries.flatMap(({ part, lesson, id }) => {
  const slots = [0, 1, 2].flatMap((round) => stableShuffle([0, 1, 2, 3], `${round} ${id} ${lesson.title}`))
  return part.build(lesson).map((make, index) => {
    const questionId = `${id}-q${index + 1}`
    return { id: questionId, exerciseId: id, pairs: [], ...make({ id: questionId, slots, index, notes: notesOf[id]?.[index] }), position: index + 1 }
  })
})
