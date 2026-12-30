// Bài luyện đề Part 5 đến Part 7 theo dạng đề những năm gần đây. Câu do Nuti tự soạn, không lấy từ đề thi.
// Cách viết giống reading.js, thêm một phần cuối: giải thích từng phương án, đáp án đúng trước rồi tới các câu sai.
// Bài mới luôn nằm sau bài cũ của cùng phần, vì mã câu hỏi đi theo thứ tự này.

export const recentPart5 = [
  {
    title: 'Luyện đề tổng hợp: ngữ pháp', minutes: 12,
    summary: 'Mười câu trộn mọi dạng ngữ pháp, giống lúc thi thật: bạn phải tự nhận ra câu đang hỏi gì.\n1. Nhìn bốn phương án trước. Cùng gốc từ là câu từ loại, cùng động từ là câu về thì và dạng, khác nhau hẳn là câu giới từ, liên từ hoặc từ vựng.\n2. Đặt giờ: 10 câu trong 5 phút.\n3. Làm xong, đọc giải thích của cả bốn phương án để biết vì sao ba câu kia sai.',
    tip: 'Đề gần đây hay đặt một cụm dài giữa chủ ngữ và động từ. Gạch bỏ phần đó trong đầu rồi mới chọn.',
    phrases: [
      ['The software, along with its manuals, is free.', 'Phần mềm cùng với sách hướng dẫn đều miễn phí.'],
      ['Having reviewed the data, we changed the plan.', 'Sau khi xem dữ liệu, chúng tôi đổi kế hoạch.'],
      ['Whoever arrives first should open the office.', 'Ai đến trước thì mở cửa văn phòng.'],
      ['The manager recommended that he apply.', 'Quản lý khuyên anh ấy nộp đơn.'],
      ['as efficiently as possible', 'hiệu quả nhất có thể'],
      ['Once the form is signed, send it back.', 'Khi đơn đã ký xong, hãy gửi lại.'],
    ],
    description: 'Mười câu trộn từ loại, thì, liên từ, đại từ và mệnh đề.',
    items: [
      ['The mobile app allows customers to track their orders ___.', 'easily', ['easy', 'ease', 'easier'], 'Bổ nghĩa cho động từ "track" nên cần trạng từ.', ['Trạng từ, bổ nghĩa cho "track". Cả câu: Ứng dụng giúp khách theo dõi đơn hàng dễ dàng.', 'Tính từ, không bổ nghĩa cho động từ.', 'Danh từ hoặc động từ (sự dễ dàng, làm dịu), không đứng ở vị trí này.', 'So sánh hơn, mà câu không so sánh với gì.']],
      ['The new scheduling software, along with several training videos, ___ available to all staff.', 'is', ['are', 'have been', 'being'], 'Chủ ngữ là "software", không đếm được, nên động từ chia số ít. Cụm "along with ..." không tính.', ['Số ít, khớp với "software". Cả câu: Phần mềm xếp lịch mới cùng vài video hướng dẫn đã có cho mọi nhân viên.', 'Số nhiều. Bẫy: "videos" đứng gần chỗ trống nhưng không phải chủ ngữ.', 'Số nhiều, cũng mắc bẫy "videos".', 'Dạng -ing một mình không làm động từ chính được.']],
      ['___ the client approves the design, we will begin production.', 'Once', ['Despite', 'During', 'Then'], 'Sau chỗ trống là mệnh đề nên cần liên từ. "Once" là ngay khi.', ['Liên từ (ngay khi). Cả câu: Ngay khi khách duyệt thiết kế, chúng tôi sẽ bắt đầu sản xuất.', 'Giới từ (mặc dù), chỉ đi với danh từ.', 'Giới từ (trong suốt), chỉ đi với danh từ.', 'Trạng từ (sau đó), không nối hai mệnh đề.']],
      ['Employees who work remotely should update ___ contact information every six months.', 'their', ['them', 'theirs', 'they'], 'Trước danh từ "contact information" cần tính từ sở hữu.', ['Tính từ sở hữu, đứng trước danh từ. Cả câu: Nhân viên làm từ xa nên cập nhật thông tin liên lạc sáu tháng một lần.', 'Dạng tân ngữ, không đứng trước danh từ để chỉ sở hữu.', 'Đứng một mình, không có danh từ theo sau.', 'Dạng chủ ngữ, sai vị trí.']],
      ['The conference room ___ for a video interview when the fire alarm rang.', 'was being used', ['is using', 'has used', 'uses'], 'Phòng được dùng nên cần bị động. Việc đang diễn ra khi chuông reo nên dùng quá khứ tiếp diễn.', ['Bị động, quá khứ tiếp diễn. Cả câu: Phòng họp đang được dùng để phỏng vấn trực tuyến thì chuông báo cháy reo.', 'Chủ động và ở hiện tại, trái với "rang".', 'Chủ động: phòng không tự dùng gì được.', 'Chủ động và hiện tại đơn, sai cả hai.']],
      ['Sales of reusable bottles were ___ higher than the company had predicted.', 'considerably', ['considerable', 'consider', 'consideration'], 'Bổ nghĩa cho so sánh hơn "higher" nên cần trạng từ.', ['Trạng từ, nhấn mạnh "higher". Cả câu: Doanh số chai dùng lại cao hơn đáng kể so với dự đoán của công ty.', 'Tính từ, không bổ nghĩa cho "higher".', 'Động từ (cân nhắc), câu đã có động từ "were".', 'Danh từ (sự cân nhắc), sai vị trí.']],
      ['The city plans to build charging stations ___ the main highway.', 'along', ['among', 'into', 'between'], '"Along" là dọc theo, hợp với đường cao tốc.', ['Dọc theo. Cả câu: Thành phố dự định xây trạm sạc dọc đường cao tốc chính.', 'Giữa nhiều người hoặc vật, cần danh từ số nhiều.', 'Vào trong, chỉ hướng di chuyển.', 'Giữa hai vật, mà ở đây chỉ có một con đường.']],
      ['Anyone ___ to attend the workshop must register by Thursday.', 'wishing', ['wishes', 'wished', 'wish'], 'Câu đã có động từ chính "must register", nên cần dạng rút gọn của "who wishes".', ['Rút gọn của "who wishes". Cả câu: Ai muốn dự hội thảo phải đăng ký trước hết thứ Năm.', 'Động từ chính thứ hai, thiếu "who" ở trước.', 'Quá khứ, cũng thành động từ chính thứ hai.', 'Động từ nguyên mẫu, không khớp với "anyone" và thiếu "who".']],
      ['Please tell us ___ you would prefer to receive your order by mail or at a store.', 'whether', ['if only', 'that', 'what'], '"Whether ... or" là liệu cái này hay cái kia.', ['Liệu ... hay. Cả câu: Hãy cho biết bạn muốn nhận hàng qua bưu điện hay tại cửa hàng.', 'Giá mà, diễn tả điều ước, sai nghĩa.', 'Rằng, dùng để kể một sự việc chắc chắn, không đi với lựa chọn "or".', 'Cái gì, phải thay cho chủ ngữ hoặc tân ngữ, mà mệnh đề sau đã đủ.']],
      ['The report recommends that the factory ___ its use of water.', 'reduce', ['reduces', 'reduced', 'reducing'], 'Sau "recommend that", động từ giữ nguyên mẫu với mọi chủ ngữ.', ['Động từ nguyên mẫu sau "recommend that". Cả câu: Báo cáo khuyên nhà máy giảm lượng nước sử dụng.', 'Bẫy: chủ ngữ số ít nhưng cấu trúc này không thêm -s.', 'Quá khứ, không dùng sau "recommend that".', 'Dạng -ing không làm động từ của mệnh đề sau "that".']],
    ],
  },
  {
    title: 'Luyện đề tổng hợp: từ vựng công sở hiện nay', minutes: 12,
    summary: 'Mười câu từ vựng về các chủ đề hay gặp gần đây: làm việc linh hoạt, mua sắm trực tuyến, bảo mật, môi trường, tuyển dụng.\n1. Đọc cả câu để nắm tình huống.\n2. Tìm từ đi thành cụm với chỗ trống.\n3. Khi hai từ gần nghĩa, xét giới từ đi kèm và loại chủ ngữ (người hay vật).\nGhi lại cả cụm vào sổ, đừng ghi từng từ rời.',
    tip: 'Đề hay ghép bốn từ có hình thức giống nhau như "extend, expand, expend, expose". Học nghĩa của cả nhóm cùng lúc.',
    phrases: [
      ['flexible working hours', 'giờ làm việc linh hoạt'],
      ['protect sensitive information', 'bảo vệ thông tin nhạy cảm'],
      ['environmentally friendly materials', 'vật liệu thân thiện với môi trường'],
      ['be compatible with most devices', 'tương thích với hầu hết thiết bị'],
      ['fill a vacant position', 'tuyển người cho vị trí còn trống'],
      ['renew a subscription', 'gia hạn gói đăng ký'],
      ['at your convenience', 'vào lúc thuận tiện cho bạn'],
    ],
    description: 'Mười câu từ vựng về công nghệ, môi trường và nhân sự.',
    items: [
      ['The company offers ___ working hours so that parents can pick up their children.', 'flexible', ['fragile', 'frequent', 'accurate'], '"Flexible working hours" là giờ làm linh hoạt.', ['Linh hoạt. Cả câu: Công ty cho giờ làm linh hoạt để phụ huynh có thể đón con.', 'Dễ vỡ, dùng cho đồ vật như ly tách.', 'Thường xuyên, tả số lần xảy ra, không tả giờ làm.', 'Chính xác, dùng cho số liệu hoặc thông tin.']],
      ['This keyboard is ___ with most phones and tablets.', 'compatible', ['comparable', 'competitive', 'complete'], '"Compatible with" là dùng được cùng, tương thích.', ['Tương thích. Cả câu: Bàn phím này dùng được với hầu hết điện thoại và máy tính bảng.', 'Có thể so sánh được. Cũng đi với "with" nhưng bàn phím không được so với điện thoại.', 'Có tính cạnh tranh, dùng cho giá cả hoặc lương.', 'Đầy đủ, "complete with" là kèm theo sẵn, sai nghĩa.']],
      ['To protect your account, never ___ your password to anyone.', 'reveal', ['remind', 'resolve', 'retain'], '"Reveal something to someone" là tiết lộ điều gì cho ai.', ['Tiết lộ. Cả câu: Để bảo vệ tài khoản, đừng bao giờ tiết lộ mật khẩu cho ai.', 'Nhắc nhở, tân ngữ phải là người: remind someone.', 'Giải quyết, đi với vấn đề hoặc tranh chấp.', 'Giữ lại, trái nghĩa với điều câu muốn cấm.']],
      ['Your ___ to the magazine will be renewed automatically in June.', 'subscription', ['description', 'prescription', 'inscription'], '"Subscription to" là gói đăng ký dài hạn. Bốn từ có đuôi giống nhau.', ['Gói đăng ký. Cả câu: Gói đặt tạp chí của bạn sẽ tự động gia hạn vào tháng Sáu.', 'Sự mô tả, không gia hạn được.', 'Đơn thuốc, có thể mua thêm thuốc nhưng không đi với tạp chí.', 'Dòng chữ khắc, sai nghĩa.']],
      ['The new packaging is made from ___ friendly materials.', 'environmentally', ['approximately', 'accidentally', 'respectively'], '"Environmentally friendly" là thân thiện với môi trường.', ['Về mặt môi trường. Cả câu: Bao bì mới làm từ vật liệu thân thiện với môi trường.', 'Khoảng chừng, đi với con số.', 'Tình cờ, không bổ nghĩa cho "friendly".', 'Lần lượt, dùng khi kể nhiều mục theo thứ tự.']],
      ['Because two designers left, the company is trying to ___ the vacant positions quickly.', 'fill', ['fulfill', 'feel', 'file'], '"Fill a position" là tuyển người vào vị trí trống.', ['Lấp đầy. Cả câu: Vì hai nhà thiết kế nghỉ việc, công ty đang cố tuyển người thay thật nhanh.', 'Hoàn thành, đi với lời hứa, đơn hàng hoặc yêu cầu.', 'Cảm thấy, chỉ giống về âm.', 'Lưu hồ sơ hoặc nộp đơn, chỉ giống về hình thức.']],
      ['Customers who are not ___ with a purchase may exchange it within two weeks.', 'satisfied', ['equipped', 'associated', 'crowded'], '"Satisfied with" là hài lòng với.', ['Hài lòng. Cả câu: Khách không hài lòng với món đã mua có thể đổi trong hai tuần.', 'Được trang bị, cũng đi với "with" nhưng sai nghĩa.', 'Có liên quan, cũng đi với "with" nhưng sai nghĩa.', 'Đông đúc, dùng cho nơi chốn.']],
      ['The store has ___ its delivery area to include three nearby towns.', 'expanded', ['expended', 'expected', 'exposed'], '"Expand" là mở rộng. "Expend" là tiêu tốn, chỉ khác một chữ.', ['Mở rộng. Cả câu: Cửa hàng đã mở rộng vùng giao hàng tới ba thị trấn lân cận.', 'Tiêu tốn (thời gian, công sức), dễ nhầm vì chỉ khác một chữ.', 'Mong đợi, không làm vùng giao hàng rộng ra.', 'Để lộ, phơi ra, sai nghĩa.']],
      ['Mr. Osei was promoted in ___ of his outstanding sales results.', 'recognition', ['reaction', 'relation', 'reduction'], '"In recognition of" là để ghi nhận.', ['Sự ghi nhận. Cả câu: Ông Osei được thăng chức để ghi nhận kết quả bán hàng xuất sắc.', 'Phản ứng, đi với "to": in reaction to.', 'Mối liên hệ, đi với "to": in relation to.', 'Sự giảm bớt, không có cụm "in reduction of".']],
      ['Please complete the online survey at your earliest ___.', 'convenience', ['advantage', 'permission', 'occasion'], '"At your earliest convenience" là sớm nhất khi bạn tiện, cụm rất hay gặp trong email.', ['Sự thuận tiện. Cả câu: Vui lòng làm khảo sát trực tuyến sớm nhất khi bạn tiện.', 'Lợi thế, không đi với "at your earliest".', 'Sự cho phép, đi với "with your permission".', 'Dịp, đi với "on occasion", không đi với "at your earliest".']],
    ],
  },
]

