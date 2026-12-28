// Nội dung Part 1 đến Part 4 (Listening) của khóa TOEIC. Toàn bộ câu do Nuti tự soạn, không lấy từ đề thi.
// Trong mọi câu hỏi, đáp án đúng viết trước, các phương án sai viết sau; index.js tự xáo thứ tự.

/** Part 1: scenes là [cảnh trong ảnh, câu đúng, [ba câu sai], giải thích] */
export const part1 = [
  {
    title: 'Ảnh có người: họ đang làm gì?', minutes: 10,
    summary: 'Part 1 có 6 câu. Mỗi câu có một bức ảnh, bạn nghe bốn câu tả và chọn câu đúng nhất. Đề không in bốn câu này và chỉ đọc một lần.\n1. Trước khi nghe, nhìn nhanh: có mấy người, tay họ làm gì, họ ở đâu.\n2. Câu tả người thường có dạng am/is/are + động từ thêm -ing.\n3. Nghe kỹ động từ. Phương án sai hay nhắc đúng đồ vật trong ảnh nhưng sai hành động.',
    tip: 'Loại ngay câu nhắc tới người hoặc vật không có trong ảnh. Khi chỉ còn hai câu, chọn câu có động từ khớp với ảnh.',
    phrases: [
      ["She's typing on a keyboard.", 'Cô ấy đang gõ bàn phím.'],
      ["He's reaching for an item on a shelf.", 'Anh ấy đang với lấy một món đồ trên kệ.'],
      ["They're shaking hands.", 'Họ đang bắt tay.'],
      ["A man is leaning against a railing.", 'Một người đàn ông đang tựa vào lan can.'],
      ["She's pushing a cart.", 'Cô ấy đang đẩy xe đẩy.'],
      ["He's examining a document.", 'Anh ấy đang xem kỹ một tài liệu.'],
      ["They're facing each other.", 'Họ đang quay mặt vào nhau.'],
    ],
    description: 'Nghe và chọn câu tả đúng hành động của người trong ảnh.',
    scenes: [
      ['một phụ nữ ngồi ở bàn làm việc, hai tay đặt trên bàn phím, mắt nhìn màn hình.', "She's typing on a keyboard.", ["She's cleaning a keyboard.", "She's carrying a computer.", "She's hanging up a picture."], 'Phương án "cleaning a keyboard" nhắc đúng đồ vật nhưng sai hành động.'],
      ['một người đàn ông trong siêu thị đang giơ tay lên kệ cao để lấy một hộp ngũ cốc.', "He's reaching for a box.", ["He's paying for some groceries.", "He's opening a box.", "He's assembling some shelves."], '"Reach for" là với tay lấy. Hộp chưa được mở và anh ấy chưa trả tiền.'],
      ['hai người mặc vest đứng đối diện và bắt tay nhau trong sảnh.', "They're shaking hands.", ["They're washing their hands.", "They're waving to a crowd.", "They're moving some chairs."], '"Hands" có trong hai phương án, chỉ khác động từ: shaking (bắt tay) và washing (rửa tay).'],
      ['một công nhân đội mũ bảo hộ đang đẩy xe chở gạch qua công trường.', 'A worker is pushing a cart.', ['A worker is putting on a helmet.', 'A worker is painting a wall.', 'A worker is climbing a ladder.'], 'Người này đã đội mũ sẵn. "Putting on" là đang trong lúc đội vào, còn "wearing" mới là đang đội.'],
      ['một nhóm người ngồi quanh bàn họp, một phụ nữ đứng chỉ tay vào biểu đồ trên màn hình.', 'A woman is pointing at a chart.', ['A woman is turning off a screen.', 'Some people are leaving a room.', 'Some people are arranging chairs in a row.'], '"Point at" là chỉ vào. Những người khác đang ngồi, không rời phòng.'],
      ['một người đàn ông ngồi trên ghế công viên đọc báo, chiếc xe đạp dựng bên cạnh.', "He's reading a newspaper.", ["He's riding a bicycle.", "He's repairing a bicycle.", "He's folding a newspaper."], 'Xe đạp có trong ảnh nhưng anh ấy không đi hay sửa xe. Anh ấy đọc báo chứ không gấp báo.'],
    ],
  },
  {
    title: 'Ảnh đồ vật và phong cảnh', minutes: 10,
    summary: 'Ảnh không có người thì câu tả nói về vị trí hoặc trạng thái của đồ vật.\n1. There is/There are + vật + vị trí.\n2. Vật + is/are + giới từ chỉ nơi chốn: on, under, next to, in front of.\n3. Vật + has/have been + động từ dạng quá khứ phân từ: việc đã làm xong, kết quả còn thấy trong ảnh.\nHãy gọi tên trong đầu các vật chính và vị trí của chúng trước khi nghe.',
    tip: 'Đề TOEIC hay dùng từ chung thay cho tên cụ thể: "vehicle" cho ô tô, "instrument" cho đàn, "merchandise" cho hàng hóa. Đừng loại một câu chỉ vì không nghe thấy tên bạn nghĩ sẵn.',
    phrases: [
      ['Some vehicles are parked in a row.', 'Một số xe đỗ thành hàng.'],
      ['The chairs have been stacked.', 'Ghế đã được xếp chồng lên nhau.'],
      ['A path leads to the building.', 'Một lối đi dẫn tới tòa nhà.'],
      ['Some merchandise is on display.', 'Một số hàng hóa đang được trưng bày.'],
      ['Boxes are piled on the floor.', 'Các hộp chất đống trên sàn.'],
      ['The table is unoccupied.', 'Bàn đang trống, không có ai ngồi.'],
      ['A bridge crosses the river.', 'Một cây cầu bắc qua sông.'],
    ],
    description: 'Nghe câu tả vị trí và trạng thái của đồ vật.',
    scenes: [
      ['năm chiếc ô tô đỗ cạnh nhau thành một hàng trước tòa nhà, không có người.', 'Some vehicles are parked in a row.', ['Some vehicles are stopped at a traffic light.', 'A car is being washed.', 'Some people are waiting for a bus.'], '"Vehicles" là từ chung chỉ xe cộ. Ảnh không có người và không có đèn giao thông.'],
      ['phòng họp trống, các ghế được xếp chồng lên nhau ở góc phòng.', 'Some chairs have been stacked in a corner.', ['Some chairs are occupied.', 'Some chairs have been placed around a table.', 'Some chairs are being painted.'], '"Have been stacked" là đã được xếp chồng xong. "Occupied" là có người ngồi.'],
      ['một cây cầu bắc qua con sông, hai bên bờ có nhiều cây.', 'A bridge extends over a river.', ['A boat is passing under a bridge.', 'Some trees are being cut down.', 'A bridge is under construction.'], '"Extend over" là bắc qua, trải qua. Ảnh không có thuyền.'],
      ['quầy bán trái cây ngoài trời, táo và cam bày trong các giỏ.', 'Some fruit is on display.', ['Some fruit is being sliced.', 'Some baskets are empty.', 'Some fruit has fallen on the ground.'], '"On display" là đang được trưng bày. Các giỏ có trái cây nên không trống.'],
      ['một chiếc đèn bàn đặt cạnh chồng sách trên bàn gỗ.', "There's a lamp next to some books.", ["There's a lamp on top of some books.", 'Some books are under a desk.', 'Some books have been left on a chair.'], 'Các phương án chỉ khác giới từ: next to (cạnh), on top of (trên), under (dưới).'],
      ['quán cà phê ngoài trời, bàn ghế đã bày sẵn nhưng chưa có khách.', 'The tables are unoccupied.', ['Customers are being served.', 'The tables are covered with snow.', 'A waiter is clearing a table.'], '"Unoccupied" là chưa có người ngồi. Phương án nào nhắc tới người đều sai.'],
    ],
  },
  {
    title: 'Tránh bẫy: being, been và âm gần giống', minutes: 10,
    summary: 'Ba bẫy hay gặp nhất ở Part 1:\n1. "Is being + quá khứ phân từ" là đang được làm, thường cần có người đang làm việc đó trong ảnh. "Has been + quá khứ phân từ" là đã làm xong.\n2. "Wearing" là đang mặc sẵn. "Putting on" là đang mặc vào.\n3. Từ có âm gần giống: walking và working, copy và coffee, filing và filling.\nNghe hết cả bốn câu rồi mới quyết định.',
    tip: '"Is being displayed" là ngoại lệ hay gặp: hàng đang được trưng bày vẫn đúng dù ảnh không có người.',
    phrases: [
      ['The floor is being mopped.', 'Sàn đang được lau (có người đang lau).'],
      ['The floor has been mopped.', 'Sàn đã được lau xong.'],
      ["He's wearing a jacket.", 'Anh ấy đang mặc áo khoác (đã mặc sẵn).'],
      ["He's putting on a jacket.", 'Anh ấy đang mặc áo khoác vào.'],
      ["She's filing some documents.", 'Cô ấy đang sắp tài liệu vào hồ sơ.'],
      ["She's filling a glass.", 'Cô ấy đang rót đầy ly.'],
    ],
    description: 'Phân biệt being với been, wearing với putting on và các âm gần giống.',
    scenes: [
      ['một nhân viên đang dùng cây lau nhà lau sàn hành lang.', 'The floor is being mopped.', ['The floor has been covered with a carpet.', 'The door is being replaced.', 'The mop has been left against a wall.'], 'Có người đang lau nên dùng "is being mopped". "Floor" và "door" nghe gần giống nhau.'],
      ['một người đàn ông mặc áo khoác đứng chờ ở sân ga, tay cầm va li.', "He's wearing a jacket.", ["He's putting on a jacket.", "He's boarding a train.", "He's unpacking a suitcase."], 'Áo đã mặc sẵn nên là "wearing". Anh ấy đang chờ, chưa lên tàu.'],
      ['một phụ nữ đứng trước tủ hồ sơ mở, đang xếp giấy tờ vào ngăn kéo.', "She's filing some papers.", ["She's filling some cups.", "She's writing on some paper.", "She's closing a window."], '"Filing" (sắp hồ sơ) khác "filling" (làm đầy).'],
      ['bàn ăn trong nhà hàng đã bày sẵn đĩa, dao và nĩa, không có người.', 'The table has been set for a meal.', ['The table is being set by a waiter.', 'Food is being served.', 'The plates are being washed.'], 'Không có người trong ảnh nên không thể có việc đang được làm. "Has been set" là đã bày xong.'],
      ['hai đồng nghiệp đi bộ cạnh nhau trên vỉa hè, tay cầm ly cà phê.', "They're walking side by side.", ["They're working at their desks.", "They're making some copies.", "They're standing in line for coffee."], '"Walking" và "working" dễ nghe nhầm. "Copies" gần âm với "coffee".'],
      ['cửa kính của một cửa hàng giày, nhiều đôi giày bày trên kệ, không có người.', 'Some shoes are being displayed.', ['Some shoes are being tried on.', 'Some shelves are being installed.', 'A customer is paying for some shoes.'], '"Are being displayed" vẫn đúng dù không có người, vì hàng đang ở trạng thái trưng bày.'],
    ],
  },
]

