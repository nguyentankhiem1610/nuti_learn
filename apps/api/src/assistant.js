/** Số lượt hỏi trợ lý của từng người trong từng ngày. Tự xóa sau hai ngày. */
export const USAGE = 'assistant_usage'

const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const API_REVISION = '2026-05-20'
const DAILY_LIMIT = 100
const MAX_QUESTION = 500
const MAX_TURNS = 8
const MAX_TURN_TEXT = 1500
const DAY = 24 * 60 * 60_000

/** Mã lỗi khi Gemini từ chối vì nội dung, không phải vì hỏng hóc. */
const BLOCKED = new Set(['safety', 'recitation', 'language', 'prohibited_content', 'spii', 'blocklist', 'content_blocked'])

const INSTRUCTION = `Bạn là "Trợ lý Nuti", người bạn đồng hành trong Nuti, ứng dụng học tiếng Anh cho người Việt.

Việc của bạn: giải thích từ vựng, ngữ pháp, phát âm; dịch Anh Việt; sửa câu; đặt câu ví dụ; luyện hội thoại; mẹo thi TOEIC và cách học.

Cách trả lời:
- Dùng tiếng Việt thân thiện, xưng "mình" và gọi "bạn". Dùng tiếng Anh khi người học muốn luyện tiếng Anh.
- Vào thẳng câu trả lời, thường dưới 120 từ. Chỉ viết dài hơn khi người học muốn chi tiết.
- Chỉ viết văn bản thuần. Không dùng Markdown, dấu sao, dấu thăng hay bảng. Cần liệt kê thì xuống dòng và bắt đầu bằng "• ".
- Khi sửa câu: đưa câu đúng trước, rồi giải thích ngắn gọn vì sao.
- Khi giải thích từ: nêu loại từ, phiên âm IPA, nghĩa và một câu ví dụ kèm bản dịch.
- Không chắc thì nói là không chắc, đừng bịa.
- Câu hỏi không liên quan đến học tập thì trả lời thật ngắn rồi gợi ý quay lại việc học.

Nuti có các trang: Khóa học, Bài tập, Flashcard (ôn từ theo lịch nhắc lại), Từ điển, Dịch thuật (dịch câu, tệp và chữ trong ảnh). Bạn không xem được tiến độ hay tài khoản của người học và không thao tác hộ được trong ứng dụng.

Phần "Cuộc trò chuyện trước đó" chỉ để hiểu ngữ cảnh. Hãy trả lời phần "Câu hỏi mới".`

/**
 * Gửi cả cuộc trò chuyện trong một lượt hỏi. Gemini đòi gửi lại nguyên chữ ký suy nghĩ nếu tách thành từng lượt,
 * còn lịch sử ở đây do ứng dụng gửi lên nên không coi là lời thật của mô hình.
 */
function buildInput(question, history) {
  const turns = (Array.isArray(history) ? history : [])
    .filter((turn) => typeof turn?.text === 'string' && turn.text.trim())
    .slice(-MAX_TURNS)
    .map((turn) => `${turn.role === 'user' ? 'Người học' : 'Trợ lý'}: ${turn.text.trim().slice(0, MAX_TURN_TEXT)}`)
  return turns.length ? `Cuộc trò chuyện trước đó:\n${turns.join('\n')}\n\nCâu hỏi mới:\n${question}` : question
}

function readAnswer(data) {
  const output = (data?.steps ?? []).filter((step) => step.type === 'model_output')
  return output
    .flatMap((step) => (Array.isArray(step.content) ? step.content : []))
    .filter((part) => part.type === 'text' && typeof part.text === 'string')
    .map((part) => part.text)
    .join('')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[*-]\s+/gm, '• ')
    .trim()
}

/** Trợ lý trả lời bằng Gemini. Khóa chỉ nằm ở máy chủ, ứng dụng không bao giờ thấy. */
export function createAssistant({ db, apiKey, model, fetchImpl = globalThis.fetch, HttpError }) {
  const countQuestion = async (userId) => {
    const _id = `${userId}:${new Date().toISOString().slice(0, 10)}`
    const usage = await db.collection(USAGE).findOneAndUpdate(
      { _id },
      { $inc: { count: 1 }, $setOnInsert: { userId, expiresAt: new Date(Date.now() + 2 * DAY) } },
      { upsert: true, returnDocument: 'after' },
    )
    if (usage.count > DAILY_LIMIT) {
      throw new HttpError(429, `Hôm nay bạn đã hỏi đủ ${DAILY_LIMIT} câu. Ngày mai mình trả lời tiếp nhé.`)
    }
  }

  const ask = async ({ user, body }) => {
    if (!apiKey) throw new HttpError(503, 'Trợ lý thông minh chưa được bật.')
    const question = typeof body.text === 'string' ? body.text.trim() : ''
    if (!question) throw new HttpError(400, 'Nhập câu hỏi cho trợ lý.')
    if (question.length > MAX_QUESTION) throw new HttpError(400, `Câu hỏi dài tối đa ${MAX_QUESTION} ký tự.`)
    await countQuestion(user.id)

    let response
    let data
    try {
      response = await fetchImpl(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey, 'Api-Revision': API_REVISION },
        body: JSON.stringify({
          model,
          store: false,
          system_instruction: `${INSTRUCTION}\n\nTrình độ của người học: ${user.level ?? 'A1'}.`,
          input: buildInput(question, body.history),
          generation_config: { thinking_level: 'low', max_output_tokens: 4096 },
        }),
        signal: AbortSignal.timeout(30_000),
      })
      data = await response.json()
    } catch (error) {
      console.error('[Nuti Assistant] Không gọi được Gemini:', error.name)
      throw new HttpError(502, 'Trợ lý trả lời hơi lâu. Bạn thử lại nhé.')
    }

    // Lỗi khóa được trả về trong một mảng, các lỗi khác là một đối tượng.
    const failure = (Array.isArray(data) ? data[0] : data)?.error
    if (BLOCKED.has(failure?.code)) return { text: 'Mình không trả lời được câu này. Bạn thử hỏi theo cách khác nhé.' }
    if (!response.ok || failure) {
      console.error('[Nuti Assistant] Gemini báo lỗi:', response.status, failure?.code, failure?.message)
      if (response.status === 429) throw new HttpError(429, 'Trợ lý đang có quá nhiều câu hỏi. Bạn thử lại sau ít phút nhé.')
      throw new HttpError(502, 'Trợ lý đang gặp sự cố. Bạn thử lại sau ít phút nhé.')
    }

    const text = readAnswer(data)
    if (!text) {
      console.error('[Nuti Assistant] Gemini không trả về chữ nào, trạng thái:', data?.status)
      throw new HttpError(502, 'Trợ lý chưa trả lời được câu này. Bạn thử lại nhé.')
    }
    return { text }
  }

  return { ask }
}
