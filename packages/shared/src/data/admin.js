export const users = [
  ['Nguyễn Minh Anh', 'minhanh@nuti.demo', 'learner', 'active', 'B2', '2026-08-02'],
  ['Trần Quốc Bảo', 'admin@nuti.demo', 'admin', 'active', 'C1', '2026-05-14'],
  ['Lê Thu Hà', 'thuha@nuti.demo', 'editor', 'active', 'C1', '2026-06-21'],
  ['Phạm Gia Huy', 'giahuy@nuti.demo', 'learner', 'active', 'A2', '2026-11-08'],
  ['Võ Ngọc Lan', 'ngoclan@nuti.demo', 'learner', 'suspended', 'B1', '2026-09-17'],
  ['Đặng Hoàng Nam', 'hoangnam@nuti.demo', 'learner', 'active', 'B1', '2026-10-30'],
  ['Bùi Khánh Linh', 'khanhlinh@nuti.demo', 'learner', 'active', 'A1', '2026-12-05'],
  ['Hồ Đức Tài', 'ductai@nuti.demo', 'learner', 'active', 'B2', '2026-12-12'],
].map(([name, email, role, status, level, joined], index) => ({
  id: `user-${index + 1}`, name, email, role, status, level, createdAt: `${joined}T03:00:00.000Z`,
}))

export const wordSets = [
  { id: 'set-office', title: 'Tuần đầu đi làm', description: 'Từ vựng họp hành, email và hạn chót.', level: 'Trung cấp', words: ['deadline', 'feedback', 'schedule', 'milestone', 'collaborate', 'negotiate'], status: 'published' },
  { id: 'set-emotions', title: 'Gọi tên cảm xúc', description: 'Nói chính xác hơn "happy" và "sad".', level: 'Trung cấp', words: ['grateful', 'anxious', 'overwhelmed', 'nostalgia'], status: 'published' },
  { id: 'set-travel', title: 'Sẵn sàng lên đường', description: 'Những từ cần cho mọi chuyến đi.', level: 'Cơ bản', words: ['journey', 'itinerary', 'breathtaking', 'luggage', 'take off'], status: 'published' },
  { id: 'set-green', title: 'Sống xanh', description: 'Môi trường và lối sống bền vững.', level: 'Trung cấp', words: ['sustainable', 'habit', 'affordable'], status: 'draft' },
]

/** Số liệu minh họa cho trang quản trị; thay bằng truy vấn tổng hợp khi có backend. */
export const platformStats = {
  weeklyLearners: [
    ['06/10', 5120], ['13/10', 5380], ['20/10', 5710], ['27/10', 5640], ['03/11', 6050], ['10/11', 6420],
    ['17/11', 6890], ['24/11', 7150], ['01/12', 7480], ['08/12', 7920], ['15/12', 8260], ['22/12', 8540],
  ].map(([label, value]) => ({ label, value })),
  minutesByFeature: [
    { label: 'Flashcard', value: 38400 }, { label: 'Khóa học', value: 31250 }, { label: 'Bài tập', value: 22100 },
    { label: 'Dịch thuật', value: 14800 }, { label: 'Từ điển', value: 9650 },
  ],
  retention: [
    { label: 'Ngày 1', value: 72 }, { label: 'Ngày 7', value: 48 }, { label: 'Ngày 14', value: 39 }, { label: 'Ngày 30', value: 31 },
  ],
  totalLearners: 12480,
}