/** Part 2: items là [câu nghe được, câu đáp đúng, [hai câu sai], giải thích] */
export const part2 = [
  {
    title: 'Câu hỏi có từ để hỏi', minutes: 10,
    summary: 'Part 2 có 25 câu. Bạn nghe một câu hỏi hoặc câu nói, rồi nghe ba câu đáp A, B, C và chọn câu hợp nhất. Đề không in gì cả.\n1. Bắt cho được từ đầu tiên: who, when, where, what, why, how.\n2. Who cần người hoặc chức vụ, when cần thời gian, where cần nơi chốn, why cần lý do, how long cần khoảng thời gian.\n3. Câu hỏi có từ để hỏi không trả lời bằng yes hoặc no.',
    tip: '"When" và "where" rất dễ nghe nhầm. Nếu ba phương án có cả thời gian lẫn nơi chốn, đó chính là bẫy này.',
    phrases: [
      ["Who's in charge of the project?", 'Ai phụ trách dự án này?'],
      ['When is the report due?', 'Khi nào đến hạn nộp báo cáo?'],
      ['Where can I find the supply room?', 'Phòng vật tư ở đâu?'],
      ['Why was the flight delayed?', 'Vì sao chuyến bay bị hoãn?'],
      ['How long will the repairs take?', 'Việc sửa chữa mất bao lâu?'],
      ['How often do you update the website?', 'Bao lâu bạn cập nhật trang web một lần?'],
    ],
    description: 'Nghe câu hỏi who, when, where, why, how và chọn câu đáp.',
    items: [
      ["Who's leading the training session?", 'Ms. Ortega from human resources.', ['In the main conference room.', 'It lasts two hours.'], '"Who" hỏi người. Hai câu kia trả lời cho where và how long.'],
      ['When does the new store open?', 'Not until next spring.', ['On Harbor Street.', "It's closed on that shelf."], '"When" hỏi thời gian. "On Harbor Street" dành cho "where".'],
      ['Where should I put these boxes?', 'Next to the filing cabinet.', ['By Friday at the latest.', 'About ten kilograms.'], '"Where" hỏi nơi chốn. "By Friday" là thời hạn.'],
      ['Why was the meeting postponed?', 'Because the director is out sick.', ['At four in the afternoon.', 'Yes, I mailed the post.'], '"Why" cần lý do. Câu có "post" chỉ lặp âm của "postponed".'],
      ['How long is the warranty on this printer?', 'Two years from the purchase date.', ["It's about one meter wide.", 'Fifty pages a minute.'], '"How long" ở đây hỏi thời hạn bảo hành, không hỏi kích thước hay tốc độ in.'],
      ['What did the client think of our proposal?', 'She was very impressed.', ['Four copies, please.', 'To the client\'s office.'], '"What did ... think of" hỏi ý kiến, nên câu đáp là một nhận xét.'],
    ],
  },
  {
    title: 'Câu hỏi yes/no và câu hỏi đuôi', minutes: 10,
    summary: 'Câu hỏi bắt đầu bằng do, is, have, will hoặc có đuôi như "isn\'t it?" có thể đáp bằng yes, no, hoặc chỉ nêu thông tin.\n1. Nghe động từ chính và thì của câu.\n2. Với câu hỏi phủ định và câu hỏi đuôi, cứ xét sự việc: đúng thì yes, không đúng thì no, dù câu hỏi có "not" hay không.\n3. Phần sau yes hoặc no phải khớp nghĩa. Nhiều phương án sai mở đầu bằng yes nhưng nói sang chuyện khác.',
    tip: 'Đáp án đúng thường không có yes hay no. "Have you booked the hotel?" có thể đáp "I\'m doing it now."',
    phrases: [
      ["Haven't you met Mr. Lee?", 'Bạn chưa gặp ông Lee à?'],
      ["You sent the invoice, didn't you?", 'Bạn gửi hóa đơn rồi phải không?'],
      ['Yes, just this morning.', 'Rồi, mới sáng nay thôi.'],
      ['No, not yet.', 'Chưa.'],
      ['Not that I know of.', 'Theo tôi biết thì không.'],
      ["I'll take care of it now.", 'Tôi sẽ làm việc đó ngay.'],
    ],
    description: 'Đáp câu hỏi yes/no, câu phủ định và câu hỏi đuôi.',
    items: [
      ['Have you finished the sales report?', "I'm still checking the numbers.", ['Yes, the store has a sale.', 'He reports to Ms. Kim.'], 'Đáp gián tiếp: vẫn đang kiểm tra số liệu nghĩa là chưa xong. Hai câu kia lặp "sale" và "report" theo nghĩa khác.'],
      ["Didn't you order more paper?", 'Yes, it arrives tomorrow.', ['No, I read it in the paper.', 'In alphabetical order.'], 'Đã đặt giấy rồi nên đáp "yes". "Paper" là tờ báo và "order" là thứ tự trong hai câu sai.'],
      ["The museum is open on Sundays, isn't it?", 'Only in the morning.', ['It opened a new account.', 'Yes, I enjoyed the music.'], '"Only in the morning" xác nhận có mở nhưng chỉ buổi sáng. "Music" gần âm với "museum".'],
      ['Is there a pharmacy near here?', "There's one across from the bank.", ['No, he works on a farm.', 'Take it twice a day.'], 'Người hỏi muốn tìm hiệu thuốc. "Farm" gần âm với "pharmacy", "twice a day" liên quan tới thuốc nhưng lạc ý.'],
      ['Will Mr. Tanaka attend the banquet?', 'He said he would.', ['The bank is closed.', 'It was a wonderful dinner.'], '"He said he would" là ông ấy nói sẽ dự. Tiệc chưa diễn ra nên không thể khen ở thì quá khứ.'],
      ["You haven't seen my badge, have you?", 'Is it the one on the counter?', ['Yes, I have a big bag.', "I've seen that movie."], 'Hỏi ngược lại để giúp tìm thẻ là câu đáp hợp lý. "Bag" gần âm với "badge".'],
    ],
  },
  {
    title: 'Câu lựa chọn, đề nghị và yêu cầu', minutes: 10,
    summary: 'Câu hỏi có "or" đưa ra hai lựa chọn. Câu đáp có thể chọn một, chọn cả hai, không chọn cái nào, hoặc nói sao cũng được. Hầu như không đáp bằng yes hay no.\nCâu đề nghị và yêu cầu hay bắt đầu bằng: Would you like, Why don\'t we, Could you, Would you mind.\n1. Đồng ý: Sure, That sounds great, I\'d be happy to.\n2. Từ chối lịch sự: I\'m afraid, Thanks, but, I wish I could.\n3. "Would you mind" nghĩa là bạn có phiền không, nên đồng ý giúp thì nói "Not at all".',
    tip: '"Why don\'t we...?" là lời rủ, không hỏi lý do. Phương án có "because" thường là bẫy.',
    phrases: [
      ["Either is fine with me.", 'Cái nào cũng được với tôi.'],
      ["Why don't we take a break?", 'Chúng ta nghỉ một lát nhé?'],
      ['Would you mind opening the window?', 'Bạn mở cửa sổ giúp được không?'],
      ['Not at all.', 'Không phiền gì đâu.'],
      ["I'd be happy to.", 'Tôi rất sẵn lòng.'],
      ["I'm afraid I have another appointment.", 'Tôi e là tôi có hẹn khác rồi.'],
    ],
    description: 'Đáp câu hỏi lựa chọn, lời rủ, lời đề nghị và yêu cầu.',
    items: [
      ['Would you prefer a window seat or an aisle seat?', 'Either one is fine.', ['Yes, I would.', "The window's broken."], 'Câu có "or" không đáp bằng yes. "Either one" là cái nào cũng được.'],
      ["Why don't we hire a designer?", "That's a good idea.", ['Because the sign is higher.', 'She designed it last year.'], '"Why don\'t we" là lời đề xuất nên đáp bằng ý kiến. "Higher" gần âm với "hire".'],
      ['Could you help me move this desk?', "Sure, just give me a minute.", ['No, it was moving.', "It's a wooden desk."], 'Yêu cầu giúp đỡ: đồng ý và xin đợi một phút.'],
      ['Would you mind turning down the music?', 'Oh, sorry, not at all.', ['Turn left at the corner.', 'I play the piano.'], '"Not at all" là không phiền, tức là đồng ý vặn nhỏ nhạc.'],
      ['Should we meet today or wait until Monday?', "Let's do it today.", ["Yes, let's.", 'I met her on Monday.'], 'Chọn một trong hai ngày. "Yes, let\'s" không cho biết chọn ngày nào.'],
      ['Would you like me to call a taxi for you?', 'Thanks, but my colleague is driving me.', ['The tax was included.', "I'll call it a success."], 'Từ chối lịch sự kèm lý do. "Tax" gần âm với "taxi".'],
    ],
  },
  {
    title: 'Câu trần thuật và câu đáp gián tiếp', minutes: 10,
    summary: 'Khó nhất Part 2 là câu nói không phải câu hỏi và câu đáp không trả lời thẳng.\n1. Với câu trần thuật, tự hỏi người nói muốn gì: báo tin, than phiền, nhờ giúp hay xin ý kiến.\n2. Câu đáp gián tiếp hay gặp: chưa quyết định, không biết, hãy hỏi người khác, hoặc hỏi ngược lại.\n3. Câu lặp lại đúng từ vừa nghe thường là bẫy.',
    tip: 'Những câu như "I haven\'t decided yet", "Let me check" hay "You should ask Maria" hợp với rất nhiều câu hỏi. Khi nghe không rõ, đây là lựa chọn an toàn.',
    phrases: [
      ["It hasn't been decided yet.", 'Việc đó vẫn chưa được quyết định.'],
      ['Let me check the schedule.', 'Để tôi xem lại lịch.'],
      ['You should ask Maria.', 'Bạn nên hỏi Maria.'],
      ["I wasn't at the meeting.", 'Tôi không có mặt ở cuộc họp.'],
      ["I'll have someone look at it.", 'Tôi sẽ cho người xem thử.'],
      ['It depends on the budget.', 'Còn tùy vào ngân sách.'],
    ],
    description: 'Đáp câu trần thuật và nhận ra câu trả lời gián tiếp.',
    items: [
      ['The copier on the third floor is jammed again.', "I'll call the technician.", ['Toast with jam, please.', 'Yes, three copies.'], 'Người nói báo máy bị kẹt giấy, câu đáp đưa ra cách xử lý. "Jam" còn có nghĩa là mứt.'],
      ["Who's going to replace Mr. Grant?", "They haven't announced it yet.", ['At his place.', 'Yes, he is going.'], 'Câu đáp gián tiếp: chưa công bố. "Place" chỉ lặp âm của "replace".'],
      ['I think we need a larger venue.', 'How many people are coming?', ['The menu looks good.', 'Yes, it was large.'], 'Hỏi lại số người là câu đáp hợp lý khi bàn về chỗ tổ chức. "Menu" gần âm với "venue".'],
      ['What time does the workshop start?', "Didn't you get the schedule?", ['The shop is downtown.', 'It started raining.'], 'Hỏi ngược lại, ngụ ý giờ có ghi trong lịch.'],
      ["I can't open the file you sent me.", 'Let me send it in another format.', ['The door was open.', 'A file cabinet.'], 'Người nói gặp trục trặc, câu đáp đề nghị gửi lại bằng định dạng khác.'],
      ['How much will the renovation cost?', 'It depends on the materials.', ['It took three months.', 'The coast is beautiful.'], 'Chưa có con số cụ thể vì còn tùy vật liệu. "Coast" gần âm với "cost".'],
    ],
  },
]

