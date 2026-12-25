export const exercises = [
  { id: 'mixed-review', title: 'Ôn tập tổng hợp', description: 'Đủ sáu dạng bài trong một lượt luyện ngắn.', skill: 'Tổng hợp', level: 'Trung cấp', status: 'published' },
  { id: 'office-basics', title: 'Email và chào hỏi công sở', description: 'Từ vựng và mẫu câu trong tuần làm việc đầu tiên.', skill: 'Từ vựng', level: 'Trung cấp', status: 'published' },
  { id: 'office-meetings', title: 'Họp và thuyết trình', description: 'Chuyển ý, làm rõ và chốt lịch bằng tiếng Anh.', skill: 'Giao tiếp', level: 'Trung cấp', status: 'published' },
  { id: 'grammar-check', title: 'Kiểm tra các thì cơ bản', description: 'Hiện tại đơn, tiếp diễn, quá khứ đơn và điều kiện loại 1.', skill: 'Ngữ pháp', level: 'Cơ bản', status: 'published' },
  { id: 'travel-talk', title: 'Tình huống du lịch', description: 'Sân bay, khách sạn và hỏi đường.', skill: 'Nghe', level: 'Cơ bản', status: 'published' },
  { id: 'daily-life', title: 'Câu chuyện hằng ngày', description: 'Thói quen, mua sắm và trò chuyện cuối tuần.', skill: 'Dịch', level: 'Cơ bản', status: 'published' },
]

