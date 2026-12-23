/* ============================================================
   NỘI DUNG TRANG WEB - bạn chỉ cần sửa file này
   ------------------------------------------------------------
   1. vi = tiếng Việt, en = tiếng Anh.
   2. Chỗ nào chưa có thông tin, viết trong [ngoặc vuông] để trang nhắc bạn.
   3. Mục nào không dùng: để "" hoặc [] thì trang tự ẩn mục đó.
   4. Lưu file (mã hóa UTF-8), rồi tải lại trang (Ctrl + F5).
   Viết chuỗi trong dấu "..." và giữ dấu phẩy cuối dòng.
   ============================================================ */
window.CONTENT = {

  // Tên hiện bằng các khối ở đầu trang
  name: { vi: "Nguyễn Đức Huy", en: "Nguyen Duc Huy" },

  role: {
    vi: "Nghiên cứu mã sửa lỗi và học sâu cho mạng 5G",
    en: "Researching error correction and deep learning for 5G"
  },

  about: {
    lead: {
      vi: "Tôi nghiên cứu cách giúp máy thu 5G sửa lỗi tốt hơn, bằng mã LDPC và học sâu.",
      en: "I study how 5G receivers can correct errors better, using LDPC codes and deep learning."
    },
    body: {
      vi: "Tôi là học viên cao học ngành Kỹ thuật viễn thông tại Đại học Bách khoa Hà Nội. Công việc của tôi đi từ xây dựng mô hình, mô phỏng hệ thống MIMO-OFDM đến đánh giá thuật toán giải mã theo tỉ lệ lỗi và độ phức tạp. Tôi muốn tham gia nghiên cứu, phát triển và kiểm thử các hệ thống vô tuyến, và đưa giải pháp từ mô phỏng đến kiểm chứng trong thực tế.",
      en: "I am a master's student in Telecommunications Engineering at Hanoi University of Science and Technology. My work runs from building models and simulating MIMO-OFDM systems to evaluating decoding algorithms by error rate and complexity. I want to join the research, development and testing of wireless systems, and take solutions from simulation to validation in practice."
    },
    photo: "chan-dung.jpg",            // ví dụ "images/chan-dung.jpg" (tạo thư mục images cạnh file này)
    facts: [
      { label: { vi: "Nơi ở", en: "Based in" },     value: { vi: "Hà Nội", en: "Hanoi, Vietnam" } },
      { label: { vi: "Hiện tại", en: "Currently" }, value: { vi: "Học viên cao học, Đại học Bách khoa Hà Nội", en: "Master's student, HUST" } },
      { label: { vi: "Quan tâm", en: "Interested in" }, value: { vi: "R&D và kiểm thử hệ thống vô tuyến", en: "Wireless R&D and testing" } }
    ]
  },

  // visual: "wave" | "constellation" | "graph", hoặc dùng image: "images/du-an.jpg"
  projects: [
    {
      title: { vi: "OMS-CNN: giải mã LDPC thích ứng kênh truyền", en: "OMS-CNN: channel-adaptive LDPC decoding" },
      text: {
        vi: "Thuật toán Offset Min-Sum thường dùng tham số cố định, dù điều kiện kênh luôn thay đổi. Tôi đề xuất bộ giải mã LDPC cho 5G NR, trong đó một mạng CNN nhỏ đọc trạng thái giải mã để sinh hệ số chuẩn hóa α và độ lệch β, riêng cho từng vòng lặp và từng nhóm nút kiểm tra.",
        en: "Offset Min-Sum decoding usually relies on fixed parameters, although channel conditions keep changing. I propose a 5G NR LDPC decoder in which a small CNN reads the decoding state and generates the normalization factor α and the offset β for each iteration and each group of check nodes."
      },
      year: { vi: "Luận văn thạc sĩ, 04/2026 đến nay", en: "Master's thesis, Apr 2026 to now" },
      tags: ["5G NR", "Offset Min-Sum", "CNN"], link: "", image: "", visual: "graph"
    },
    {
      title: { vi: "So sánh SPA và MSA trên hệ thống MIMO-OFDM", en: "SPA versus MSA over MIMO-OFDM" },
      text: {
        vi: "Xây dựng mô phỏng MIMO-OFDM kết hợp STBC để so sánh hai thuật toán giải mã LDPC về tỉ lệ lỗi bit và độ phức tạp. Hướng nghiên cứu này dẫn tới một bài báo tại hội nghị REV-ECIT 2025.",
        en: "Built a MIMO-OFDM simulation with STBC to compare two LDPC decoding algorithms by bit error rate and complexity. This line of work led to a paper at REV-ECIT 2025."
      },
      year: { vi: "Đồ án tốt nghiệp, 02/2025 đến 07/2025", en: "Bachelor's thesis, Feb to Jul 2025" },
      tags: ["MATLAB", "MIMO-OFDM", "STBC"], link: "", image: "", visual: "constellation"
    },
    {
      title: { vi: "Đánh giá giao thức DSR trong mạng MANET", en: "Evaluating DSR routing in MANETs" },
      text: {
        vi: "Mô phỏng mạng di động tùy biến không dây và đánh giá giao thức định tuyến DSR theo thông lượng, độ trễ và tỉ lệ chuyển gói thành công (PDR).",
        en: "Simulated a mobile ad hoc network and evaluated the DSR routing protocol by throughput, delay and packet delivery ratio (PDR)."
      },
      year: { vi: "Bài tập lớn, 10/2024 đến 01/2025", en: "Course project, Oct 2024 to Jan 2025" },
      tags: ["OMNeT++", "MANET", "DSR"], link: "", image: "", visual: "wave"
    }
  ],

  // Mới nhất viết trước. Gồm cả học vấn và công việc.
  journey: [
    {
      time: { vi: "2026 đến 06/2027 (dự kiến)", en: "2026 to Jun 2027 (expected)" },
      title: { vi: "Thạc sĩ Kỹ thuật viễn thông", en: "MSc, Telecommunications Engineering" },
      place: { vi: "Đại học Bách khoa Hà Nội", en: "Hanoi University of Science and Technology" },
      text: { vi: "Luận văn về giải mã LDPC thích ứng kênh truyền trong 5G NR.", en: "Thesis on channel-adaptive LDPC decoding for 5G NR." }
    },
    {
      time: { vi: "2025 đến nay", en: "2025 to now" },
      title: { vi: "Thành viên nghiên cứu, hệ thống mã LDPC", en: "Researcher, LDPC coding systems" },
      place: { vi: "Hà Nội", en: "Hanoi" },
      text: { vi: "Phân tích cấu trúc mã LDPC trong chuẩn 5G NR, tối ưu thuật toán Offset Min-Sum và phát triển OMS-CNN.", en: "Analysing 5G NR LDPC code structure, optimising Offset Min-Sum decoding and developing OMS-CNN." }
    },
    {
      time: { vi: "2021 đến 2025", en: "2021 to 2025" },
      title: { vi: "Cử nhân Kỹ thuật Điện tử - Viễn thông", en: "BSc, Electronics and Telecommunications" },
      place: { vi: "Đại học Bách khoa Hà Nội", en: "Hanoi University of Science and Technology" },
      text: { vi: "Đồ án tốt nghiệp về thuật toán giải mã LDPC trong mạng 5G/6G.", en: "Final thesis on LDPC decoding algorithms for 5G/6G networks." }
    },
    {
      time: { vi: "03/2024 đến 06/2024", en: "Mar to Jun 2024" },
      title: { vi: "Thành viên nghiên cứu", en: "Research member" },
      place: { vi: "Lab CRD, Đại học Bách khoa Hà Nội", en: "CRD Lab, HUST" },
      text: { vi: "Nghiên cứu anten vi dải và mạch siêu cao tần, mô phỏng bằng HFSS rồi đo đạc tại phòng lab để kiểm chứng.", en: "Worked on microstrip antennas and microwave circuits, simulating in HFSS and verifying with lab measurements." }
    },
    {
      time: { vi: "08/2023 đến 10/2023", en: "Aug to Oct 2023" },
      title: { vi: "Thực tập sinh", en: "Intern" },
      place: { vi: "Viettel Telecom", en: "Viettel Telecom" },
      text: { vi: "Tìm hiểu các tiêu chuẩn kỹ thuật của mạng di động 4G/5G.", en: "Studied the technical standards behind 4G/5G mobile networks." }
    },
    {
      time: { vi: "2018 đến 2021", en: "2018 to 2021" },
      title: { vi: "Học sinh chuyên Hóa", en: "Chemistry specialised programme" },
      place: { vi: "Trường THPT Chuyên Lam Sơn, Thanh Hóa", en: "Lam Son High School for the Gifted, Thanh Hoa" },
      text: ""
    }
  ],

  skills: [
    { group: { vi: "Viễn thông và xử lý tín hiệu", en: "Telecom and signal processing" },
      items: ["LDPC 5G NR", "SPA / MSA / OMS", "MIMO", "OFDM", "STBC", { vi: "Đánh giá BER / BLER", en: "BER / BLER analysis" }] },
    { group: { vi: "Lập trình và mô phỏng", en: "Programming and simulation" },
      items: ["Python", "MATLAB", "HFSS", "OMNeT++"] },
    { group: { vi: "Soạn thảo và ngoại ngữ", en: "Writing and languages" },
      items: ["LaTeX", "Word, Excel, PowerPoint", { vi: "Tiếng Anh B2 APTIS", en: "English, APTIS B2" }] }
  ],

  // Bài báo, luận văn, bằng sáng chế. Không có thì để []
  publications: [
    {
      title: {
        vi: "So sánh hiệu năng giải mã của thuật toán SPA và MSA cho mã LDPC 5G NR trong kênh truyền MIMO-OFDM",
        en: "Decoding performance of SPA and MSA for 5G NR LDPC codes over MIMO-OFDM channels (title translated from Vietnamese)"
      },
      where: { vi: "Hội nghị REV-ECIT 2025, tác giả chính", en: "REV-ECIT 2025 conference, lead author" },
      year: "2025", link: ""
    }
  ],

  // Dịch vụ. Để items: [] thì mục này tự ẩn.
  services: {
    items: [
      {
        title: { vi: "Mô phỏng viễn thông", en: "Telecom simulation" },
        text: {
          vi: "Bạn có hệ thống hoặc thuật toán cần kiểm chứng, tôi dựng mô phỏng và chạy kết quả cho bạn.",
          en: "If you have a system or algorithm to verify, I will build the simulation and run the results for you."
        },
        points: [
          { vi: "MIMO, OFDM, STBC, mã LDPC 5G NR", en: "MIMO, OFDM, STBC, 5G NR LDPC codes" },
          { vi: "Viết bằng MATLAB hoặc Python", en: "Written in MATLAB or Python" },
          { vi: "Bàn giao mã nguồn, đồ thị BER / BLER và phần giải thích ngắn", en: "You receive source code, BER / BLER plots and a short explanation" }
        ]
      },
      {
        title: { vi: "Làm web cá nhân", en: "Personal websites" },
        text: {
          vi: "Trang hồ sơ, giới thiệu bản thân hoặc nhóm nghiên cứu. Trang bạn đang xem là một ví dụ.",
          en: "Portfolios and introduction pages for you or your research group. The site you are viewing is one example."
        },
        points: [
          { vi: "Giao diện riêng, có thể song ngữ", en: "Custom design, bilingual if needed" },
          { vi: "Xem tốt trên máy tính và điện thoại", en: "Works on desktop and mobile" },
          { vi: "Đưa lên mạng và hướng dẫn bạn tự sửa nội dung", en: "Published online, with guidance on editing the content yourself" }
        ]
      }
    ],
    note: {
      vi: "Giá tùy theo khối lượng, tôi báo trước khi bắt đầu. Tôi không nhận làm hộ đồ án, luận văn để nộp.",
      en: "Pricing depends on the scope and is agreed before any work starts. I do not write coursework or theses for submission."
    }
  },

  // Khu giải trí và nút nhạc: đổi true thành false để ẩn.
  // Thêm nhạc của bạn: đặt file cạnh trang rồi viết { name: "Tên bài", file: "nhac/bai-1.mp3" }.
  // Trang công khai nên chỉ dùng nhạc bạn có quyền sử dụng.
  games: true,
  music: true,
  mascot: true,         // cầu thủ số 10 ở góc màn hình
  songs: [],

  // Bảng xếp hạng chung: địa chỉ Firebase Realtime Database. Để trống thì bảng chỉ lưu trên từng máy.
  scoresUrl: "https://ndh1808-web-default-rtdb.asia-southeast1.firebasedatabase.app",

  contact: {
    email: "phamhuy18082003@gmail.com",
    // Mã nhận góp ý thẳng từ trang. Lấy tại https://web3forms.com (nhập email, mã được gửi về mail).
    // Mã này công khai được. Để trống thì phần góp ý chuyển sang soạn sẵn thư.
    formKey: "af98e230-db32-420a-8d41-95467eeb3c6a",
    cv: "",               // ví dụ "cv.pdf"; để trống thì không hiện CV
    links: [              // url để trống thì liên kết tự ẩn
      { name: "GitHub", url: "https://github.com/ndh1808" },
      { name: "Facebook", url: "https://www.facebook.com/share/1fEVVswRFC/" },
      { name: "Instagram", url: "https://www.instagram.com/ndh2kapa" },
      { name: "LinkedIn", url: "" },
      { name: "Google Scholar", url: "" }
    ]
  }
};
