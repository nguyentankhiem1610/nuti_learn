// Bài luyện đề Part 1 đến Part 4 theo dạng đề những năm gần đây. Câu do Nuti tự soạn, không lấy từ đề thi.
// Cách viết giống listening.js, thêm một phần cuối: giải thích từng phương án, đáp án đúng trước rồi tới các câu sai.
// Bài mới luôn nằm sau bài cũ của cùng phần, vì mã câu hỏi đi theo thứ tự này.

export const recentPart1 = [
  {
    title: 'Luyện đề: người ở nơi làm việc và cửa hàng', minutes: 10,
    summary: 'Sáu câu theo dạng đề gần đây, mỗi câu có một bức ảnh. Bối cảnh hay gặp: gọi trực tuyến, giao hàng, trả tiền bằng thẻ, sửa sang văn phòng.\n1. Nhìn ảnh khoảng 3 giây trước khi nghe và tự gọi tên hành động chính.\n2. Nghe hết bốn câu. Vừa nghe vừa loại câu có vật hoặc hành động không thấy trong ảnh.\n3. Làm xong, đọc giải thích của cả bốn câu, kể cả khi bạn chọn đúng.',
    tip: 'Đề gần đây hay tả tư thế và vị trí thay vì hành động chính: "He\'s standing on a ladder" thay cho "He\'s painting a wall". Đừng chờ đúng câu bạn đã nghĩ sẵn.',
    phrases: [
      ["She's wearing a headset.", 'Cô ấy đang đeo tai nghe có mic.'],
      ["He's holding a package.", 'Anh ấy đang cầm một gói hàng.'],
      ["She's watering some plants.", 'Cô ấy đang tưới cây.'],
      ['A customer is handing over a card.', 'Một khách hàng đang đưa thẻ.'],
      ["They're seated across from each other.", 'Họ ngồi đối diện nhau.'],
      ["He's standing on a ladder.", 'Anh ấy đang đứng trên thang.'],
    ],
    description: 'Sáu ảnh có người trong bối cảnh công việc hiện nay.',
    scenes: [
      ['một phụ nữ đeo tai nghe có mic, ngồi trước máy tính xách tay ở bàn làm việc.', "She's wearing a headset.", ["She's closing a laptop.", "She's putting away some folders.", "She's drinking from a cup."], '"Headset" là tai nghe có mic, vật cô ấy đang đeo.', ['Cô ấy đang đeo tai nghe có mic. Đúng: tai nghe đã ở trên đầu nên dùng "wearing".', 'Cô ấy đang gập máy tính. Sai hành động: máy đang mở và cô ấy đang dùng.', 'Cô ấy đang cất mấy cặp hồ sơ. Sai: hồ sơ nằm trên kệ phía sau, cô ấy không chạm vào.', 'Cô ấy đang uống nước từ cốc. Sai: cốc đặt trên bàn.']],
      ['một nhân viên giao hàng đội mũ lưỡi trai cầm một thùng hàng, đứng cạnh chiếc xe tải nhỏ đang mở cửa.', "He's holding a box near a vehicle.", ["He's driving a vehicle.", "He's taping a box shut.", "He's changing a tire."], '"Vehicle" là từ chung cho chiếc xe giao hàng. Các câu sai nhắc đúng đồ vật nhưng sai hành động.', ['Anh ấy đang cầm một cái thùng gần chiếc xe. Đúng: thùng hàng ở trên tay và anh ấy đứng cạnh xe.', 'Anh ấy đang lái xe. Sai: anh ấy đứng ngoài xe.', 'Anh ấy đang dán kín thùng. Sai: anh ấy không cầm băng dính.', 'Anh ấy đang thay lốp. Sai: có bánh xe trong ảnh nhưng anh ấy không đụng tới.']],
      ['một phụ nữ cầm bình tưới, tưới mấy chậu hoa trên bàn ở ban công.', "She's watering some plants.", ["She's planting a tree.", "She's washing some pots.", "She's picking some fruit."], 'Động từ "water" nghĩa là tưới. "Plant" vừa là cây vừa là trồng, rất hay bị dùng làm bẫy.', ['Cô ấy đang tưới cây. Đúng: cô ấy nghiêng bình tưới về phía các chậu hoa.', 'Cô ấy đang trồng cây. Bẫy từ: "planting" là trồng, trong khi cô ấy chỉ tưới.', 'Cô ấy đang rửa mấy cái chậu. Sai: có nước và có chậu, nhưng nước dùng để tưới.', 'Cô ấy đang hái trái cây. Sai: trên bàn là hoa, không có trái cây.']],
      ['một khách hàng đứng trước quầy cà phê, chìa thẻ cho nhân viên bên máy quẹt thẻ.', 'A customer is handing over a card.', ['A customer is reading a menu.', 'A worker is wiping a counter.', 'A worker is pouring some coffee.'], '"Hand over" là đưa cho. Hãy chú ý chủ ngữ: hai câu tả khách, hai câu tả nhân viên.', ['Một khách hàng đang đưa thẻ. Đúng: tay anh ấy chìa thẻ về phía nhân viên.', 'Một khách hàng đang đọc thực đơn. Sai: bảng giá ở trên tường nhưng anh ấy nhìn nhân viên.', 'Một nhân viên đang lau quầy. Sai: nhân viên không cầm khăn.', 'Một nhân viên đang rót cà phê. Sai: đây là quán cà phê nhưng không ai rót gì.']],
      ['hai người ngồi đối diện nhau ở một chiếc bàn nhỏ, trên bàn có giấy tờ và một ly cà phê.', "They're seated across from each other.", ["They're seated side by side.", "They're leaving a building.", "They're setting up a table."], '"Across from each other" là đối diện nhau, "side by side" là cạnh nhau.', ['Họ ngồi đối diện nhau. Đúng: mỗi người một bên bàn, mặt hướng vào nhau.', 'Họ ngồi cạnh nhau. Sai vị trí: chiếc bàn nằm giữa hai người.', 'Họ đang rời tòa nhà. Sai: cả hai đang ngồi.', 'Họ đang kê bàn. Sai: bàn đã kê xong và họ đang dùng.']],
      ['một người đàn ông đứng trên thang, cầm con lăn sơn bức tường màu xanh.', "He's standing on a ladder.", ["He's folding up a ladder.", "He's hanging a painting.", "He's washing a window."], 'Câu đúng tả tư thế, không nhắc tới việc sơn. "Painting" trong câu sai là bức tranh.', ['Anh ấy đang đứng trên thang. Đúng: câu này chỉ tả vị trí nhưng khớp với ảnh.', 'Anh ấy đang gập thang lại. Sai: thang đang mở và anh ấy đứng trên đó.', 'Anh ấy đang treo một bức tranh. Bẫy từ: "a painting" là bức tranh, còn anh ấy đang sơn tường.', 'Anh ấy đang lau cửa sổ. Sai: ảnh chỉ có tường và con lăn sơn.']],
    ],
  },
  {
    title: 'Luyện đề: xe điện, sân bay và đường phố', minutes: 10,
    summary: 'Sáu câu tả đồ vật và nơi công cộng, trong đó có những cảnh mới như trạm sạc xe điện.\n1. Ảnh không có người: loại ngay câu nói tới người hoặc việc đang được ai đó làm.\n2. Chú ý cụm chỉ vị trí: along a fence (dọc hàng rào), at a pier (ở cầu tàu), on both sides of (hai bên).\n3. "Has been placed" là đã được đặt vào chỗ, chỉ cần thấy kết quả trong ảnh.',
    tip: 'Nhiều câu sai dùng đúng danh từ trong ảnh. Hãy kiểm tra cả ba phần: vật gì, ở đâu, đang thế nào. Sai một phần là loại.',
    phrases: [
      ['Some bicycles are lined up along a fence.', 'Vài chiếc xe đạp xếp hàng dọc hàng rào.'],
      ['A vehicle is connected to a charging station.', 'Một chiếc xe đang nối với trạm sạc.'],
      ['Some boats are docked at a pier.', 'Vài chiếc thuyền neo ở cầu tàu.'],
      ['Some luggage has been placed on a conveyor belt.', 'Một số hành lý đã được đặt trên băng chuyền.'],
      ['Potted plants are on both sides of a door.', 'Cây trồng trong chậu ở hai bên cửa.'],
      ['Some people are waiting in line.', 'Vài người đang xếp hàng chờ.'],
    ],
    description: 'Sáu ảnh đồ vật, phương tiện và nơi công cộng.',
    scenes: [
      ['bốn chiếc xe đạp dựng thành hàng dọc theo hàng rào gỗ, không có người.', 'Some bicycles are lined up along a fence.', ['Some bicycles are being repaired.', 'Some cyclists are riding down a path.', 'A fence is being painted.'], '"Lined up along" là xếp thành hàng dọc theo. Ảnh không có người nên ba câu kia đều sai.', ['Vài chiếc xe đạp xếp hàng dọc hàng rào. Đúng cả vật lẫn vị trí.', 'Vài chiếc xe đạp đang được sửa. Sai: "being repaired" cần có người sửa.', 'Vài người đang đạp xe trên lối đi. Sai: "cyclists" là người đi xe đạp, ảnh không có ai.', 'Hàng rào đang được sơn. Sai: không có người sơn.']],
      ['một chiếc ô tô điện màu xanh cắm dây vào trạm sạc trước tòa nhà.', 'A vehicle is connected to a charging station.', ['A vehicle is being towed away.', 'A driver is stepping out of a vehicle.', 'Some vehicles are waiting at an intersection.'], '"Charging station" là trạm sạc. Đây là từ vựng mới nên học thuộc.', ['Một chiếc xe đang nối với trạm sạc. Đúng: có dây cắm từ trạm vào xe.', 'Một chiếc xe đang bị kéo đi. Sai: không có xe kéo.', 'Một tài xế đang bước ra khỏi xe. Sai: ảnh không có người.', 'Vài chiếc xe đang chờ ở ngã tư. Sai: chỉ có một xe và xe đang đỗ.']],
      ['ba chiếc thuyền neo cạnh cầu tàu gỗ, phía sau là đồi.', 'Some boats are docked at a pier.', ['Some people are boarding a boat.', 'Some boats are passing under a bridge.', 'A pier is under construction.'], '"Docked" là đã neo vào bến. "Pier" là cầu tàu.', ['Vài chiếc thuyền neo ở cầu tàu. Đúng: thuyền đứng yên và buộc dây vào cầu.', 'Vài người đang lên thuyền. Sai: ảnh không có người.', 'Vài chiếc thuyền đang đi dưới cầu. Sai: "bridge" là cầu bắc qua sông, còn đây là cầu tàu.', 'Cầu tàu đang được xây. Sai: cầu đã hoàn chỉnh.']],
      ['bốn chiếc va li nằm trên băng chuyền ở khu nhận hành lý, không có hành khách.', 'Some luggage has been placed on a conveyor belt.', ['Some passengers are lifting their bags.', 'Some suitcases have been left open.', 'Some luggage is being loaded onto a cart.'], '"Has been placed" là đã được đặt, không cần thấy người đặt. "Conveyor belt" là băng chuyền.', ['Một số hành lý đã được đặt trên băng chuyền. Đúng: kết quả còn thấy trong ảnh.', 'Vài hành khách đang nhấc túi của họ. Sai: ảnh không có hành khách.', 'Vài chiếc va li để mở. Sai: va li nào cũng đóng.', 'Hành lý đang được chất lên xe đẩy. Sai: không có xe đẩy và không có người chất.']],
      ['hai chậu cây có hoa đặt ở hai bên cửa ra vào màu xanh đang đóng.', 'Potted plants are on both sides of a door.', ['A door has been left open.', 'Some plants are hanging from a ceiling.', 'Some flowers are being arranged in a vase.'], '"On both sides of" là ở hai bên. "Potted plants" là cây trồng trong chậu.', ['Cây trồng trong chậu ở hai bên cửa. Đúng: mỗi bên cửa có một chậu.', 'Cửa để mở. Sai: cửa đang đóng.', 'Vài cây treo từ trần nhà. Sai: chậu cây đặt dưới đất.', 'Hoa đang được cắm vào bình. Sai: không có người cắm và không có bình.']],
      ['bốn người đứng xếp hàng ở trạm xe buýt, mái che phía trước không có ai.', 'Some people are waiting in line.', ['Some people are getting off a bus.', 'Some people are resting on a bench.', 'Some people are crossing a street.'], '"Wait in line" là xếp hàng chờ. Có biển trạm xe buýt nhưng xe chưa tới.', ['Vài người đang xếp hàng chờ. Đúng: họ đứng nối nhau trước trạm.', 'Vài người đang xuống xe buýt. Sai: có biển "BUS" nhưng không có xe nào.', 'Vài người đang nghỉ trên ghế dài. Sai: tất cả đều đứng.', 'Vài người đang băng qua đường. Sai: họ đứng yên trên vỉa hè.']],
    ],
  },
]