/** Part 3: talks là [[người nói, lời], ...]; questions là [câu hỏi, đáp án, [ba câu sai], giải thích] */
export const part3 = [
  {
    title: 'Câu hỏi tổng quát: ai, ở đâu, chuyện gì', minutes: 12,
    summary: 'Part 3 có 13 hội thoại, mỗi hội thoại 3 câu hỏi, tổng cộng 39 câu. Câu hỏi và phương án được in sẵn, lời thoại thì không.\n1. Đọc trước cả ba câu hỏi trong lúc chờ.\n2. Câu đầu thường hỏi chủ đề, nơi chốn hoặc nghề nghiệp. Đáp án thường nằm ở hai lượt nói đầu.\n3. Gom các từ cùng nhóm để đoán nơi chốn: "prescription, refill" là hiệu thuốc, "check in, room" là khách sạn.',
    tip: 'Thứ tự câu hỏi thường đi theo thứ tự lời thoại. Nghe xong câu 1 thì chuyển mắt ngay sang câu 2.',
    phrases: [
      ["I'm calling about my order.", 'Tôi gọi về đơn hàng của tôi.'],
      ["I'd like to make a reservation.", 'Tôi muốn đặt chỗ.'],
      ['Do you have this in a larger size?', 'Mẫu này có cỡ lớn hơn không?'],
      ['Where most likely are the speakers?', 'Những người nói có thể đang ở đâu nhất?'],
      ['What are the speakers discussing?', 'Những người nói đang bàn chuyện gì?'],
      ['What is the problem?', 'Vấn đề là gì?'],
    ],
    description: 'Hai hội thoại, luyện câu hỏi về nơi chốn, nghề nghiệp và chủ đề.',
    talks: [
      {
        lines: [
          ['Woman', "Hi, I bought this jacket here last week, but the zipper is already broken. Could I exchange it?"],
          ['Man', "I'm sorry about that. Do you have your receipt with you?"],
          ['Woman', "Yes, here it is. I'd like the same jacket in blue, if possible."],
          ['Man', "Let me see. We're out of blue in your size, but our downtown store has one. I can have it sent to your home for free."],
          ['Woman', "That would be perfect. I'll write down my address for you."],
        ],
        questions: [
          ['Where most likely are the speakers?', 'At a clothing store', ['At a post office', 'At a dry cleaner', 'At a travel agency'], 'Người phụ nữ nói "I bought this jacket here", tức là mua áo khoác ở chính nơi này.'],
          ['What is the problem with the jacket?', 'It is damaged.', ['It is the wrong size.', 'It was delivered late.', 'It was too expensive.'], '"The zipper is already broken": khóa kéo bị hỏng. "Broken" được diễn đạt lại thành "damaged".'],
          ['What does the man offer to do?', 'Have an item shipped', ['Give a refund', 'Repair a zipper', 'Call a manager'], '"I can have it sent to your home for free." "Sent" tương đương "shipped".'],
        ],
      },
      {
        lines: [
          ['Man', "Good morning. This is Daniel from Brightway Catering. I'm calling to confirm your order for Thursday's lunch."],
          ['Woman', "Oh, good timing. We've just had more people sign up. Can you prepare forty meals instead of thirty?"],
          ['Man', "That's no problem. Do any of your guests have special dietary needs?"],
          ['Woman', "Five of them are vegetarian. Also, could you come at eleven rather than noon? We need time to set up."],
          ['Man', "Eleven is fine. I'll e-mail you an updated invoice this afternoon."],
        ],
        questions: [
          ['Who most likely is the man?', 'A catering company employee', ['A hotel receptionist', 'A conference speaker', 'A delivery customer'], 'Anh ấy tự giới thiệu "This is Daniel from Brightway Catering".'],
          ['Why does the woman want to change the order?', 'More people will attend.', ['The budget was reduced.', 'The event was moved to another day.', 'Some food was not fresh.'], '"We\'ve just had more people sign up": có thêm người đăng ký.'],
          ['What will the man send this afternoon?', 'A revised bill', ['A sample menu', 'A guest list', 'A set of tables'], '"An updated invoice" được diễn đạt lại thành "a revised bill".'],
        ],
      },
    ],
  },
  {
    title: 'Câu hỏi chi tiết và việc sẽ làm tiếp', minutes: 12,
    summary: 'Câu thứ hai và thứ ba của mỗi hội thoại thường hỏi chi tiết, lời đề nghị hoặc việc sắp làm.\n1. Gạch chân từ khóa trong câu hỏi: tên người, thời gian, con số, "the man" hay "the woman".\n2. Câu hỏi "What will the woman do next?" có đáp án ở lượt nói cuối. Chờ nghe I\'ll, I\'m going to, Let me.\n3. Đáp án hiếm khi lặp nguyên văn. Hãy tìm từ đồng nghĩa.',
    tip: 'Những cặp diễn đạt lại hay gặp: call và contact, look over và review, car và vehicle, put off và postpone, for free và at no charge.',
    phrases: [
      ["I'll look over the contract tonight.", 'Tối nay tôi sẽ xem qua hợp đồng.'],
      ['The presentation has been put off until Friday.', 'Buổi thuyết trình bị dời sang thứ Sáu.'],
      ['Let me give you a hand.', 'Để tôi giúp bạn một tay.'],
      ['We are running behind schedule.', 'Chúng ta đang chậm tiến độ.'],
      ['What does the man suggest?', 'Người đàn ông đề xuất điều gì?'],
      ['What will the woman probably do next?', 'Người phụ nữ có thể sẽ làm gì tiếp theo?'],
    ],
    description: 'Hai hội thoại, luyện bắt chi tiết và việc sẽ làm tiếp theo.',
    talks: [
      {
        lines: [
          ['Woman', "Kevin, have you finished the slides for the investor meeting? It's tomorrow at nine."],
          ['Man', "Almost. I'm still waiting for the third-quarter figures from accounting."],
          ['Woman', "Hmm. Accounting closes early today because of the staff picnic. You should call them right away."],
          ['Man', "Good point. If I get the numbers by three, I can finish everything before I leave."],
          ['Woman', "Great. Once you're done, e-mail the file to me and I'll check it for mistakes."],
        ],
        questions: [
          ['What is the man waiting for?', 'Some financial data', ['A meeting room key', 'An investor\'s signature', 'A picnic invitation'], '"The third-quarter figures from accounting": số liệu quý ba. "Figures" được diễn đạt lại thành "financial data".'],
          ['What does the woman recommend?', 'Contacting a department soon', ['Postponing a meeting', 'Leaving work early', 'Hiring an accountant'], '"You should call them right away": nên gọi phòng kế toán ngay.'],
          ['What does the woman say she will do?', 'Review a file', ['Prepare some food', 'Meet with investors alone', 'Print some handouts'], '"I\'ll check it for mistakes": cô ấy sẽ kiểm tra lỗi trong tệp.'],
        ],
      },
      {
        lines: [
          ['Man', "Excuse me, is this the platform for the ten fifteen train to Milton?"],
          ['Woman', "It usually is, but that train has been delayed by forty minutes because of track repairs."],
          ['Man', "Oh no. I have a job interview there at noon. Is there a faster way?"],
          ['Woman', "There's an express bus that leaves from the north exit every half hour. Your train ticket is valid on it too."],
          ['Man', "That's a relief. I'll head over there now. Thank you."],
        ],
        questions: [
          ['Why is the train late?', 'Repairs are being made.', ['The weather is bad.', 'A driver is absent.', 'Too many passengers are boarding.'], '"Because of track repairs": do sửa đường ray.'],
          ['Why is the man going to Milton?', 'To interview for a job', ['To visit a relative', 'To repair a bus', 'To attend a concert'], '"I have a job interview there at noon."'],
          ['What will the man most likely do next?', 'Go to the north exit', ['Buy a new ticket', 'Call his interviewer', 'Wait on the platform'], 'Xe buýt đi từ "the north exit" và anh ấy nói "I\'ll head over there now". Vé tàu dùng được nên không cần mua vé mới.'],
        ],
      },
    ],
  },
  {
    title: 'Câu hỏi ngụ ý và ba người nói', minutes: 12,
    summary: 'Một số câu trích lời thoại rồi hỏi: "What does the man mean when he says...?" hoặc "Why does the woman say...?".\n1. Đừng dịch từng chữ. Nghĩa đen thường là phương án sai.\n2. Nghe câu ngay trước câu được trích, vì nó cho biết người nói đang đáp lại điều gì.\n3. Vài hội thoại có ba người. Câu hỏi khi đó hay dùng "the men" hoặc "the women", nghĩa là cả hai người cùng ý.',
    tip: 'Đọc câu trích trước khi nghe để nhận ra nó. Nghe thấy câu đó là lúc phải chọn ngay.',
    phrases: [
      ["I've got a lot on my plate.", 'Tôi đang có quá nhiều việc.'],
      ["I couldn't agree more.", 'Tôi hoàn toàn đồng ý.'],
      ["That's news to me.", 'Giờ tôi mới biết chuyện đó.'],
      ["It's worth a try.", 'Cũng đáng thử.'],
      ["I wouldn't count on it.", 'Tôi không chắc điều đó xảy ra đâu.'],
      ["You can say that again.", 'Bạn nói quá đúng.'],
    ],
    description: 'Hai hội thoại, luyện hiểu ngụ ý và hội thoại ba người.',
    talks: [
      {
        lines: [
          ['Man', "Priya, the marketing team wants someone to join the trade fair in Lisbon next month. Are you interested?"],
          ['Woman', "I'd love to, but I'm training two new employees next month."],
          ['Man', "I see. The fair is only three days, though. Maybe Tom could cover for you."],
          ['Woman', "Tom has run that training before. Let me talk to him and get back to you tomorrow."],
          ['Man', "Sure. Just remember that we have to book the flights by Wednesday."],
        ],
        questions: [
          ['What does the man ask the woman to do?', 'Attend a trade fair', ['Move to Lisbon', 'Join the marketing team permanently', 'Interview new employees'], '"Someone to join the trade fair in Lisbon": đi dự hội chợ thương mại ba ngày.'],
          ['Why does the woman say, "Tom has run that training before"?', 'To suggest that Tom could replace her', ['To complain about a training session', 'To explain why Tom is tired', 'To correct a schedule'], 'Người đàn ông vừa gợi ý Tom làm thay. Câu này ngụ ý Tom đủ khả năng làm việc đó.'],
          ['What must be done by Wednesday?', 'Travel arrangements', ['Employee evaluations', 'A product design', 'A training manual'], '"We have to book the flights by Wednesday": đặt vé máy bay, diễn đạt lại thành "travel arrangements".'],
        ],
      },
      {
        lines: [
          ['Woman', "Thanks for coming, both of you. How is the new booking software working out?"],
          ['First man', "Honestly, it's slow. It took me ten minutes to enter one reservation this morning."],
          ['Second man', "Same here. And customers are starting to complain about the wait."],
          ['Woman', "That's not good. The software company offers a free support session. Should I set one up?"],
          ['First man', "Yes, please. The sooner, the better."],
          ['Second man', "I agree. Tuesday mornings are usually quiet at the front desk."],
        ],
        questions: [
          ['What do the men say about the software?', 'It is slow to use.', ['It is too expensive.', 'It has a new name.', 'It is popular with customers.'], 'Người thứ nhất nói "it\'s slow", người thứ hai nói "Same here", tức là cùng ý.'],
          ['What does the woman offer to arrange?', 'A support session', ['A customer survey', 'A refund', 'A staff dinner'], '"The software company offers a free support session. Should I set one up?"'],
          ['Why does the second man mention Tuesday mornings?', 'To propose a convenient time', ['To ask for a day off', 'To report a mistake', 'To apologize for being late'], 'Sáng thứ Ba thường vắng khách, nên đó là lúc tiện để hẹn buổi hỗ trợ.'],
        ],
      },
    ],
  },
  {
    title: 'Câu hỏi có bảng hoặc biểu đồ', minutes: 12,
    summary: 'Vài hội thoại cuối Part 3 đi kèm bảng giá, lịch trình hoặc sơ đồ. Câu hỏi bắt đầu bằng "Look at the graphic".\n1. Xem bảng trước khi nghe: có những cột nào, dòng nào.\n2. Các phương án thường là một cột của bảng. Lời thoại sẽ nhắc tới cột còn lại, bạn phải ghép hai bên.\n3. Coi chừng thay đổi vào phút cuối: "Actually" hoặc "but" hay báo thông tin mới.',
    tip: 'Nếu phương án là giá tiền, hãy nghe tên món. Nếu phương án là tên phòng, hãy nghe số người hoặc giờ.',
    phrases: [
      ['Look at the graphic.', 'Hãy nhìn vào hình.'],
      ['According to the schedule, it starts at two.', 'Theo lịch thì nó bắt đầu lúc hai giờ.'],
      ["Actually, there's been a change.", 'Thật ra đã có thay đổi.'],
      ['Which room will the speakers use?', 'Những người nói sẽ dùng phòng nào?'],
      ['The second one from the left.', 'Cái thứ hai từ bên trái.'],
      ['It seats up to twenty people.', 'Phòng chứa được tối đa hai mươi người.'],
    ],
    description: 'Hai hội thoại có bảng thông tin, luyện ghép lời nghe với bảng.',
    talks: [
      {
        lines: [
          ['Woman', "I need to reserve a room for the sales workshop on Monday. How many people are coming?"],
          ['Man', "Twelve signed up, but the regional managers have decided to join us, so it will be eighteen in total."],
          ['Woman', "OK. Then we need a bigger room than last time. I'll reserve the smallest one that fits everyone."],
          ['Man', "Thanks. Could you also make sure there's a projector?"],
          ['Woman', "Every room has one. But I'll ask the building manager to test it beforehand."],
        ],
        questions: [
          ['Look at the graphic. (Maple: 10 seats; Cedar: 15 seats; Willow: 20 seats; Oak: 40 seats) Which room will the woman reserve?', 'Willow', ['Maple', 'Cedar', 'Oak'], 'Tổng cộng 18 người và cô ấy chọn phòng nhỏ nhất đủ chỗ, tức là phòng 20 chỗ.'],
          ['Why has the number of participants changed?', 'Some managers will attend.', ['Some employees are on vacation.', 'A new team was hired.', 'A workshop was canceled.'], '"The regional managers have decided to join us."'],
          ['What will the woman ask the building manager to do?', 'Check some equipment', ['Unlock a door', 'Bring extra chairs', 'Clean a room'], '"Ask the building manager to test it": thử máy chiếu. "Projector" được gọi chung là "equipment".'],
        ],
      },
      {
        lines: [
          ['Man', "Welcome to Lakeside Boat Tours. How can I help you?"],
          ['Woman', "Hi. We'd like two tickets for the sunset cruise, please."],
          ['Man', "I'm sorry, that one is sold out. The lighthouse tour still has seats, and it includes a snack."],
          ['Woman', "That sounds nice. We'll take that one. Do you give discounts to students?"],
          ['Man', "We do, on weekdays only, and today is Saturday, I'm afraid. By the way, it gets windy out there, so you may want a jacket."],
        ],
        questions: [
          ['Look at the graphic. (Harbor tour: $15; Lighthouse tour: $20; Island tour: $25; Sunset cruise: $30) How much will each ticket cost?', '$20', ['$15', '$25', '$30'], 'Họ đổi sang "lighthouse tour" vì chuyến hoàng hôn đã hết vé. Hôm nay thứ Bảy nên không được giảm giá.'],
          ['Why is the woman unable to get a discount?', 'It is offered only on weekdays.', ['It has expired.', 'It is only for groups.', 'It requires a membership.'], '"On weekdays only, and today is Saturday."'],
          ['What does the man suggest?', 'Bringing warm clothing', ['Buying a snack', 'Arriving early', 'Taking photographs'], '"You may want a jacket" là lời gợi ý mang áo khoác.'],
        ],
      },
    ],
  },
]