export const recentPart6 = [
  {
    title: 'Luyện đề: email về công nghệ và làm việc linh hoạt', minutes: 12,
    summary: 'Hai đoạn văn, mỗi đoạn bốn chỗ trống và luôn có một câu chọn cả câu, giống đề thật.\n1. Đọc tiêu đề và dòng đầu để biết ai viết cho ai.\n2. Làm câu từ loại và từ vựng trước.\n3. Để câu chọn cả câu làm sau cùng, khi bạn đã hiểu cả đoạn.\nThời gian gợi ý: hai phút rưỡi cho mỗi đoạn.',
    tip: 'Câu cần chèn luôn nối với câu trước hoặc câu sau bằng một từ trỏ như "this", "it", "they". Tìm từ trỏ trước khi đọc bốn phương án.',
    phrases: [
      ['Starting next month, staff may work from home.', 'Từ tháng sau, nhân viên có thể làm việc ở nhà.'],
      ['Please make sure your software is up to date.', 'Hãy kiểm tra để phần mềm của bạn là bản mới nhất.'],
      ['You will be asked to verify your identity.', 'Bạn sẽ được yêu cầu xác minh danh tính.'],
      ['with your manager\'s approval', 'khi được quản lý chấp thuận'],
      ['We value your feedback.', 'Chúng tôi trân trọng ý kiến của bạn.'],
      ['Changes will be saved automatically.', 'Thay đổi sẽ được lưu tự động.'],
    ],
    description: 'Hai đoạn văn: chính sách làm việc ở nhà và thư của một ngân hàng số.',
    texts: [
      {
        text: 'To: All employees\nFrom: Human Resources\nSubject: Working from home\n\nStarting on March 1, employees may work from home up to two days a week. To take part, first discuss your schedule with your manager. __(1)__ you have agreed on the days, enter them in the online calendar. __(2)__. This helps everyone know who will be in the office. On the days you work from home, you are expected to be __(3)__ by phone and e-mail during normal hours. We will review the policy in September and __(4)__ any changes at that time.',
        questions: [
          ['Once', ['Unless', 'Although', 'So that'], 'Hai việc nối tiếp: thống nhất ngày xong thì nhập vào lịch.', ['Ngay khi. Đúng: chọn ngày xong rồi mới nhập lịch.', 'Trừ khi. Sai: thành ra chưa thống nhất thì mới nhập lịch.', 'Mặc dù. Sai: hai vế không trái ngược.', 'Để mà. Sai: việc thống nhất không phải mục đích của việc nhập lịch.']],
          ['Please update it whenever your plans change', ['The office will be painted in March', 'Your manager has worked here for years', 'Most calendars are sold in December'], '"It" trỏ về lịch trực tuyến ở câu trước, và câu sau nói lịch giúp mọi người biết ai có mặt.', ['Hãy cập nhật khi kế hoạch của bạn thay đổi. Đúng: "it" là lịch trực tuyến, và "This" ở câu sau trỏ về việc cập nhật.', 'Văn phòng sẽ được sơn vào tháng Ba. Sai: chỉ lặp từ "March".', 'Quản lý của bạn đã làm ở đây nhiều năm. Sai: có nhắc quản lý nhưng lạc ý.', 'Hầu hết lịch được bán vào tháng Mười Hai. Sai: "calendar" ở đây là lịch giấy, lạc chủ đề.']],
          ['available', ['availability', 'avail', 'availably'], 'Sau "to be" cần tính từ. "Available by phone" là liên lạc được qua điện thoại.', ['Tính từ, đứng sau "be": có thể liên lạc được.', 'Danh từ (sự sẵn có), nhân viên không thể "là sự sẵn có".', 'Động từ (có ích), sai từ loại.', 'Trạng từ, không đứng sau "be" để tả chủ ngữ.']],
          ['announce', ['announced', 'announcing', 'announcement'], 'Song song với "review" sau "will" nên dùng động từ nguyên mẫu.', ['Động từ nguyên mẫu, song song với "review": sẽ xem lại và thông báo.', 'Quá khứ, trong khi câu nói về tháng Chín tới.', 'Dạng -ing, không song song với "review".', 'Danh từ, sau "and" ở đây cần động từ.']],
        ],
      },
      {
        text: 'Dear Ms. Varga,\n\nThank you for opening an account with Novo Bank. To keep your money safe, we have added a new security step to our mobile app. The next time you __(1)__, you will be asked to scan your face or enter a six-digit code. This process takes only a few seconds. __(2)__, you can continue to use all of our services as usual. Please note that our staff will never ask for your code by phone. __(3)__. If you have any __(4)__ about this change, please contact us through the app.\n\nNovo Bank Customer Care',
        questions: [
          ['sign in', ['signed in', 'will sign in', 'signing in'], 'Sau "the next time" nói về tương lai nhưng dùng hiện tại đơn, giống "when".', ['Hiện tại đơn trong mệnh đề thời gian nói về tương lai: lần tới khi bạn đăng nhập.', 'Quá khứ, trái với "the next time".', 'Lỗi hay gặp: mệnh đề thời gian không dùng "will".', 'Dạng -ing không làm động từ chính của "you".']],
          ['After that', ['For example', 'On the contrary', 'In other words'], 'Các bước theo thứ tự thời gian: xác minh xong thì dùng dịch vụ bình thường.', ['Sau đó. Đúng: xong bước xác minh thì dùng tiếp như thường.', 'Ví dụ. Sai: câu sau không phải ví dụ cho vài giây.', 'Trái lại. Sai: hai câu không trái ngược.', 'Nói cách khác. Sai: câu sau nêu ý mới, không nhắc lại ý cũ.']],
          ['If you receive such a call, hang up immediately', ['Our phones are on sale this week', 'The code has six numbers', 'You can visit a branch near your home'], '"Such a call" trỏ về cuộc gọi hỏi mã ở câu trước.', ['Nếu nhận cuộc gọi như vậy, hãy cúp máy ngay. Đúng: "such a call" nối với "ask for your code by phone".', 'Điện thoại của chúng tôi giảm giá tuần này. Sai: chỉ lặp từ "phone".', 'Mã có sáu chữ số. Sai: đoạn trên đã nói điều này.', 'Bạn có thể tới chi nhánh gần nhà. Sai: không nối với lời cảnh báo.']],
          ['questions', ['answers', 'accounts', 'results'], '"Have any questions about" là cụm quen thuộc ở cuối thư.', ['Câu hỏi. Đúng: có thắc mắc thì liên hệ.', 'Câu trả lời. Sai: người có câu trả lời thì không cần liên hệ.', 'Tài khoản. Sai: hợp chủ đề ngân hàng nhưng không đi với "about this change".', 'Kết quả. Sai nghĩa.']],
        ],
      },
    ],
  },
  {
    title: 'Luyện đề: thông cáo và quảng cáo xanh', minutes: 12,
    summary: 'Hai đoạn văn về chủ đề môi trường và dịch vụ mới: một bản tin về xe buýt điện và một quảng cáo cửa hàng sửa đồ.\n1. Thông cáo: dùng thì tương lai cho kế hoạch, quá khứ cho việc đã làm. Tìm ngày tháng để chọn thì.\n2. Quảng cáo: dùng nhiều câu mệnh lệnh và tính từ khen.\n3. Từ nối: đọc cả câu trước lẫn câu sau.',
    tip: 'Khi câu hỏi về thì có cả "will" và "has", tìm mốc thời gian ở câu đầu đoạn. Mốc đó thường quyết định cả bài.',
    phrases: [
      ['reduce air pollution', 'giảm ô nhiễm không khí'],
      ['The first buses will arrive in spring.', 'Những xe buýt đầu tiên sẽ tới vào mùa xuân.'],
      ['Bring your broken items to our shop.', 'Hãy mang đồ hỏng tới tiệm của chúng tôi.'],
      ['at a reasonable price', 'với giá hợp lý'],
      ['instead of throwing it away', 'thay vì vứt nó đi'],
      ['The project is funded by the city.', 'Dự án do thành phố cấp vốn.'],
    ],
    description: 'Hai đoạn văn: xe buýt điện và tiệm sửa đồ điện tử.',
    texts: [
      {
        text: 'HARTWELL, January 14. The city of Hartwell announced yesterday that it __(1)__ 40 electric buses over the next two years. The new buses will replace older ones that run on diesel fuel. According to Mayor Joan Petrie, the change will make the air cleaner and the streets __(2)__. "Residents near the bus station have complained about the noise for years," she said. __(3)__. They will serve the routes between the station and the airport. The city will also train its mechanics to repair the new __(4)__.',
        questions: [
          ['will purchase', ['purchased', 'has purchased', 'was purchasing'], '"Over the next two years" là tương lai.', ['Tương lai, khớp với "over the next two years".', 'Quá khứ, trái với "the next two years".', 'Hiện tại hoàn thành, chỉ việc đã xong, trong khi xe chưa mua.', 'Quá khứ tiếp diễn, trái với mốc tương lai.']],
          ['quieter', ['quietly', 'quiet down', 'quietness'], '"Make the air cleaner and the streets quieter": hai tính từ so sánh hơn song song.', ['Tính từ so sánh hơn, song song với "cleaner": đường phố yên tĩnh hơn.', 'Trạng từ, không song song với "cleaner".', 'Cụm động từ, sai cấu trúc "make + vật + tính từ".', 'Danh từ, không tả "the streets" ở vị trí này.']],
          ['The first ten buses will arrive in April', ['The airport was built in 1985', 'Diesel fuel is sold at the station', 'Ms. Petrie rides a bicycle to work'], 'Câu sau bắt đầu bằng "They will serve the routes", nên câu này phải nhắc tới những chiếc xe.', ['Mười xe đầu tiên sẽ tới vào tháng Tư. Đúng: "They" ở câu sau trỏ về những chiếc xe này.', 'Sân bay được xây năm 1985. Sai: "they" không thể thay cho một sân bay.', 'Dầu diesel được bán ở trạm. Sai: chỉ lặp từ "diesel" và "station".', 'Bà Petrie đạp xe đi làm. Sai: "they" không thay cho bà ấy, và lạc ý.']],
          ['vehicles', ['drivers', 'roads', 'schedules'], 'Thợ máy sửa xe. "Vehicles" là từ chung cho xe buýt.', ['Xe cộ. Đúng: từ chung thay cho "buses".', 'Tài xế. Sai: thợ máy không sửa người.', 'Con đường. Sai: sửa đường không phải việc của thợ máy.', 'Lịch trình. Sai: không dùng thợ máy để sửa lịch.']],
        ],
      },
      {
        text: 'FIX IT, DON\'T TOSS IT!\n\nIs your phone screen cracked? Has your laptop become slow? Before you buy a new one, visit Second Life Repairs. Our __(1)__ technicians can fix most devices in less than an hour. __(2)__, every repair comes with a one-year guarantee. __(3)__. We will refresh it and donate it to a local school. Repairing one laptop saves money and __(4)__ waste. Stop by our shop at 18 Mill Street, or book a time online.',
        questions: [
          ['skilled', ['skill', 'skills', 'skillfully'], 'Trước danh từ "technicians" cần tính từ.', ['Tính từ (lành nghề), bổ nghĩa cho "technicians".', 'Danh từ (kỹ năng), không bổ nghĩa cho "technicians" ở đây.', 'Danh từ số nhiều, sai vị trí.', 'Trạng từ, không bổ nghĩa cho danh từ.']],
          ['In addition', ['Nevertheless', 'Instead', 'Otherwise'], 'Bảo hành là một điểm tốt nữa, thêm vào việc sửa nhanh.', ['Ngoài ra. Đúng: thêm một ưu điểm nữa.', 'Tuy vậy. Sai: hai câu cùng chiều, đều khen dịch vụ.', 'Thay vào đó. Sai: bảo hành không thay cho việc sửa nhanh.', 'Nếu không thì. Sai: không có điều kiện nào ở câu trước.']],
          ['Do you have an old computer that you no longer need', ['Our shop is closed on public holidays', 'New phones are more expensive this year', 'The school is looking for teachers'], '"We will refresh it and donate it": "it" phải trỏ về một món đồ khách không dùng nữa.', ['Bạn có máy tính cũ không cần dùng nữa không? Đúng: "it" ở câu sau là chiếc máy này.', 'Tiệm đóng cửa ngày lễ. Sai: "it" sẽ thành tiệm, mà tiệm thì không đem tặng được.', 'Điện thoại mới năm nay đắt hơn. Sai: "it" không khớp với "phones" số nhiều.', 'Trường học đang tìm giáo viên. Sai: chỉ lặp từ "school".']],
          ['reduces', ['reduce', 'reducing', 'reduction'], 'Chủ ngữ "Repairing one laptop" số ít, song song với "saves".', ['Động từ số ít, song song với "saves": tiết kiệm tiền và giảm rác thải.', 'Động từ số nhiều, không khớp chủ ngữ số ít.', 'Dạng -ing, không song song với "saves".', 'Danh từ, sau "and" ở đây cần động từ.']],
        ],
      },
    ],
  },
]

