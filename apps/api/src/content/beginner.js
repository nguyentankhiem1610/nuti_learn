// Khóa "Tiếng Anh cho người mới bắt đầu": 4 chương, 12 bài, mỗi bài có một bộ bài tập đủ sáu dạng.
// Nạp vào MongoDB bằng: npm run lessons. Mã (id) cố định, đừng đổi, vì tiến độ học của người dùng gắn với mã bài.
import { slugify } from '@nuti/shared'

const COURSE_ID = 'beginner-english'

/**
 * Chương: [tên, [bài...]]. Mỗi bài có:
 * phrases: [[câu Anh, câu Việt], ...]
 * questions: [dạng, đề bài, ngữ liệu, đáp án (| là đáp án thay thế), phương án hoặc cặp, giải thích]
 */
const catalog = [
  ['Làm quen', [
    {
      set: 'beginner-greetings', title: 'Chào hỏi và tạm biệt', minutes: 6,
      summary: 'Chào theo buổi trong ngày, hỏi thăm ngắn gọn và nói lời tạm biệt.',
      phrases: [
        ['Good morning!', 'Chào buổi sáng!'],
        ['Good evening!', 'Chào buổi tối!'],
        ['How are you?', 'Bạn khỏe không?'],
        ["I'm fine, thank you. And you?", 'Tôi khỏe, cảm ơn bạn. Còn bạn?'],
        ['Goodbye! See you tomorrow.', 'Tạm biệt! Hẹn gặp bạn ngày mai.'],
      ],
      tip: '"Good night" là lời chúc ngủ ngon khi chia tay buổi tối. Khi mới gặp nhau vào buổi tối, hãy nói "Good evening".',
      description: 'Lời chào theo buổi, hỏi thăm và tạm biệt.', skill: 'Giao tiếp',
      questions: [
        ['multiple_choice', 'Chọn lời chào phù hợp', 'Bạn gặp đồng nghiệp lúc 8 giờ sáng.', 'Good morning!', ['Good morning!', 'Good evening!', 'Good night!', 'Goodbye!'], '"Morning" là buổi sáng.'],
        ['matching', 'Nối câu với nghĩa tiếng Việt', '', '', [['Good morning', 'chào buổi sáng'], ['Good evening', 'chào buổi tối'], ['Good night', 'chúc ngủ ngon'], ['Goodbye', 'tạm biệt']], '"Good evening" để chào, "Good night" để chia tay.'],
        ['fill_blank', 'Điền từ còn thiếu', 'How ___ you?', 'are', [], 'Với "you" luôn dùng "are".'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Hẹn gặp bạn ngày mai.', 'See you tomorrow', [], '"See you" + thời gian là cách hẹn gặp lại rất thông dụng.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'Good evening!', 'Good evening!', ['Good morning!', 'Good evening!', 'Good night!'], 'Chú ý phần sau từ "good".'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tôi khỏe, cảm ơn bạn.', "I'm fine, thank you|I'm fine, thanks|I'm good, thank you|I'm good, thanks|I'm well, thank you|I'm well, thanks", [], '"I\'m" là dạng viết gọn của "I am".'],
      ],
    },
    {
      set: 'beginner-names', title: 'Tên và quê quán', minutes: 7,
      summary: 'Giới thiệu tên, nơi bạn đến từ và hỏi lại người đối diện.',
      phrases: [
        ['My name is Lan.', 'Tên tôi là Lan.'],
        ["What's your name?", 'Bạn tên là gì?'],
        ["I'm from Vietnam.", 'Tôi đến từ Việt Nam.'],
        ['Where are you from?', 'Bạn đến từ đâu?'],
        ['I live in Can Tho.', 'Tôi sống ở Cần Thơ.'],
      ],
      tip: '"I\'m from" nói về quê quán, còn "I live in" nói về nơi bạn đang ở. Hai nơi này có thể khác nhau.',
      description: 'Nói tên, quê quán và nơi đang sống.', skill: 'Giao tiếp',
      questions: [
        ['multiple_choice', 'Chọn câu trả lời đúng', "What's your name?", 'My name is Lan.', ['My name is Lan.', "I'm from Vietnam.", "I'm fine, thank you.", 'See you tomorrow.'], 'Câu hỏi này hỏi tên, nên trả lời bằng "My name is...".'],
        ['fill_blank', 'Điền giới từ', "I'm ___ Vietnam.", 'from', [], '"Be from" + nơi chốn nghĩa là đến từ đâu.'],
        ['ordering', 'Sắp xếp thành câu hỏi', 'Bạn đến từ đâu?', 'Where are you from', [], 'Từ để hỏi "where" đứng đầu, "from" đứng cuối câu.'],
        ['matching', 'Nối câu hỏi với câu trả lời', '', '', [["What's your name?", 'My name is Nam.'], ['Where are you from?', "I'm from Vietnam."], ['How are you?', "I'm fine, thanks."]], '"What" hỏi cái gì, "where" hỏi ở đâu, "how" hỏi thế nào.'],
        ['listening', 'Nghe và gõ lại câu', 'I live in Hanoi.', 'I live in Hanoi|I live in Ha Noi', [], '"Live in" + tên thành phố.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tên tôi là Nam.', "My name is Nam|My name's Nam|I am Nam", [], '"My name is" + tên.'],
      ],
    },
    {
      set: 'beginner-jobs', title: 'Nói về nghề nghiệp', minutes: 7,
      summary: 'Dùng am, is, are để nói bạn và người khác làm nghề gì.',
      phrases: [
        ['I am a student.', 'Tôi là học sinh.'],
        ['She is a doctor.', 'Cô ấy là bác sĩ.'],
        ['They are teachers.', 'Họ là giáo viên.'],
        ['What do you do?', 'Bạn làm nghề gì?'],
        ['He is not a driver.', 'Anh ấy không phải là tài xế.'],
      ],
      tip: 'Khi nói nghề của một người, luôn có "a" hoặc "an" trước tên nghề: "I am a student", không nói "I am student".',
      description: 'Động từ am, is, are và tên các nghề quen thuộc.', skill: 'Ngữ pháp',
      questions: [
        ['multiple_choice', 'Chọn từ đúng', 'She ___ a doctor.', 'is', ['am', 'is', 'are', 'do'], 'I đi với am. He, she, it đi với is. You, we, they đi với are.'],
        ['fill_blank', 'Điền am, is hoặc are', 'They ___ teachers.', 'are', [], '"They" là số nhiều nên dùng "are".'],
        ['matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['student', 'học sinh'], ['teacher', 'giáo viên'], ['doctor', 'bác sĩ'], ['driver', 'tài xế']], 'Nhiều từ chỉ nghề kết thúc bằng -er hoặc -or.'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Anh ấy không phải là tài xế.', 'He is not a driver', [], 'Câu phủ định: đặt "not" ngay sau am, is, are.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'He is a teacher.', 'He is a teacher.', ['She is a teacher.', 'He is a teacher.', 'He is a doctor.'], 'Phân biệt "he" (anh ấy) và "she" (cô ấy).'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tôi là học sinh.', 'I am a student|I am a pupil', [], 'Đừng quên "a" trước "student".'],
      ],
    },
  ]],
  ['Người và vật quanh bạn', [
    {
      set: 'beginner-family', title: 'Gia đình của tôi', minutes: 7,
      summary: 'Giới thiệu người thân bằng my, your, his, her và nói bạn có mấy anh chị em.',
      phrases: [
        ['This is my mother.', 'Đây là mẹ tôi.'],
        ['His name is Tuan.', 'Tên anh ấy là Tuấn.'],
        ['I have two brothers.', 'Tôi có hai anh em trai.'],
        ['She has one sister.', 'Cô ấy có một chị em gái.'],
        ['Do you have any children?', 'Bạn có con chưa?'],
      ],
      tip: 'Tiếng Anh không phân biệt anh với em trai: cả hai đều là "brother". Muốn nói rõ, dùng "older brother" (anh) và "younger brother" (em trai).',
      description: 'Từ chỉ người thân, my, his, her và have, has.', skill: 'Từ vựng',
      questions: [
        ['matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['mother', 'mẹ'], ['father', 'bố'], ['brother', 'anh hoặc em trai'], ['sister', 'chị hoặc em gái']], 'Bốn từ này đều kết thúc bằng -er.'],
        ['multiple_choice', 'Chọn từ đúng', 'She ___ one sister.', 'has', ['have', 'has', 'is', 'are'], 'He, she, it đi với "has". Các ngôi còn lại đi với "have".'],
        ['fill_blank', 'Điền từ nghĩa là "của tôi"', 'This is ___ father.', 'my', [], '"My" đứng trước danh từ: my father, my house.'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Tôi có hai anh em trai.', 'I have two brothers', [], 'Từ hai trở lên, danh từ thêm -s: two brothers.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'This is my mother.', 'This is my mother.', ['This is my brother.', 'This is my mother.', 'This is my father.'], '"Mother" và "brother" chỉ khác nhau âm đầu.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Đây là chị gái tôi.', 'This is my sister|This is my older sister|This is my elder sister|This is my big sister', [], '"This is" dùng để giới thiệu người ở ngay cạnh bạn.'],
      ],
    },
    {
      set: 'beginner-objects', title: 'Đồ vật hằng ngày', minutes: 7,
      summary: 'Hỏi và gọi tên đồ vật với this, that, a và an.',
      phrases: [
        ['What is this?', 'Đây là cái gì?'],
        ["It's a phone.", 'Đó là một cái điện thoại.'],
        ['That is an umbrella.', 'Kia là một cái ô.'],
        ['Is this your bag?', 'Đây có phải túi của bạn không?'],
        ["Yes, it is. / No, it isn't.", 'Phải. / Không phải.'],
      ],
      tip: 'Dùng "an" trước âm nguyên âm: an umbrella, an apple, an egg. Dùng "a" trước các âm còn lại: a phone, a key.',
      description: 'This, that, a, an và tên đồ vật quen thuộc.', skill: 'Từ vựng',
      questions: [
        ['multiple_choice', 'Chọn từ đúng', 'That is ___ umbrella.', 'an', ['a', 'an', 'is', 'are'], '"Umbrella" bắt đầu bằng âm nguyên âm nên dùng "an".'],
        ['fill_blank', 'Điền từ còn thiếu', 'What ___ this?', 'is', [], '"This" là số ít nên đi với "is".'],
        ['matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['phone', 'điện thoại'], ['key', 'chìa khóa'], ['umbrella', 'cái ô'], ['bag', 'cái túi']], 'Đây là những thứ bạn hay mang theo khi ra ngoài.'],
        ['ordering', 'Sắp xếp thành câu hỏi', 'Đây có phải túi của bạn không?', 'Is this your bag', [], 'Câu hỏi có hoặc không: đưa "is" lên đầu câu.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'It is a key.', 'It is a key.', ['It is a bag.', 'It is a key.', 'It is a phone.'], 'Nghe kỹ từ cuối câu.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Đây là một cái điện thoại.', "This is a phone|It's a phone|This is a telephone|This is a mobile phone|This is a cell phone", [], '"This" chỉ vật ở gần, "that" chỉ vật ở xa.'],
      ],
    },
    {
      set: 'beginner-colors', title: 'Màu sắc và miêu tả', minutes: 7,
      summary: 'Tả đồ vật bằng màu sắc và vài tính từ đơn giản.',
      phrases: [
        ['My car is red.', 'Xe ô tô của tôi màu đỏ.'],
        ['I have a black cat.', 'Tôi có một con mèo đen.'],
        ['It is a big house.', 'Đó là một ngôi nhà to.'],
        ['What color is your shirt?', 'Áo của bạn màu gì?'],
        ['This bag is new, but it is small.', 'Cái túi này mới nhưng nhỏ.'],
      ],
      tip: 'Tính từ đứng trước danh từ, ngược với tiếng Việt: "a black cat" là "con mèo đen".',
      description: 'Màu sắc, to nhỏ, mới cũ và vị trí của tính từ.', skill: 'Ngữ pháp',
      questions: [
        ['multiple_choice', 'Chọn câu đúng', 'Tôi có một con mèo đen.', 'I have a black cat.', ['I have a black cat.', 'I have a cat black.', 'I have black a cat.'], 'Tính từ "black" đứng trước danh từ "cat".'],
        ['matching', 'Nối màu với nghĩa tiếng Việt', '', '', [['red', 'đỏ'], ['green', 'xanh lá'], ['white', 'trắng'], ['black', 'đen']], 'Màu xanh dương là "blue", khác với "green".'],
        ['fill_blank', 'Điền từ trái nghĩa với "small"', 'It is not a small house. It is a ___ house.', 'big|large', [], '"Big" và "large" đều nghĩa là to.'],
        ['ordering', 'Sắp xếp thành câu hỏi', 'Áo của bạn màu gì?', 'What color is your shirt', [], 'Người Mỹ viết "color", người Anh viết "colour".'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'My car is red.', 'My car is red.', ['My cat is red.', 'My car is red.', 'My car is green.'], 'Phân biệt "car" (ô tô) và "cat" (con mèo).'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Cái túi này mới.', 'This bag is new', [], '"This" + danh từ + is + tính từ.'],
      ],
    },
  ]],
  ['Một ngày của tôi', [
    {
      set: 'beginner-time', title: 'Số đếm và giờ giấc', minutes: 8,
      summary: 'Đếm số, hỏi giờ và nói giờ hẹn.',
      phrases: [
        ['What time is it?', 'Mấy giờ rồi?'],
        ["It's seven o'clock.", 'Bây giờ là bảy giờ.'],
        ["It's half past nine.", 'Bây giờ là chín giờ rưỡi.'],
        ['The class starts at eight.', 'Lớp học bắt đầu lúc tám giờ.'],
        ['I am twenty years old.', 'Tôi hai mươi tuổi.'],
      ],
      tip: '"O\'clock" chỉ dùng cho giờ chẵn. Giờ rưỡi nói "half past", ví dụ "half past nine" là chín giờ rưỡi.',
      description: 'Số đếm, hỏi giờ và nói tuổi.', skill: 'Tổng hợp',
      questions: [
        ['matching', 'Nối số với chữ', '', '', [['seven', '7'], ['twelve', '12'], ['fifteen', '15'], ['fifty', '50']], 'Đuôi -teen là số từ 13 đến 19, đuôi -ty là số tròn chục.'],
        ['multiple_choice', 'Chọn câu đúng với 9 giờ 30', '9:30', "It's half past nine.", ["It's half past nine.", "It's nine o'clock.", "It's half past ten."], '"Half past nine" là quá chín giờ nửa tiếng.'],
        ['fill_blank', 'Điền giới từ', 'The class starts ___ eight.', 'at', [], 'Trước giờ cụ thể dùng "at".'],
        ['ordering', 'Sắp xếp thành câu hỏi', 'Mấy giờ rồi?', 'What time is it', [], 'Đây là câu hỏi giờ thông dụng nhất.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'It is five fifteen.', 'It is five fifteen.', ['It is five fifty.', 'It is five fifteen.', 'It is nine fifteen.'], '"Fifteen" nhấn vào âm cuối, "fifty" nhấn vào âm đầu.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tôi hai mươi tuổi.', 'I am twenty years old|I am 20 years old|I am twenty|I am 20', [], 'Nói tuổi bằng "am, is, are", không dùng "have".'],
      ],
    },
    {
      set: 'beginner-routine', title: 'Thói quen hằng ngày', minutes: 8,
      summary: 'Kể những việc bạn làm mỗi ngày từ sáng đến tối.',
      phrases: [
        ['I get up at six.', 'Tôi thức dậy lúc sáu giờ.'],
        ['I have breakfast at home.', 'Tôi ăn sáng ở nhà.'],
        ['She goes to work by bus.', 'Cô ấy đi làm bằng xe buýt.'],
        ["I don't watch TV in the morning.", 'Tôi không xem tivi vào buổi sáng.'],
        ['What time do you go to bed?', 'Bạn đi ngủ lúc mấy giờ?'],
      ],
      tip: 'Với he, she, it, động từ thêm -s hoặc -es: I go, she goes. Đây là lỗi người mới học hay quên nhất.',
      description: 'Kể một ngày của bạn bằng câu ngắn.', skill: 'Ngữ pháp',
      questions: [
        ['multiple_choice', 'Chọn dạng đúng của động từ', 'She ___ to work by bus.', 'goes', ['go', 'goes', 'going', 'is go'], 'Chủ ngữ "she" nên "go" thành "goes".'],
        ['fill_blank', 'Điền từ còn thiếu', 'I get ___ at six.', 'up', [], '"Get up" là thức dậy, ra khỏi giường.'],
        ['matching', 'Nối cụm từ với nghĩa tiếng Việt', '', '', [['get up', 'thức dậy'], ['have breakfast', 'ăn sáng'], ['go to work', 'đi làm'], ['go to bed', 'đi ngủ']], 'Hãy học cả cụm, đừng học từng từ rời.'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Tôi ăn sáng ở nhà.', 'I have breakfast at home', [], 'Thứ tự: ai, làm gì, ở đâu.'],
        ['listening', 'Nghe và gõ lại câu', 'I go to bed at ten.', 'I go to bed at ten|I go to bed at 10', [], '"Go to bed" là đi ngủ.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tôi không xem tivi.', "I don't watch TV|I don't watch television", [], 'Câu phủ định: I + don\'t + động từ.'],
      ],
    },
    {
      set: 'beginner-week', title: 'Các ngày trong tuần', minutes: 7,
      summary: 'Gọi tên bảy ngày trong tuần và nói bạn làm gì vào ngày nào.',
      phrases: [
        ['What day is it today?', 'Hôm nay là thứ mấy?'],
        ["It's Monday.", 'Hôm nay là thứ Hai.'],
        ['I play football on Sunday.', 'Tôi đá bóng vào Chủ nhật.'],
        ['We work from Monday to Friday.', 'Chúng tôi làm việc từ thứ Hai đến thứ Sáu.'],
        ['Are you free on Saturday?', 'Thứ Bảy bạn có rảnh không?'],
      ],
      tip: 'Tên các ngày luôn viết hoa chữ cái đầu. Trước ngày dùng "on", trước giờ dùng "at".',
      description: 'Bảy ngày trong tuần và giới từ on, from, to.', skill: 'Từ vựng',
      questions: [
        ['matching', 'Nối ngày với nghĩa tiếng Việt', '', '', [['Monday', 'thứ Hai'], ['Wednesday', 'thứ Tư'], ['Saturday', 'thứ Bảy'], ['Sunday', 'Chủ nhật']], 'Chữ d đầu tiên trong "Wednesday" không được đọc.'],
        ['fill_blank', 'Điền giới từ', 'I play football ___ Sunday.', 'on', [], 'Trước ngày trong tuần dùng "on".'],
        ['multiple_choice', 'Hôm nay là thứ Ba. Ngày mai là thứ mấy?', 'Today is Tuesday. Tomorrow is ___.', 'Wednesday', ['Monday', 'Wednesday', 'Thursday', 'Friday'], 'Thứ tự: Monday, Tuesday, Wednesday, Thursday, Friday.'],
        ['ordering', 'Sắp xếp thành câu hỏi', 'Thứ Bảy bạn có rảnh không?', 'Are you free on Saturday', [], '"Free" ở đây nghĩa là rảnh.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'See you on Thursday.', 'See you on Thursday.', ['See you on Tuesday.', 'See you on Thursday.', 'See you on Saturday.'], '"Tuesday" và "Thursday" dễ nghe nhầm. "Thursday" bắt đầu bằng âm "th".'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Hôm nay là thứ Hai.', "It's Monday|Today is Monday|It's Monday today", [], 'Có thể nói "It is" hoặc "Today is".'],
      ],
    },
  ]],
  ['Ra ngoài và giao tiếp', [
    {
      set: 'beginner-food', title: 'Đồ ăn và gọi món', minutes: 8,
      summary: 'Gọi tên món quen thuộc và gọi món lịch sự ở quán.',
      phrases: [
        ["I'm hungry.", 'Tôi đói.'],
        ["I'd like a coffee, please.", 'Cho tôi một cà phê.'],
        ['Do you want some water?', 'Bạn có muốn uống nước không?'],
        ['The soup is very good.', 'Món canh rất ngon.'],
        ["I don't eat meat.", 'Tôi không ăn thịt.'],
      ],
      tip: 'Khi gọi món, "I\'d like" lịch sự hơn "I want". Thêm "please" ở cuối câu là đủ thân thiện.',
      description: 'Món ăn, đồ uống và câu gọi món lịch sự.', skill: 'Giao tiếp',
      questions: [
        ['multiple_choice', 'Chọn câu gọi món lịch sự nhất', 'Bạn muốn gọi một cà phê.', "I'd like a coffee, please.", ["I'd like a coffee, please.", 'Give me coffee.', 'I am a coffee.', 'You want coffee.'], '"I\'d like" là "I would like", nghĩa là tôi muốn, nói một cách lịch sự.'],
        ['matching', 'Nối từ với nghĩa tiếng Việt', '', '', [['rice', 'cơm'], ['water', 'nước'], ['meat', 'thịt'], ['egg', 'trứng']], '"Rice" vừa là gạo vừa là cơm.'],
        ['fill_blank', 'Điền từ còn thiếu', 'Do you ___ some water?', 'want|need', [], '"Do you want" + danh từ để mời ai đó.'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Món canh rất ngon.', 'The soup is very good', [], '"Very" đứng trước tính từ.'],
        ['listening', 'Nghe và chọn câu bạn nghe được', "I'm hungry.", "I'm hungry.", ["I'm angry.", "I'm hungry.", "I'm happy."], '"Hungry" (đói) có âm h ở đầu, "angry" (giận) thì không.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Tôi không ăn thịt.', "I don't eat meat", [], 'I + don\'t + eat + món ăn.'],
      ],
    },
    {
      set: 'beginner-places', title: 'Ở đâu trong thành phố', minutes: 8,
      summary: 'Nói gần đây có gì và đồ vật nằm ở đâu.',
      phrases: [
        ['There is a bank near here.', 'Gần đây có một ngân hàng.'],
        ['There are two schools on this street.', 'Trên con đường này có hai trường học.'],
        ['Where is the market?', 'Chợ ở đâu?'],
        ["It's next to the hospital.", 'Nó ở cạnh bệnh viện.'],
        ['The keys are on the table.', 'Chìa khóa ở trên bàn.'],
      ],
      tip: '"There is" đi với một thứ, "there are" đi với hai thứ trở lên.',
      description: 'There is, there are và giới từ chỉ vị trí.', skill: 'Ngữ pháp',
      questions: [
        ['multiple_choice', 'Chọn từ đúng', 'There ___ two schools on this street.', 'are', ['is', 'are', 'am', 'have'], '"Two schools" là số nhiều nên dùng "there are".'],
        ['matching', 'Nối địa điểm với nghĩa tiếng Việt', '', '', [['bank', 'ngân hàng'], ['market', 'chợ'], ['hospital', 'bệnh viện'], ['school', 'trường học']], 'Dùng "Where is the...?" để hỏi đường đến các nơi này.'],
        ['fill_blank', 'Chìa khóa nằm trên mặt bàn. Điền giới từ', 'The keys are ___ the table.', 'on', [], '"On" là ở trên bề mặt, "in" là ở trong, "under" là ở dưới.'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Nó ở cạnh bệnh viện.', 'It is next to the hospital', [], '"Next to" nghĩa là ngay bên cạnh.'],
        ['listening', 'Nghe và gõ lại câu', 'Where is the market?', 'Where is the market', [], '"Where is" thường được nói nhanh thành "where\'s".'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Gần đây có một ngân hàng.', 'There is a bank near here|There is a bank nearby|There is a bank around here|There is a bank close to here', [], 'Tiếng Việt nói "có", tiếng Anh dùng "there is".'],
      ],
    },
    {
      set: 'beginner-hobbies', title: 'Sở thích và khả năng', minutes: 8,
      summary: 'Nói bạn thích gì, biết làm gì và nhờ người khác giúp.',
      phrases: [
        ['I like music.', 'Tôi thích âm nhạc.'],
        ["I don't like football.", 'Tôi không thích bóng đá.'],
        ['I can swim.', 'Tôi biết bơi.'],
        ["She can't cook.", 'Cô ấy không biết nấu ăn.'],
        ['Can you help me?', 'Bạn giúp tôi được không?'],
      ],
      tip: 'Sau "can" luôn là động từ nguyên mẫu, kể cả với he và she: "She can swim", không nói "She can swims".',
      description: 'Like, can và lời nhờ giúp đỡ đơn giản.', skill: 'Tổng hợp',
      questions: [
        ['multiple_choice', 'Chọn câu đúng', 'Cô ấy biết bơi.', 'She can swim.', ['She can swim.', 'She can swims.', 'She cans swim.', 'She can to swim.'], '"Can" không thêm -s, và động từ sau "can" giữ nguyên.'],
        ['fill_blank', 'Điền từ còn thiếu', '___ you help me?', 'Can|Could|Will|Would', [], '"Can you" + động từ để nhờ ai đó làm gì.'],
        ['matching', 'Nối động từ với nghĩa tiếng Việt', '', '', [['swim', 'bơi'], ['cook', 'nấu ăn'], ['sing', 'hát'], ['read', 'đọc']], 'Bốn động từ này đều dùng được ngay sau "can".'],
        ['ordering', 'Sắp xếp thành câu hoàn chỉnh', 'Tôi không thích bóng đá.', "I don't like football", [], '"Don\'t" đứng trước động từ "like".'],
        ['listening', 'Nghe và chọn câu bạn nghe được', 'I like music.', 'I like music.', ['I like movies.', 'I like music.', 'I like milk.'], 'Cả ba từ cuối đều bắt đầu bằng âm m, hãy nghe hết câu.'],
        ['translation', 'Dịch câu sau sang tiếng Anh', 'Cô ấy không biết nấu ăn.', "She can't cook|She doesn't know how to cook", [], '"Can\'t" là dạng gọn của "cannot".'],
      ],
    },
  ]],
]

/** Mỗi bộ: [mã, tên, mô tả, từ[]]. Từ: [từ, IPA, từ loại, chủ đề, nghĩa (ngăn bằng ;), định nghĩa Anh, ví dụ, dịch ví dụ, đồng nghĩa, trái nghĩa]. */
const vocabulary = [
  ['beginner-people', 'Người và nghề nghiệp', 'Người thân trong nhà và những nghề quen thuộc.', [
    ['name', '/neɪm/', 'noun', 'Giao tiếp', 'tên', 'The word that a person or thing is called by.', 'Please write your name here.', 'Vui lòng viết tên của bạn vào đây.', '', ''],
    ['friend', '/frend/', 'noun', 'Giao tiếp', 'bạn; bạn bè', 'A person you know well and like.', 'He is my best friend.', 'Cậu ấy là bạn thân nhất của tôi.', 'pal', 'enemy'],
    ['student', '/ˈstuː.dənt/', 'noun', 'Công việc', 'học sinh; sinh viên', 'A person who is learning at a school or university.', 'She is a student at this school.', 'Cô ấy là học sinh trường này.', 'pupil, learner', 'teacher'],
    ['teacher', '/ˈtiː.tʃɚ/', 'noun', 'Công việc', 'giáo viên', 'A person whose job is to teach.', 'Our teacher is very kind.', 'Giáo viên của chúng tôi rất tốt bụng.', 'instructor', 'student'],
    ['doctor', '/ˈdɑːk.tɚ/', 'noun', 'Công việc', 'bác sĩ', 'A person whose job is to treat people who are sick.', 'The doctor is in the next room.', 'Bác sĩ ở phòng bên cạnh.', 'physician', ''],
    ['driver', '/ˈdraɪ.vɚ/', 'noun', 'Công việc', 'tài xế', 'A person who drives a car, bus or truck.', 'The bus driver knows this road well.', 'Tài xế xe buýt biết rõ con đường này.', '', 'passenger'],
    ['family', '/ˈfæm.əl.i/', 'noun', 'Đời sống', 'gia đình', 'A group of people who are related to each other.', 'There are four people in my family.', 'Gia đình tôi có bốn người.', '', ''],
    ['mother', '/ˈmʌð.ɚ/', 'noun', 'Đời sống', 'mẹ', 'A female parent.', 'My mother cooks very well.', 'Mẹ tôi nấu ăn rất ngon.', 'mom, mum', ''],
    ['father', '/ˈfɑː.ðɚ/', 'noun', 'Đời sống', 'bố; cha', 'A male parent.', 'My father works in a hospital.', 'Bố tôi làm việc ở bệnh viện.', 'dad', ''],
    ['brother', '/ˈbrʌð.ɚ/', 'noun', 'Đời sống', 'anh trai; em trai', 'A boy or man who has the same parents as you.', 'My brother is ten years old.', 'Em trai tôi mười tuổi.', '', ''],
    ['sister', '/ˈsɪs.tɚ/', 'noun', 'Đời sống', 'chị gái; em gái', 'A girl or woman who has the same parents as you.', 'Her sister lives in Hue.', 'Chị gái cô ấy sống ở Huế.', '', ''],
  ]],
  ['beginner-things', 'Đồ vật và màu sắc', 'Đồ dùng hằng ngày và tính từ để tả chúng.', [
    ['phone', '/foʊn/', 'noun', 'Đời sống', 'điện thoại', 'A device you use to talk to someone far away.', 'My phone is on the table.', 'Điện thoại của tôi ở trên bàn.', 'telephone', ''],
    ['key', '/kiː/', 'noun', 'Đời sống', 'chìa khóa', 'A small piece of metal that opens a lock.', "I can't find my key.", 'Tôi không tìm thấy chìa khóa của mình.', '', ''],
    ['umbrella', '/ʌmˈbrel.ə/', 'noun', 'Đời sống', 'cái ô; cái dù', 'A thing you hold over your head when it rains.', 'Take an umbrella. It is raining.', 'Mang theo ô đi. Trời đang mưa.', '', ''],
    ['bag', '/bæɡ/', 'noun', 'Đời sống', 'cái túi', 'A container you use to carry things.', 'Her bag is very heavy.', 'Túi của cô ấy rất nặng.', '', ''],
    ['house', '/haʊs/', 'noun', 'Đời sống', 'ngôi nhà', 'A building that people live in.', 'Their house has a small garden.', 'Nhà họ có một khu vườn nhỏ.', 'home', ''],
    ['red', '/red/', 'adjective', 'Đời sống', 'đỏ; màu đỏ', 'Having the color of blood.', 'She has a red dress.', 'Cô ấy có một chiếc váy đỏ.', '', ''],
    ['green', '/ɡriːn/', 'adjective', 'Đời sống', 'xanh lá; màu xanh lá', 'Having the color of grass.', 'The green shirt is mine.', 'Chiếc áo xanh lá là của tôi.', '', ''],
    ['black', '/blæk/', 'adjective', 'Đời sống', 'đen; màu đen', 'Having the darkest color, like the sky at night.', 'He drinks black coffee.', 'Anh ấy uống cà phê đen.', '', 'white'],
    ['white', '/waɪt/', 'adjective', 'Đời sống', 'trắng; màu trắng', 'Having the color of milk or snow.', 'The walls are white.', 'Những bức tường màu trắng.', '', 'black'],
    ['big', '/bɪɡ/', 'adjective', 'Đời sống', 'to; lớn', 'Large in size.', 'Ho Chi Minh City is a big city.', 'Thành phố Hồ Chí Minh là một thành phố lớn.', 'large', 'small'],
    ['small', '/smɑːl/', 'adjective', 'Đời sống', 'nhỏ; bé', 'Little in size.', 'This shirt is too small for me.', 'Cái áo này quá nhỏ so với tôi.', 'little', 'big'],
    ['new', '/nuː/', 'adjective', 'Đời sống', 'mới', 'Made, bought or started a short time ago.', 'I need a new phone.', 'Tôi cần một chiếc điện thoại mới.', '', 'old'],
  ]],
  ['beginner-day', 'Thời gian và một ngày', 'Từ để kể một ngày của bạn.', [
    ['morning', '/ˈmɔːr.nɪŋ/', 'noun', 'Đời sống', 'buổi sáng', 'The early part of the day, before noon.', 'I run in the morning.', 'Tôi chạy bộ vào buổi sáng.', '', 'evening'],
    ['evening', '/ˈiːv.nɪŋ/', 'noun', 'Đời sống', 'buổi tối', 'The last part of the day, before night.', 'We watch TV in the evening.', 'Chúng tôi xem tivi vào buổi tối.', '', 'morning'],
    ['today', '/təˈdeɪ/', 'adverb', 'Đời sống', 'hôm nay', 'On this day.', 'It is very hot today.', 'Hôm nay trời rất nóng.', '', ''],
    ['tomorrow', '/təˈmɔːr.oʊ/', 'adverb', 'Đời sống', 'ngày mai', 'On the day after today.', 'I will call you tomorrow.', 'Ngày mai tôi sẽ gọi cho bạn.', '', 'yesterday'],
    ['week', '/wiːk/', 'noun', 'Đời sống', 'tuần', 'A period of seven days.', 'There are seven days in a week.', 'Một tuần có bảy ngày.', '', ''],
    ['breakfast', '/ˈbrek.fəst/', 'noun', 'Đời sống', 'bữa sáng', 'The first meal of the day.', 'I have breakfast at seven.', 'Tôi ăn sáng lúc bảy giờ.', '', 'dinner'],
    ['get up', '/ˌɡet ˈʌp/', 'phrasal verb', 'Đời sống', 'thức dậy; ra khỏi giường', 'To leave your bed after sleeping.', 'I get up early on Monday.', 'Tôi dậy sớm vào thứ Hai.', '', 'go to bed'],
    ['work', '/wɝːk/', 'verb', 'Công việc', 'làm việc', 'To do a job, usually for money.', 'They work in a big office.', 'Họ làm việc trong một văn phòng lớn.', '', 'rest'],
    ['sleep', '/sliːp/', 'verb', 'Đời sống', 'ngủ', 'To rest with your eyes closed and your mind not active.', 'The baby sleeps in the afternoon.', 'Em bé ngủ vào buổi chiều.', '', 'wake up'],
    ['watch', '/wɑːtʃ/', 'verb', 'Đời sống', 'xem; theo dõi', 'To look at something for some time.', 'We watch a film every Friday.', 'Chúng tôi xem một bộ phim vào mỗi thứ Sáu.', 'look at', ''],
  ]],
  ['beginner-out', 'Ăn uống, địa điểm và sở thích', 'Từ cần khi ra ngoài và nói về việc mình thích.', [
    ['water', '/ˈwɑː.t̬ɚ/', 'noun', 'Đời sống', 'nước', 'The clear liquid that falls as rain and that people drink.', 'I drink a lot of water.', 'Tôi uống nhiều nước.', '', ''],
    ['rice', '/raɪs/', 'noun', 'Đời sống', 'cơm; gạo', 'Small white or brown grains that people cook and eat.', 'We eat rice every day.', 'Chúng tôi ăn cơm mỗi ngày.', '', ''],
    ['egg', '/eɡ/', 'noun', 'Đời sống', 'quả trứng; trứng', 'An oval object with a shell, laid by a hen and eaten as food.', 'I have an egg for breakfast.', 'Tôi ăn một quả trứng vào bữa sáng.', '', ''],
    ['meat', '/miːt/', 'noun', 'Đời sống', 'thịt', 'The flesh of an animal, eaten as food.', 'This soup has no meat in it.', 'Món canh này không có thịt.', '', ''],
    ['hungry', '/ˈhʌŋ.ɡri/', 'adjective', 'Cảm xúc', 'đói; đói bụng', 'Wanting to eat.', 'The children are hungry.', 'Bọn trẻ đang đói.', '', 'full'],
    ['market', '/ˈmɑːr.kɪt/', 'noun', 'Du lịch', 'chợ', 'A place where people buy and sell things.', 'My mother goes to the market in the morning.', 'Mẹ tôi đi chợ vào buổi sáng.', '', ''],
    ['hospital', '/ˈhɑː.spɪ.t̬əl/', 'noun', 'Du lịch', 'bệnh viện', 'A place where sick or hurt people get care.', 'The hospital is near my house.', 'Bệnh viện ở gần nhà tôi.', '', ''],
    ['school', '/skuːl/', 'noun', 'Đời sống', 'trường học', 'A place where children go to learn.', 'The school opens at seven.', 'Trường mở cửa lúc bảy giờ.', '', ''],
    ['music', '/ˈmjuː.zɪk/', 'noun', 'Đời sống', 'âm nhạc', 'Sounds arranged in a way that people enjoy hearing.', 'I listen to music on the bus.', 'Tôi nghe nhạc trên xe buýt.', '', ''],
    ['swim', '/swɪm/', 'verb', 'Đời sống', 'bơi', 'To move through water using your body.', 'We swim in the sea in summer.', 'Chúng tôi bơi ở biển vào mùa hè.', '', ''],
    ['cook', '/kʊk/', 'verb', 'Đời sống', 'nấu ăn; nấu', 'To make food ready to eat by heating it.', 'He cooks dinner for his family.', 'Anh ấy nấu bữa tối cho gia đình.', '', ''],
    ['help', '/help/', 'verb', 'Giao tiếp', 'giúp đỡ; giúp', 'To make it easier for someone to do something.', 'Can you help me, please?', 'Bạn làm ơn giúp tôi được không?', 'assist', ''],
  ]],
]

const list = (value) => value.split(', ').filter(Boolean)
const items = catalog.flatMap(([, entries], chapter) => entries.map((entry) => ({ ...entry, chapter: chapter + 1 })))

export const courses = [{
  id: COURSE_ID, title: 'Tiếng Anh cho người mới bắt đầu', category: 'Đời sống', level: 'Cơ bản', cover: 'speaking', status: 'published', learners: 0,
  description: 'Bắt đầu từ con số không: chào hỏi, gia đình, giờ giấc, gọi món và hỏi đường bằng những câu thật ngắn.',
}]

export const chapters = catalog.map(([title], index) => ({ id: `${COURSE_ID}-c${index + 1}`, courseId: COURSE_ID, title, position: index + 1 }))

export const lessons = items.map(({ title, minutes, summary, phrases, tip, set, chapter }, index) => ({
  id: `${COURSE_ID}-l${index + 1}`, courseId: COURSE_ID, chapterId: `${COURSE_ID}-c${chapter}`, position: index + 1,
  title, minutes, summary, phrases: phrases.map(([en, vi]) => ({ en, vi })), tip, exerciseId: set,
}))

export const exercises = items.map(({ set, title, description, skill }) => ({ id: set, title, description, skill, level: 'Cơ bản', status: 'published' }))

export const questions = items.flatMap(({ set, questions: rows }) => rows.map(([type, prompt, text, answer, extra, explanation], index) => ({
  id: `${set}-q${index + 1}`, exerciseId: set, type, prompt, text, answer,
  options: type === 'matching' ? [] : extra,
  pairs: type === 'matching' ? extra.map(([left, right]) => ({ left, right })) : [],
  explanation, position: index + 1,
})))

export const words = vocabulary.flatMap(([, , , rows]) => rows.map(([word, ipa, pos, topic, meanings, definition, example, exampleVi, synonyms, antonyms]) => ({
  id: `word-${slugify(word)}`, word, ipa, pos, level: 'A1', topic, meanings: meanings.split('; '), definition, example, exampleVi,
  synonyms: list(synonyms), antonyms: list(antonyms), status: 'published',
})))

export const wordSets = vocabulary.map(([id, title, description, rows]) => ({
  id: `set-${id}`, title, description, level: 'Cơ bản', words: rows.map(([word]) => word), status: 'published',
}))
