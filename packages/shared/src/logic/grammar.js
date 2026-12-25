/** Giải thích ngữ pháp theo quy tắc: nhận diện cấu trúc phổ biến trong câu tiếng Anh. */
const irregular = 'been|done|gone|seen|made|taken|given|written|known|found|built|bought|sent|told|left|lost|had|become|begun|spoken|grown'
const rules = [
  ['Câu điều kiện loại 1', /\bif\b[^.?!]*?,[^.?!]*?\bwill\b|\bwill\b[^.?!]*?\bif\b[^.?!]*/i, 'Mệnh đề "if" dùng hiện tại đơn, mệnh đề chính dùng "will" để nói về khả năng có thật.'],
  ['Hiện tại hoàn thành', new RegExp(`\\b(?:have|has)\\s+(?:\\w+\\s+)?(?:\\w+ed|${irregular})\\b`, 'i'), 'have, has + quá khứ phân từ: sự việc bắt đầu trong quá khứ và còn liên quan đến hiện tại.'],
  ['Hiện tại tiếp diễn', /\b(?:am|is|are)\s+(?!nothing|something|anything|everything|during|morning|evening)\w{2,}ing\b/i, 'am, is, are + động từ thêm -ing: việc đang diễn ra hoặc kế hoạch gần.'],
  ['Quá khứ tiếp diễn', /\b(?:was|were)\s+(?!nothing|something|anything|everything|breathtaking|amazing|interesting)\w{2,}ing\b/i, 'was, were + động từ thêm -ing: việc đang diễn ra tại một thời điểm trong quá khứ.'],
  ['Tương lai đơn', /\b(?:will|won't)\s+\w+/i, 'will + động từ nguyên mẫu: quyết định, lời hứa hoặc dự đoán.'],
  ['So sánh hơn', /\b(?:more\s+(?:\w+\s+)?than|\w+er\s+than)\b/i, 'more + tính từ dài, hoặc tính từ ngắn thêm -er, đi với "than".'],
  ['So sánh nhất', /\bthe\s+(?:most\s+\w+|best|worst|\w{3,}est)\b/i, 'the + most + tính từ dài, hoặc tính từ ngắn thêm -est.'],
  ['Yêu cầu lịch sự', /\b(?:could|can|would|may)\s+(?:you|we|i)\b/i, 'Could, can, would, may đứng trước chủ ngữ giúp câu hỏi hoặc lời đề nghị lịch sự hơn.'],
  ['Động từ khuyết thiếu', /\b(?:should|must|might|need to|have to|had to)\s+\w+/i, 'Theo sau là động từ nguyên mẫu, diễn tả lời khuyên, sự cần thiết hoặc khả năng.'],
  ['Giới từ sau tính từ', /\b(?:grateful|thankful|sorry)\s+for\b|\bfluent\s+in\b|\bgood\s+at\b|\binterested\s+in\b/i, 'Nhiều tính từ đi với một giới từ cố định. Hãy học cả cụm.'],
  ['Danh động từ làm chủ ngữ', /^(?!during|morning|evening|nothing|something|everything|anything|king|spring)\w{3,}ing\b/i, 'Động từ thêm -ing đứng đầu câu đóng vai trò như danh từ.'],
]

export function explainGrammar(text, limit = 4) {
  const sentences = text.split(/(?<=[.?!])\s+|\n+/).filter((item) => item.trim())
  const found = new Map()
  for (const sentence of sentences) {
    for (const [title, pattern, note] of rules) {
      const match = sentence.trim().match(pattern)
      if (match && !found.has(title)) found.set(title, { title, match: match[0].trim(), note })
    }
  }
  return [...found.values()].slice(0, limit)
}