/** [bộ bài, dạng, đề bài, ngữ liệu, đáp án (| là đáp án thay thế), phương án hoặc cặp, giải thích] */
const rows = [
  ['mixed-review', 'multiple_choice', 'Chọn từ phù hợp để hoàn thành câu', 'Meeting my co-founder at a small coffee shop in Saigon was pure ___.', 'serendipity', ['serendipity', 'deadline', 'schedule', 'habit'], 'Serendipity là sự tình cờ may mắn, hợp với tình huống gặp gỡ ngoài dự tính.'],
  ['mixed-review', 'fill_blank', 'Điền từ còn thiếu', 'The ___ for the report is Friday afternoon.', 'deadline', [], 'Deadline là hạn chót phải hoàn thành công việc.'],
  ['mixed-review', 'matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['resilient', 'kiên cường'], ['reliable', 'đáng tin cậy'], ['grateful', 'biết ơn'], ['curious', 'tò mò']], 'Cả bốn từ đều là tính từ tả tính cách hoặc cảm xúc.'],
  ['mixed-review', 'ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Luyện tập đều đặn quan trọng hơn những buổi học dài.', 'Consistent practice matters more than long sessions', [], 'So sánh hơn: chủ ngữ + động từ + more than.'],
  ['mixed-review', 'listening', 'Nghe và chọn câu bạn nghe được', 'The view from the pass was breathtaking.', 'The view from the pass was breathtaking.', ['The view from the bus was breathtaking.', 'The view from the pass was breathtaking.', 'The view from the pass was surprising.'], 'Chú ý âm /p/ trong "pass" và từ "breathtaking".'],
  ['mixed-review', 'translation', 'Dịch câu sau sang tiếng Anh', 'Tôi biết ơn sự hỗ trợ của bạn.', 'I am grateful for your support|I am thankful for your support|I appreciate your support', [], 'Cấu trúc: be grateful for + danh từ.'],

  ['office-basics', 'multiple_choice', 'Chọn câu tự nhiên nhất khi giới thiệu công việc', 'Bạn muốn nói mình phụ trách nhóm thiết kế.', 'I look after the design team.', ['I look after the design team.', 'I look for the design team.', 'I look like the design team.', 'I look at the design team.'], '"Look after" nghĩa là phụ trách hoặc chăm sóc.'],
  ['office-basics', 'fill_blank', 'Điền giới từ', 'I am writing to follow up ___ our meeting.', 'on', [], '"Follow up on something" là tiếp nối, theo dõi tiếp một việc.'],
  ['office-basics', 'ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Bạn gửi tệp cho tôi trước thứ Sáu được không?', 'Could you send me the file by Friday', [], 'Yêu cầu lịch sự bắt đầu bằng "Could you".'],
  ['office-basics', 'matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['deadline', 'hạn chót'], ['feedback', 'góp ý'], ['schedule', 'lịch trình'], ['milestone', 'cột mốc']], 'Đây là các danh từ xuất hiện thường xuyên trong email công việc.'],
  ['office-basics', 'translation', 'Dịch câu sau sang tiếng Anh', 'Lịch của tôi kín đến thứ Năm.', 'My schedule is full until Thursday|My schedule is full till Thursday', [], '"Until" chỉ thời điểm kết thúc của một trạng thái.'],

  ['office-meetings', 'listening', 'Nghe và gõ lại câu', 'Can I add something here?', 'Can I add something here', [], 'Mẫu câu xin phát biểu lịch sự trong cuộc họp.'],
  ['office-meetings', 'multiple_choice', 'Chọn từ phù hợp', 'Could you ___ what you mean by "soon"?', 'clarify', ['clarify', 'commute', 'collaborate', 'improve'], 'Clarify nghĩa là làm rõ.'],
  ['office-meetings', 'fill_blank', 'Điền từ còn thiếu', "Let's ___ things off by reviewing our key milestones.", 'kick', [], '"Kick off" là bắt đầu một cuộc họp hoặc dự án.'],
  ['office-meetings', 'ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Điều đó dẫn tôi đến ý tiếp theo.', 'That brings me to my next point', [], 'Cụm chuyển ý thông dụng khi thuyết trình.'],
  ['office-meetings', 'translation', 'Dịch câu sau sang tiếng Anh', 'Để tôi chia sẻ màn hình.', 'Let me share my screen|I will share my screen', [], '"Let me + động từ nguyên mẫu" dùng để đề nghị làm gì.'],

  ['grammar-check', 'multiple_choice', 'Chọn dạng đúng của động từ', 'She ___ in Da Nang.', 'works', ['work', 'works', 'working', 'is work'], 'Chủ ngữ "she" ở hiện tại đơn cần động từ thêm -s.'],
  ['grammar-check', 'fill_blank', 'Chia động từ "visit"', 'We ___ Hue last month.', 'visited', [], '"Last month" là dấu hiệu của quá khứ đơn.'],
  ['grammar-check', 'multiple_choice', 'Chọn câu đúng', 'Câu điều kiện loại 1', 'If it rains, we will stay home.', ['If it will rain, we stay home.', 'If it rains, we will stay home.', 'If it rained, we will stay home.'], 'Mệnh đề "if" dùng hiện tại đơn, mệnh đề chính dùng "will".'],
  ['grammar-check', 'ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Tôi đang học tiếng Anh.', 'I am learning English right now', [], 'Hiện tại tiếp diễn: am, is, are + động từ thêm -ing.'],
  ['grammar-check', 'matching', 'Nối câu với tên thì', '', '', [['I drink coffee.', 'hiện tại đơn'], ['I am drinking coffee.', 'hiện tại tiếp diễn'], ['I drank coffee.', 'quá khứ đơn'], ['I will drink coffee.', 'tương lai đơn']], 'Nhìn vào trợ động từ và đuôi động từ để nhận ra thì.'],

  ['travel-talk', 'listening', 'Nghe và chọn câu bạn nghe được', 'Go straight and turn left at the lights.', 'Go straight and turn left at the lights.', ['Go straight and turn right at the lights.', 'Go straight and turn left at the lights.', 'Go straight and turn left at the station.'], 'Nghe kỹ "left" và "lights".'],
  ['travel-talk', 'fill_blank', 'Điền từ còn thiếu', 'I have a ___ under Nguyen.', 'reservation|booking', [], 'Reservation và booking đều nghĩa là đặt chỗ trước.'],
  ['travel-talk', 'matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['luggage', 'hành lý'], ['itinerary', 'lịch trình chuyến đi'], ['journey', 'hành trình'], ['take off', 'cất cánh']], 'Bốn từ cần biết trước mỗi chuyến bay.'],
  ['travel-talk', 'translation', 'Dịch câu sau sang tiếng Anh', 'Cho chúng tôi xin hóa đơn.', 'Could we have the bill please|Can we have the bill please|Could we have the check please', [], 'Người Anh dùng "bill", người Mỹ dùng "check".'],

  ['daily-life', 'translation', 'Dịch câu sau sang tiếng Anh', 'Tôi uống cà phê mỗi sáng.', 'I drink coffee every morning|I have coffee every morning', [], 'Thói quen dùng thì hiện tại đơn.'],
  ['daily-life', 'multiple_choice', 'Chọn từ phù hợp', 'I ___ by motorbike every morning.', 'commute', ['commute', 'persuade', 'negotiate', 'clarify'], 'Commute là đi lại hằng ngày giữa nhà và nơi làm việc.'],
  ['daily-life', 'ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Bạn có cỡ nhỏ hơn không?', 'Do you have it in a smaller size', [], '"In a smaller size" đứng cuối câu hỏi.'],
  ['daily-life', 'listening', 'Nghe và gõ lại câu', 'How is your day going?', 'How is your day going|How’s your day going', [], 'Câu hỏi thăm thân thiện thay cho "How are you?".'],
]

const counters = {}
export const questions = rows.map(([exerciseId, type, prompt, text, answer, extra, explanation]) => {
  counters[exerciseId] = (counters[exerciseId] ?? 0) + 1
  const isMatching = type === 'matching'
  return {
    id: `${exerciseId}-q${counters[exerciseId]}`,
    exerciseId, type, prompt, text, answer,
    options: isMatching ? [] : extra,
    pairs: isMatching ? extra.map(([left, right]) => ({ left, right })) : [],
    explanation,
    position: counters[exerciseId],
  }
})