/** Part 4: talks là một đoạn nói; questions giống Part 3 */
export const part4 = [
  {
    title: 'Tin nhắn thoại và thông báo', minutes: 12,
    summary: 'Part 4 có 10 bài nói của một người, mỗi bài 3 câu hỏi, tổng cộng 30 câu.\nTin nhắn thoại đi theo khung: tên người gọi, lý do gọi, chi tiết, việc cần làm.\nThông báo đi theo khung: gọi người nghe, nội dung chính, chi tiết, lời dặn.\n1. Nghe câu đầu để biết ai nói với ai.\n2. "Please", "make sure" và "don\'t forget" báo trước đáp án cho câu hỏi về việc người nghe cần làm.',
    tip: '"Attention, passengers" hay "Attention, shoppers" cho biết ngay nơi chốn. Đừng bỏ lỡ hai giây đầu.',
    phrases: [
      ['This message is for Ms. Howard.', 'Tin nhắn này gửi cho bà Howard.'],
      ["I'm calling to let you know that your car is ready.", 'Tôi gọi để báo xe của bà đã xong.'],
      ['Attention, shoppers.', 'Xin quý khách mua sắm chú ý.'],
      ['Please proceed to gate twelve.', 'Vui lòng đi tới cổng số mười hai.'],
      ['We apologize for the inconvenience.', 'Chúng tôi xin lỗi vì sự bất tiện này.'],
      ['Please call me back at your earliest convenience.', 'Vui lòng gọi lại cho tôi sớm nhất có thể.'],
    ],
    description: 'Một tin nhắn thoại và một thông báo.',
    talks: [
      {
        lines: "Hello, this message is for Mr. Alvarez. This is Grace from Pine Street Dental Clinic. You have an appointment with Dr. Novak on Wednesday at ten. Unfortunately, Dr. Novak has to attend a conference that day, so we need to find you another time. She is available on Thursday afternoon or any time on Friday. Please call us back before five today to let us know which you prefer. And when you come in, please bring your new insurance card. Thank you.",
        questions: [
          ['Where does the speaker work?', 'At a dental clinic', ['At an insurance company', 'At a conference center', 'At a pharmacy'], '"This is Grace from Pine Street Dental Clinic."'],
          ['Why is the speaker calling?', 'To reschedule an appointment', ['To confirm a payment', 'To announce a new location', 'To introduce a new doctor'], 'Bác sĩ bận dự hội nghị nên "we need to find you another time".'],
          ['What is Mr. Alvarez asked to bring?', 'An insurance card', ['A payment receipt', 'A medical report', 'A conference badge'], '"Please bring your new insurance card."'],
        ],
      },
      {
        lines: "Attention, passengers on flight two eighteen to Denver. Because of a late-arriving aircraft, your departure time has been changed from three ten to four thirty. Your gate has also changed. The flight will now leave from gate B seven, which is next to the food court. To apologize for the delay, we are offering each passenger a voucher for a free drink. To receive yours, show your boarding pass at the information desk. Thank you for your patience.",
        questions: [
          ['Where is the announcement being made?', 'At an airport', ['At a train station', 'At a shopping mall', 'At a restaurant'], '"Flight", "aircraft" và "gate" cho biết đây là sân bay.'],
          ['What caused the delay?', 'An aircraft arrived late.', ['The weather was poor.', 'A gate was being repaired.', 'Some luggage was missing.'], '"Because of a late-arriving aircraft."'],
          ['What can listeners receive at the information desk?', 'A drink voucher', ['A new boarding pass', 'A meal box', 'A seat upgrade'], '"A voucher for a free drink", nhận tại quầy thông tin khi đưa thẻ lên máy bay.'],
        ],
      },
    ],
  },
  {
    title: 'Họp công ty, quảng cáo và bản tin', minutes: 12,
    summary: 'Ba loại bài nói khác hay gặp:\n1. Đoạn trích cuộc họp: nêu vấn đề hoặc thay đổi, rồi giao việc.\n2. Quảng cáo: mở bằng một câu hỏi, giới thiệu sản phẩm, nêu ưu đãi và cách mua.\n3. Bản tin: thời tiết, giao thông hoặc tin địa phương, kèm lời khuyên.\nXác định loại bài ngay câu đầu, bạn sẽ đoán được thông tin nào sắp tới.',
    tip: 'Với quảng cáo, câu cuối hầu như luôn là đáp án: "Visit our website", "Call today" hoặc "Offer ends Sunday".',
    phrases: [
      ["Let's move on to the next item on the agenda.", 'Chúng ta chuyển sang mục tiếp theo trong chương trình.'],
      ['Sales have increased by ten percent.', 'Doanh số đã tăng mười phần trăm.'],
      ['Are you tired of high energy bills?', 'Bạn mệt mỏi vì hóa đơn điện cao?'],
      ['This offer is available for a limited time.', 'Ưu đãi này chỉ có trong thời gian giới hạn.'],
      ['Drivers should expect delays.', 'Người lái xe nên lường trước việc chậm trễ.'],
      ['Stay tuned for the weather forecast.', 'Mời theo dõi tiếp bản tin dự báo thời tiết.'],
    ],
    description: 'Một đoạn họp công ty và một quảng cáo.',
    talks: [
      {
        lines: "Good morning, everyone. Before we finish, I have one more update. Starting next month, we will use a new online system for requesting time off. You will no longer need to fill out paper forms. The new system is faster, and you can see right away how many vacation days you have left. The technology team will hold short practice sessions this Thursday. Please sign up for one on the sheet by the door before you leave today.",
        questions: [
          ['What is the speaker mainly discussing?', 'A new way to request time off', ['A change in office hours', 'A plan to hire more staff', 'A holiday party'], '"A new online system for requesting time off."'],
          ['What advantage does the speaker mention?', 'Employees can check their remaining vacation days.', ['Employees will receive more vacation days.', 'Managers will not need to approve requests.', 'Paper forms will be easier to read.'], '"You can see right away how many vacation days you have left." Số ngày nghỉ không tăng thêm.'],
          ['What are listeners asked to do today?', 'Sign up for a session', ['Fill out a paper form', 'Update a password', 'Return some equipment'], '"Please sign up for one on the sheet by the door before you leave today."'],
        ],
      },
      {
        lines: "Do you want fresh vegetables but have no time to shop? Then try Green Basket. Every week, we deliver a box of vegetables from local farms straight to your door. You choose the size of the box, and you can cancel at any time. What makes us different? Everything we deliver is picked that same morning. Order your first box this week and get a free recipe book. To see our full price list, visit our website today.",
        questions: [
          ['What is being advertised?', 'A vegetable delivery service', ['A cooking class', 'A farm tour', 'A new supermarket'], '"We deliver a box of vegetables from local farms straight to your door."'],
          ['What does the speaker say is special about the business?', 'Its products are picked on the day of delivery.', ['Its prices are the lowest in town.', 'It has been open for many years.', 'It sells products from abroad.'], '"Everything we deliver is picked that same morning."'],
          ['How can listeners get a free book?', 'By placing an order this week', ['By visiting a farm', 'By writing a review', 'By calling a radio station'], '"Order your first box this week and get a free recipe book."'],
        ],
      },
    ],
  },
  {
    title: 'Câu hỏi ngụ ý và bảng thông tin', minutes: 12,
    summary: 'Giống Part 3, Part 4 cũng có câu hỏi ngụ ý và câu hỏi kèm bảng.\n1. Với câu ngụ ý, hỏi: người nói muốn người nghe hiểu gì hoặc làm gì?\n2. Với bảng, đọc trước các dòng rồi nghe thông tin loại trừ hoặc thay đổi.\n3. Hướng dẫn viên và người giới thiệu diễn giả hay kể theo trình tự. Chú ý first, then, after that, finally.',
    tip: 'Trong 30 câu, bỏ lỡ một câu không sao. Đoán nhanh rồi đọc ngay câu hỏi của bài sau, đừng để mất cả ba câu tiếp theo.',
    phrases: [
      ["Our first stop will be the old town hall.", 'Điểm dừng đầu tiên là tòa thị chính cũ.'],
      ['After that, we will have lunch.', 'Sau đó chúng ta sẽ ăn trưa.'],
      ['Please join me in welcoming Dr. Shah.', 'Xin cùng tôi chào đón tiến sĩ Shah.'],
      ["What does the speaker imply when she says that?", 'Người nói ngụ ý gì khi nói câu đó?'],
      ['There are only a few seats left.', 'Chỉ còn vài chỗ.'],
      ["You won't want to miss it.", 'Bạn sẽ không muốn bỏ lỡ đâu.'],
    ],
    description: 'Một bài nói có câu ngụ ý và một bài có bảng lịch trình.',
    talks: [
      {
        lines: "Thanks for joining this volunteer meeting. As you know, our charity run is this Saturday. We expected about two hundred runners. Well, more than five hundred have registered! That's wonderful news, but we have only fifteen volunteers. So if you have friends who are free on Saturday, please talk to them tonight. Volunteers will hand out water and guide runners along the route. Everyone who helps will receive a T-shirt and lunch. Now, let me show you a map of the route.",
        questions: [
          ['What event is the speaker discussing?', 'A charity run', ['A cooking contest', 'A company picnic', 'A music festival'], '"Our charity run is this Saturday."'],
          ['What does the speaker imply when she says, "but we have only fifteen volunteers"?', 'More help is needed.', ['The event will be canceled.', 'The volunteers are inexperienced.', 'Lunch will cost less than expected.'], 'Ngay sau đó người nói nhờ người nghe rủ bạn bè, nên ý là cần thêm người.'],
          ['What will the speaker do next?', 'Show a map', ['Hand out T-shirts', 'Serve lunch', 'Register runners'], '"Now, let me show you a map of the route."'],
        ],
      },
      {
        lines: "Welcome to the Riverside Business Conference. I have a small change to today's program. Ms. Bennett's train is late, so she will switch times with Mr. Osman. That means Mr. Osman will speak in the first session, and Ms. Bennett will speak right after lunch. All sessions will be held here in the main hall. Lunch is served on the second floor, and you will need your name tag to enter. Finally, please turn off your phones during the talks.",
        questions: [
          ['Look at the graphic. (9:00 Ms. Bennett; 10:30 Mr. Cho; 1:00 Mr. Osman; 2:30 Ms. Reyes) When will Ms. Bennett speak?', 'At 1:00', ['At 9:00', 'At 10:30', 'At 2:30'], 'Bà Bennett đổi giờ với ông Osman. Trong bảng ông Osman nói lúc 1:00, đúng là ngay sau bữa trưa.'],
          ['Why has the program been changed?', 'A speaker will arrive late.', ['A room is not available.', 'A speaker is sick.', 'Lunch will be served early.'], '"Ms. Bennett\'s train is late."'],
          ['What do listeners need in order to enter the lunch area?', 'A name tag', ['A meal ticket', 'A program', 'A phone number'], '"You will need your name tag to enter."'],
        ],
      },
    ],
  },
]