export const recentPart2 = [
  {
    title: 'Luyện đề: làm việc từ xa và họp trực tuyến', minutes: 10,
    summary: 'Tám câu về công việc hiện nay: họp trực tuyến, làm việc ở nhà, ứng dụng, mật khẩu.\nTừ hay gặp:\n1. log in (đăng nhập), reset a password (đặt lại mật khẩu), share a screen (chia sẻ màn hình).\n2. remotely (từ xa), on mute (đang tắt mic), a link (đường dẫn).\nCách làm không đổi: bắt từ đầu câu, xác định người nói muốn gì, rồi loại câu lặp âm.',
    tip: 'Đề gần đây dùng nhiều câu đáp không có yes hay no. Nếu một câu đáp cho biết thông tin giúp người hỏi tự suy ra câu trả lời, đó thường là câu đúng.',
    phrases: [
      ["You're on mute.", 'Bạn đang tắt mic.'],
      ['Could you share your screen?', 'Bạn chia sẻ màn hình được không?'],
      ["I'm working remotely today.", 'Hôm nay tôi làm việc từ xa.'],
      ['I need to reset my password.', 'Tôi cần đặt lại mật khẩu.'],
      ['The link is in the invitation.', 'Đường dẫn có trong thư mời.'],
      ["Let me send you the recording.", 'Để tôi gửi bạn bản ghi hình.'],
    ],
    description: 'Tám câu hỏi và đáp về họp trực tuyến, làm việc từ xa và phần mềm.',
    items: [
      ['Where can I find the link to the video meeting?', "It's in the calendar invitation.", ['Yes, I think so.', 'At ten in the morning.'], '"Where" ở đây hỏi chỗ có đường dẫn, không hỏi địa điểm thật.', ['Nó có trong thư mời trên lịch. Đúng: chỉ ra chỗ tìm đường dẫn.', 'Vâng, tôi nghĩ vậy. Sai: câu hỏi "where" không đáp bằng yes.', 'Lúc mười giờ sáng. Sai: đây là câu đáp cho "when".']],
      ['Are you coming into the office tomorrow?', "I work from home on Thursdays.", ['No, it came yesterday.', 'The office supplies are here.'], 'Đáp gián tiếp: mai là thứ Năm nên người này làm ở nhà.', ['Thứ Năm tôi làm ở nhà. Đúng: ngụ ý mai không tới văn phòng.', 'Không, nó tới hôm qua. Sai: mở đầu hợp lý nhưng "it" lại nói về một món đồ.', 'Văn phòng phẩm ở đây. Sai: chỉ lặp từ "office".']],
      ["Why can't I log in to the system?", 'You may need to reset your password.', ['A log of all visitors.', "It's a new filing system."], '"Why" cần lý do. Câu đáp nêu nguyên nhân có thể kèm cách sửa.', ['Có thể bạn cần đặt lại mật khẩu. Đúng: vừa giải thích vừa chỉ cách sửa.', 'Sổ ghi khách ra vào. Sai: "log" ở đây là sổ ghi chép.', 'Đó là hệ thống lưu hồ sơ mới. Sai: lặp từ "system" nhưng không nêu lý do.']],
      ['Could you share your screen with us?', "Sure, just a second.", ['I saw it on a big screen.', 'We each had a share.'], 'Lời nhờ trong cuộc họp trực tuyến. Câu đáp là đồng ý.', ['Được, chờ một giây. Đúng: đồng ý chia sẻ màn hình.', 'Tôi xem nó trên màn hình lớn. Sai: lặp từ "screen", nói chuyện xem phim.', 'Mỗi người chúng tôi có một phần. Sai: "share" ở đây là phần được chia.']],
      ["The sound keeps cutting out on my end.", 'Try using a different headset.', ['The end of the month.', "Yes, I'll cut the cake."], 'Câu trần thuật nêu trục trặc, nên câu đáp hợp lý là đưa ra cách xử lý.', ['Thử dùng tai nghe khác xem. Đúng: gợi ý cách sửa lỗi mất tiếng.', 'Cuối tháng. Sai: "end" ở đây là cuối, còn "on my end" là phía tôi.', 'Vâng, tôi sẽ cắt bánh. Sai: "cut" ở đây là cắt, còn "cut out" là bị ngắt.']],
      ['Will the training be online or in person?', 'It depends on how many people sign up.', ['Yes, it will.', 'He seems like a nice person.'], 'Câu có "or" nhưng câu đáp không chọn bên nào, vì chưa quyết định.', ['Còn tùy số người đăng ký. Đúng: đáp gián tiếp, chưa quyết định hình thức.', 'Vâng, sẽ vậy. Sai: không cho biết là hình thức nào.', 'Anh ấy có vẻ là người tốt. Sai: "person" chỉ lặp từ trong "in person".']],
      ["You recorded yesterday's webinar, didn't you?", "I'll send you the file.", ['A new world record.', 'No, the seminar room is upstairs.'], 'Đáp thẳng vào điều người hỏi cần. Gửi tệp nghĩa là đã ghi hình.', ['Tôi sẽ gửi bạn tệp đó. Đúng: ngụ ý đã ghi và sẵn sàng chia sẻ.', 'Một kỷ lục thế giới mới. Sai: "record" ở đây là kỷ lục.', 'Không, phòng hội thảo ở tầng trên. Bẫy âm: "seminar" gần giống "webinar", nhưng câu hỏi không hỏi phòng.']],
      ['Which app does your team use to track projects?', 'We just switched to a new one.', ['The train is on track.', 'About five members.'], '"Which app" hỏi ứng dụng nào. "A new one" thay cho "a new app".', ['Chúng tôi vừa chuyển sang một cái mới. Đúng: "one" thay cho "app".', 'Tàu chạy đúng lịch. Sai: "on track" là đúng tiến độ, chỉ lặp từ "track".', 'Khoảng năm người. Sai: đây là câu đáp cho "how many", chỉ liên quan tới "team".']],
    ],
  },
  {
    title: 'Luyện đề: câu đáp vòng và đáp bằng câu hỏi', minutes: 10,
    summary: 'Đây là dạng làm nhiều người mất điểm nhất Part 2: câu đúng không trả lời thẳng.\nBốn kiểu đáp vòng:\n1. Nêu lý do thay cho yes hoặc no: "I have a dentist appointment."\n2. Chỉ người khác hoặc chỗ khác: "Check with Ken."\n3. Cho biết điều hỏi không còn đúng: "That event was canceled."\n4. Hỏi lại để biết thêm: "Which floor are you on?"\nVới mỗi câu đáp, tự hỏi: nếu mình là người hỏi, nghe câu này có hiểu không?',
    tip: 'Loại trước câu lặp âm hoặc lặp từ của câu hỏi. Câu còn lại thường đúng, dù nghe có vẻ không liên quan.',
    phrases: [
      ['Check with Ken in accounting.', 'Hỏi Ken ở phòng kế toán xem.'],
      ["That's been called off.", 'Việc đó đã bị hủy.'],
      ["Didn't you see the memo?", 'Bạn chưa đọc thông báo à?'],
      ["I'm on my way there now.", 'Tôi đang trên đường tới đó.'],
      ["We've run out of them.", 'Chúng tôi hết loại đó rồi.'],
      ['Who told you that?', 'Ai nói với bạn vậy?'],
    ],
    description: 'Tám câu có câu đáp gián tiếp, dạng khó nhất của Part 2.',
    items: [
      ['Are you joining us for lunch?', "I have a dentist appointment at noon.", ['Yes, the lunch was delicious.', 'She joined last month.'], 'Nêu lý do thay cho "no": bận hẹn nha sĩ vào giờ ăn trưa.', ['Trưa nay tôi có hẹn nha sĩ. Đúng: từ chối bằng cách nêu lý do.', 'Vâng, bữa trưa ngon lắm. Sai thì: bữa trưa chưa diễn ra.', 'Cô ấy vào làm tháng trước. Sai: "joined" lặp từ, nói về người khác.']],
      ['When is the company picnic?', "It's been called off because of the weather.", ['At Riverside Park.', 'Sandwiches and salad.'], '"Called off" là bị hủy, nên không còn ngày nào để trả lời.', ['Nó bị hủy vì thời tiết. Đúng: cho biết sự kiện không còn nữa.', 'Ở công viên Riverside. Sai: đây là câu đáp cho "where".', 'Bánh mì kẹp và rau trộn. Sai: đây là đồ ăn, dành cho "what".']],
      ['Do we have any more visitor badges?', 'Did you look in the top drawer?', ['He visits twice a year.', 'No, not a bad idea.'], 'Hỏi ngược lại để chỉ chỗ tìm.', ['Bạn tìm trong ngăn trên cùng chưa? Đúng: gợi ý chỗ có thẻ.', 'Anh ấy tới thăm hai lần một năm. Sai: "visits" lặp gốc từ của "visitor".', 'Không, ý không tệ. Bẫy âm: "bad" nghe gần giống "badge".']],
      ["Who's approving the travel expenses?", 'Check with Ken in accounting.', ['It was quite expensive.', 'Yes, I approve.'], 'Chỉ sang người khác: người đáp không biết chắc nhưng biết nên hỏi ai.', ['Hỏi Ken ở phòng kế toán xem. Đúng: chỉ người có thể trả lời.', 'Nó khá đắt. Bẫy âm: "expensive" gần giống "expenses".', 'Vâng, tôi đồng ý. Sai: câu hỏi "who" không đáp bằng yes.']],
      ["Why don't you take the earlier train?", "It's already sold out.", ['Because it rained.', 'He trains new employees.'], '"Why don\'t you" là lời gợi ý. Câu đáp cho biết không làm theo được.', ['Tàu đó hết vé rồi. Đúng: nêu lý do không theo gợi ý được.', 'Vì trời mưa. Bẫy kép: "because" và âm "rained" gần giống "train".', 'Anh ấy đào tạo nhân viên mới. Sai: "trains" ở đây là đào tạo.']],
      ['How do I get to the conference room?', "I'm heading there now.", ['It was a long conference.', 'For about an hour.'], 'Ngụ ý: đi cùng tôi. Câu đáp không chỉ đường nhưng vẫn giúp được người hỏi.', ['Tôi đang đi tới đó đây. Đúng: ngụ ý bạn cứ đi theo tôi.', 'Hội nghị đó dài lắm. Sai: chỉ lặp từ "conference".', 'Khoảng một tiếng. Sai: đây là câu đáp cho "how long".']],
      ["Isn't the printer supposed to be fixed by now?", 'The technician is waiting for a part.', ['Yes, we fixed the date.', 'Ten printed copies.'], 'Giải thích vì sao chưa sửa xong. "Part" ở đây là linh kiện.', ['Kỹ thuật viên đang chờ linh kiện. Đúng: cho biết máy chưa sửa xong và lý do.', 'Vâng, chúng tôi đã chốt ngày. Sai: "fixed the date" là ấn định ngày.', 'Mười bản in. Sai: "printed" lặp gốc từ của "printer".']],
      ['Should I order more business cards?', 'Our logo is changing next month.', ['In alphabetical order.', 'Yes, by credit card.'], 'Ngụ ý: khoan đặt, vì logo sắp đổi thì danh thiếp cũ phải bỏ.', ['Tháng sau logo của mình đổi. Đúng: ngụ ý nên chờ rồi hãy đặt.', 'Theo thứ tự bảng chữ cái. Sai: "order" ở đây là thứ tự.', 'Vâng, bằng thẻ tín dụng. Sai: mở đầu bằng yes và lặp "card", nhưng nói về cách trả tiền.']],
    ],
  },
]

