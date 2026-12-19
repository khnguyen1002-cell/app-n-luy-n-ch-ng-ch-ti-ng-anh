/* Gói nội dung: Cambridge B1 Preliminary / B1 Preliminary for Schools (PET), định dạng hiện hành từ 2020
   (Reading và Writing là hai bài thi riêng). Đề do app tự soạn theo đúng dạng bài. */
(window.PACKS = window.PACKS || []).push({
  id: "core-pet",
  version: "2026.12",
  level: "pet",
  title: "B1 Preliminary (PET): gói cơ bản",

  format: {
    name: "Cambridge English: B1 Preliminary / B1 Preliminary for Schools",
    cefr: "B1",
    age: "Từ khoảng 12 tuổi (bản for Schools dành cho học sinh)",
    scoring: "Điểm theo Cambridge English Scale 120 đến 170. 160 đến 170: Grade A (đạt trình độ B2). 153 đến 159: Grade B. 140 đến 152: Grade C (đạt B1). 120 đến 139: chứng nhận A2. Bốn kỹ năng, mỗi kỹ năng 25%.",
    papers: [
      { name: "Reading", time: "45 phút", detail: "6 phần, 32 câu",
        parts: ["P1: 5 văn bản ngắn, chọn A/B/C", "P2: Nối 5 người với 8 đoạn mô tả", "P3: Bài đọc dài, 5 câu trắc nghiệm 4 lựa chọn", "P4: Điền 5 câu bị lược vào bài (8 lựa chọn)", "P5: Điền từ trắc nghiệm 4 lựa chọn (6 câu)", "P6: Điền 1 từ (open cloze, 6 câu)"] },
      { name: "Writing", time: "45 phút", detail: "2 phần",
        parts: ["P1: Viết email trả lời khoảng 100 từ (bắt buộc)", "P2: Chọn viết bài báo (article) hoặc truyện (story) khoảng 100 từ"] },
      { name: "Listening", time: "khoảng 30 phút", detail: "4 phần, 25 câu",
        parts: ["P1: 7 đoạn ngắn, chọn tranh đúng", "P2: 6 đoạn hội thoại, chọn A/B/C", "P3: Nghe độc thoại, điền 6 chỗ trống", "P4: Phỏng vấn, 6 câu trắc nghiệm"] },
      { name: "Speaking", time: "12 đến 17 phút", detail: "4 phần, thi theo cặp",
        parts: ["P1: Giới thiệu bản thân", "P2: Mô tả một bức ảnh (khoảng 1 phút)", "P3: Thảo luận cùng bạn thi theo tình huống", "P4: Thảo luận mở rộng chủ đề"] }
    ]
  },

  grammar: [
    { t: "Câu điều kiện loại 2", d: "If + quá khứ đơn, would + V. Diễn tả điều không có thật hoặc khó xảy ra ở hiện tại.",
      ex: ["If I had more time, I would learn Japanese.", "If I were you, I'd apologise."] },
    { t: "Câu gián tiếp (Reported speech)", d: "Lùi thì: am/is → was, will → would, can → could, hiện tại hoàn thành → quá khứ hoàn thành.",
      ex: ["She said she was tired.", "He told me he would call later.", "They asked if I had finished."] },
    { t: "Quá khứ hoàn thành (Past perfect)", d: "had + V3: việc xảy ra trước một việc khác trong quá khứ.",
      ex: ["When we arrived, the film had already started.", "I had never seen snow before I went to Sapa."] },
    { t: "Bị động ở các thì", d: "is done / was done / has been done / will be done / can be done.",
      ex: ["The room is being cleaned.", "Your order will be delivered tomorrow.", "The meeting has been moved to Friday."] },
    { t: "Mệnh đề quan hệ xác định và không xác định", d: "Không xác định có dấu phẩy và không dùng that.",
      ex: ["The girl who won the prize is my cousin.", "My brother, who lives in Da Nang, is a doctor."] },
    { t: "Động từ khuyết thiếu chỉ suy đoán", d: "must (chắc chắn đúng), might/could (có thể), can't (chắc chắn không).",
      ex: ["She must be tired after the trip.", "He can't be at home. His car isn't there.", "It might rain later."] },
    { t: "Cụm động từ thường gặp (phrasal verbs)", d: "set up, give up, look after, find out, take up, put off, get on with, run out of.",
      ex: ["I've taken up yoga.", "We ran out of milk.", "The match was put off because of rain."] },
    { t: "Cụm giới từ cố định", d: "keen on, good at, afraid of, interested in, responsible for, depend on, deal with.",
      ex: ["I'm keen on hiking.", "It depends on the weather.", "Who is responsible for this?"] },
    { t: "Wish và would rather", d: "wish + quá khứ đơn (ước hiện tại). would rather + V (thích hơn).",
      ex: ["I wish I lived near the sea.", "I'd rather stay at home tonight."] }
  ],

  tips: [
    "Reading Part 2: đọc kỹ từng người và gạch chân 3 yêu cầu của họ. Đoạn đúng phải thỏa mãn cả 3 yêu cầu.",
    "Reading Part 4: chú ý từ tham chiếu (this, it, they, however, so) ở câu lựa chọn và câu trước, sau chỗ trống.",
    "Reading Part 5: kiểm tra collocation và giới từ đi kèm (keen on, deal with, would rather).",
    "Writing Part 1: trả lời đủ 4 ghi chú trong đề, khoảng 100 từ, giọng thân thiện.",
    "Writing Part 2: bài story cần mở bài, diễn biến, kết thúc và dùng câu mở đầu được cho. Bài article nên có tiêu đề và hỏi người đọc.",
    "Listening Part 3: dự đoán loại từ cần điền (số, tên, danh từ). Viết đúng chính tả.",
    "Listening Part 4: đáp án thường đến sau một chút so với từ khóa; đừng chọn ngay khi nghe thấy từ giống trong lựa chọn.",
    "Speaking Part 2: tả vị trí (in the background, on the left), con người, hành động, đoán cảm xúc (They look...)."
  ],

  quiz: [
    { q: "If I ___ rich, I would travel around the world.", o: ["am", "were", "will be", "have been"], a: 1, ex: "Điều kiện loại 2: If + quá khứ (were)." },
    { q: "She told me she ___ busy that day.", o: ["is", "was", "will be", "has been"], a: 1, ex: "Câu gián tiếp lùi thì: is → was." },
    { q: "By the time we arrived, the train ___.", o: ["left", "has left", "had left", "was leaving"], a: 2, ex: "Việc xảy ra trước → quá khứ hoàn thành." },
    { q: "The results ___ next week.", o: ["will announce", "will be announced", "are announcing", "announced"], a: 1, ex: "Bị động tương lai: will be + V3." },
    { q: "He ___ be at home. I can see his bike outside.", o: ["can't", "must", "mustn't", "needn't"], a: 1, ex: "Suy đoán chắc chắn có → must." },
    { q: "We've run ___ of milk.", o: ["over", "off", "out", "away"], a: 2, ex: "run out of = hết." },
    { q: "I'd rather ___ at home tonight.", o: ["stay", "to stay", "staying", "stayed"], a: 0, ex: "would rather + V nguyên mẫu." },
    { q: "My uncle, ___ is a pilot, travels a lot.", o: ["that", "which", "who", "whose"], a: 2, ex: "Mệnh đề không xác định cho người → who (không dùng that)." },
    { q: "It depends ___ the weather.", o: ["of", "on", "in", "from"], a: 1, ex: "depend on." },
    { q: "I wish I ___ play the piano.", o: ["can", "could", "will", "would"], a: 1, ex: "wish + quá khứ: can → could." },
    { q: "She's been learning English ___ five years.", o: ["since", "for", "during", "ago"], a: 1, ex: "for + khoảng thời gian." },
    { q: "The match was ___ off because of the storm.", o: ["called", "put", "taken", "given"], a: 1, ex: "put off = hoãn lại." },
    { q: "Despite ___ tired, she finished the race.", o: ["she was", "being", "be", "to be"], a: 1, ex: "Despite + V-ing / danh từ." },
    { q: "This is the hotel ___ we stayed last year.", o: ["which", "where", "that", "who"], a: 1, ex: "Nơi chốn → where." },
    { q: "You ___ have told me earlier! I could have helped.", o: ["should", "must", "can", "would"], a: 0, ex: "should have + V3: lẽ ra nên." }
  ],

  vocab: [
    ["achieve", "đạt được", "Verbs", "She achieved her goal of running a marathon."],
    ["admire", "ngưỡng mộ", "Verbs", "I admire my grandmother's courage."],
    ["afford", "đủ khả năng chi trả", "Verbs", "We can't afford a new car."],
    ["avoid", "tránh", "Verbs", "Try to avoid sugary drinks."],
    ["complain", "phàn nàn", "Verbs", "He complained about the noise."],
    ["persuade", "thuyết phục", "Verbs", "She persuaded me to join the club."],
    ["realise", "nhận ra", "Verbs", "I didn't realise it was so late."],
    ["suggest", "gợi ý", "Verbs", "I suggest taking the train."],
    ["develop", "phát triển", "Verbs", "The company developed a new app."],
    ["manage", "xoay xở, quản lý", "Verbs", "I managed to finish on time."],
    ["require", "yêu cầu", "Verbs", "The job requires good English."],
    ["refuse", "từ chối", "Verbs", "He refused to answer."],
    ["take up", "bắt đầu (sở thích)", "Phrasal verbs", "I've taken up tennis."],
    ["give up", "từ bỏ", "Phrasal verbs", "Don't give up!"],
    ["look after", "chăm sóc", "Phrasal verbs", "She looks after her little brother."],
    ["find out", "tìm ra, phát hiện", "Phrasal verbs", "I found out the truth."],
    ["put off", "hoãn lại", "Phrasal verbs", "The meeting was put off."],
    ["run out of", "hết, cạn", "Phrasal verbs", "We've run out of bread."],
    ["set up", "thành lập, thiết lập", "Phrasal verbs", "They set up a new business."],
    ["get on with", "hòa hợp với", "Phrasal verbs", "I get on well with my sister."],
    ["turn down", "từ chối; vặn nhỏ", "Phrasal verbs", "She turned down the job offer."],
    ["deal with", "giải quyết, xử lý", "Phrasal verbs", "How do you deal with stress?"],
    ["anxious", "lo âu", "Feelings", "I felt anxious before the interview."],
    ["confident", "tự tin", "Feelings", "She's a confident speaker."],
    ["disappointed", "thất vọng", "Feelings", "I was disappointed with my score."],
    ["embarrassed", "xấu hổ", "Feelings", "I was embarrassed when I fell over."],
    ["relieved", "nhẹ nhõm", "Feelings", "I was relieved to hear the news."],
    ["grateful", "biết ơn", "Feelings", "I'm grateful for your help."],
    ["jealous", "ghen tị", "Feelings", "He was jealous of his brother."],
    ["generous", "hào phóng", "Personality", "It was generous of you to pay."],
    ["reliable", "đáng tin cậy", "Personality", "She's a reliable friend."],
    ["ambitious", "tham vọng", "Personality", "He's ambitious and works hard."],
    ["sensible", "hợp lý, biết điều", "Personality", "That's a sensible idea."],
    ["selfish", "ích kỷ", "Personality", "Don't be so selfish!"],
    ["accommodation", "chỗ ở", "Travel", "Accommodation is included."],
    ["destination", "điểm đến", "Travel", "Da Lat is a popular destination."],
    ["itinerary", "lịch trình chuyến đi", "Travel", "Here's our itinerary for the week."],
    ["abroad", "ở nước ngoài", "Travel", "She's studying abroad."],
    ["landscape", "phong cảnh", "Nature", "The landscape here is beautiful."],
    ["wildlife", "động vật hoang dã", "Nature", "The park is full of wildlife."],
    ["climate", "khí hậu", "Nature", "The climate is getting warmer."],
    ["rubbish", "rác", "Nature", "Put your rubbish in the bin."],
    ["energy", "năng lượng", "Nature", "Solar energy is clean."],
    ["protect", "bảo vệ", "Nature", "We must protect endangered animals."],
    ["research", "nghiên cứu", "Education", "Scientists did research on the virus."],
    ["qualification", "bằng cấp", "Education", "You need a qualification to teach."],
    ["knowledge", "kiến thức", "Education", "He has a lot of knowledge about history."],
    ["revise", "ôn tập", "Education", "I need to revise for my exam."],
    ["certificate", "chứng chỉ", "Education", "She got a certificate in first aid."],
    ["attend", "tham dự", "Education", "Over 100 students attended the talk."],
    ["invention", "phát minh", "Science", "The phone is an amazing invention."],
    ["device", "thiết bị", "Science", "This device measures temperature."],
    ["experiment", "thí nghiệm", "Science", "We did an experiment in class."],
    ["discover", "khám phá", "Science", "They discovered a new planet."],
    ["advantage", "lợi thế, ưu điểm", "Opinion", "One advantage of cycling is that it's free."],
    ["disadvantage", "bất lợi, nhược điểm", "Opinion", "A disadvantage is the noise."],
    ["opinion", "ý kiến", "Opinion", "In my opinion, it's too expensive."],
    ["suggestion", "lời gợi ý", "Opinion", "Thanks for your suggestion."],
    ["although", "mặc dù", "Linking", "Although it was late, we kept working."],
    ["however", "tuy nhiên", "Linking", "It's cheap. However, it's not very good."],
    ["despite", "mặc dù (+ danh từ)", "Linking", "Despite the rain, we had fun."],
    ["therefore", "vì vậy", "Linking", "It was closed; therefore, we left."],
    ["unless", "trừ khi", "Linking", "You'll be late unless you hurry."],
    ["benefit", "lợi ích", "Health", "Exercise has many benefits."],
    ["injury", "chấn thương", "Health", "He missed the match because of an injury."],
    ["diet", "chế độ ăn", "Health", "A healthy diet includes vegetables."],
    ["recover", "hồi phục", "Health", "She recovered quickly from the flu."],
    ["employee", "nhân viên", "Work", "The company has 50 employees."],
    ["interview", "phỏng vấn", "Work", "I have a job interview tomorrow."],
    ["responsible", "chịu trách nhiệm", "Work", "Who is responsible for this project?"],
    ["opportunity", "cơ hội", "Work", "It's a great opportunity to learn."],
    ["audience", "khán giả", "Entertainment", "The audience loved the show."],
    ["performance", "màn trình diễn", "Entertainment", "Her performance was brilliant."],
    ["review", "bài đánh giá", "Entertainment", "The film got good reviews."],
    ["subscribe", "đăng ký theo dõi", "Media", "Subscribe to our channel!"],
    ["headline", "tiêu đề báo", "Media", "Did you see today's headlines?"],
    ["overpriced", "đắt quá mức", "Shopping", "The café is overpriced."],
    ["refund", "hoàn tiền", "Shopping", "Can I get a refund?"],
    ["bargain", "món hời", "Shopping", "This jacket was a bargain."]
  ],

  tests: [
    {
      id: "pet-rd-1", title: "PET Reading: Đề 1", paper: "Reading", skill: "reading", min: 45,
      parts: [
        { title: "Part 1", type: "mcq", instr: "Đọc từng văn bản ngắn. Chọn câu đúng A, B hoặc C.",
          qs: [
            { q: "GYM MEMBERS\nPlease wipe down equipment after use. Towels available at reception for a small charge.", o: ["You can get a free towel at reception.", "Members should clean the machines after using them.", "Reception staff will clean the equipment for you."], a: 1, ex: "wipe down equipment after use = lau máy sau khi dùng." },
            { q: "Jess, Mum says you can borrow her car on Saturday as long as you fill it up with petrol before you bring it back. Dad", o: ["Jess's mum needs the car on Saturday.", "Jess has to return the car before Saturday.", "Jess must put petrol in the car before returning it."], a: 2, ex: "as long as = với điều kiện." },
            { q: "Hi all, the book club meeting has been moved from Thursday to Friday because the room is being used for an exam. Same time, same place. Please let me know if you can't make it. Anna", o: ["Anna wants people to tell her if they can't come.", "The meeting will be in a different room.", "The meeting time has changed."], a: 0, ex: "Chỉ đổi ngày; giờ và địa điểm giữ nguyên." },
            { q: "Keep refrigerated after opening and consume within three days. Not suitable for freezing.", o: ["You can freeze this product after opening it.", "It must be kept in the fridge before it is opened.", "Once open, it should be eaten within three days."], a: 2, ex: "consume within three days = dùng trong 3 ngày." },
            { q: "LOST: grey laptop bag, left in Room 12 on Tuesday afternoon. Contains important project notes. Reward offered. Contact Ryan, Year 11.", o: ["Ryan found a bag in Room 12.", "Ryan will give something to the person who finds his bag.", "Ryan's laptop was stolen from Room 12."], a: 1, ex: "Reward offered = có hậu tạ." }
          ] },
        { title: "Part 2", type: "match", instr: "Năm người dưới đây muốn tham gia khóa học kỳ nghỉ. Đọc 8 mô tả khóa học (A đến H) và chọn khóa phù hợp nhất cho mỗi người.",
          text: "A  Coastal Camera Weekends\nSpend Saturday and Sunday learning to take great landscape photos on our beautiful coastline. Hotel rooms with sea views included. All levels welcome.\n\nB  City Lights Photography\nA five-day course in the city centre for experienced photographers. Learn the secrets of night photography. Accommodation is not included.\n\nC  Wild Week\nA seven-day adventure for families with children aged 8–14. Kayaking, climbing and camping, with tents and all meals provided.\n\nD  Teen Climbing Camp\nOne week of climbing for teenagers aged 13–17 only. Stay in a comfortable mountain hostel.\n\nE  World Kitchen\nLearn to cook dishes from Italy, Thailand and Mexico. Maximum six students per class. No experience needed.\n\nF  Chef Masterclass\nFor professional chefs who want to improve their French cooking techniques. Groups of up to 20.\n\nG  Farm Volunteer Programme\nHelp look after horses, sheep and goats on a working farm and receive a certificate in animal care. Simple accommodation with no Wi-Fi.\n\nH  Band Nights\nJoin other musicians every Tuesday and Thursday evening at our studio in the town centre, and play in a concert at the end of the course.",
          options: [["A","Coastal Camera Weekends"],["B","City Lights Photography"],["C","Wild Week"],["D","Teen Climbing Camp"],["E","World Kitchen"],["F","Chef Masterclass"],["G","Farm Volunteer Programme"],["H","Band Nights"]],
          qs: [
            { q: "Maria wants to improve her photography. She can only go at weekends, and she'd like to stay somewhere near the sea.", a: "A", ex: "Cuối tuần + gần biển → A. B kéo dài 5 ngày, ở thành phố." },
            { q: "Tom and his 10-year-old son want to try an adventure activity together. They want a week-long course with accommodation included.", a: "C", ex: "Gia đình, trẻ 8 đến 14 tuổi, 7 ngày, có lều và ăn uống → C. D chỉ cho thiếu niên 13 đến 17." },
            { q: "Kenji is a beginner who wants to learn to cook dishes from different countries. He prefers small classes.", a: "E", ex: "Không cần kinh nghiệm, tối đa 6 người → E. F dành cho đầu bếp chuyên nghiệp." },
            { q: "Lucy loves animals and wants to learn something useful for a future job. She doesn't mind living without modern comforts.", a: "G", ex: "Chứng chỉ chăm sóc động vật, chỗ ở đơn giản → G." },
            { q: "David plays the guitar and wants to perform with other musicians. He needs an evening course in town so he can keep working during the day.", a: "H", ex: "Buổi tối, trung tâm thị trấn, có biểu diễn → H." }
          ] },
        { title: "Part 3", type: "mcq", instr: "Đọc bài viết và chọn câu trả lời đúng.",
          text: "When fifteen-year-old Priya Shah noticed that her grandmother often forgot to drink enough water, she decided to do something about it. 'Grandma would say she wasn't thirsty, but then she'd get headaches,' Priya explains. 'The doctor told us that older people often don't feel thirsty even when their bodies need water.'\n\nPriya, who has always enjoyed science, spent the summer holidays designing a smart cup. It has a small light that flashes when the person hasn't had a drink for two hours, and it sends a message to a family member's phone. 'My first version was a disaster,' she laughs. 'The light kept flashing even when the cup was full, and Grandma got so annoyed that she hid it in a cupboard!'\n\nAfter several months of improving the design with help from her science teacher, Priya entered the cup in a national young inventors' competition. To her surprise, she won first prize, which included money to develop her idea further. Several companies have since contacted her, but Priya is in no hurry. 'I want to finish school first,' she says. 'And I want to make sure the cup really works for lots of different people, not just my grandmother.'\n\nHer grandmother is now one of the cup's biggest fans. 'She shows it to all her friends,' says Priya. 'Some of them have asked if they can have one too.'",
          qs: [
            { q: "Why did Priya decide to make the cup?", o: ["Her grandmother asked her for help.", "She wanted to win a competition.", "Her grandmother wasn't drinking enough water.", "A doctor suggested the idea."], a: 2 },
            { q: "What does Priya say about the first version of the cup?", o: ["It didn't work properly.", "It was too expensive to make.", "Her grandmother loved it.", "It broke very easily."], a: 0 },
            { q: "Who helped Priya improve her design?", o: ["her grandmother", "a company", "a doctor", "her teacher"], a: 3 },
            { q: "How does Priya feel about the companies that have contacted her?", o: ["She wants to start working with them immediately.", "She isn't ready to make a decision yet.", "She's disappointed that they haven't offered money.", "She's worried they will copy her idea."], a: 1 },
            { q: "What would be the best title for the article?", o: ["Science teacher wins national prize", "How to choose the right cup", "Teen's invention helps grandmother stay healthy", "Why older people don't use phones"], a: 2 }
          ] },
        { title: "Part 4", type: "match", instr: "Năm câu đã bị lược khỏi bài. Chọn câu đúng (A đến H) cho mỗi chỗ trống. Có 3 câu thừa.",
          text: "LEARNING TO PLAY THE DRUMS\n\nI've always loved music, but I never thought I'd be able to play an instrument. When I was thirteen, my uncle gave me his old drum kit for my birthday. (1) ______ My parents weren't very happy about the noise, though!\n\nAt first, I tried to teach myself by watching videos online. (2) ______ So I decided to have lessons with a teacher called Max, who plays in a rock band.\n\nMax was very patient with me. (3) ______ He said that a good drummer needs to keep perfect time, and that this is more important than playing fast.\n\nAfter a year of lessons, Max invited me to play with his band at a small concert. (4) ______ But as soon as we started playing, I forgot about the audience and just enjoyed myself.\n\nNow I play in a band with some friends from school. (5) ______ We're hoping to record our first song next month.",
          options: [["A","I was so nervous that my hands were shaking before we went on stage."],["B","It was a bit old, but I was really excited and played it every day."],["C","We practise every Saturday in my friend's garage."],["D","However, I picked up some bad habits and didn't improve very much."],["E","For the first few weeks, he made me practise slowly with a metronome."],["F","My uncle was a famous drummer in the 1980s."],["G","The tickets for the concert sold out very quickly."],["H","I decided to sell the drums and buy a guitar instead."]],
          qs: [
            { q: "(1)", a: "B", ex: "It = the drum kit; dẫn tới 'the noise'." },
            { q: "(2)", a: "D", ex: "However... didn't improve → So I decided to have lessons." },
            { q: "(3)", a: "E", ex: "practise slowly → keep perfect time is more important than playing fast." },
            { q: "(4)", a: "A", ex: "nervous → But as soon as we started playing, I forgot about the audience." },
            { q: "(5)", a: "C", ex: "a band with friends → practise every Saturday." }
          ] },
        { title: "Part 5", type: "mcq", instr: "Đọc bài và chọn từ đúng (A, B, C hoặc D) cho mỗi chỗ trống.",
          text: "CYCLING TO SCHOOL\nIn many cities, more and more students are (1) ______ to cycle to school. Cycling is good for your health, and it also (2) ______ reduce traffic and pollution. Some schools have (3) ______ up special areas where students can leave their bikes safely. However, not everyone is (4) ______ on the idea. Some parents worry that the roads are too busy, and they would (5) ______ drive their children to school. To (6) ______ with this problem, some towns have built safe cycle paths away from cars.",
          qs: [
            { q: "(1)", o: ["selecting", "choosing", "picking", "voting"], a: 1, ex: "choose to do sth." },
            { q: "(2)", o: ["helps", "makes", "lets", "gets"], a: 0, ex: "help (to) do sth." },
            { q: "(3)", o: ["put", "made", "set", "got"], a: 2, ex: "set up = thiết lập, dựng lên." },
            { q: "(4)", o: ["interested", "keen", "pleased", "fond"], a: 1, ex: "keen on. (interested in, fond of)" },
            { q: "(5)", o: ["prefer", "better", "like", "rather"], a: 3, ex: "would rather + V." },
            { q: "(6)", o: ["solve", "face", "deal", "manage"], a: 2, ex: "deal with = giải quyết." }
          ] },
        { title: "Part 6", type: "gap", instr: "Đọc bài. Điền 1 từ vào mỗi chỗ trống.",
          text: "MY FAVOURITE PLACE\nMy favourite place in the world is my grandparents' farm. I've been going there (1) ______ I was a baby. It's in the countryside, far (2) ______ the nearest town. There's no internet, (3) ______ I spend all my time outside. My grandfather has taught me how (4) ______ ride a horse, and my grandmother makes (5) ______ most delicious apple pie I've ever tasted. I hope I (6) ______ be able to visit them for many more years.",
          qs: [
            { q: "(1)", a: ["since"] },
            { q: "(2)", a: ["from"] },
            { q: "(3)", a: ["so"] },
            { q: "(4)", a: ["to"] },
            { q: "(5)", a: ["the"] },
            { q: "(6)", a: ["will", "'ll"] }
          ] }
      ]
    },
    {
      id: "pet-wr-1", title: "PET Writing: Đề 1", paper: "Writing", skill: "writing", min: 45,
      parts: [
        { title: "Part 1", type: "writing", rubric: "cambridge", min: 100,
          instr: "Đọc email của thầy Hill và các ghi chú của bạn. Viết email trả lời khoảng 100 từ, dùng đủ các ghi chú.",
          prompt: "From: Mr Hill\nSubject: End-of-year class trip\n\nHi everyone,\nWe're planning our end-of-year class trip. Would you prefer to go to the beach or to a theme park? [Tell Mr Hill]\nHow do you think we should travel there? [Explain]\nAlso, what activity would you like to do on the day? [Suggest]\nPlease let me know what students should bring. [Give details]\nThanks,\nMr Hill",
          points: [ { label: "Chọn biển hoặc công viên giải trí", kw: ["beach", "theme park"] }, { label: "Giải thích phương tiện", kw: ["bus", "coach", "train", "because", "cheaper", "faster"] }, { label: "Gợi ý hoạt động", kw: ["could", "suggest", "how about", "why don't", "let's", "would like"] }, { label: "Nói cần mang gì", kw: ["bring", "take", "need"] }, { label: "Mở đầu và kết thư phù hợp", kw: ["dear", "hi", "hello", "best wishes", "regards", "thanks"] } ],
          sample: "Dear Mr Hill,\nThanks for your email. I think the beach would be better than a theme park because it's cheaper and we can all relax together.\nI think we should go by coach. It's more comfortable than the train, and it can take us right to the beach.\nOn the day, how about organising a volleyball competition? Most of our class love sport, so it would be really fun.\nStudents should bring sun cream, a hat, a towel and plenty of water, because it will be very hot.\nBest wishes,\nMinh" },
        { title: "Part 2", type: "writing", rubric: "cambridge", min: 100,
          instr: "Chọn MỘT trong hai đề. Viết khoảng 100 từ.",
          prompt: "Question 2 (Article)\nArticles wanted! What's your favourite way to relax?\nWhat do you do, and why does it help you relax? Is it better to relax alone or with other people?\nWrite an article answering these questions.\n\nHOẶC\n\nQuestion 3 (Story)\nYour story must begin with this sentence:\nWhen Jake opened the door, he couldn't believe his eyes.",
          points: [ { label: "Trả lời đúng yêu cầu của đề đã chọn", kw: ["relax", "jake", "door"] }, { label: "Có bố cục rõ (mở, thân, kết)", kw: ["first", "then", "finally", "in the end", "in conclusion", "suddenly"] }, { label: "Dùng từ nối đa dạng", kw: ["although", "however", "because", "so", "while", "when"] }, { label: "Dùng cấu trúc ngữ pháp đa dạng", kw: ["had", "would", "if", "which", "who", "was"] } ],
          sample: "When Jake opened the door, he couldn't believe his eyes. His living room was full of balloons, and all his friends were standing there shouting 'Happy birthday!'\nJake had thought everyone had forgotten. That morning nobody had said anything, not even his parents. He had felt quite sad all day.\nHis sister had organised everything while he was at football practice. There was a huge chocolate cake and a pile of presents on the table.\nThey played games and danced until midnight. Although he was tired, Jake decided it was the best birthday he had ever had." }
      ]
    },
    {
      id: "pet-ls-1", title: "PET Listening: Đề 1", paper: "Listening", skill: "listening", min: 30,
      parts: [
        { title: "Part 1", type: "mcq", instr: "Nghe từng đoạn ngắn và chọn câu trả lời đúng.",
          qs: [
            { q: "Where did the woman leave her umbrella?", o: ["at the bus stop", "in the bookshop", "in the bank"], a: 1,
              audio: [["W","I can't find my umbrella. I definitely had it at the bus stop."],["M","Did you take it into the bank with you?"],["W","No, I didn't. Oh, I remember! I put it down when I was paying in the bookshop."]] },
            { q: "What will the boy have for lunch?", o: ["soup", "a burger", "pasta"], a: 0,
              audio: [["B","I really fancy a burger."],["W","Sorry, the burgers are sold out. There's soup or pasta."],["B","I had pasta yesterday, so I'll have the soup, please."]] },
            { q: "What time will the train to Oxford leave?", o: ["10.15", "10.35", "10.20"], a: 1,
              audio: [["W","Attention please. The ten fifteen train to Oxford has been delayed by twenty minutes and will now depart at ten thirty-five from platform four."]] },
            { q: "Which sport does the girl do now?", o: ["gymnastics", "tennis", "volleyball"], a: 2,
              audio: [["G","I used to do gymnastics when I was younger, then I tried tennis for a while, but now I'm really into volleyball. I train twice a week."]] },
            { q: "What will the man buy for his sister?", o: ["a book", "a plant", "a necklace"], a: 1,
              audio: [["M","I need a present for my sister. She's got plenty of books, and she never wears jewellery."],["W","What about a plant?"],["M","Perfect. She loves her garden."]] }
          ] },
        { title: "Part 2", type: "mcq", instr: "Nghe các đoạn hội thoại và chọn câu trả lời đúng.",
          qs: [
            { q: "You hear two friends talking about a new café. What does the girl think?", o: ["The food is good value.", "It's too expensive.", "The service is slow."], a: 1,
              audio: [["B","The new café is great, isn't it?"],["G","The cakes are lovely, but I think it's a bit overpriced for what you get."]] },
            { q: "You hear two students talking about a test. How does the boy feel?", o: ["disappointed", "confused", "relieved"], a: 2,
              audio: [["G","How did the test go?"],["B","Better than I expected, actually. I thought the last part would be really hard, but I knew most of the answers. What a relief!"]] },
            { q: "You hear a woman telling a friend about a holiday. What was the problem?", o: ["the journey home", "the weather", "the hotel"], a: 0,
              audio: [["M","How was Spain?"],["W","Lovely weather and a great hotel, but our flight home was delayed for six hours!"]] },
            { q: "You hear two friends discussing a TV series. They agree that", o: ["the acting was poor.", "the ending was disappointing.", "it was too long."], a: 1,
              audio: [["B","The acting was brilliant."],["G","True, but the ending was disappointing."],["B","Yeah, I expected more from the last episode."]] }
          ] },
        { title: "Part 3", type: "gap", instr: "Nghe thông báo về lễ hội âm nhạc. Điền 1 từ hoặc 1 số vào mỗi chỗ trống.",
          audio: [["W","Hello and welcome. This summer, the Riverside Youth Music Festival returns for its tenth year. It runs from Friday the third to Sunday the fifth of August in Riverside Park. This year there will be more than forty bands, and all the musicians are under the age of twenty-one. As well as concerts, there will be free workshops where you can learn to play the drums. They're very popular, so book early. Tickets cost twenty-five pounds for the whole weekend, and children under twelve go free. If you're thinking of coming by car, please note that parking is limited, so we recommend taking the train. The station is only a ten-minute walk from the park. For more information, visit our website."]],
          qs: [
            { q: "This is the festival's ______ year.", a: ["tenth", "10th"] },
            { q: "Number of bands: more than ______", a: ["40", "forty"] },
            { q: "In the free workshops you can learn to play the ______.", a: ["drums"] },
            { q: "Weekend ticket: £ ______", a: ["25", "twenty-five", "twenty five"] },
            { q: "Recommended way to travel: by ______", a: ["train"] },
            { q: "The station is a ______-minute walk from the park.", a: ["10", "ten"] }
          ] },
        { title: "Part 4", type: "mcq", instr: "Nghe cuộc phỏng vấn với đầu bếp trẻ Jack Lewis. Chọn câu trả lời đúng.",
          audio: [["W","Today I'm talking to Jack Lewis, who at nineteen has just opened his own restaurant. Jack, when did you first get interested in cooking?"],["M","When I was about twelve. My parents both worked late, so I started making dinner for my younger brothers. I wasn't very good at first!"],["W","Did you go to cooking school?"],["M","I went for a year, but I found I learned much more by working in real kitchens, so I left and got a job in a hotel restaurant."],["W","What was the hardest thing about that job?"],["M","The hours. I often worked until midnight, and I hardly saw my friends. But the head chef taught me so much."],["W","And now you have your own restaurant. What kind of food do you serve?"],["M","Simple, fresh food made with vegetables from local farms. I change the menu every week, depending on what's available."],["W","What advice would you give young people who want to become chefs?"],["M","Be prepared to work hard, and don't be afraid of making mistakes. That's how you learn."]],
          qs: [
            { q: "Jack started cooking because", o: ["he wanted to become a chef.", "he had to cook for his family.", "his parents taught him."], a: 1 },
            { q: "Why did Jack leave cooking school?", o: ["He preferred learning in real kitchens.", "It was too expensive.", "He failed his exams."], a: 0 },
            { q: "What did Jack find hardest about the hotel job?", o: ["working with the head chef", "the low pay", "the long hours"], a: 2 },
            { q: "The menu in Jack's restaurant", o: ["is the same all year.", "changes every week.", "only has meat dishes."], a: 1 },
            { q: "Jack advises young people who want to be chefs to", o: ["go to cooking school first.", "not worry about making mistakes.", "work in a hotel."], a: 1 }
          ] }
      ]
    }
  ]
});
