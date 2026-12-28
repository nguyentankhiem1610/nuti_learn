// Bài học cho khóa "TOEIC Cấp Tốc". Khóa và bảy chương do quản trị viên tạo trên web, nên ở đây chỉ có bài học,
// bộ bài tập và câu hỏi. Nạp bằng: npm run toeic. Mã (id) cố định, đừng đổi, vì tiến độ học gắn với mã bài.
import { stableShuffle } from '@nuti/shared'
import { part1, part2, part3, part4 } from './listening.js'
import { part5, part6, part7 } from './reading.js'

export const COURSE_TITLE = 'TOEIC Cấp Tốc'
const LETTERS = ['A', 'B', 'C', 'D']

/** Xáo phương án rồi đưa đáp án vào vị trí đã chia đều cho cả bộ bài, để không có chuỗi dài cùng một chữ cái. */
const arrange = ({ id, slots, index }, answer, wrong) => {
  const options = stableShuffle(wrong, id)
  options.splice(slots.filter((slot) => slot <= wrong.length)[index], 0, answer)
  return options
}

/** Trắc nghiệm có chữ: xáo phương án, riêng các vị trí [1] đến [4] giữ đúng thứ tự. */
const written = (at, prompt, text, [answer, wrong, explanation], type = 'multiple_choice') => {
  return { type, prompt, text, answer, explanation, options: answer.startsWith('[') ? [answer, ...wrong].sort() : arrange(at, answer, wrong) }
}

/** Phương án chỉ được đọc lên: màn hình chỉ hiện chữ cái, giống đề thật. */
const spoken = (at, prompt, lead, [answer, wrong, explanation]) => {
  const options = arrange(at, answer, wrong)
  const letter = LETTERS[options.indexOf(answer)]
  return {
    type: 'listening', prompt, answer: letter, options: LETTERS.slice(0, options.length),
    text: [...lead, ...options.map((option, index) => `${LETTERS[index]}. ${option}`)].join('\n'),
    explanation: `${letter}. "${answer}" ${explanation}`,
  }
}

const transcript = (lines) => (typeof lines === 'string' ? lines : lines.map(([speaker, line]) => `${speaker}: ${line}`).join('\n'))
const talkQuestions = (label) => ({ talks }) => talks.flatMap(({ lines, questions }, talk) =>
  questions.map(([question, ...rest]) => (at) => written(at, `${label} ${talk + 1}. ${question}`, transcript(lines), rest, 'listening')))

/** Tên chương phải khớp tên quản trị viên đã đặt. build trả về danh sách hàm nhận mã câu cùng vị trí đáp án và tạo câu hỏi. */
const parts = [
  { title: 'Part 1 - Photographs', skill: 'Nghe', lessons: part1, build: ({ scenes }) => scenes.map(([scene, ...rest]) => (at) => spoken(at, `Hình dung bức ảnh: ${scene} Nghe bốn câu và chọn câu tả đúng.`, [], rest)) },
  { title: 'Part 2 - Question - Response', skill: 'Nghe', lessons: part2, build: ({ items }) => items.map(([said, ...rest]) => (at) => spoken(at, 'Nghe câu nói và ba câu đáp, rồi chọn câu đáp hợp nhất', [said], rest)) },
  { title: 'Part 3 - Conversations', skill: 'Nghe', lessons: part3, build: talkQuestions('Hội thoại') },
  { title: 'Part 4 - Talks', skill: 'Nghe', lessons: part4, build: talkQuestions('Bài nói') },
  { title: 'Part 5 - Incomplete Sentences', skill: 'Ngữ pháp', lessons: part5, build: ({ items }) => items.map(([text, ...rest]) => (at) => written(at, 'Chọn từ đúng để hoàn thành câu', text, rest)) },
  { title: 'Part 6 - Text Completion', skill: 'Tổng hợp', lessons: part6, build: ({ texts }) => texts.flatMap(({ text, questions }) => questions.map((rest, index) => (at) => written(at, `Chọn phương án đúng cho chỗ trống (${index + 1})`, text, rest))) },
  { title: 'Part 7 - Reading Comprehension', skill: 'Tổng hợp', lessons: part7, build: ({ texts }) => texts.flatMap(({ text, questions }) => questions.map(([question, ...rest]) => (at) => written(at, question, text, rest))) },
]

export const chapterTitles = parts.map((part) => part.title)

const entries = parts.flatMap((part, partIndex) => part.lessons.map((lesson, index) => ({ part, lesson, number: partIndex + 1, id: `toeic-p${partIndex + 1}-${index + 1}` })))

/** chapterTitle được đổi thành mã chương thật lúc nạp. */
export const lessons = entries.map(({ part, lesson, id }, index) => ({
  id: `${id}-lesson`, chapterTitle: part.title, position: index + 1, title: lesson.title, minutes: lesson.minutes, summary: lesson.summary,
  phrases: lesson.phrases.map(([en, vi]) => ({ en, vi })), tip: lesson.tip, exerciseId: id,
}))

export const exercises = entries.map(({ part, lesson, number, id }) => ({
  id, title: `TOEIC Part ${number}: ${lesson.title}`, description: lesson.description, skill: part.skill, level: 'Cơ bản', status: 'draft',
}))

export const questions = entries.flatMap(({ part, lesson, id }) => {
  const slots = [0, 1, 2].flatMap((round) => stableShuffle([0, 1, 2, 3], `${round} ${id} ${lesson.title}`))
  return part.build(lesson).map((make, index) => {
    const questionId = `${id}-q${index + 1}`
    return { id: questionId, exerciseId: id, pairs: [], ...make({ id: questionId, slots, index }), position: index + 1 }
  })
})