export const recentPart7 = [
  {
    title: 'Luyện đề: chat nhóm và trang web', minutes: 15,
    summary: 'Hai bài đọc đơn theo dạng gần đây: đoạn chat nhóm nhiều người và trang hỏi đáp của một dịch vụ trực tuyến.\n1. Chat nhóm: ghi nhanh ai làm việc gì. Câu ngụ ý trích một tin ngắn như "Will do" hay "I doubt it".\n2. Trang hỏi đáp: đọc các câu hỏi in trong bài trước, chúng giống như mục lục.\n3. Câu hỏi "What is indicated" cần so từng phương án với bài.',
    tip: 'Tin nhắn càng ngắn càng phải đọc tin ngay trước nó. "Will do" chỉ có nghĩa khi bạn biết ai vừa nhờ gì.',
    phrases: [
      ['Will do.', 'Tôi sẽ làm.'],
      ['I doubt it.', 'Tôi không nghĩ vậy.'],
      ['Can anyone cover my shift?', 'Có ai làm thay ca của tôi được không?'],
      ['Frequently Asked Questions', 'Câu hỏi thường gặp'],
      ['You may cancel at any time.', 'Bạn có thể hủy bất cứ lúc nào.'],
      ['Fees may apply.', 'Có thể phải trả phí.'],
    ],
    description: 'Một đoạn chat bốn người và một trang hỏi đáp về thuê xe đạp điện.',
    texts: [
      {
        text: 'ONLINE CHAT DISCUSSION\n\nPriya Nair (1:15 P.M.): Hi, everyone. The clients from Seoul just told me their flight lands at 4 tomorrow, not 6. Can someone meet them at the airport?\n\nLeo Hart (1:17 P.M.): I have a dentist appointment until 4:30. Sorry.\n\nMei Tanaka (1:18 P.M.): I can go. Should I take the company van?\n\nPriya Nair (1:19 P.M.): Yes, there will be five of them, with luggage. Leo, you had the van last. Is there enough gas?\n\nLeo Hart (1:20 P.M.): I doubt it. I drove to the factory and back yesterday.\n\nMei Tanaka (1:21 P.M.): I\'ll fill it up on the way, then. Priya, is dinner still at 7?\n\nPriya Nair (1:23 P.M.): Good question. They may want to eat earlier now. Omar, could you call the restaurant and ask for 6 o\'clock?\n\nOmar Saleh (1:24 P.M.): Will do. I\'ll let everyone know what they say.',
        questions: [
          ['Why did Ms. Nair start the discussion?', 'Some visitors will arrive earlier than planned.', ['A flight has been canceled.', 'A van needs to be repaired.', 'A restaurant has closed.'], 'Chuyến bay đáp lúc 4 giờ thay vì 6 giờ.', ['Vài vị khách sẽ tới sớm hơn dự kiến. Đúng: "lands at 4 tomorrow, not 6".', 'Một chuyến bay bị hủy. Sai: chuyến bay chỉ đổi giờ.', 'Xe cần sửa. Sai: xe chỉ sắp hết xăng.', 'Nhà hàng đã đóng cửa. Sai: họ chỉ muốn đổi giờ ăn.']],
          ['At 1:20 P.M., what does Mr. Hart most likely mean when he writes, "I doubt it"?', 'The van probably needs gas.', ['The clients will not come.', 'The factory is too far away.', 'Ms. Tanaka should not drive.'], 'Cô Nair vừa hỏi xe còn đủ xăng không. Anh ấy nghĩ là không.', ['Xe có lẽ cần đổ xăng. Đúng: anh ấy đáp câu "Is there enough gas?" và hôm qua đã đi xa.', 'Khách sẽ không tới. Sai: không ai nghi ngờ việc này.', 'Nhà máy quá xa. Sai: nhà máy chỉ là lý do xe tốn xăng.', 'Cô Tanaka không nên lái. Sai: anh ấy không nói về cô ấy.']],
          ['Who will meet the clients at the airport?', 'Ms. Tanaka', ['Ms. Nair', 'Mr. Hart', 'Mr. Saleh'], 'Mei Tanaka viết "I can go".', ['Cô Tanaka. Đúng: cô nhận đi và sẽ đổ xăng trên đường.', 'Cô Nair. Sai: cô là người nhờ.', 'Anh Hart. Sai: anh bận hẹn nha sĩ tới 4:30.', 'Anh Saleh. Sai: anh lo gọi nhà hàng.']],
          ['What will Mr. Saleh do next?', 'Try to change a reservation', ['Order food for the office', 'Pick up a van', 'Send clients a map'], '"Will do" đáp lại lời nhờ gọi nhà hàng để đổi sang 6 giờ.', ['Tìm cách đổi giờ đặt bàn. Đúng: anh gọi nhà hàng xin đổi từ 7 giờ sang 6 giờ.', 'Đặt đồ ăn cho văn phòng. Sai: họ ăn ở nhà hàng.', 'Đi lấy xe. Sai: đó là việc của cô Tanaka.', 'Gửi bản đồ cho khách. Sai: không ai nhắc bản đồ.']],
        ],
      },
      {
        text: 'WEB PAGE\nGlide City: Electric Bicycles When You Need Them\nFrequently Asked Questions\n\nHow do I start?\nDownload the Glide app and add a payment card. Then scan the code on any of our bicycles to unlock it.\n\nHow much does it cost?\nEach ride costs $1 plus 15 cents a minute. If you ride often, the monthly pass ($18) gives you unlimited rides of up to 45 minutes each.\n\nWhere can I leave the bicycle?\nPlease return it to any Glide station. The app shows which stations have free spaces. If you leave a bicycle somewhere else, a $10 fee will be added to your bill.\n\nWhat if the battery runs low?\nYou do not have to charge our bicycles. Simply end your ride at a station and take another one. If you do this within five minutes, you will not pay the $1 starting fee again.\n\nWho can ride?\nRiders must be 16 or older. We recommend wearing a helmet, but we do not provide one.',
        questions: [
          ['What must users do before their first ride?', 'Enter payment information', ['Buy a monthly pass', 'Visit an office', 'Charge a battery'], '"Add a payment card" là bước bắt buộc trước khi quét mã.', ['Nhập thông tin thanh toán. Đúng: "add a payment card".', 'Mua thẻ tháng. Sai: thẻ tháng chỉ dành cho người đi thường xuyên.', 'Tới văn phòng. Sai: mọi việc làm trên ứng dụng.', 'Sạc pin. Sai: "You do not have to charge our bicycles."']],
          ['Why might a user be charged $10?', 'For leaving a bicycle outside a station', ['For riding longer than 45 minutes', 'For losing a helmet', 'For canceling a pass'], '"If you leave a bicycle somewhere else, a $10 fee will be added."', ['Vì để xe ngoài trạm. Đúng: "somewhere else" là nơi không phải trạm Glide.', 'Vì đi quá 45 phút. Bẫy: 45 phút là giới hạn của thẻ tháng, bài không nói phạt $10.', 'Vì làm mất mũ bảo hiểm. Sai: công ty không cho mượn mũ.', 'Vì hủy thẻ. Sai: bài không nhắc hủy thẻ.']],
          ['What is indicated about Glide City?', 'It does not supply helmets.', ['It rents bicycles to children of any age.', 'It operates in several countries.', 'It gives free rides on weekends.'], '"We recommend wearing a helmet, but we do not provide one."', ['Không cung cấp mũ bảo hiểm. Đúng: "do not provide one", "one" là mũ.', 'Cho trẻ em mọi tuổi thuê. Sai: phải từ 16 tuổi.', 'Hoạt động ở nhiều nước. Sai: bài không nói.', 'Miễn phí cuối tuần. Sai: bài không nói.']],
        ],
      },
    ],
  },
  {
    title: 'Luyện đề: nhóm hai và ba bài đọc', minutes: 18,
    summary: 'Một nhóm ba bài và một nhóm hai bài, giống phần cuối đề thi.\n1. Dành 30 giây xem mỗi bài là loại gì và ai viết cho ai.\n2. Đọc câu hỏi, đoán bài nào có đáp án.\n3. Câu ghép thông tin: tìm chi tiết chung như ngày, giá, tên phòng. Một bài cho điều kiện, bài kia cho sự việc.\nThời gian gợi ý: 5 phút cho nhóm ba bài, 4 phút cho nhóm hai bài.',
    tip: 'Nếu bạn trả lời được một câu mà chỉ đọc một bài, hãy kiểm tra xem bài khác có thay đổi thông tin đó không, nhất là ngày và giá.',
    phrases: [
      ['The early registration fee is lower.', 'Phí đăng ký sớm thấp hơn.'],
      ['Refunds are not available after May 1.', 'Không hoàn tiền sau ngày 1 tháng 5.'],
      ['I was charged the wrong amount.', 'Tôi bị tính sai số tiền.'],
      ['Your account has been credited.', 'Tiền đã được cộng lại vào tài khoản của bạn.'],
      ['overall rating', 'đánh giá chung'],
      ['I would recommend it to anyone.', 'Tôi sẽ giới thiệu nó cho bất cứ ai.'],
    ],
    description: 'Nhóm ba bài về hội nghị và nhóm hai bài về đánh giá sản phẩm.',
    texts: [
      {
        text: 'WEB PAGE\nGreen Business Forum, October 6 and 7, Porto Hall\n\nRegistration fees\nOnline ticket (live video of all talks): $60\nOne-day ticket: $120\nTwo-day ticket: $200\nRegister by August 31 and take $20 off any ticket.\nWorkshops (October 7 only) are open to two-day ticket holders. Seats are limited.\n\nE-MAIL\nTo: Green Business Forum\nFrom: Tomas Weil\nDate: September 12\n\nHello,\nI registered on August 28 for a two-day ticket, but my card was charged $200. Could you please look into this? Also, I would like to join the workshop on low-waste packaging. My company makes boxes for food products, so the topic is important to us.\nTomas Weil\n\nE-MAIL\nTo: Tomas Weil\nFrom: Ines Rocha, Green Business Forum\nDate: September 13\n\nDear Mr. Weil,\nYou are right, and I apologize. The difference will be returned to your card within five days. The packaging workshop is full, but I have put your name first on the waiting list. People often change their plans in the last week. In the meantime, you may enjoy the talk by Dr. Lena Fors on October 6. She advises food companies on the same subject.\nInes Rocha',
        questions: [
          ['What is indicated about the online ticket?', 'It lets people watch the talks live.', ['It includes a workshop.', 'It is sold only in October.', 'It costs more than a one-day ticket.'], '"Live video of all talks."', ['Cho phép xem trực tiếp các bài nói. Đúng: "live video of all talks".', 'Gồm một buổi thực hành. Sai: thực hành chỉ dành cho vé hai ngày.', 'Chỉ bán trong tháng Mười. Sai: tháng Mười là lúc diễn ra, vé bán từ trước.', 'Đắt hơn vé một ngày. Sai: $60 so với $120.']],
          ['How much should Mr. Weil have paid?', '$180', ['$200', '$120', '$100'], 'Ghép hai bài: vé hai ngày $200, đăng ký ngày 28 tháng 8 là trước hạn 31 tháng 8 nên giảm $20.', ['180 đô la. Đúng: $200 trừ $20 vì đăng ký sớm.', '200 đô la. Bẫy: đây là số tiền bị tính sai.', '120 đô la. Sai: đây là giá vé một ngày.', '100 đô la. Sai: đây là vé một ngày sau khi giảm, ông mua vé hai ngày.']],
          ['What kind of company does Mr. Weil most likely work for?', 'A packaging manufacturer', ['A food store', 'A travel agency', 'A bank'], '"My company makes boxes for food products."', ['Công ty sản xuất bao bì. Đúng: "makes boxes" là làm hộp.', 'Cửa hàng thực phẩm. Bẫy từ "food": công ty làm hộp đựng thực phẩm, không bán thực phẩm.', 'Công ty du lịch. Sai: không có chi tiết này.', 'Ngân hàng. Sai: thẻ chỉ dùng để trả tiền vé.']],
          ['What does Ms. Rocha suggest about the workshop?', 'A seat may become available.', ['It has been moved to October 6.', 'It will be shown online.', 'It costs extra.'], '"People often change their plans in the last week": có người bỏ chỗ thì ông Weil được vào.', ['Có thể sẽ có chỗ trống. Đúng: ông đứng đầu danh sách chờ và hay có người đổi ý.', 'Đã dời sang ngày 6 tháng Mười. Sai: ngày 6 là bài nói của tiến sĩ Fors.', 'Sẽ chiếu trực tuyến. Sai: chỉ có các bài nói được chiếu.', 'Phải trả thêm tiền. Sai: bài không nói vậy.']],
          ['What will Dr. Fors most likely talk about?', 'Reducing waste from packaging', ['Opening a restaurant', 'Selling tickets online', 'Designing conference halls'], '"The same subject" trỏ về chủ đề ông Weil quan tâm: bao bì ít rác thải.', ['Giảm rác từ bao bì. Đúng: "the same subject" là "low-waste packaging" trong email đầu.', 'Mở nhà hàng. Sai: bà tư vấn cho công ty thực phẩm, không nói mở nhà hàng.', 'Bán vé trực tuyến. Sai: vé trực tuyến là của hội nghị.', 'Thiết kế hội trường. Sai: Porto Hall chỉ là địa điểm.']],
        ],
      },
      {
        text: 'ADVERTISEMENT\nHushPods 2 Wireless Earphones, $79\n- Up to 30 hours of battery life with the case\n- Blocks outside noise\n- Two-year guarantee\n- Three colors: black, white, and sand\nOrder from our Web site and get a free travel pouch. Not happy? Send them back within 30 days for a full refund.\n\nCUSTOMER REVIEW\nBy Colin Marsh, March 20\nRating: 4 out of 5 stars\n\nI take video calls from a noisy apartment, so I needed earphones that block sound. These do it very well. My coworkers say they can finally hear me clearly. The battery is even better than advertised. I bought mine at an electronics store on March 2 and have used them every day since.\n\nWhy not five stars? They are a little tight, and my ears hurt after two hours. Luckily, the company sent me smaller tips at no cost, and that helped. I had planned to return them, but now I am keeping them.',
        questions: [
          ['Why did Mr. Marsh want the earphones?', 'To use them for work calls', ['To listen to music on trips', 'To give them as a gift', 'To replace a lost pair'], '"I take video calls from a noisy apartment", và người nghe là đồng nghiệp.', ['Để dùng khi gọi công việc. Đúng: anh gọi video với đồng nghiệp từ căn hộ ồn.', 'Để nghe nhạc khi đi xa. Sai: túi du lịch là quà của hãng, anh không nói đi xa.', 'Để làm quà. Sai: anh dùng hằng ngày.', 'Để thay cặp bị mất. Sai: không có chi tiết này.']],
          ['What is suggested about Mr. Marsh?', 'He did not receive a travel pouch.', ['He ordered from the company\'s Web site.', 'He bought the sand-colored model.', 'He paid less than $79.'], 'Ghép hai bài: túi chỉ tặng khi đặt trên trang web, còn anh mua ở cửa hàng điện máy.', ['Anh ấy không nhận được túi du lịch. Đúng: quà chỉ dành cho đơn đặt trên trang web.', 'Anh ấy đặt trên trang web. Sai: "I bought mine at an electronics store."', 'Anh ấy mua màu cát. Sai: anh không nhắc màu.', 'Anh ấy trả ít hơn $79. Sai: anh không nhắc giá.']],
          ['What does Mr. Marsh say about the battery?', 'It lasts longer than the company claims.', ['It stopped working in a week.', 'It takes too long to charge.', 'It is difficult to replace.'], '"The battery is even better than advertised."', ['Dùng được lâu hơn hãng nói. Đúng: "better than advertised" là hơn lời quảng cáo.', 'Hỏng sau một tuần. Sai: anh đã dùng mỗi ngày hơn hai tuần.', 'Sạc quá lâu. Sai: anh không nhắc thời gian sạc.', 'Khó thay. Sai: anh không nhắc việc thay pin.']],
          ['Why did Mr. Marsh decide to keep the earphones?', 'The company solved a comfort problem.', ['The return period had ended.', 'A refund was refused.', 'His coworkers asked him to.'], 'Hãng gửi miễn phí đầu tai nhỏ hơn và tai anh đỡ đau.', ['Hãng đã xử lý việc đeo khó chịu. Đúng: "sent me smaller tips at no cost, and that helped".', 'Đã hết hạn trả hàng. Sai: mua ngày 2, viết ngày 20 tháng 3, vẫn trong 30 ngày.', 'Bị từ chối hoàn tiền. Sai: anh chưa xin hoàn tiền.', 'Đồng nghiệp bảo anh giữ. Sai: họ chỉ nói nghe anh rõ hơn.']],
        ],
      },
    ],
  },
]
