// Nội dung Part 5 đến Part 7 (Reading) của khóa TOEIC. Toàn bộ câu do Nuti tự soạn, không lấy từ đề thi.
// Trong mọi câu hỏi, đáp án đúng viết trước, các phương án sai viết sau; index.js tự xáo thứ tự.

/** Part 5: items là [câu có ___, đáp án, [ba phương án sai], giải thích] */
export const part5 = [
  {
    title: 'Từ loại: danh, động, tính, trạng', minutes: 12,
    summary: 'Part 5 có 30 câu, mỗi câu một chỗ trống và bốn phương án. Nên làm mỗi câu khoảng 20 đến 30 giây.\nKhi bốn phương án cùng gốc từ, chỉ cần nhìn vị trí chỗ trống:\n1. Sau a, an, the, my hoặc sau tính từ: danh từ (-tion, -ment, -ness, -ity).\n2. Trước danh từ: tính từ (-ful, -ive, -able, -al).\n3. Bổ nghĩa cho động từ, tính từ hoặc cả câu: trạng từ (-ly).\n4. Sau be, seem, become, remain: tính từ.',
    tip: 'Với câu từ loại, không cần dịch cả câu. Nhìn từ ngay trước và ngay sau chỗ trống là đủ.',
    phrases: [
      ['a successful product', 'một sản phẩm thành công (tính từ + danh từ)'],
      ['increase significantly', 'tăng đáng kể (động từ + trạng từ)'],
      ['the development of new markets', 'sự phát triển các thị trường mới'],
      ['highly recommended', 'rất được khuyên dùng (trạng từ + tính từ)'],
      ['remain confident', 'vẫn tự tin (remain + tính từ)'],
      ['make a decision', 'đưa ra quyết định'],
    ],
    description: 'Chọn đúng danh từ, động từ, tính từ hoặc trạng từ.',
    items: [
      ['The new assistant answers customer questions very ___.', 'politely', ['polite', 'politeness', 'more polite'], 'Bổ nghĩa cho động từ "answers" nên cần trạng từ.'],
      ['The board will make a final ___ on the merger next week.', 'decision', ['decide', 'decisive', 'decisively'], 'Sau tính từ "final" cần danh từ.'],
      ['Ms. Tran gave a very ___ presentation on market trends.', 'informative', ['inform', 'information', 'informatively'], 'Đứng trước danh từ "presentation" và sau "very" nên cần tính từ.'],
      ['Sales of electric bicycles have risen ___ since January.', 'steadily', ['steady', 'steadiness', 'steadied'], 'Bổ nghĩa cho động từ "have risen" nên cần trạng từ.'],
      ['Employees must obtain ___ from a supervisor before working overtime.', 'approval', ['approve', 'approved', 'approvingly'], 'Sau động từ "obtain" cần danh từ làm tân ngữ.'],
      ['The hotel staff remained ___ even during the busiest season.', 'cheerful', ['cheer', 'cheerfully', 'cheerfulness'], '"Remain" đi với tính từ để tả trạng thái của chủ ngữ.'],
      ['The company is looking for an ___ accountant to join its Hanoi office.', 'experienced', ['experience', 'experiencing', 'experiences'], '"Experienced" là tính từ nghĩa là có kinh nghiệm, đứng trước danh từ "accountant".'],
      ['The two proposals are ___ similar, so choosing one was difficult.', 'remarkably', ['remarkable', 'remark', 'remarked'], 'Bổ nghĩa cho tính từ "similar" nên cần trạng từ.'],
    ],
  },
  {
    title: 'Thì, thể bị động và hòa hợp chủ vị', minutes: 12,
    summary: 'Khi bốn phương án là các dạng của một động từ, kiểm tra theo thứ tự:\n1. Câu đã có động từ chính chưa? Nếu có rồi thì cần to + động từ, dạng -ing hoặc quá khứ phân từ.\n2. Chủ ngữ số ít hay số nhiều?\n3. Chủ động hay bị động? Sau chỗ trống không có tân ngữ thì thường là bị động.\n4. Dấu hiệu thời gian: since và for đi với hiện tại hoàn thành, last và ago đi với quá khứ đơn, next và tomorrow đi với tương lai, by the time đi với thì hoàn thành.',
    tip: 'Bỏ qua cụm nằm giữa chủ ngữ và động từ: trong "The list of guests is long", động từ chia theo "list", không theo "guests".',
    phrases: [
      ['The package was delivered yesterday.', 'Gói hàng đã được giao hôm qua.'],
      ['We have worked here since 2020.', 'Chúng tôi làm việc ở đây từ năm 2020.'],
      ['The results will be announced next week.', 'Kết quả sẽ được công bố tuần tới.'],
      ['Each of the rooms has a view.', 'Mỗi phòng đều có cảnh đẹp.'],
      ['agree to extend the deadline', 'đồng ý gia hạn (agree + to + động từ)'],
      ['consider moving the office', 'cân nhắc chuyển văn phòng (consider + -ing)'],
    ],
    description: 'Chọn đúng thì, thể và dạng của động từ.',
    items: [
      ['Mr. Bui ___ as a sales director since 2019.', 'has worked', ['works', 'worked', 'is working'], '"Since 2019" kéo dài tới hiện tại nên dùng hiện tại hoàn thành.'],
      ['The invoices ___ to all clients last Friday.', 'were sent', ['sent', 'are sending', 'have sent'], 'Hóa đơn được gửi, không tự gửi, và "last Friday" là quá khứ: dùng bị động quá khứ.'],
      ['The list of approved vendors ___ on the company website.', 'is posted', ['are posted', 'posting', 'have posted'], 'Chủ ngữ là "the list", số ít. Danh sách được đăng nên dùng bị động.'],
      ['The management team decided ___ the office to a quieter area.', 'to move', ['moving', 'moved', 'moves'], '"Decide" đi với to + động từ.'],
      ['By the time the guests arrived, the staff ___ the hall.', 'had decorated', ['decorates', 'has decorated', 'will decorate'], 'Việc trang trí xong trước một thời điểm trong quá khứ nên dùng quá khứ hoàn thành.'],
      ['The annual report ___ to shareholders next Monday.', 'will be presented', ['will present', 'was presented', 'presented'], '"Next Monday" là tương lai và báo cáo được trình bày nên dùng bị động tương lai.'],
      ['Passengers ___ to Osaka should go to gate 14.', 'traveling', ['travel', 'traveled', 'are traveling'], 'Câu đã có động từ chính "should go". "Traveling to Osaka" rút gọn từ "who are traveling to Osaka".'],
      ['We are considering ___ a new supplier for packaging.', 'using', ['to use', 'use', 'used'], '"Consider" đi với động từ thêm -ing.'],
    ],
  },
  {
    title: 'Giới từ và liên từ', minutes: 12,
    summary: 'Khi phương án trộn giới từ và liên từ, nhìn phần đứng sau chỗ trống:\n1. Sau chỗ trống là danh từ hoặc cụm danh từ: chọn giới từ (because of, despite, during, due to).\n2. Sau chỗ trống là mệnh đề có chủ ngữ và động từ: chọn liên từ (because, although, while, unless).\n3. Cặp cố định: either ... or, neither ... nor, both ... and, not only ... but also.\nThời gian: by là hạn chót, until là kéo dài cho tới, within là trong vòng, during đi với danh từ chỉ sự kiện.',
    tip: '"By Friday" là xong muộn nhất vào thứ Sáu. "Until Friday" là việc kéo dài tới thứ Sáu. TOEIC rất hay hỏi cặp này.',
    phrases: [
      ['despite the heavy rain', 'mặc dù mưa to (despite + danh từ)'],
      ['although it rained heavily', 'mặc dù trời mưa to (although + mệnh đề)'],
      ['within three business days', 'trong vòng ba ngày làm việc'],
      ['in addition to the salary', 'ngoài tiền lương'],
      ['unless otherwise noted', 'trừ khi có ghi chú khác'],
      ['on behalf of the team', 'thay mặt cả nhóm'],
    ],
    description: 'Phân biệt giới từ với liên từ và các cặp cố định.',
    items: [
      ['___ the bad weather, the outdoor concert was a success.', 'Despite', ['Although', 'Because', 'Even'], 'Sau chỗ trống là cụm danh từ "the bad weather" và hai ý trái ngược nên dùng "despite".'],
      ['Please submit your expense report ___ Friday at the latest.', 'by', ['until', 'during', 'since'], '"At the latest" cho biết đây là hạn chót nên dùng "by".'],
      ['The shop will stay open ___ 10 p.m. during the holidays.', 'until', ['by', 'within', 'on'], '"Stay open" là trạng thái kéo dài tới một thời điểm nên dùng "until".'],
      ['Orders are shipped ___ two business days of payment.', 'within', ['by', 'until', 'since'], '"Within" + khoảng thời gian nghĩa là trong vòng.'],
      ['___ the elevator is being repaired, please use the stairs.', 'While', ['During', 'Due to', 'Despite'], 'Sau chỗ trống là mệnh đề có chủ ngữ và động từ nên cần liên từ. Ba từ kia là giới từ.'],
      ['Applicants must have either a degree ___ three years of experience.', 'or', ['and', 'nor', 'but'], 'Cặp cố định "either ... or".'],
      ['The flight was canceled ___ a mechanical problem.', 'due to', ['because', 'so that', 'as if'], 'Sau chỗ trống là cụm danh từ nên dùng "due to". "Because" cần một mệnh đề.'],
      ['Your membership will end next month ___ you renew it.', 'unless', ['despite', 'so', 'until then'], '"Unless" nghĩa là trừ khi: thẻ sẽ hết hạn trừ khi bạn gia hạn.'],
    ],
  },
  {
    title: 'Đại từ, mệnh đề quan hệ và so sánh', minutes: 12,
    summary: 'Đại từ:\n1. Trước động từ: I, he, they. Sau động từ hoặc giới từ: me, him, them.\n2. Trước danh từ: my, his, their. Đứng một mình: mine, his, theirs.\n3. Nhấn mạnh tự làm: myself, himself, themselves.\nMệnh đề quan hệ: who chỉ người làm chủ ngữ, which chỉ vật, whose đi liền danh từ để chỉ sở hữu, where chỉ nơi chốn.\nSo sánh: có than thì dùng so sánh hơn, có the và phạm vi như "in the city" thì dùng so sánh nhất.',
    tip: 'Thấy chỗ trống nằm giữa hai danh từ và danh từ sau không có "the" hay "a", hãy thử "whose".',
    phrases: [
      ['the client who called this morning', 'khách hàng đã gọi sáng nay'],
      ['a company whose products are popular', 'một công ty có sản phẩm được ưa chuộng'],
      ['She completed the project by herself.', 'Cô ấy tự mình hoàn thành dự án.'],
      ['much faster than the old model', 'nhanh hơn nhiều so với mẫu cũ'],
      ['the most reliable supplier in the region', 'nhà cung cấp đáng tin cậy nhất khu vực'],
      ['a friend of mine', 'một người bạn của tôi'],
    ],
    description: 'Đại từ, who, which, whose và các dạng so sánh.',
    items: [
      ['Ms. Ellis asked the interns to send the files directly to ___.', 'her', ['she', 'hers', 'herself'], 'Sau giới từ "to" cần đại từ tân ngữ. Người gửi là thực tập sinh nên không dùng "herself".'],
      ['The managers will present the award ___ at the ceremony.', 'themselves', ['they', 'them', 'their'], 'Câu đã đủ chủ ngữ và tân ngữ. "Themselves" nhấn mạnh chính các quản lý sẽ trao.'],
      ['We hired a photographer ___ work has appeared in several magazines.', 'whose', ['who', 'which', 'whom'], '"Whose work" là tác phẩm của người đó, chỉ sở hữu.'],
      ['The employee ___ organized the seminar will receive a bonus.', 'who', ['which', 'whose', 'where'], 'Chỉ người và làm chủ ngữ của "organized" nên dùng "who".'],
      ['This laptop is much ___ than the previous model.', 'lighter', ['light', 'lightest', 'lightly'], 'Có "than" nên dùng so sánh hơn. "Much" nhấn mạnh mức độ.'],
      ['Skyline Tower is the ___ building in the city.', 'tallest', ['taller', 'tall', 'more tall'], 'Có "the" và "in the city" nên dùng so sánh nhất.'],
      ['The restaurant ___ we held the party has closed.', 'where', ['which', 'who', 'what'], 'Mệnh đề "we held the party" đã đủ chủ ngữ và tân ngữ nên dùng "where" chỉ nơi chốn.'],
      ['Mr. Park finished his report, but Ms. Diaz has not completed ___.', 'hers', ['her', 'she', 'herself'], '"Hers" thay cho "her report", đứng một mình không có danh từ theo sau.'],
    ],
  },
  {
    title: 'Từ vựng và cụm từ cố định', minutes: 12,
    summary: 'Khi bốn phương án cùng từ loại nhưng khác nghĩa, đây là câu từ vựng.\n1. Tìm từ đi liền với chỗ trống. Nhiều từ luôn đi thành cụm: meet a deadline, place an order, attend a meeting.\n2. Chú ý giới từ theo sau: responsible for, eligible for, familiar with, comply with.\n3. Dịch cả câu để loại nghĩa không hợp.\nHọc từ theo cụm sẽ nhanh hơn học từng từ rời.',
    tip: 'Nếu 30 giây vẫn chưa chắc, chọn một đáp án rồi đi tiếp. Thời gian đó dành cho Part 7 thì lợi hơn.',
    phrases: [
      ['meet a deadline', 'kịp hạn chót'],
      ['place an order', 'đặt hàng'],
      ['be eligible for a discount', 'đủ điều kiện được giảm giá'],
      ['comply with safety regulations', 'tuân thủ quy định an toàn'],
      ['be responsible for hiring', 'chịu trách nhiệm tuyển dụng'],
      ['conduct a survey', 'tiến hành khảo sát'],
      ['take effect on May 1', 'có hiệu lực từ ngày 1 tháng 5'],
    ],
    description: 'Từ vựng công việc và các cụm từ hay ra trong đề.',
    items: [
      ['Our team worked late in order to ___ the deadline.', 'meet', ['see', 'join', 'reach out'], 'Cụm cố định "meet a deadline": kịp hạn chót.'],
      ['Full-time employees are ___ for health insurance after three months.', 'eligible', ['capable', 'available', 'possible'], '"Eligible for" là đủ điều kiện để được hưởng.'],
      ['All visitors must ___ with the safety rules of the factory.', 'comply', ['follow', 'obey', 'observe'], 'Chỉ "comply" đi với "with". Ba từ kia cũng nghĩa là tuân theo nhưng không cần giới từ.'],
      ['The new parking policy will take ___ on March 1.', 'effect', ['place', 'part', 'advantage'], '"Take effect" là có hiệu lực. "Take place" là diễn ra, dùng cho sự kiện.'],
      ['The research firm will ___ a survey of local shoppers.', 'conduct', ['behave', 'invent', 'attend'], '"Conduct a survey" là tiến hành khảo sát.'],
      ['Customers may return any item for a full ___ within 30 days.', 'refund', ['salary', 'expense', 'profit'], '"A full refund" là hoàn lại toàn bộ tiền.'],
      ['Ms. Hoang is ___ for training all new sales representatives.', 'responsible', ['aware', 'familiar', 'interested'], '"Responsible for" là chịu trách nhiệm. "Aware" đi với of, "familiar" với with, "interested" với in.'],
      ['Because of high ___, the store ordered 500 more units.', 'demand', ['absence', 'damage', 'permission'], '"High demand" là nhu cầu cao, hợp với việc đặt thêm hàng.'],
    ],
  },
]