export const recentPart3 = [
  {
    title: 'Luyện đề: ứng dụng và đặt chỗ trực tuyến', minutes: 12,
    summary: 'Hai hội thoại về những tình huống quen thuộc hiện nay: ứng dụng gặp lỗi và văn phòng làm việc kết hợp.\n1. Đọc ba câu hỏi trước khi bấm nghe.\n2. Khi có người báo lỗi, chú ý ba điều: lỗi gì, nguyên nhân, cách giải quyết.\n3. Câu hỏi ngụ ý: nghe câu ngay trước câu được trích.',
    tip: 'Từ trong phương án gần như luôn khác từ trong lời thoại. "The app keeps crashing" sẽ thành "A program is not working properly".',
    phrases: [
      ['The app keeps crashing.', 'Ứng dụng cứ bị tắt đột ngột.'],
      ["Have you installed the latest update?", 'Bạn đã cài bản cập nhật mới nhất chưa?'],
      ['You should get a confirmation e-mail.', 'Bạn sẽ nhận được email xác nhận.'],
      ['We share desks on a rotating basis.', 'Chúng tôi luân phiên dùng chung bàn.'],
      ["I'll walk you through it.", 'Tôi sẽ chỉ bạn từng bước.'],
      ["It's first come, first served.", 'Ai đến trước được trước.'],
    ],
    description: 'Hai hội thoại về ứng dụng và cách đặt chỗ làm việc.',
    talks: [
      {
        lines: [
          ['Woman', "Hello, Swift Parcel support. How can I help you?"],
          ['Man', "Hi. I'm trying to pick up a package from one of your lockers, but your app closes every time I open the pickup code."],
          ['Woman', "I'm sorry about that. Some older versions of the app stopped working this morning. Have you installed the latest update?"],
          ['Man', "No, I haven't. But I'm standing in front of the locker, and the signal here is really weak."],
          ['Woman', "Then let me text the code to you instead. Could you tell me your order number?"],
        ],
        questions: [
          ['What is the man trying to do?', 'Collect a package', ['Return an item', 'Buy a phone', 'Rent a storage unit'], '"Pick up a package from one of your lockers": lấy gói hàng ở tủ khóa. "Pick up" được đổi thành "collect".', ['Lấy một gói hàng. Đúng: "pick up a package" cùng nghĩa với "collect a package".', 'Trả lại hàng. Sai: anh ấy nhận hàng, không gửi trả.', 'Mua điện thoại. Sai: lỗi nằm ở ứng dụng, anh ấy không mua máy.', 'Thuê chỗ chứa đồ. Sai: "locker" ở đây là tủ nhận hàng.']],
          ['Why does the man say, "the signal here is really weak"?', 'To explain why he cannot follow a suggestion', ['To complain about his phone company', 'To ask for directions', 'To apologize for calling late'], 'Cô ấy vừa gợi ý cài bản cập nhật. Sóng yếu nghĩa là anh ấy không tải về được.', ['Để giải thích vì sao không làm theo gợi ý được. Đúng: sóng yếu thì không tải bản cập nhật được.', 'Để than phiền về nhà mạng. Đây là nghĩa đen, nhưng anh ấy không nhắc tới nhà mạng.', 'Để hỏi đường. Sai: anh ấy đã đứng trước tủ.', 'Để xin lỗi vì gọi trễ. Sai: không có chi tiết này.']],
          ['What will the woman send the man?', 'A code', ['A receipt', 'A new package', 'A map'], '"Let me text the code to you instead."', ['Một mã số. Đúng: cô ấy sẽ nhắn mã nhận hàng.', 'Biên lai. Sai: cô ấy hỏi số đơn hàng, không gửi biên lai.', 'Một gói hàng mới. Sai: gói hàng đang ở trong tủ.', 'Bản đồ. Sai: anh ấy đã tới nơi.']],
        ],
      },
      {
        lines: [
          ['Man', "Welcome to the team, Aisha. Since most of us work from home two days a week, we don't have assigned desks."],
          ['Woman', "Oh, I see. So how do I know where to sit?"],
          ['Man', "You reserve a desk online. It opens a week ahead, and the desks by the window go fast."],
          ['Woman', "Good to know. Is there somewhere I can leave my things overnight?"],
          ['Man', "Yes, everyone gets a locker. Stop by the security office on the first floor, and they'll give you a key."],
          ['Woman', "Great. I'll do that before the team meeting."],
        ],
        questions: [
          ['What does the man say about the office?', 'Employees do not have their own desks.', ['It will move to a new building.', 'It is closed two days a week.', 'It has just been painted.'], '"We don\'t have assigned desks": không ai có bàn riêng.', ['Nhân viên không có bàn riêng. Đúng: "assigned desks" là bàn được giao cố định.', 'Sẽ chuyển sang tòa nhà mới. Sai: không nhắc chuyển chỗ.', 'Đóng cửa hai ngày một tuần. Bẫy: hai ngày là số ngày làm ở nhà, văn phòng không đóng.', 'Vừa sơn lại. Sai: không có chi tiết này.']],
          ['What does the man imply about the desks by the window?', 'They are popular.', ['They are more expensive.', 'They are reserved for managers.', 'They are too bright.'], '"Go fast" là nhanh hết, tức là nhiều người muốn.', ['Chúng được nhiều người thích. Đúng: "go fast" nghĩa là hết rất nhanh.', 'Chúng đắt hơn. Sai: nhân viên không trả tiền để đặt bàn.', 'Chúng dành cho quản lý. Sai: ai cũng đặt được.', 'Chúng quá sáng. Sai: ở cạnh cửa sổ thì có thể, nhưng anh ấy không nói.']],
          ['What will the woman do before the team meeting?', 'Get a key', ['Reserve a flight', 'Set up a computer', 'Meet a client'], 'Cô ấy sẽ ghé phòng bảo vệ, nơi phát chìa khóa tủ.', ['Lấy chìa khóa. Đúng: "I\'ll do that" trỏ về việc ghé phòng bảo vệ lấy chìa.', 'Đặt vé máy bay. Sai: "reserve" trong bài là đặt bàn.', 'Cài đặt máy tính. Sai: hợp với nhân viên mới nhưng không ai nhắc.', 'Gặp khách hàng. Sai: chỉ có cuộc họp nhóm.']],
        ],
      },
    ],
  },
  {
    title: 'Luyện đề: ba người nói và bảng thông tin', minutes: 12,
    summary: 'Hai dạng đặc trưng của đề từ năm 2016 tới nay.\nBa người nói:\n1. Có hai người cùng giới, nên câu hỏi dùng "the women" hoặc "the men" khi họ cùng ý.\n2. Chú ý lúc người thứ ba bước vào, thường có tên hoặc chức vụ.\nCâu có bảng:\n1. Bảng nằm trong ngoặc sau "Look at the graphic".\n2. Phương án là một cột, lời thoại nhắc cột còn lại.',
    tip: 'Trong câu có bảng, thông tin nghe được đầu tiên hay bị đổi ở lượt sau. Đừng chọn cho tới khi hai người chốt.',
    phrases: [
      ['Let me bring in Carla from design.', 'Để tôi mời Carla bên thiết kế vào.'],
      ['We need to cut down on waste.', 'Chúng ta cần giảm rác thải.'],
      ["That's within our budget.", 'Mức đó nằm trong ngân sách của chúng tôi.'],
      ['Is parking available on site?', 'Có chỗ đỗ xe tại chỗ không?'],
      ["Let's go with that one.", 'Chọn cái đó đi.'],
      ['The materials can be recycled.', 'Vật liệu này tái chế được.'],
    ],
    description: 'Một hội thoại ba người về bao bì và một hội thoại có bảng gói dịch vụ.',
    talks: [
      {
        lines: [
          ['Man', "Thanks for coming in, Ms. Reed. You wanted to talk about the packaging for our tea?"],
          ['First woman', "Yes. Many customers have asked us to stop using plastic. So we've designed a box made entirely of recycled paper."],
          ['Man', "That sounds promising. Let me bring in Carla, our production manager. Carla, what do you think of this sample?"],
          ['Second woman', "I like it. It looks strong. But will it keep the tea dry during shipping?"],
          ['First woman', "We tested it for that. I can send you the results this afternoon."],
          ['Second woman', "Please do. If they look good, we could try it with our green tea first."],
        ],
        questions: [
          ['What is special about the new box?', 'It contains no plastic.', ['It is larger than the old one.', 'It costs less to ship.', 'It can be opened easily.'], 'Khách muốn bỏ nhựa, nên hộp mới làm hoàn toàn bằng giấy tái chế.', ['Nó không có nhựa. Đúng: "made entirely of recycled paper".', 'Nó lớn hơn hộp cũ. Sai: không ai so kích thước.', 'Nó rẻ hơn khi vận chuyển. Sai: "shipping" được nhắc nhưng để nói chuyện giữ trà khô.', 'Nó dễ mở. Sai: không có chi tiết này.']],
          ['What is Carla concerned about?', 'Whether a product will stay dry', ['Whether a price will rise', 'Whether a color is suitable', 'Whether a delivery will be late'], '"Will it keep the tea dry during shipping?"', ['Sản phẩm có giữ được khô không. Đúng: cô ấy hỏi thẳng điều này.', 'Giá có tăng không. Sai: không ai nhắc giá.', 'Màu có hợp không. Sai: "green tea" là tên loại trà, không phải màu hộp.', 'Giao hàng có trễ không. Sai: cô ấy lo trà bị ẩm, không lo trễ.']],
          ['What will Ms. Reed do this afternoon?', 'Send some test results', ['Visit a factory', 'Order some tea', 'Design a new logo'], '"I can send you the results this afternoon."', ['Gửi kết quả thử nghiệm. Đúng: "the results" là kết quả thử độ kín của hộp.', 'Tới thăm nhà máy. Sai: không có chi tiết này.', 'Đặt mua trà. Sai: cô ấy bán bao bì, không mua trà.', 'Thiết kế logo mới. Sai: cô ấy thiết kế hộp và đã làm xong.']],
        ],
      },
      {
        lines: [
          ['Woman', "Thanks for calling Bright Desk shared offices. What kind of space are you looking for?"],
          ['Man', "There are four of us, and we only need it three days a week. The Basic plan looks like the cheapest."],
          ['Woman', "It is, but the Basic plan doesn't include meeting rooms. Would that be a problem?"],
          ['Man', "Actually, yes. We meet with clients a lot. What's the least expensive plan that has them?"],
          ['Woman', "That would be the Plus plan. It also includes free coffee."],
          ['Man', "OK, let's go with that one. Could we see the place before we sign anything?"],
          ['Woman', "Of course. I'm free to show you around tomorrow at two."],
        ],
        questions: [
          ['Look at the graphic. (Basic: $90; Plus: $140; Team: $210; Premium: $300) How much will the man pay each month?', '$140', ['$90', '$210', '$300'], 'Anh ấy chọn gói Plus. Trong bảng, gói Plus giá $140.', ['140 đô la. Đúng: gói Plus, gói rẻ nhất có phòng họp.', '90 đô la. Bẫy: đây là gói Basic anh ấy nhắc đầu tiên, nhưng không có phòng họp.', '210 đô la. Sai: đây là gói Team, không ai nhắc.', '300 đô la. Sai: đây là gói Premium, không ai nhắc.']],
          ['Why does the man need meeting rooms?', 'He often meets with clients.', ['He is hiring new staff.', 'He teaches classes.', 'His team is very large.'], '"We meet with clients a lot."', ['Anh ấy thường gặp khách hàng. Đúng: "a lot" được đổi thành "often".', 'Anh ấy đang tuyển người. Sai: không nhắc tuyển dụng.', 'Anh ấy dạy học. Sai: không có chi tiết này.', 'Nhóm anh ấy rất đông. Sai: chỉ có bốn người.']],
          ['What will the speakers most likely do tomorrow?', 'Tour an office', ['Sign a contract', 'Have lunch together', 'Move some furniture'], 'Anh ấy muốn xem chỗ trước khi ký, cô ấy hẹn hai giờ chiều mai.', ['Đi xem văn phòng. Đúng: "show you around" là dẫn đi xem.', 'Ký hợp đồng. Sai: anh ấy muốn xem trước rồi mới ký.', 'Ăn trưa cùng nhau. Sai: hẹn lúc hai giờ để xem chỗ.', 'Chuyển đồ đạc. Sai: chưa thuê nên chưa chuyển.']],
        ],
      },
    ],
  },
]

