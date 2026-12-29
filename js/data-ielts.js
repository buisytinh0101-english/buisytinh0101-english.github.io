/**
 * DỮ LIỆU LUYỆN THI IELTS 4 KỸ NĂNG (TRÌNH ĐỘ NỀN TẢNG BAND 3.5–4.0 -> 5.0–5.5)
 */

window.IELTS_DATA = {
  roadmap: [
    {
      phase: "Giai đoạn 1 (Tuần 1–4)",
      target: "Củng cố nền tảng 4.0 → 4.5",
      focus: "Nắm chắc 5 thì cơ bản lớp 10, phát âm chuẩn bảng IPA, học 15–20 từ vựng/tuần bằng Flashcard, nghe Part 1 (số, đánh vần, ngày tháng)."
    },
    {
      phase: "Giai đoạn 2 (Tuần 5–8)",
      target: "Bứt phá kỹ năng 4.5 → 5.0",
      focus: "Mở rộng câu trả lời Speaking Part 1 theo công thức A.R.E, luyện Skimming/Scanning bài Reading ngắn, viết đúng câu đơn & câu ghép."
    },
    {
      phase: "Giai đoạn 3 (Tuần 9–12)",
      target: "Ổn định 4 kỹ năng 5.0 → 5.5",
      focus: "Hoàn thiện dàn bài Writing Task 1 & Task 2 cơ bản, luyện Speaking Part 2 nói trọn vẹn 1.5–2 phút, làm đề luyện tập có bấm giờ."
    }
  ],
  listening: {
    tips: [
      "Luôn đọc trước câu hỏi trong 30 giây và gạch chân giới hạn số từ (ví dụ: ONE WORD AND/OR A NUMBER).",
      "Cẩn thận bẫy sửa thông tin (Distractors): Người nói thường nói sai rồi sửa lại với từ khóa 'Oh sorry', 'Actually', 'No, wait...'.",
      "Luyện nghe phản xạ bảng chữ cái (A/E/I, G/J, M/N), số điện thoại (double, oh = 0) và các ngày trong tuần / tháng trong năm."
    ],
    drills: [
      {
        id: "listen-1",
        title: "Bài luyện 1: Đăng ký CLB Tiếng Anh (IELTS Part 1)",
        audioText: "Good morning! Welcome to Sunshine English Club. Can I take your details? Yes, my surname is Parker. That is P A R K E R. Great. And what is your phone number? It is 0 9 4 5, 2 8 1, 7 3 0. Wait, sorry, the last two digits are 3 6, not 3 0. So 0 9 4 5, 2 8 1, 7 3 6. Thank you. Which class do you want to join? The beginner IELTS class on Tuesday evenings. It starts at 6:30 p.m. and the fee is 45 dollars per month.",
        transcriptVi: "Chào buổi sáng! Chào mừng đến với CLB Tiếng Anh Sunshine. Họ của bạn là Parker (P-A-R-K-E-R). Số điện thoại ban đầu đọc 0945 281 730 nhưng sửa lại 2 số cuối là 36 -> 0945281736. Lớp IELTS cơ bản vào tối thứ Ba (Tuesday), bắt đầu lúc 6:30 p.m., học phí 45 đô la/tháng.",
        questions: [
          { label: "1. Họ của học viên (Surname):", answer: "parker", placeholder: "Nhập 1 từ..." },
          { label: "2. Số điện thoại đúng (chỉ nhập số):", answer: "0945281736", placeholder: "VD: 09..." },
          { label: "3. Ngày học trong tuần:", answer: "tuesday", placeholder: "Nhập thứ bằng tiếng Anh..." },
          { label: "4. Học phí mỗi tháng (chỉ nhập số USD):", answer: "45", placeholder: "VD: 50" }
        ]
      },
      {
        id: "listen-2",
        title: "Bài luyện 2: Đặt mượn sách thư viện (IELTS Part 1)",
        audioText: "Hello, I would like to get a library card. Sure! Where do you live? I live at 24 Green Street. Is Green spelled G R E E N? Yes, that is right. How many books can I borrow at one time? Students can borrow up to 5 books for two weeks. Oh, and please remember the library closes at 8 p.m. on weekdays, and 5 p.m. on Saturday.",
        transcriptVi: "Địa chỉ: 24 Green Street. Học sinh được mượn tối đa 5 cuốn sách trong 2 tuần (two weeks). Thư viện đóng cửa lúc 8 p.m. ngày thường và 5 p.m. ngày thứ Bảy (Saturday).",
        questions: [
          { label: "1. Tên đường (24 _____ Street):", answer: "green", placeholder: "Nhập 1 từ..." },
          { label: "2. Số lượng sách tối đa được mượn:", answer: "5", placeholder: "Nhập số..." },
          { label: "3. Thời gian mượn (____ weeks):", answer: "2|two", placeholder: "Nhập số hoặc chữ..." },
          { label: "4. Ngày đóng cửa lúc 5 p.m.:", answer: "saturday", placeholder: "Nhập thứ bằng tiếng Anh..." }
        ]
      }
    ]
  },
  speaking: {
    formula: {
      name: "Công thức A.R.E cho Band 3.5–4.0 -> 5.5",
      steps: [
        "A — Answer (Trả lời thẳng câu hỏi trong 1 câu rõ ràng)",
        "R — Reason (Giải thích lý do: Because... / Since...)",
        "E — Example (Thêm 1 ví dụ ngắn gần gũi: For example, ... / Usually, ...)"
      ]
    },
    topics: [
      {
        part: "Part 1",
        topic: "Study & High School (Học tập)",
        question: "What subject do you like best at school?",
        sample: "My favorite subject at school is English. I really enjoy it because it helps me watch movies and listen to international music without subtitles. For example, I practice new vocabulary on my phone every evening to prepare for IELTS.",
        usefulPhrases: ["My favorite subject is...", "I really enjoy it because...", "For example, I usually..."]
      },
      {
        part: "Part 1",
        topic: "Free Time & Hobbies (Thời gian rảnh)",
        question: "What do you usually do in your free time?",
        sample: "In my free time, I usually listen to music or go jogging in the park near my house. It is a great way to deal with stress after a long day at school. Sometimes, I also hang out with my close friends at a local coffee shop.",
        usefulPhrases: ["In my free time, I usually...", "It is a great way to deal with stress...", "Sometimes, I also..."]
      },
      {
        part: "Part 1",
        topic: "Technology & Smartphones (Công nghệ)",
        question: "Do you use your smartphone a lot?",
        sample: "Yes, I use my smartphone every day, mainly for studying and keeping in touch with my family. It is very practical because I can review English flashcards anytime on the bus. However, I try not to spend too much time on social media before sleeping.",
        usefulPhrases: ["mainly for studying and...", "It is very practical because...", "However, I try not to..."]
      },
      {
        part: "Part 2 (Nói 1–2 phút)",
        topic: "Describe a useful invention in your daily life",
        question: "You should say: what it is • how often you use it • what you use it for • and explain why it is important to you.",
        sample: "Today I would like to talk about my smartphone, which is the most useful invention in my daily life. I use it every single day, mostly in the evening after finishing my homework. First, it helps me learn English easily because I can access online lessons and pronunciation tools. Second, it allows me to contact my parents whenever I stay late at school. In short, without my phone, studying and communicating would be much harder.",
        usefulPhrases: ["Today I would like to talk about...", "First, it helps me...", "Second, it allows me to...", "In short, ..."]
      }
    ]
  },
  reading: {
    tips: [
      "KHÔNG đọc dịch từng từ một từ đầu đến cuối. Hãy đọc câu hỏi trước, gạch chân từ khóa (tên riêng, số năm, danh từ chính).",
      "Kỹ thuật Paraphrasing: Đáp án trong bài thường dùng từ đồng nghĩa (ví dụ: câu hỏi dùng 'cheap' -> bài đọc dùng 'affordable' hoặc 'not expensive').",
      "Phân biệt FALSE và NOT GIVEN: FALSE là bài đọc nói NGƯỢC LẠI hoàn toàn; NOT GIVEN là bài đọc KHÔNG ĐỀ CẬP thông tin đó."
    ],
    passage: {
      title: "How Small Daily Habits Improve English Learning",
      level: "Trình độ Band 4.0–5.0 • 160 từ",
      paragraphs: [
        "Many high school students believe that learning English requires studying for three or four hours straight every night. However, recent education studies show that short, regular practice is much more effective than long, tiring sessions.",
        "When learners review 10 to 15 new words daily using flashcards on their phones, their brains remember the vocabulary better. This method is called spaced repetition. Instead of feeling overwhelmed before a big exam, students build a strong word bank step by step.",
        "In addition, combining reading with listening helps improve pronunciation naturally. For example, reading a short story while listening to its audio allows learners to connect spelling with sound. Teachers advise students to choose topics they genuinely enjoy, such as sports, music, or travel, so that studying becomes a pleasant habit rather than a heavy burden."
      ],
      questions: [
        {
          q: "1. Studying for three or four hours every night is the most effective way to learn English.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          answer: 1,
          explain: "FALSE. Đoạn 1 nói rõ: 'short, regular practice is much more effective than long, tiring sessions' (luyện ngắn và đều đặn hiệu quả hơn nhiều so với học dài gây mệt mỏi)."
        },
        {
          q: "2. Reviewing 10 to 15 words a day with flashcards helps students avoid feeling overwhelmed before exams.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          answer: 0,
          explain: "TRUE. Đoạn 2 nêu: 'Instead of feeling overwhelmed before a big exam, students build a strong word bank step by step.'"
        },
        {
          q: "3. Spaced repetition was invented by a British university professor in 1995.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          answer: 2,
          explain: "NOT GIVEN. Đoạn 2 chỉ nhắc tên phương pháp 'spaced repetition', hoàn toàn không đề cập ai phát minh hay năm 1995."
        },
        {
          q: "4. Teachers recommend selecting interesting topics so learning does not feel like a burden.",
          options: ["TRUE", "FALSE", "NOT GIVEN"],
          answer: 0,
          explain: "TRUE. Câu cuối đoạn 3: 'choose topics they genuinely enjoy... so that studying becomes a pleasant habit rather than a heavy burden' (recommend = advise)."
        }
      ]
    }
  },
  writing: {
    commonMistakes: [
      {
        wrong: "I very like learning English.",
        right: "I really like learning English. / I like learning English very much.",
        note: "Không đặt 'very' trước động từ thường ('like'). Dùng 'really' trước động từ hoặc 'very much' ở cuối câu."
      },
      {
        wrong: "Smartphones very useful for students.",
        right: "Smartphones are very useful for students.",
        note: "Mọi câu tiếng Anh bắt buộc phải có động từ! Trước tính từ ('useful') phải có 'to be' (is/are)."
      },
      {
        wrong: "I studied hard, I passed the exam.",
        right: "I studied hard, so I passed the exam.",
        note: "Lỗi nối câu bằng dấu phẩy (Comma splice). Hãy dùng liên từ FANBOYS (and, but, so) hoặc tách thành 2 câu."
      }
    ],
    task1Words: [
      { group: "Tăng (Up)", words: "increase, rise, grow, go up" },
      { group: "Giảm (Down)", words: "decrease, fall, drop, decline" },
      { group: "Ổn định (Stable)", words: "remain stable, stay the same" },
      { group: "Mức độ mạnh/nhẹ", words: "sharply / significantly (mạnh) • slightly / gradually (nhẹ/từ từ)" }
    ],
    task2Template: {
      topic: "Đề luyện tập Band 4.5–5.5: Some people think students should use smartphones to study English. Do you agree or disagree?",
      outline: [
        "Đoạn 1 — Mở bài (2 câu): Giới thiệu lại chủ đề + Nêu rõ quan điểm (I completely agree that...)",
        "Đoạn 2 — Thân bài 1 (Lý do 1): Firstly, smartphones make English materials easily accessible... (Ví dụ: flashcard, từ điển)",
        "Đoạn 3 — Thân bài 2 (Lý do 2): Secondly, students can practice listening and pronunciation anytime... (Ví dụ: video, ứng dụng)",
        "Đoạn 4 — Kết bài (1–2 câu): In conclusion, using smartphones wisely brings substantial benefits to English learners."
      ]
    }
  }
};