/** Part 6: texts có bốn chỗ trống __(1)__ đến __(4)__; questions là [đáp án, [ba phương án sai], giải thích] */
export const part6 = [
  {
    title: 'Từ loại và thì trong đoạn văn', minutes: 12,
    summary: 'Part 6 có 4 đoạn văn, mỗi đoạn 4 chỗ trống, tổng cộng 16 câu. Nên làm mỗi đoạn trong khoảng 2 phút.\n1. Đọc từ đầu đoạn, đừng nhảy thẳng tới chỗ trống.\n2. Câu về từ loại làm giống Part 5.\n3. Câu về thì phải dựa vào cả đoạn. Ngày gửi thư và các câu xung quanh cho biết việc đã xảy ra hay chưa.\n4. Đại từ phải khớp với danh từ ở câu trước.',
    tip: 'Nếu một chỗ trống có hai thì đều đúng ngữ pháp, manh mối nằm ở câu khác trong đoạn.',
    phrases: [
      ['We are pleased to announce that', 'Chúng tôi vui mừng thông báo rằng'],
      ['Please be advised that', 'Xin lưu ý rằng'],
      ['effective immediately', 'có hiệu lực ngay'],
      ['Thank you for your patience.', 'Cảm ơn quý khách đã kiên nhẫn.'],
      ['Enclosed please find the contract.', 'Xin gửi kèm hợp đồng.'],
      ['We look forward to serving you.', 'Chúng tôi mong được phục vụ quý khách.'],
    ],
    description: 'Hai đoạn văn, luyện từ loại, thì và đại từ theo ngữ cảnh.',
    texts: [
      {
        text: 'To: All staff\nFrom: Building Services\nSubject: Parking area\n\nThe north parking area __(1)__ next Monday and Tuesday so that the surface can be repaired. During this time, please use the south parking area instead. Because space there is __(2)__, we encourage you to share a car or take public transportation. If you must bring a large vehicle, contact Mr. Lam. __(3)__ will reserve a space for you. The north area is expected to open again on Wednesday. We are sorry for any __(4)__ this may cause.',
        questions: [
          ['will be closed', ['was closed', 'has closed', 'is closing it'], '"Next Monday and Tuesday" là tương lai và bãi xe được đóng nên dùng bị động tương lai.'],
          ['limited', ['limit', 'limits', 'limiting to'], 'Sau "is" cần tính từ. "Limited" là có hạn.'],
          ['He', ['They', 'It', 'You'], 'Thay cho "Mr. Lam" ở câu trước.'],
          ['inconvenience', ['inconvenient', 'inconveniently', 'convenient'], 'Sau "any" cần danh từ. "Inconvenience" là sự bất tiện.'],
        ],
      },
      {
        text: 'Dear Ms. Foster,\n\nThank you for your order of June 3. We are writing to let you know that the blue lamp you __(1)__ is currently out of stock. We expect a new shipment by June 20 and will send your lamp as soon as it __(2)__. If you would rather not wait, we can offer you the same lamp in white or gray. __(3)__ colors are available now. To change your order, __(4)__ reply to this e-mail.\n\nSincerely,\nHomeglow Customer Service',
        questions: [
          ['ordered', ['order', 'will order', 'are ordering'], 'Đơn hàng đã đặt ngày 3 tháng 6 nên dùng quá khứ đơn.'],
          ['arrives', ['will arrive', 'arrived', 'arriving'], 'Sau "as soon as", nói về tương lai vẫn dùng hiện tại đơn.'],
          ['Both', ['Every', 'Each', 'Much'], 'Nói về hai màu trắng và xám, danh từ "colors" số nhiều. "Every" và "each" đi với số ít.'],
          ['simply', ['simple', 'simplify', 'simplicity'], 'Bổ nghĩa cho động từ "reply" nên cần trạng từ.'],
        ],
      },
    ],
  },
  {
    title: 'Từ nối và từ vựng theo ngữ cảnh', minutes: 12,
    summary: 'Từ nối cho biết quan hệ giữa hai câu. Đọc câu trước và câu sau rồi tự hỏi:\n1. Trái ngược: however, nevertheless, on the other hand.\n2. Kết quả: therefore, as a result, consequently.\n3. Bổ sung: in addition, moreover, furthermore.\n4. Ví dụ: for example, for instance.\n5. Điều kiện hoặc thay thế: otherwise, instead.\nCâu từ vựng ở Part 6 cũng dựa vào cả đoạn, nên một từ hợp với câu chứa nó vẫn có thể sai.',
    tip: 'Thử bỏ từ nối ra và đọc liền hai câu. Bạn sẽ tự thấy hai câu cùng chiều hay ngược chiều.',
    phrases: [
      ['However, the deadline has not changed.', 'Tuy nhiên, hạn chót không thay đổi.'],
      ['As a result, we need more staff.', 'Vì vậy, chúng tôi cần thêm nhân viên.'],
      ['In addition, breakfast is included.', 'Ngoài ra, bữa sáng đã được bao gồm.'],
      ['Otherwise, your seat may be given away.', 'Nếu không, chỗ của bạn có thể bị nhường cho người khác.'],
      ['Instead, please use the side entrance.', 'Thay vào đó, vui lòng dùng cửa bên.'],
      ['For example, you can pay online.', 'Ví dụ, bạn có thể trả tiền trực tuyến.'],
    ],
    description: 'Hai đoạn văn, luyện từ nối và từ vựng theo ngữ cảnh.',
    texts: [
      {
        text: 'Westfield Library News\n\nStarting in September, the library will open on Sundays for the first time. Many residents asked for this change in our recent __(1)__. More than 800 people answered the questions, and most of them said they were too busy to visit during the week. __(2)__, the library will offer free computer classes on Sunday afternoons. Classes are small, so please register __(3)__. __(4)__, you may not get a seat.',
        questions: [
          ['survey', ['performance', 'delivery', 'recipe'], 'Câu sau nói hơn 800 người trả lời các câu hỏi, nên đây là khảo sát.'],
          ['In addition', ['However', 'For example', 'Otherwise'], 'Lớp máy tính là một điều mới được thêm vào bên cạnh việc mở cửa Chủ nhật.'],
          ['early', ['lately', 'rarely', 'hardly'], 'Lớp ít chỗ nên cần đăng ký sớm. "Lately" là gần đây, không phải muộn hay sớm.'],
          ['Otherwise', ['Therefore', 'Similarly', 'In fact'], '"Otherwise" là nếu không thì: không đăng ký sớm thì có thể hết chỗ.'],
        ],
      },
      {
        text: 'Dear Mr. Okada,\n\nThank you for applying for the position of store manager at Fairview Books. We were impressed by your experience. __(1)__, we have decided to offer the job to another candidate who has worked in the book business for many years. We would like to keep your application on __(2)__, because we plan to open two more stores next year. __(3)__ a suitable position becomes available, we will contact you. We wish you every __(4)__ in your career.\n\nBest regards,\nHelen Price',
        questions: [
          ['However', ['Therefore', 'For instance', 'Likewise'], 'Câu trước khen, câu sau từ chối, nên hai ý trái ngược.'],
          ['file', ['paper', 'time', 'sale'], 'Cụm "keep on file" là lưu hồ sơ lại.'],
          ['If', ['Unless', 'Although', 'Whether'], 'Điều kiện: nếu có vị trí phù hợp thì sẽ liên hệ.'],
          ['success', ['succeed', 'successful', 'successfully'], 'Sau "every" cần danh từ. "Wish you every success" là lời chúc thành công.'],
        ],
      },
    ],
  },
  {
    title: 'Chọn câu điền vào đoạn', minutes: 12,
    summary: 'Mỗi đoạn Part 6 có một chỗ trống cần cả một câu. Đây là câu tốn thời gian nhất, nên làm cuối cùng.\n1. Đọc câu ngay trước và ngay sau chỗ trống.\n2. Tìm từ nối ý: it, this, they, such, also phải trỏ về một điều đã nhắc tới.\n3. Loại câu lạc chủ đề, câu lặp lại ý và câu trái với thông tin trong đoạn.\nCâu đúng phải khớp cả hai phía.',
    tip: 'Phương án sai thường dùng lại một từ có trong đoạn để đánh lừa. Hãy xét ý, đừng xét từ.',
    phrases: [
      ['We hope you will join us.', 'Chúng tôi mong bạn sẽ tham gia.'],
      ['Seating is limited.', 'Số chỗ có hạn.'],
      ['A full schedule is available online.', 'Lịch đầy đủ có trên mạng.'],
      ['This service is free of charge.', 'Dịch vụ này miễn phí.'],
      ['We apologize for the delay.', 'Chúng tôi xin lỗi vì sự chậm trễ.'],
      ['No experience is required.', 'Không cần kinh nghiệm.'],
    ],
    description: 'Hai đoạn văn, luyện chọn câu hợp với mạch văn.',
    texts: [
      {
        text: 'Join our team!\n\nSunny Garden Center is hiring part-time workers for the spring season. Duties include watering plants, helping customers, and __(1)__ shelves. __(2)__. We will teach you everything you need to know during your first week. Workers must be able to lift 15 kilograms and work __(3)__ weekends. To apply, bring a completed application form to our store __(4)__ March 10.',
        questions: [
          ['stocking', ['stock', 'stocked', 'to stock'], 'Song song với "watering" và "helping" nên dùng dạng -ing.'],
          ['No experience is necessary', ['The store closed last spring', 'Customers may return plants', 'Your order has been shipped'], 'Câu sau nói sẽ dạy mọi thứ trong tuần đầu, nên hợp với ý không cần kinh nghiệm.'],
          ['on', ['at the', 'of', 'into'], '"On weekends" là vào cuối tuần.'],
          ['by', ['until', 'since', 'for'], 'Hạn chót để nộp đơn nên dùng "by".'],
        ],
      },
      {
        text: 'Dear guests,\n\nThe hotel swimming pool will be closed from May 4 to May 8 for its yearly cleaning. __(1)__. Guests who show a room key there may swim __(2)__ no extra cost. The club is only a five-minute walk from the hotel, and our front desk staff can give you a map. The hotel gym will __(3)__ open as usual. If you have any questions, please do not hesitate __(4)__ us.\n\nThe Bayview Hotel',
        questions: [
          ['During this time, you may use the pool at Marina Club', ['The pool was built ten years ago', 'Breakfast is served until ten', 'We are hiring new cleaning staff'], 'Câu sau có "there" và "the club", nên câu này phải nhắc tới một câu lạc bộ có hồ bơi.'],
          ['at', ['in', 'by', 'with'], 'Cụm cố định "at no extra cost": không tính thêm tiền.'],
          ['remain', ['remind', 'repair', 'remove'], '"Remain open" là vẫn mở cửa.'],
          ['to contact', ['contacting', 'contact', 'contacted'], '"Hesitate" đi với to + động từ.'],
        ],
      },
    ],
  },
]

