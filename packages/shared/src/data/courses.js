/** Mỗi bài: [tên, phút, tóm tắt, [[câu Anh, câu Việt], ...], mẹo, bộ bài tập] */
const catalog = [
  {
    id: 'office-english', title: 'Tiếng Anh giao tiếp công sở', category: 'Công việc', level: 'Trung cấp', cover: 'work', status: 'published', learners: 4120,
    description: 'Chào hỏi, viết email, họp trực tuyến và thuyết trình bằng tiếng Anh trong môi trường làm việc thực tế.',
    chapters: [
      ['Khởi đầu chuyên nghiệp', [
        ['Chào hỏi và giới thiệu bản thân', 10, 'Mở đầu cuộc trò chuyện với đồng nghiệp mới một cách tự nhiên và lịch sự.', [['Nice to meet you. I look after the design team.', 'Rất vui được gặp bạn. Tôi phụ trách nhóm thiết kế.'], ['How long have you been with the company?', 'Bạn làm ở công ty được bao lâu rồi?'], ['Please call me Minh.', 'Cứ gọi tôi là Minh.']], '"Look after" nghe tự nhiên hơn "be responsible for" trong văn nói.', 'office-basics'],
        ['Viết email ngắn gọn', 12, 'Cấu trúc email ba phần: lý do viết, nội dung chính, việc cần làm tiếp theo.', [['I am writing to follow up on our meeting.', 'Tôi viết thư này để tiếp nối cuộc họp của chúng ta.'], ['Could you send me the file by Friday?', 'Bạn gửi tệp cho tôi trước thứ Sáu được không?'], ['Please let me know if you have any questions.', 'Hãy cho tôi biết nếu bạn có câu hỏi.']], 'Đặt yêu cầu và thời hạn trong cùng một câu để người nhận không bỏ sót.', 'office-basics'],
      ]],
      ['Họp và thuyết trình', [
        ['Tham gia họp trực tuyến', 11, 'Xin phát biểu, xác nhận thông tin và xử lý lỗi kỹ thuật khi họp online.', [['Sorry, you are on mute.', 'Xin lỗi, bạn đang tắt mic.'], ['Can I add something here?', 'Tôi có thể bổ sung một ý không?'], ['Let me share my screen.', 'Để tôi chia sẻ màn hình.']], 'Dùng "Can I add something?" thay cho "I want to say" để nghe nhẹ nhàng hơn.', 'office-meetings'],
        ['Thuyết trình và đặt câu hỏi', 12, 'Mở đầu bài thuyết trình, chuyển ý mượt mà và phản hồi câu hỏi từ đồng nghiệp quốc tế.', [["Let's kick things off by reviewing our key milestones.", 'Hãy bắt đầu bằng việc xem lại các cột mốc quan trọng.'], ['That brings me to my next point.', 'Điều đó dẫn tôi đến ý tiếp theo.'], ['That is a great question. Let me clarify.', 'Câu hỏi rất hay. Để tôi làm rõ.']], 'Dừng khoảng hai giây trước khi chuyển ý. Người nghe sẽ theo kịp bạn hơn.', 'office-meetings'],
        ['Đàm phán lịch trình', 9, 'Đề xuất, từ chối khéo và chốt thời gian phù hợp cho cả hai bên.', [['Would Tuesday work for you?', 'Thứ Ba có tiện cho bạn không?'], ['I am afraid I am tied up that morning.', 'E là sáng hôm đó tôi bận mất rồi.'], ['How about we push it back an hour?', 'Hay là mình lùi lại một tiếng?']], '"Push back" là lùi lại, "bring forward" là dời lên sớm hơn.', 'office-meetings'],
      ]],
    ],
  },
  {
    id: 'ielts-speaking', title: 'IELTS Speaking 7.0+', category: 'Luyện thi', level: 'Nâng cao', cover: 'speaking', status: 'published', learners: 2340,
    description: 'Chiến lược trả lời cả ba phần thi Speaking, mở rộng ý và dùng từ vựng tự nhiên.',
    chapters: [
      ['Part 1: Trả lời tự nhiên', [
        ['Mở rộng câu trả lời ngắn', 10, 'Công thức trả lời, lý do, ví dụ giúp câu trả lời Part 1 đủ dài mà không lan man.', [['I am really into photography, mainly because it slows me down.', 'Tôi rất mê nhiếp ảnh, chủ yếu vì nó giúp tôi sống chậm lại.'], ['It depends on my schedule, but usually at weekends.', 'Còn tùy lịch của tôi, nhưng thường là cuối tuần.']], 'Hai đến ba câu là vừa đủ cho mỗi câu hỏi Part 1.', 'mixed-review'],
        ['Nói về thói quen và sở thích', 11, 'Dùng trạng từ tần suất và cụm từ chỉ sở thích thay cho "I like".', [['I tend to read before bed.', 'Tôi thường đọc sách trước khi ngủ.'], ['I am not a big fan of crowded places.', 'Tôi không thích lắm những nơi đông người.']], '"Tend to" giúp câu nói bớt tuyệt đối và tự nhiên hơn.', 'daily-life'],
      ]],
      ['Part 2: Kể chuyện', [
        ['Dựng dàn ý trong một phút', 14, 'Ghi chú theo bốn mốc: bối cảnh, sự kiện, cảm xúc, bài học.', [['I would like to talk about a trip I took last summer.', 'Tôi muốn kể về một chuyến đi hồi mùa hè năm ngoái.'], ['What struck me most was how friendly everyone was.', 'Điều gây ấn tượng nhất với tôi là mọi người đều rất thân thiện.']], 'Chỉ ghi từ khóa. Viết cả câu sẽ khiến bạn đọc thay vì nói.', 'travel-talk'],
        ['Tả cảm xúc và trải nghiệm', 12, 'Thay "happy" và "sad" bằng những tính từ chính xác hơn.', [['I was over the moon when I heard the news.', 'Tôi vui sướng tột độ khi nghe tin.'], ['Looking back, I am grateful for that experience.', 'Nhìn lại, tôi biết ơn trải nghiệm đó.']], 'Một thành ngữ dùng đúng chỗ có giá trị hơn ba thành ngữ gượng ép.', 'mixed-review'],
      ]],
    ],
  },
  {
    id: 'grammar-foundation', title: 'Ngữ pháp nền tảng cho người mới', category: 'Ngữ pháp', level: 'Cơ bản', cover: 'grammar', status: 'published', learners: 6870,
    description: 'Nắm chắc các thì cơ bản và cấu trúc câu qua ví dụ gần gũi với đời sống Việt Nam.',
    chapters: [
      ['Các thì thường gặp', [
        ['Hiện tại đơn', 9, 'Nói về thói quen, sự thật và lịch trình cố định.', [['I drink coffee every morning.', 'Tôi uống cà phê mỗi sáng.'], ['She works in Da Nang.', 'Cô ấy làm việc ở Đà Nẵng.']], 'Chủ ngữ he, she, it cần động từ thêm -s hoặc -es.', 'grammar-check'],
        ['Hiện tại tiếp diễn', 9, 'Diễn tả việc đang xảy ra hoặc kế hoạch gần đã chắc chắn.', [['I am learning English right now.', 'Tôi đang học tiếng Anh.'], ['We are meeting them tomorrow.', 'Ngày mai chúng tôi gặp họ.']], 'Các động từ chỉ trạng thái như know, like, want hiếm khi dùng dạng -ing.', 'grammar-check'],
        ['Quá khứ đơn', 10, 'Kể lại sự việc đã kết thúc tại một thời điểm xác định.', [['We visited Hue last month.', 'Tháng trước chúng tôi đã đến Huế.'], ['Did you sleep well?', 'Bạn ngủ có ngon không?']], 'Sau "did" luôn dùng động từ nguyên mẫu.', 'grammar-check'],
      ]],
      ['Câu và liên kết ý', [
        ['Câu điều kiện loại 1', 10, 'Nói về khả năng có thật trong tương lai.', [['If it rains, we will stay home.', 'Nếu trời mưa, chúng tôi sẽ ở nhà.'], ['I will call you if I need help.', 'Tôi sẽ gọi bạn nếu cần giúp.']], 'Không dùng "will" trong mệnh đề chứa "if".', 'grammar-check'],
      ]],
    ],
  },
  {
    id: 'travel-english', title: 'Tiếng Anh du lịch', category: 'Đời sống', level: 'Cơ bản', cover: 'travel', status: 'published', learners: 3510,
    description: 'Tự tin ở sân bay, khách sạn, nhà hàng và khi hỏi đường ở nước ngoài.',
    chapters: [
      ['Trên đường đi', [
        ['Làm thủ tục ở sân bay', 8, 'Các mẫu câu tại quầy làm thủ tục và cửa an ninh.', [['I would like an aisle seat, please.', 'Cho tôi ghế cạnh lối đi.'], ['Where can I pick up my luggage?', 'Tôi lấy hành lý ở đâu?']], '"Aisle" đọc là /aɪl/, chữ s không phát âm.', 'travel-talk'],
        ['Hỏi đường và đi lại', 9, 'Hỏi đường lịch sự và hiểu chỉ dẫn.', [['Excuse me, how do I get to the station?', 'Xin lỗi, đi đến nhà ga thế nào ạ?'], ['Go straight and turn left at the lights.', 'Đi thẳng rồi rẽ trái ở đèn giao thông.']], 'Nhắc lại chỉ dẫn để chắc chắn bạn nghe đúng.', 'travel-talk'],
      ]],
      ['Khi đến nơi', [
        ['Nhận phòng và gọi món', 10, 'Đặt phòng, yêu cầu dịch vụ và gọi món theo khẩu vị.', [['I have a reservation under Nguyen.', 'Tôi có đặt phòng tên Nguyễn.'], ['Could we have the bill, please?', 'Cho chúng tôi xin hóa đơn.']], 'Dùng "Could we have…" thay cho "Give me…".', 'travel-talk'],
      ]],
    ],
  },
  {
    id: 'daily-conversation', title: 'Hội thoại hằng ngày', category: 'Đời sống', level: 'Cơ bản', cover: 'daily', status: 'published', learners: 5290,
    description: 'Những đoạn hội thoại ngắn về gia đình, công việc nhà, mua sắm và cuối tuần.',
    chapters: [
      ['Chuyện thường ngày', [
        ['Bắt chuyện với người mới', 8, 'Mở lời, giữ nhịp và kết thúc cuộc trò chuyện.', [['How is your day going?', 'Hôm nay của bạn thế nào?'], ['It was great talking to you.', 'Nói chuyện với bạn thật vui.']], 'Câu hỏi mở bắt đầu bằng How và What giúp cuộc trò chuyện kéo dài.', 'daily-life'],
        ['Mua sắm và trả giá', 9, 'Hỏi giá, thử đồ và thương lượng.', [['How much is this?', 'Cái này bao nhiêu tiền?'], ['Do you have it in a smaller size?', 'Bạn có cỡ nhỏ hơn không?']], '"Can you do any better on the price?" là cách trả giá lịch sự.', 'daily-life'],
      ]],
    ],
  },
  {
    id: 'toeic-listening', title: 'TOEIC Listening tăng tốc', category: 'Luyện thi', level: 'Trung cấp', cover: 'listening', status: 'draft', learners: 0,
    description: 'Luyện nghe theo dạng bài TOEIC, nhận diện bẫy âm gần giống và từ khóa.',
    chapters: [
      ['Làm quen dạng bài', [
        ['Mô tả tranh', 12, 'Nghe và chọn câu mô tả đúng bức tranh.', [['A man is reviewing some documents.', 'Một người đàn ông đang xem lại tài liệu.']], 'Tập trung vào động từ trước, danh từ sau.', 'mixed-review'],
      ]],
    ],
  },
]

export const courses = catalog.map(({ chapters: _chapters, ...course }, index) => ({
  ...course,
  updatedAt: `2026-12-${String(18 - index * 2).padStart(2, '0')}T09:00:00.000Z`,
}))

export const chapters = catalog.flatMap((course) =>
  course.chapters.map(([title], index) => ({
    id: `${course.id}-c${index + 1}`, courseId: course.id, title, position: index + 1,
  })),
)

export const lessons = catalog.flatMap((course) => {
  let position = 0
  return course.chapters.flatMap(([, items], chapterIndex) =>
    items.map(([title, minutes, summary, phrases, tip, exerciseId]) => {
      position += 1
      return {
        id: `${course.id}-l${position}`,
        courseId: course.id,
        chapterId: `${course.id}-c${chapterIndex + 1}`,
        position, title, minutes, summary,
        phrases: phrases.map(([en, vi]) => ({ en, vi })),
        tip, exerciseId,
      }
    }),
  )
})