export const recentPart4 = [
  {
    title: 'Luyện đề: thông báo nội bộ và podcast', minutes: 12,
    summary: 'Hai bài nói theo dạng gần đây: thông báo về an toàn tài khoản trong công ty và phần mở đầu một podcast.\n1. Thông báo nội bộ: thay đổi gì, vì sao, nhân viên phải làm gì, hạn khi nào.\n2. Podcast và chương trình phát thanh: chủ đề, khách mời là ai, người nghe được mời làm gì.\n3. Tên khách mời hay đi kèm nghề nghiệp: "author", "founder", "engineer".',
    tip: 'Trong podcast, người nói thường nhắc nhà tài trợ hoặc trang web ở gần cuối. Câu hỏi thứ ba hay nằm ở đó.',
    phrases: [
      ['Never share your password with anyone.', 'Đừng bao giờ cho ai biết mật khẩu của bạn.'],
      ['Report any suspicious e-mails.', 'Hãy báo lại mọi email đáng ngờ.'],
      ["Today's guest is the founder of a small company.", 'Khách mời hôm nay là người sáng lập một công ty nhỏ.'],
      ["Welcome back to the show.", 'Chào mừng trở lại chương trình.'],
      ['Leave a comment on our website.', 'Hãy để lại bình luận trên trang web của chúng tôi.'],
      ['This is a required course.', 'Đây là khóa học bắt buộc.'],
    ],
    description: 'Một thông báo về bảo mật và một đoạn mở đầu podcast.',
    talks: [
      {
        lines: "Hi, everyone. I have a quick reminder from the technology department. Last week, several employees received e-mails that looked like they came from our payroll office. They did not. If you clicked on a link in one of those messages, please call the help desk right away. Also, starting Monday, you will need to enter a code from your phone each time you log in. Setting this up takes about five minutes. I know it's one more step, but remember what happened last week. The instructions are on the staff website.",
        questions: [
          ['What problem does the speaker mention?', 'Some employees received false e-mails.', ['Some employees were not paid.', 'A Web site stopped working.', 'Some phones were lost.'], 'Email trông như từ phòng lương nhưng không phải.', ['Vài nhân viên nhận email giả. Đúng: "looked like they came from our payroll office. They did not."', 'Vài nhân viên chưa được trả lương. Bẫy từ "payroll": phòng lương chỉ bị giả mạo.', 'Một trang web ngừng hoạt động. Sai: trang nội bộ vẫn có hướng dẫn.', 'Vài điện thoại bị mất. Sai: điện thoại dùng để nhận mã.']],
          ['What will change on Monday?', 'The way employees log in', ['The location of the help desk', 'The date of payment', 'The design of a Web site'], '"You will need to enter a code from your phone each time you log in."', ['Cách nhân viên đăng nhập. Đúng: từ thứ Hai phải nhập thêm mã.', 'Chỗ của bộ phận hỗ trợ. Sai: chỉ bảo gọi cho họ.', 'Ngày trả lương. Sai: không nhắc đổi ngày.', 'Giao diện trang web. Sai: trang web chỉ là nơi có hướng dẫn.']],
          ['Why does the speaker say, "remember what happened last week"?', 'To stress that a change is necessary', ['To thank employees for their work', 'To ask about a past event', 'To correct a mistake in a report'], 'Người nói thừa nhận bước mới hơi phiền, rồi nhắc sự cố để cho thấy vì sao vẫn cần.', ['Để nhấn mạnh thay đổi là cần thiết. Đúng: sự cố tuần trước là lý do phải thêm bước.', 'Để cảm ơn nhân viên. Sai: không có lời cảm ơn nào.', 'Để hỏi về chuyện đã qua. Sai: ai cũng biết chuyện gì xảy ra, người nói không hỏi.', 'Để sửa lỗi trong báo cáo. Sai: không nhắc báo cáo.']],
        ],
      },
      {
        lines: "Welcome back to Small Business Hour, the podcast for people who run their own companies. Today's guest is Marta Lind, who turned her home kitchen into a bakery with six shops. But she didn't do it with advertising. Marta will tell us how short videos of her morning routine brought in thousands of customers. After our talk, she'll answer questions that you sent in last week. And if you'd like a list of the tools she uses to make her videos, you can download it for free from our website.",
        questions: [
          ['Who is Marta Lind?', 'A bakery owner', ['A film director', 'An advertising manager', 'A podcast host'], '"Turned her home kitchen into a bakery with six shops."', ['Chủ tiệm bánh. Đúng: cô ấy xây dựng tiệm bánh có sáu cửa hàng.', 'Đạo diễn phim. Bẫy: cô ấy quay video ngắn về công việc, không làm phim.', 'Quản lý quảng cáo. Sai: bài nói cô ấy không dùng quảng cáo.', 'Người dẫn podcast. Sai: cô ấy là khách mời.']],
          ['What will Ms. Lind discuss?', 'How she attracted customers', ['How she trains bakers', 'How she chose her shop locations', 'How she borrowed money'], '"How short videos ... brought in thousands of customers."', ['Cách cô ấy thu hút khách. Đúng: "brought in customers" được đổi thành "attracted customers".', 'Cách cô ấy đào tạo thợ bánh. Sai: không có chi tiết này.', 'Cách cô ấy chọn chỗ mở tiệm. Sai: chỉ nói số cửa hàng là sáu.', 'Cách cô ấy vay tiền. Sai: không nhắc tiền vốn.']],
          ['What can listeners get from the Web site?', 'A list of tools', ['A discount on bread', 'A recipe book', 'A ticket to an event'], '"A list of the tools she uses to make her videos ... download it for free."', ['Danh sách công cụ. Đúng: danh sách công cụ làm video, tải miễn phí.', 'Giảm giá bánh. Sai: hợp với tiệm bánh nhưng không được nhắc.', 'Sách công thức. Sai: đây là danh sách công cụ, không phải công thức.', 'Vé dự sự kiện. Sai: không có sự kiện nào.']],
        ],
      },
    ],
  },
  {
    title: 'Luyện đề: ngụ ý và bảng trong bài nói', minutes: 12,
    summary: 'Hai bài nói luyện câu khó của Part 4.\n1. Tin nhắn thoại có câu ngụ ý: người gọi nói vòng để từ chối, nhờ vả hoặc nhắc nhở.\n2. Thông báo có bảng: tìm dòng bị thay đổi rồi tra cột còn lại.\nCả hai đều cần đọc câu hỏi trước. Khi nghe đúng chỗ, chọn ngay rồi chuyển sang câu sau.',
    tip: 'Với câu ngụ ý, thử thêm "vì vậy..." sau câu được trích. Phần bạn tự điền vào thường chính là đáp án.',
    phrases: [
      ['The parts are on back order.', 'Linh kiện đang chờ nhập thêm.'],
      ["I'll be out of the office until Tuesday.", 'Tôi vắng mặt ở văn phòng tới thứ Ba.'],
      ['Solar panels will be installed on the roof.', 'Tấm pin mặt trời sẽ được lắp trên mái.'],
      ['Let me go over the schedule.', 'Để tôi điểm lại lịch.'],
      ['The rest of the plan stays the same.', 'Phần còn lại của kế hoạch giữ nguyên.'],
      ['We appreciate your cooperation.', 'Chúng tôi cảm ơn sự hợp tác của bạn.'],
    ],
    description: 'Một tin nhắn thoại có câu ngụ ý và một thông báo có bảng lịch.',
    talks: [
      {
        lines: "Hi, Mr. Doyle. This is Renata from Cityline Interiors. I got your message asking if we could finish your restaurant two weeks early, before the food festival. I've looked at the schedule. The painting is on track, but your tables are coming from Italy, and they were only shipped yesterday. Still, I'd like to help. We have some sample tables in our showroom that you could borrow for the festival. If you're interested, come by and take a look. We're open until seven tonight.",
        questions: [
          ['What did Mr. Doyle ask about?', 'Completing a project sooner', ['Changing the color of a wall', 'Reserving a table for dinner', 'Joining a food festival'], '"Asking if we could finish your restaurant two weeks early."', ['Hoàn thành công việc sớm hơn. Đúng: ông muốn xong sớm hai tuần.', 'Đổi màu tường. Sai: việc sơn đang đúng tiến độ, không đổi màu.', 'Đặt bàn ăn tối. Bẫy từ "tables": đây là bàn mua cho nhà hàng.', 'Tham gia lễ hội ẩm thực. Sai: lễ hội là lý do ông muốn xong sớm.']],
          ['What does the speaker imply when she says, "they were only shipped yesterday"?', 'Some furniture will not arrive in time.', ['A shipping fee was reduced.', 'An order was sent to the wrong place.', 'Some tables were damaged.'], 'Bàn từ Ý mới gửi hôm qua, nên khó tới kịp trước lễ hội.', ['Một số đồ nội thất sẽ không tới kịp. Đúng: vì vậy cô ấy mới đề nghị cho mượn bàn mẫu.', 'Phí vận chuyển được giảm. Sai: không nhắc phí.', 'Đơn hàng gửi nhầm chỗ. Sai: hàng chỉ gửi muộn.', 'Vài cái bàn bị hỏng. Sai: không có chi tiết này.']],
          ['What does the speaker offer to do?', 'Lend some tables', ['Give a refund', 'Work on weekends', 'Visit the restaurant tonight'], '"Sample tables in our showroom that you could borrow."', ['Cho mượn vài cái bàn. Đúng: "you could borrow" nhìn từ phía cô ấy là "lend".', 'Hoàn tiền. Sai: không nhắc tiền.', 'Làm cuối tuần. Sai: cô ấy không đề nghị làm thêm.', 'Ghé nhà hàng tối nay. Sai: cô ấy mời ông Doyle tới phòng trưng bày.']],
        ],
      },
      {
        lines: "Good morning, everyone. As you know, we're having solar panels installed on the roof this week, and each floor will lose power for one morning. You've all received the schedule, but there is one change. The accounting team has a deadline on Tuesday, so the third floor will trade days with the fifth floor. The rest of the schedule stays the same. On your floor's day, please work from home or use the cafeteria. And before you leave the evening before, turn off your computers.",
        questions: [
          ['Why will the power be turned off?', 'Some equipment will be installed.', ['A storm is expected.', 'A bill was not paid.', 'The building is being sold.'], '"We\'re having solar panels installed on the roof."', ['Sẽ lắp một số thiết bị. Đúng: "solar panels" được gọi chung là "equipment".', 'Sắp có bão. Sai: không nhắc thời tiết.', 'Chưa trả hóa đơn. Sai: không có chi tiết này.', 'Tòa nhà đang được bán. Sai: không có chi tiết này.']],
          ['Look at the graphic. (Monday: 2nd floor; Tuesday: 3rd floor; Wednesday: 4th floor; Thursday: 5th floor) When will the third floor lose power?', 'On Thursday', ['On Monday', 'On Tuesday', 'On Wednesday'], 'Tầng ba đổi ngày với tầng năm. Trong bảng, tầng năm là thứ Năm.', ['Thứ Năm. Đúng: tầng ba lấy ngày của tầng năm.', 'Thứ Hai. Sai: ngày này của tầng hai, không đổi.', 'Thứ Ba. Bẫy: đây là ngày ghi trong bảng cũ, trước khi đổi.', 'Thứ Tư. Sai: ngày này của tầng bốn, không đổi.']],
          ['What are listeners asked to do the evening before?', 'Shut down their computers', ['Lock the cafeteria', 'Clean their desks', 'Move their cars'], '"Before you leave the evening before, turn off your computers."', ['Tắt máy tính. Đúng: "turn off" được đổi thành "shut down".', 'Khóa căng tin. Sai: căng tin là chỗ có thể ngồi làm.', 'Dọn bàn. Sai: không có chi tiết này.', 'Dời xe. Sai: việc lắp ở trên mái, không nhắc bãi xe.']],
        ],
      },
    ],
  },
]