/** Part 7: texts là bài đọc; questions là [câu hỏi, đáp án, [ba phương án sai], giải thích] */
export const part7 = [
  {
    title: 'Email, thư và thông báo', minutes: 15,
    summary: 'Part 7 có 54 câu: 29 câu cho bài đọc đơn và 25 câu cho nhóm hai hoặc ba bài đọc. Đây là phần cần nhiều thời gian nhất, nên dành khoảng 55 phút.\n1. Xem loại văn bản, người gửi, người nhận và tiêu đề trước.\n2. Đọc câu hỏi, gạch từ khóa rồi mới tìm trong bài.\n3. Câu hỏi mục đích (Why was the e-mail sent?) thường có đáp án ở đoạn đầu.\n4. Câu hỏi việc cần làm thường có đáp án ở đoạn cuối, sau "please".',
    tip: 'Đáp án đúng thường diễn đạt lại ý trong bài. Phương án chép nguyên một cụm từ trong bài rất đáng nghi.',
    phrases: [
      ['I am writing to inquire about', 'Tôi viết thư để hỏi về'],
      ['Please find attached', 'Xin xem tệp đính kèm'],
      ['at no additional charge', 'không tính thêm phí'],
      ['What is the purpose of the e-mail?', 'Mục đích của email là gì?'],
      ['What is indicated about the store?', 'Bài cho biết điều gì về cửa hàng?'],
      ['What are employees asked to do?', 'Nhân viên được yêu cầu làm gì?'],
    ],
    description: 'Một email và một thông báo, luyện câu hỏi mục đích và chi tiết.',
    texts: [
      {
        text: 'E-MAIL\nTo: Laura Simmons\nFrom: Victor Hale, Hale Office Furniture\nDate: April 12\nSubject: Your order\n\nDear Ms. Simmons,\n\nThank you for ordering twelve office chairs from us. Ten of them are ready and will be delivered on April 15, as planned. Unfortunately, the other two were damaged in our warehouse. We have already requested replacements from the factory, and they should reach you by April 22.\n\nTo apologize, we have removed the delivery fee from your bill. You do not need to do anything, but please make sure that someone is at your office on April 15 between 9 a.m. and noon to sign for the chairs.\n\nSincerely,\nVictor Hale',
        questions: [
          ['What is the main purpose of the e-mail?', 'To explain a problem with an order', ['To advertise new furniture', 'To ask for a payment', 'To cancel a delivery'], 'Email báo hai chiếc ghế bị hỏng và sẽ giao sau. Mười chiếc còn lại vẫn giao đúng hẹn nên không phải hủy.'],
          ['How many chairs will arrive on April 15?', 'Ten', ['Two', 'Twelve', 'Twenty-two'], '"Ten of them are ready and will be delivered on April 15." Mười hai là tổng số đã đặt.'],
          ['What has Mr. Hale done for Ms. Simmons?', 'He has canceled a fee.', ['He has repaired two chairs.', 'He has visited her office.', 'He has sent her a catalog.'], '"We have removed the delivery fee from your bill."'],
          ['What is Ms. Simmons asked to do?', 'Have someone available to receive a delivery', ['Return the damaged chairs', 'Contact the factory', 'Sign a new contract'], '"Make sure that someone is at your office ... to sign for the chairs."'],
        ],
      },
      {
        text: 'NOTICE TO ALL RESIDENTS\nMaplewood Apartments\n\nThe water in Building C will be turned off on Thursday, October 9, from 8 a.m. to 2 p.m. while workers replace old pipes. Buildings A and B will not be affected.\n\nWe suggest that residents of Building C store some water the night before. The laundry room, which is located in Building C, will also be closed all day on Thursday. It will open again on Friday at 7 a.m.\n\nIf you have questions, call the management office at 555-0142. In an emergency outside office hours, call the building supervisor, Mr. Reed, at 555-0178.',
        questions: [
          ['Why will the water be turned off?', 'Pipes will be replaced.', ['A bill was not paid.', 'The laundry room will be painted.', 'A new building will be constructed.'], '"While workers replace old pipes."'],
          ['What is suggested about residents of Building A?', 'They will have water on Thursday.', ['They must store water on Wednesday.', 'They have their own laundry room.', 'They will move to Building C.'], '"Buildings A and B will not be affected": tòa A không bị ảnh hưởng nên vẫn có nước.'],
          ['When can residents next use the laundry room after the work?', 'On Friday morning', ['On Thursday at 2 p.m.', 'On Thursday evening', 'On Saturday morning'], 'Nước có lại lúc 2 giờ chiều thứ Năm, nhưng phòng giặt đóng cả ngày và mở lại 7 giờ sáng thứ Sáu.'],
        ],
      },
    ],
  },
  {
    title: 'Quảng cáo, tin nhắn và trò chuyện', minutes: 15,
    summary: 'Quảng cáo: chú ý đối tượng, điều kiện, thời hạn và chữ nhỏ ở cuối.\nTin nhắn và trò chuyện nhiều người có giờ gửi bên cạnh tên. Luôn có một câu hỏi dạng: At 10:15, what does Ms. Lee mean when she writes...?\n1. Đọc tin nhắn ngay trước câu được trích để biết người đó đáp lại điều gì.\n2. Câu hỏi có NOT: tìm ba điều có trong bài, điều còn lại là đáp án.',
    tip: 'Với câu hỏi NOT, đánh dấu từng phương án tìm thấy trong bài thay vì cố nhớ.',
    phrases: [
      ['No problem. I am on it.', 'Không sao, tôi làm ngay.'],
      ['That works for me.', 'Vậy là tiện cho tôi.'],
      ['Offer valid until July 31', 'Ưu đãi có giá trị đến ngày 31 tháng 7'],
      ['cannot be combined with other offers', 'không áp dụng cùng ưu đãi khác'],
      ['What is NOT mentioned?', 'Điều gì KHÔNG được nhắc tới?'],
      ['Give me a minute.', 'Chờ tôi một phút.'],
    ],
    description: 'Một quảng cáo và một đoạn trò chuyện, luyện câu hỏi NOT và ngụ ý.',
    texts: [
      {
        text: 'ADVERTISEMENT\nPEAK FITNESS: Summer Special!\n\nJoin in June and pay only $25 a month for your first six months (regular price: $40).\n\nEvery membership includes:\n- Use of all exercise machines\n- Two group classes per week\n- Free parking\n\nPersonal training is available for an additional fee. We are open every day from 6 a.m. to 11 p.m., and our friendly staff will show you how to use the machines on your first visit.\n\nThis offer is for new members only. Please bring a photo ID when you sign up. Not sure yet? Come in for a free one-day visit!',
        questions: [
          ['Who can receive the special price?', 'People who have never been members', ['Members who bring a friend', 'People who train with a personal trainer', 'Members who joined last year'], '"This offer is for new members only."'],
          ['What is NOT included in every membership?', 'Personal training', ['Parking', 'Group classes', 'Use of exercise machines'], 'Tập với huấn luyện viên riêng phải trả thêm phí. Ba mục kia nằm trong danh sách.'],
          ['What are new members asked to bring?', 'Identification', ['A photo of the gym', 'A doctor\'s note', 'Their own towel'], '"Please bring a photo ID": giấy tờ có ảnh.'],
        ],
      },
      {
        text: 'TEXT-MESSAGE CHAIN\n\nNina Alvarado (10:02 A.M.): Hi, Sam. I am at the client\'s office, but I left the product samples on my desk.\n\nSam Whitaker (10:04 A.M.): Oh no. When does your meeting start?\n\nNina Alvarado (10:05 A.M.): At 11. Is there any chance you could bring them here?\n\nSam Whitaker (10:06 A.M.): I have a call with the design team in five minutes. But Joel is driving to that area soon.\n\nNina Alvarado (10:07 A.M.): That would save me! Could you ask him?\n\nSam Whitaker (10:10 A.M.): Done. He is leaving now and should be there by 10:40. He will meet you in the lobby.\n\nNina Alvarado (10:11 A.M.): Thank you both so much.',
        questions: [
          ['What problem does Ms. Alvarado have?', 'She forgot some items.', ['She is late for a meeting.', 'She cannot find an office.', 'She lost her phone.'], '"I left the product samples on my desk": để quên hàng mẫu ở bàn. Cuộc họp 11 giờ mới bắt đầu.'],
          ['At 10:06, why does Mr. Whitaker write, "But Joel is driving to that area soon"?', 'To suggest that Joel could help', ['To warn about heavy traffic', 'To explain why Joel is absent', 'To invite Joel to a call'], 'Anh ấy bận gọi điện nên ngụ ý Joel có thể mang hàng mẫu tới.'],
          ['What will most likely happen at 10:40?', 'Joel will arrive at the client\'s office.', ['Ms. Alvarado\'s meeting will begin.', 'Mr. Whitaker will finish a design.', 'Joel will call the client.'], '"He is leaving now and should be there by 10:40." Cuộc họp bắt đầu lúc 11 giờ.'],
        ],
      },
    ],
  },
  {
    title: 'Bài báo và chèn câu vào bài', minutes: 15,
    summary: 'Bài báo dài và nhiều từ khó hơn. Đọc tiêu đề và câu đầu mỗi đoạn trước để nắm ý chính.\nCâu chèn câu có dạng: In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong?\n1. Tìm từ trỏ ngược trong câu cần chèn: this, these, he, also, however.\n2. Tìm vị trí mà câu ngay trước có thứ được trỏ tới.\n3. Đọc lại cả ba câu liền nhau để kiểm tra.\nCâu hỏi từ vựng: thay từng phương án vào câu trong bài, vì đề hay hỏi nghĩa ít gặp của một từ quen.',
    tip: 'Đừng dừng lại ở từ lạ. Phần lớn câu hỏi làm được mà không cần biết hết từ trong bài.',
    phrases: [
      ['according to the article', 'theo bài báo'],
      ['The word is closest in meaning to', 'Từ này gần nghĩa nhất với'],
      ['The company was founded in 1998.', 'Công ty được thành lập năm 1998.'],
      ['be expected to create 200 jobs', 'dự kiến tạo ra 200 việc làm'],
      ['expand into new markets', 'mở rộng sang thị trường mới'],
      ['What can be inferred about the company?', 'Có thể suy ra điều gì về công ty?'],
    ],
    description: 'Hai bài báo ngắn, luyện chèn câu, từ vựng và suy luận.',
    texts: [
      {
        text: 'ARTICLE\nLocal Bakery to Open Second Shop\n\nGREENVILLE, May 6. Rosa\'s Bakery, a favorite in Greenville for more than twenty years, will open a second shop on Station Road this August. [1] Owner Rosa Medina said that the new location will be twice as large as the first one.\n\nMs. Medina started the business in her own kitchen, selling bread to neighbors. [2] Today, the bakery employs fourteen people and supplies bread to several restaurants. [3]\n\nThe new shop will also hold weekend baking classes for children. "Parents have asked me for this for years," Ms. Medina said. "In our old shop, there was simply no room." [4]',
        questions: [
          ['What is the article mainly about?', 'The growth of a local business', ['The closing of a restaurant', 'The history of bread', 'A contest for young bakers'], 'Bài nói về việc tiệm bánh mở cửa hàng thứ hai.'],
          ['What is indicated about the first shop?', 'It is too small for classes.', ['It is on Station Road.', 'It will close in August.', 'It opened last year.'], 'Bà Medina nói ở tiệm cũ "there was simply no room" cho lớp học. Station Road là địa chỉ tiệm mới.'],
          ['In which of the positions marked [1], [2], [3], and [4] does the following sentence best belong? "Three years later, she rented a small shop on Main Street."', '[2]', ['[1]', '[3]', '[4]'], 'Câu này kể tiếp việc bà bắt đầu trong bếp nhà mình, và đứng trước "Today" theo thứ tự thời gian.'],
        ],
      },
      {
        text: 'ARTICLE\nMore Workers Choose Bicycles\n\nThe number of people who ride a bicycle to work in Port Allen has doubled in the past three years, according to a city report released on Monday.\n\nCity officials say the main reason is the network of bicycle lanes that was completed two years ago. "People told us they wanted to ride but did not feel safe," said Dana Cole, the city\'s transportation director. "The lanes addressed that concern."\n\nBusinesses have noticed the change as well. Some companies have added showers and bicycle parking for their employees. The city now plans to build 12 more kilometers of lanes, mostly near the university. Work is expected to begin next spring.',
        questions: [
          ['According to the article, why do more people ride bicycles to work?', 'They feel safer on the roads.', ['Gasoline has become expensive.', 'The city gives away free bicycles.', 'Bus services have been reduced.'], 'Trước đây mọi người "did not feel safe", và làn đường riêng đã giải quyết điều đó.'],
          ['The word "addressed" in paragraph 2 is closest in meaning to', 'dealt with', ['wrote to', 'spoke about', 'sent out'], 'Ở đây "address a concern" là giải quyết một mối lo, không phải ghi địa chỉ hay phát biểu.'],
          ['What will most likely happen next spring?', 'Construction of new lanes will start.', ['A city report will be published.', 'A university will open.', 'Companies will move downtown.'], '"Work is expected to begin next spring" nói về 12 km làn đường mới.'],
        ],
      },
    ],
  },
  {
    title: 'Nhóm hai và ba bài đọc', minutes: 18,
    summary: 'Cuối Part 7 có 2 nhóm hai bài đọc và 3 nhóm ba bài đọc, mỗi nhóm 5 câu.\n1. Đọc lướt để biết các bài liên quan thế nào: quảng cáo và đơn hàng, lịch trình và email.\n2. Ít nhất một câu cần ghép thông tin từ hai bài. Dấu hiệu: thông tin trong một bài chưa đủ để trả lời.\n3. Tên người, ngày tháng, giá tiền và mã số là những điểm nối giữa các bài.',
    tip: 'Làm nhóm này khi còn ít nhất 20 phút. Nếu sắp hết giờ, làm trước các câu hỏi chi tiết và từ vựng.',
    phrases: [
      ['in the second e-mail', 'trong email thứ hai'],
      ['How much did the customer pay for shipping?', 'Khách hàng đã trả bao nhiêu phí giao hàng?'],
      ['What do the two people have in common?', 'Hai người có điểm gì chung?'],
      ['be scheduled for Tuesday', 'được lên lịch vào thứ Ba'],
      ['Please note the following change.', 'Xin lưu ý thay đổi sau.'],
      ['as stated in the brochure', 'như đã nêu trong tờ giới thiệu'],
    ],
    description: 'Một nhóm hai bài đọc và một nhóm ba bài đọc, luyện ghép thông tin.',
    texts: [
      {
        text: 'WEB PAGE\nCity Walks: Guided Tours\n\nOld Town Walk: Monday and Thursday, 2 hours, $12\nFood Market Walk: Tuesday, 3 hours, $30 (food included)\nRiver Walk: Wednesday, 2 hours, $15\nArt Walk: Saturday, 3 hours, $20\n\nGroups of eight or more receive 10% off. Tours take place in light rain. If we cancel a tour, you will get a full refund.\n\nE-MAIL\nTo: City Walks\nFrom: Hannah Brandt\nDate: June 2\n\nHello,\nI would like to book a tour for my coworkers and me on June 11. There will be nine of us. We are visiting for a conference and are free only on that Wednesday afternoon. One of us uses a wheelchair. Is the route suitable? Also, could we pay by company credit card on the day?\n\nThank you,\nHannah Brandt',
        questions: [
          ['Which tour will Ms. Brandt\'s group most likely take?', 'River Walk', ['Old Town Walk', 'Food Market Walk', 'Art Walk'], 'Ghép hai bài: họ chỉ rảnh chiều thứ Tư, và tour ngày thứ Tư là River Walk.'],
          ['What is suggested about Ms. Brandt\'s group?', 'It will receive a discount.', ['It has taken a tour before.', 'It will get free food.', 'It must pay in advance.'], 'Nhóm có chín người, mà nhóm từ tám người trở lên được giảm 10%.'],
          ['According to the Web page, when will customers get their money back?', 'When City Walks cancels a tour', ['When it rains lightly', 'When a group is too small', 'When a customer arrives late'], '"If we cancel a tour, you will get a full refund." Mưa nhỏ tour vẫn diễn ra.'],
          ['What does Ms. Brandt ask about?', 'Whether the route suits a wheelchair user', ['Where the conference will be held', 'How long the tour takes', 'Whether lunch is provided'], '"One of us uses a wheelchair. Is the route suitable?"'],
        ],
      },
      {
        text: 'JOB POSTING\nNorthside Museum seeks a Visitor Services Assistant. Requirements: two years of customer service experience and the ability to speak a second language. Weekend work is required. Send your resume to Paula Grant by August 15.\n\nE-MAIL\nTo: Paula Grant\nFrom: Marco Silva\nDate: August 10\n\nDear Ms. Grant,\nI would like to apply for the Visitor Services Assistant position. I have worked at the front desk of the Harbor Hotel for four years, and I speak Portuguese and English. My resume is attached. I will be traveling from August 18 to 22 but can be reached by e-mail.\nMarco Silva\n\nE-MAIL\nTo: Marco Silva\nFrom: Paula Grant\nDate: August 16\n\nDear Mr. Silva,\nThank you for your application. We would like to interview you in person at the museum. Interviews were planned for August 20, but we can see you on August 25 at 10 a.m. instead. Please bring the names of two people who have worked with you.\nPaula Grant',
        questions: [
          ['What is a requirement for the job?', 'Being available on weekends', ['Having a university degree', 'Living near the museum', 'Having worked in a museum'], '"Weekend work is required."'],
          ['What is indicated about Mr. Silva?', 'He meets the language requirement.', ['He applied after the deadline.', 'He has two years of hotel experience.', 'He works at a museum now.'], 'Tin tuyển dụng cần biết thêm một ngôn ngữ, và ông Silva nói được tiếng Bồ Đào Nha và tiếng Anh. Ông nộp ngày 10, trước hạn 15.'],
          ['Why most likely did Ms. Grant offer a different interview date?', 'Mr. Silva will be away on the planned date.', ['The museum will be closed.', 'Ms. Grant will be traveling.', 'Too many people applied.'], 'Phỏng vấn định vào ngày 20, nhưng ông Silva đi xa từ ngày 18 đến 22.'],
          ['What is Mr. Silva asked to bring?', 'Contact names of former or current colleagues', ['A copy of his resume', 'A language certificate', 'A hotel uniform'], '"The names of two people who have worked with you."'],
        ],
      },
    ],
  },
]
