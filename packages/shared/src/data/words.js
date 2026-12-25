import { slugify } from '../utils/text.js'

/** [từ, IPA, từ loại, cấp độ, chủ đề, nghĩa Việt (ngăn bằng ;), định nghĩa Anh, ví dụ, dịch ví dụ, đồng nghĩa, trái nghĩa] */
const rows = [
  ['serendipity', '/ˌser.ənˈdɪp.ə.ti/', 'noun', 'C1', 'Cảm xúc', 'sự tình cờ may mắn; cơ duyên bất ngờ', 'The occurrence of happy or valuable events by chance.', 'Finding that cozy bookstore on a rainy day in Da Lat was pure serendipity.', 'Tìm thấy hiệu sách ấm cúng đó vào một ngày mưa ở Đà Lạt quả là sự tình cờ may mắn.', 'chance, fluke, good fortune', 'misfortune, bad luck'],
  ['resilient', '/rɪˈzɪl.jənt/', 'adjective', 'B2', 'Tính cách', 'kiên cường; mau phục hồi', 'Able to recover quickly after something difficult has happened.', 'Small businesses had to become more resilient after the storm.', 'Các doanh nghiệp nhỏ buộc phải kiên cường hơn sau cơn bão.', 'tough, strong, adaptable', 'fragile, vulnerable'],
  ['articulate', '/ɑːrˈtɪk.jə.lət/', 'adjective', 'C1', 'Giao tiếp', 'lưu loát; diễn đạt rõ ràng', 'Able to express thoughts and feelings easily and clearly.', 'She gave an articulate presentation about renewable energy.', 'Cô ấy đã có một bài thuyết trình lưu loát về năng lượng tái tạo.', 'eloquent, fluent, clear', 'inarticulate, hesitant'],
  ['milestone', '/ˈmaɪl.stoʊn/', 'noun', 'B2', 'Công việc', 'cột mốc quan trọng', 'An important event or stage in the development of something.', 'Launching the first version was a major milestone for our team.', 'Ra mắt phiên bản đầu tiên là một cột mốc lớn của nhóm chúng tôi.', 'landmark, turning point', ''],
  ['pragmatic', '/præɡˈmæt.ɪk/', 'adjective', 'C1', 'Tính cách', 'thực tế; thực dụng', 'Solving problems in a sensible way based on real conditions.', 'We need a pragmatic solution, not a perfect one.', 'Chúng ta cần một giải pháp thực tế, không phải một giải pháp hoàn hảo.', 'practical, realistic, sensible', 'idealistic, impractical'],
  ['streamline', '/ˈstriːm.laɪn/', 'verb', 'B2', 'Công việc', 'tinh gọn; tối ưu quy trình', 'To make a system or process simpler and more effective.', 'The new software helped us streamline the hiring process.', 'Phần mềm mới giúp chúng tôi tinh gọn quy trình tuyển dụng.', 'simplify, optimise', 'complicate'],
  ['collaborate', '/kəˈlæb.ə.reɪt/', 'verb', 'B2', 'Công việc', 'hợp tác; cộng tác', 'To work with someone else to produce or achieve something.', 'Designers and engineers collaborate closely on every feature.', 'Nhà thiết kế và kỹ sư hợp tác chặt chẽ trong từng tính năng.', 'cooperate, team up', 'compete'],
  ['deadline', '/ˈded.laɪn/', 'noun', 'B1', 'Công việc', 'hạn chót', 'A time or day by which something must be done.', 'The deadline for the report is Friday afternoon.', 'Hạn chót của bản báo cáo là chiều thứ Sáu.', 'due date, time limit', ''],
  ['negotiate', '/nəˈɡoʊ.ʃi.eɪt/', 'verb', 'B2', 'Công việc', 'đàm phán; thương lượng', 'To discuss something formally in order to reach an agreement.', 'They negotiated a better price with the supplier.', 'Họ đã thương lượng được mức giá tốt hơn với nhà cung cấp.', 'bargain, discuss terms', ''],
  ['feedback', '/ˈfiːd.bæk/', 'noun', 'B1', 'Công việc', 'phản hồi; góp ý', 'Comments about how well someone is doing something.', 'I would love some feedback on my draft.', 'Tôi rất muốn nhận góp ý cho bản nháp của mình.', 'comments, response', ''],
  ['schedule', '/ˈskedʒ.uːl/', 'noun', 'A2', 'Công việc', 'lịch trình; thời gian biểu', 'A list of planned activities and the times they will happen.', 'My schedule is full until Thursday.', 'Lịch của tôi kín đến thứ Năm.', 'timetable, agenda', ''],
  ['confident', '/ˈkɑːn.fə.dənt/', 'adjective', 'B1', 'Tính cách', 'tự tin', 'Certain about your own ability or about something.', 'He feels more confident speaking English at work now.', 'Giờ đây anh ấy tự tin hơn khi nói tiếng Anh ở chỗ làm.', 'self-assured, certain', 'insecure, unsure'],
  ['reliable', '/rɪˈlaɪ.ə.bəl/', 'adjective', 'B1', 'Tính cách', 'đáng tin cậy', 'Able to be trusted or depended on.', 'We are looking for a reliable partner in Hanoi.', 'Chúng tôi đang tìm một đối tác đáng tin cậy ở Hà Nội.', 'dependable, trustworthy', 'unreliable'],
  ['curious', '/ˈkjʊr.i.əs/', 'adjective', 'B1', 'Tính cách', 'tò mò; ham hiểu biết', 'Interested in learning about people or things around you.', 'Curious learners ask a lot of questions.', 'Những người học ham hiểu biết thường đặt rất nhiều câu hỏi.', 'inquisitive, interested', 'indifferent'],
  ['generous', '/ˈdʒen.ər.əs/', 'adjective', 'B1', 'Tính cách', 'hào phóng; rộng lượng', 'Willing to give money, help or time freely.', 'It was generous of you to share your notes.', 'Bạn thật rộng lượng khi chia sẻ ghi chú của mình.', 'giving, kind', 'selfish, stingy'],
  ['grateful', '/ˈɡreɪt.fəl/', 'adjective', 'B1', 'Cảm xúc', 'biết ơn', 'Feeling thankful because someone has been kind to you.', 'I am grateful for your support.', 'Tôi biết ơn sự hỗ trợ của bạn.', 'thankful, appreciative', 'ungrateful'],
  ['anxious', '/ˈæŋk.ʃəs/', 'adjective', 'B1', 'Cảm xúc', 'lo lắng; bồn chồn', 'Worried and nervous about something.', 'She was anxious before the interview.', 'Cô ấy lo lắng trước buổi phỏng vấn.', 'worried, nervous', 'calm, relaxed'],
  ['overwhelmed', '/ˌoʊ.vɚˈwelmd/', 'adjective', 'B2', 'Cảm xúc', 'quá tải; choáng ngợp', 'Feeling that there is too much to deal with.', 'New students often feel overwhelmed in the first week.', 'Sinh viên mới thường thấy quá tải trong tuần đầu.', 'swamped, overloaded', 'in control'],
  ['nostalgia', '/nɑːˈstæl.dʒə/', 'noun', 'C1', 'Cảm xúc', 'nỗi hoài niệm', 'A warm, slightly sad feeling about happy times in the past.', 'The old song filled him with nostalgia.', 'Bài hát cũ khiến anh ấy tràn ngập hoài niệm.', 'longing, reminiscence', ''],
  ['persuade', '/pɚˈsweɪd/', 'verb', 'B1', 'Giao tiếp', 'thuyết phục', 'To make someone agree to do something by giving reasons.', 'He persuaded his parents to let him study abroad.', 'Anh ấy đã thuyết phục bố mẹ cho đi du học.', 'convince, influence', 'dissuade, discourage'],
  ['clarify', '/ˈkler.ə.faɪ/', 'verb', 'B2', 'Giao tiếp', 'làm rõ', 'To make something easier to understand by explaining it.', 'Could you clarify what you mean by "soon"?', 'Bạn có thể làm rõ ý của bạn khi nói "sớm" không?', 'explain, make clear', 'confuse'],
  ['fluent', '/ˈfluː.ənt/', 'adjective', 'B1', 'Giao tiếp', 'trôi chảy; thông thạo', 'Able to speak a language easily, quickly and well.', 'She is fluent in English and Japanese.', 'Cô ấy thông thạo tiếng Anh và tiếng Nhật.', 'proficient, articulate', 'halting'],
  ['misunderstanding', '/ˌmɪs.ʌn.dɚˈstæn.dɪŋ/', 'noun', 'B1', 'Giao tiếp', 'sự hiểu lầm', 'A situation in which someone does not understand something correctly.', 'A short call can clear up a misunderstanding.', 'Một cuộc gọi ngắn có thể giải tỏa hiểu lầm.', 'confusion, mix-up', 'understanding'],
  ['journey', '/ˈdʒɝː.ni/', 'noun', 'A2', 'Du lịch', 'hành trình; chuyến đi', 'The act of travelling from one place to another.', 'The journey from Hue to Da Nang takes about two hours.', 'Hành trình từ Huế đến Đà Nẵng mất khoảng hai tiếng.', 'trip, voyage', ''],
  ['itinerary', '/aɪˈtɪn.ə.rer.i/', 'noun', 'B2', 'Du lịch', 'lịch trình chuyến đi', 'A detailed plan of a journey.', 'Our itinerary includes three days in Hoi An.', 'Lịch trình của chúng tôi có ba ngày ở Hội An.', 'travel plan, route', ''],
  ['breathtaking', '/ˈbreθˌteɪ.kɪŋ/', 'adjective', 'B2', 'Du lịch', 'đẹp ngoạn mục', 'Extremely beautiful or surprising.', 'The view from the pass was breathtaking.', 'Khung cảnh nhìn từ con đèo đẹp ngoạn mục.', 'stunning, spectacular', 'ordinary, dull'],
  ['luggage', '/ˈlʌɡ.ɪdʒ/', 'noun', 'A2', 'Du lịch', 'hành lý', 'The bags and suitcases you take when you travel.', 'You can leave your luggage at the front desk.', 'Bạn có thể gửi hành lý ở quầy lễ tân.', 'baggage, bags', ''],
  ['affordable', '/əˈfɔːr.də.bəl/', 'adjective', 'B1', 'Đời sống', 'giá phải chăng', 'Not expensive; within your budget.', 'We found an affordable apartment near the office.', 'Chúng tôi tìm được căn hộ giá phải chăng gần văn phòng.', 'reasonable, inexpensive', 'expensive, costly'],
  ['habit', '/ˈhæb.ɪt/', 'noun', 'A2', 'Đời sống', 'thói quen', 'Something you do often and regularly.', 'Reading before bed is a good habit.', 'Đọc sách trước khi ngủ là một thói quen tốt.', 'routine, practice', ''],
  ['consistent', '/kənˈsɪs.tənt/', 'adjective', 'B2', 'Đời sống', 'đều đặn; nhất quán', 'Always happening or behaving in the same way.', 'Consistent practice matters more than long sessions.', 'Luyện tập đều đặn quan trọng hơn những buổi học dài.', 'steady, regular', 'inconsistent, irregular'],
  ['improve', '/ɪmˈpruːv/', 'verb', 'A2', 'Đời sống', 'cải thiện; tiến bộ', 'To become better or make something better.', 'Your pronunciation has improved a lot.', 'Phát âm của bạn đã tiến bộ rất nhiều.', 'enhance, get better', 'worsen'],
  ['sustainable', '/səˈsteɪ.nə.bəl/', 'adjective', 'B2', 'Đời sống', 'bền vững', 'Able to continue over time without harming the environment.', 'More cafes are switching to sustainable packaging.', 'Ngày càng nhiều quán cà phê chuyển sang bao bì bền vững.', 'eco-friendly, lasting', 'unsustainable'],
  ['commute', '/kəˈmjuːt/', 'verb', 'B1', 'Đời sống', 'đi lại hằng ngày (đi làm, đi học)', 'To travel regularly between home and work.', 'I commute by motorbike every morning.', 'Mỗi sáng tôi đi làm bằng xe máy.', 'travel to work', ''],
  ['take off', '/ˌteɪk ˈɑːf/', 'phrasal verb', 'B1', 'Du lịch', 'cất cánh; cởi ra', 'To leave the ground and start flying.', 'The plane takes off at six in the morning.', 'Máy bay cất cánh lúc sáu giờ sáng.', 'depart, lift off', 'land'],
]

const list = (value) => value.split(', ').filter(Boolean)

export const words = rows.map(
  ([word, ipa, pos, level, topic, meanings, definition, example, exampleVi, synonyms, antonyms]) => ({
    id: `word-${slugify(word)}`,
    word, ipa, pos, level, topic,
    meanings: meanings.split('; '),
    definition, example, exampleVi,
    synonyms: list(synonyms),
    antonyms: list(antonyms),
    status: word === 'sustainable' ? 'draft' : 'published',
    updatedAt: '2026-12-10T08:00:00.000Z',
  }),
)
