// Hangul course for Vietnamese learners. Romanization follows the Revised Romanization of
// Korean. Pronunciation in brackets follows the standard pronunciation rules (표준 발음법).
// Hints compare with Vietnamese sounds; they are approximations, the audio is the reference.

export type Letter = {
  char: string;
  /** Revised Romanization. */
  roman: string;
  /** Letter name, for consonants. */
  name?: string;
  /** How to say it, compared with Vietnamese. */
  hint: string;
  /** What the speak button reads: a syllable, since a bare letter is read by its name. */
  say: string;
};

export type Word = {
  ko: string;
  /** Spoken form when it differs from the spelling. */
  spoken?: string;
  vi: string;
  /** Sino-Korean origin with its Hán Việt reading. */
  hanja?: string;
  hanViet?: string;
};

export type Rule = {
  title: string;
  body: string;
  examples: { ko: string; spoken: string; vi: string; wrong: string[] }[];
};

export type HangulLesson = {
  id: string;
  title: string;
  summary: string;
  intro: string[];
  letters?: Letter[];
  table?: { head: string[]; rows: string[][] };
  rules?: Rule[];
  words: Word[];
  tip: string;
  /** Kind of practice built for this lesson. */
  quiz: "letters" | "blocks" | "finals" | "rules";
};

export const HANGUL_LESSONS: HangulLesson[] = [
  {
    id: "vowels",
    title: "Nguyên âm cơ bản",
    summary: "10 nguyên âm đầu tiên, cách viết đứng và viết nằm.",
    intro: [
      "Tiếng Hàn có **10 nguyên âm cơ bản**. Mỗi nguyên âm được viết cùng một phụ âm. Khi chữ không có phụ âm đầu, ta viết **ㅇ** (câm) vào chỗ đó: **아** đọc là \"a\".",
      "Nguyên âm có nét dài **đứng** (ㅏ ㅑ ㅓ ㅕ ㅣ) đặt **bên phải** phụ âm. Nguyên âm có nét dài **nằm** (ㅗ ㅛ ㅜ ㅠ ㅡ) đặt **bên dưới**.",
    ],
    letters: [
      { char: "ㅏ", roman: "a", hint: "Như \"a\" tiếng Việt.", say: "아" },
      { char: "ㅑ", roman: "ya", hint: "\"i\" lướt nhanh sang \"a\": ya.", say: "야" },
      { char: "ㅓ", roman: "eo", hint: "Gần \"ơ\" nhưng mở miệng rộng hơn, hơi ngả về \"o\".", say: "어" },
      { char: "ㅕ", roman: "yeo", hint: "\"i\" lướt sang ㅓ: yơ.", say: "여" },
      { char: "ㅗ", roman: "o", hint: "Như \"ô\", tròn môi.", say: "오" },
      { char: "ㅛ", roman: "yo", hint: "\"i\" lướt sang \"ô\": yô.", say: "요" },
      { char: "ㅜ", roman: "u", hint: "Như \"u\", chu môi.", say: "우" },
      { char: "ㅠ", roman: "yu", hint: "\"i\" lướt sang \"u\": yu.", say: "유" },
      { char: "ㅡ", roman: "eu", hint: "Như \"ư\" tiếng Việt, môi dẹt.", say: "으" },
      { char: "ㅣ", roman: "i", hint: "Như \"i\".", say: "이" },
    ],
    words: [
      { ko: "아이", vi: "đứa trẻ" },
      { ko: "오이", vi: "dưa chuột" },
      { ko: "우유", vi: "sữa" },
      { ko: "여우", vi: "con cáo" },
      { ko: "이", vi: "răng; số hai" },
    ],
    tip: "Thêm một nét ngắn là thêm âm \"y\" phía trước: ㅏ → ㅑ, ㅓ → ㅕ, ㅗ → ㅛ, ㅜ → ㅠ.",
    quiz: "letters",
  },
  {
    id: "consonants",
    title: "Phụ âm cơ bản",
    summary: "14 phụ âm, tên gọi và cách đọc gần nhất với tiếng Việt.",
    intro: [
      "Tiếng Hàn có **14 phụ âm cơ bản**. Hình chữ mô phỏng vị trí lưỡi và môi khi phát âm, ví dụ **ㄴ** là đầu lưỡi chạm lợi, **ㅁ** là hai môi khép.",
      "Nút nghe đọc phụ âm ghép với **ㅏ** (가, 나, 다…), vì một phụ âm đứng riêng sẽ được đọc theo tên của nó.",
    ],
    letters: [
      { char: "ㄱ", roman: "g/k", name: "기역", hint: "Giữa \"g\" và \"k\", nhẹ, không bật hơi.", say: "가" },
      { char: "ㄴ", roman: "n", name: "니은", hint: "Như \"n\".", say: "나" },
      { char: "ㄷ", roman: "d/t", name: "디귿", hint: "Giữa \"đ\" và \"t\", nhẹ, không bật hơi.", say: "다" },
      { char: "ㄹ", roman: "r/l", name: "리을", hint: "Đầu chữ hoặc giữa hai nguyên âm: \"r\" chạm lưỡi rất nhẹ. Cuối chữ: \"l\".", say: "라" },
      { char: "ㅁ", roman: "m", name: "미음", hint: "Như \"m\".", say: "마" },
      { char: "ㅂ", roman: "b/p", name: "비읍", hint: "Giữa \"b\" và \"p\", nhẹ, không bật hơi.", say: "바" },
      { char: "ㅅ", roman: "s", name: "시옷", hint: "\"s\" nhẹ. Đứng trước ㅣ thì gần \"si\" mềm, như \"shi\".", say: "사" },
      { char: "ㅇ", roman: "–/ng", name: "이응", hint: "Đầu chữ: câm. Cuối chữ: \"ng\".", say: "아" },
      { char: "ㅈ", roman: "j", name: "지읒", hint: "Giữa \"ch\" và \"j\", nhẹ, không bật hơi.", say: "자" },
      { char: "ㅊ", roman: "ch", name: "치읓", hint: "\"ch\" có bật mạnh hơi.", say: "차" },
      { char: "ㅋ", roman: "k", name: "키읔", hint: "\"k\" có bật mạnh hơi (không phải \"kh\" tiếng Việt).", say: "카" },
      { char: "ㅌ", roman: "t", name: "티읕", hint: "Như \"th\" tiếng Việt: \"t\" có bật hơi.", say: "타" },
      { char: "ㅍ", roman: "p", name: "피읖", hint: "\"p\" có bật mạnh hơi (không phải \"ph\" tiếng Việt).", say: "파" },
      { char: "ㅎ", roman: "h", name: "히읗", hint: "Như \"h\".", say: "하" },
    ],
    words: [
      { ko: "나무", vi: "cái cây" },
      { ko: "바다", vi: "biển" },
      { ko: "모자", vi: "cái mũ", hanja: "帽子", hanViet: "mạo tử" },
      { ko: "지도", vi: "bản đồ", hanja: "地圖", hanViet: "địa đồ" },
      { ko: "사자", vi: "sư tử", hanja: "獅子", hanViet: "sư tử" },
      { ko: "하마", vi: "hà mã", hanja: "河馬", hanViet: "hà mã" },
      { ko: "커피", vi: "cà phê" },
      { ko: "고기", vi: "thịt" },
    ],
    tip: "Bốn chữ ㅋ ㅌ ㅊ ㅍ là bản \"bật hơi\" của ㄱ ㄷ ㅈ ㅂ: hình chữ thêm một nét.",
    quiz: "letters",
  },
  {
    id: "blocks",
    title: "Ghép chữ",
    summary: "Cách xếp phụ âm và nguyên âm thành một ô chữ.",
    intro: [
      "Mỗi âm tiết tiếng Hàn viết thành **một ô vuông**: phụ âm đầu, nguyên âm, và có thể thêm **phụ âm cuối** ở dưới cùng.",
      "Nguyên âm đứng thì đặt bên phải (**가**), nguyên âm nằm thì đặt bên dưới (**고**). Phụ âm cuối luôn nằm ở đáy ô (**각**, **곡**).",
    ],
    table: {
      head: ["Ghép", "Thành chữ", "Đọc"],
      rows: [
        ["ㄱ + ㅏ", "가", "ga"],
        ["ㄴ + ㅗ", "노", "no"],
        ["ㅇ + ㅜ", "우", "u"],
        ["ㅎ + ㅏ + ㄴ", "한", "han"],
        ["ㄱ + ㅡ + ㄹ", "글", "geul"],
        ["ㅁ + ㅜ + ㄹ", "물", "mul"],
      ],
    },
    words: [
      { ko: "한국", vi: "Hàn Quốc", hanja: "韓國", hanViet: "Hàn Quốc" },
      { ko: "사람", vi: "con người" },
      { ko: "가방", vi: "cái cặp" },
      { ko: "물", vi: "nước" },
      { ko: "산", vi: "núi", hanja: "山", hanViet: "sơn" },
      { ko: "공부", vi: "việc học", hanja: "工夫", hanViet: "công phu" },
    ],
    tip: "Đọc ô chữ theo thứ tự: trên trước dưới sau, trái trước phải sau.",
    quiz: "blocks",
  },
  {
    id: "tense",
    title: "Phụ âm bật hơi và phụ âm căng",
    summary: "Bộ ba ㄱ ㅋ ㄲ: phần khó nhất với người Việt.",
    intro: [
      "Nhiều phụ âm có **ba dạng**: thường (ㄱ), bật hơi (ㅋ) và căng (ㄲ). Đổi dạng là đổi nghĩa: **달** (mặt trăng), **탈** (mặt nạ), **딸** (con gái).",
      "Phụ âm căng viết **gấp đôi** và đọc căng cổ họng, không bật hơi. Người Việt có lợi thế: \"c\", \"t\", \"ch\" tiếng Việt khá gần ㄲ, ㄸ, ㅉ.",
    ],
    letters: [
      { char: "ㄲ", roman: "kk", name: "쌍기역", hint: "Gần \"c\" tiếng Việt: căng, không bật hơi.", say: "까" },
      { char: "ㄸ", roman: "tt", name: "쌍디귿", hint: "Gần \"t\" tiếng Việt: căng, không bật hơi.", say: "따" },
      { char: "ㅃ", roman: "pp", name: "쌍비읍", hint: "\"p\" căng, không bật hơi.", say: "빠" },
      { char: "ㅆ", roman: "ss", name: "쌍시옷", hint: "\"s\" căng và sắc, gần \"x\" tiếng Việt.", say: "싸" },
      { char: "ㅉ", roman: "jj", name: "쌍지읒", hint: "Gần \"ch\" tiếng Việt: căng, không bật hơi.", say: "짜" },
    ],
    table: {
      head: ["Thường", "Bật hơi", "Căng"],
      rows: [
        ["ㄱ — 가다 (đi)", "ㅋ — 카드 (thẻ)", "ㄲ — 까치 (chim ác là)"],
        ["ㄷ — 달 (mặt trăng)", "ㅌ — 탈 (mặt nạ)", "ㄸ — 딸 (con gái)"],
        ["ㅂ — 불 (lửa)", "ㅍ — 풀 (cỏ)", "ㅃ — 뿔 (sừng)"],
        ["ㅈ — 자다 (ngủ)", "ㅊ — 차다 (lạnh; đá)", "ㅉ — 짜다 (mặn)"],
      ],
    },
    words: [
      { ko: "달", vi: "mặt trăng" },
      { ko: "탈", vi: "mặt nạ" },
      { ko: "딸", vi: "con gái" },
      { ko: "불", vi: "lửa" },
      { ko: "풀", vi: "cỏ" },
      { ko: "뿔", vi: "sừng" },
      { ko: "짜다", vi: "mặn" },
    ],
    tip: "Để tờ giấy trước miệng: đọc phụ âm bật hơi thì giấy rung mạnh, phụ âm căng thì giấy gần như đứng yên.",
    quiz: "letters",
  },
  {
    id: "compound-vowels",
    title: "Nguyên âm ghép",
    summary: "11 nguyên âm ghép từ nguyên âm cơ bản.",
    intro: [
      "Nguyên âm ghép được tạo từ hai nguyên âm cơ bản, ví dụ **ㅗ + ㅏ = ㅘ** (oa).",
      "Trong tiếng Hàn hiện đại, **ㅐ** và **ㅔ** gần như đọc giống nhau. **ㅙ, ㅚ, ㅞ** cũng gần như cùng một âm \"uê\". Khi viết thì vẫn phải nhớ đúng chữ.",
    ],
    letters: [
      { char: "ㅐ", roman: "ae", hint: "Gần \"e\" tiếng Việt.", say: "애" },
      { char: "ㅒ", roman: "yae", hint: "\"i\" lướt sang \"e\": ye.", say: "얘" },
      { char: "ㅔ", roman: "e", hint: "Gần \"ê\", hiện nay gần như giống ㅐ.", say: "에" },
      { char: "ㅖ", roman: "ye", hint: "\"i\" lướt sang \"ê\": yê.", say: "예" },
      { char: "ㅘ", roman: "wa", hint: "Như \"oa\" trong \"hoa\".", say: "와" },
      { char: "ㅙ", roman: "wae", hint: "Như \"oe\" trong \"khoẻ\".", say: "왜" },
      { char: "ㅚ", roman: "oe", hint: "Ngày nay đọc gần \"uê\".", say: "외" },
      { char: "ㅝ", roman: "wo", hint: "Như \"uơ\" trong \"thuở\".", say: "워" },
      { char: "ㅞ", roman: "we", hint: "Như \"uê\" trong \"huế\".", say: "웨" },
      { char: "ㅟ", roman: "wi", hint: "Như \"uy\" trong \"huy\".", say: "위" },
      { char: "ㅢ", roman: "ui", hint: "Như \"ưi\" trong \"gửi\", đọc liền.", say: "의" },
    ],
    words: [
      { ko: "개", vi: "con chó" },
      { ko: "게", vi: "con cua" },
      { ko: "사과", vi: "quả táo" },
      { ko: "회사", vi: "công ty", hanja: "會社", hanViet: "hội xã" },
      { ko: "의사", vi: "bác sĩ", hanja: "醫師", hanViet: "y sư" },
      { ko: "귀", vi: "cái tai" },
      { ko: "왜", vi: "tại sao" },
    ],
    tip: "ㅢ đứng sau phụ âm thì đọc \"i\" (희망 đọc [히망]). Trợ từ sở hữu 의 thường đọc \"ê\".",
    quiz: "letters",
  },
  {
    id: "finals",
    title: "Phụ âm cuối (batchim)",
    summary: "Nhiều chữ viết khác nhau nhưng chỉ có 7 âm cuối.",
    intro: [
      "Phụ âm nằm ở đáy ô chữ gọi là **받침 (batchim)**. Dù viết bằng nhiều chữ khác nhau, khi đọc chỉ có **7 âm cuối**.",
      "Người Việt có lợi thế: âm cuối tiếng Hàn **không bật hơi**, giống \"c\" trong \"các\", \"t\" trong \"mát\", \"p\" trong \"đẹp\".",
    ],
    table: {
      head: ["Chữ viết ở đáy", "Đọc thành", "Giống tiếng Việt"],
      rows: [
        ["ㄱ ㅋ ㄲ", "ㄱ [k]", "\"c\" trong \"các\""],
        ["ㄴ", "ㄴ [n]", "\"n\" trong \"bàn\""],
        ["ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ", "ㄷ [t]", "\"t\" trong \"mát\""],
        ["ㄹ", "ㄹ [l]", "\"l\", giữ lưỡi chạm lợi"],
        ["ㅁ", "ㅁ [m]", "\"m\" trong \"cam\""],
        ["ㅂ ㅍ", "ㅂ [p]", "\"p\" trong \"đẹp\""],
        ["ㅇ", "ㅇ [ng]", "\"ng\" trong \"vàng\""],
      ],
    },
    words: [
      { ko: "책", vi: "quyển sách", hanja: "冊", hanViet: "sách" },
      { ko: "부엌", spoken: "부억", vi: "nhà bếp" },
      { ko: "옷", spoken: "옫", vi: "quần áo" },
      { ko: "꽃", spoken: "꼳", vi: "bông hoa" },
      { ko: "밥", vi: "cơm" },
      { ko: "앞", spoken: "압", vi: "phía trước" },
      { ko: "방", vi: "căn phòng", hanja: "房", hanViet: "phòng" },
      { ko: "닭", spoken: "닥", vi: "con gà" },
      { ko: "값", spoken: "갑", vi: "giá tiền" },
    ],
    tip: "Ô chữ có hai phụ âm cuối (닭, 값) thường chỉ đọc một trong hai. Gặp từ mới thì nghe và ghi nhớ cách đọc.",
    quiz: "finals",
  },
  {
    id: "rules",
    title: "Quy tắc đọc nối",
    summary: "Viết một đằng đọc một nẻo: 4 quy tắc gặp hằng ngày.",
    intro: [
      "Khi các âm tiết đứng cạnh nhau, tiếng Hàn **đọc khác chữ viết** để nói trơn hơn. Trong app, cách đọc thực tế được ghi trong ngoặc vuông, ví dụ 합니다 **[함니다]**.",
      "Không cần học thuộc tên quy tắc. Nghe nhiều và để ý cách đọc trong ngoặc là đủ.",
    ],
    rules: [
      {
        title: "Nối âm",
        body: "Phụ âm cuối gặp chữ bắt đầu bằng ㅇ câm thì **chuyển sang** đọc ở chữ sau.",
        examples: [
          { ko: "한국어", spoken: "한구거", vi: "tiếng Hàn", wrong: ["한국어", "항구거"] },
          { ko: "음악", spoken: "으막", vi: "âm nhạc", wrong: ["음악", "음막"] },
          { ko: "옷이", spoken: "오시", vi: "quần áo (làm chủ ngữ)", wrong: ["옫이", "오디"] },
        ],
      },
      {
        title: "Mũi hoá",
        body: "Âm cuối [k] [t] [p] đứng trước ㄴ hoặc ㅁ thì đổi thành [ng] [n] [m].",
        examples: [
          { ko: "합니다", spoken: "함니다", vi: "làm (đuôi trang trọng)", wrong: ["합니다", "한니다"] },
          { ko: "국물", spoken: "궁물", vi: "nước canh", wrong: ["국물", "구물"] },
          { ko: "작년", spoken: "장년", vi: "năm ngoái", wrong: ["작년", "장연"] },
        ],
      },
      {
        title: "Bật hơi",
        body: "ㅎ đứng cạnh ㄱ ㄷ ㅈ thì gộp lại thành ㅋ ㅌ ㅊ.",
        examples: [
          { ko: "좋다", spoken: "조타", vi: "tốt", wrong: ["좋다", "조다"] },
          { ko: "축하", spoken: "추카", vi: "chúc mừng", wrong: ["축하", "추가"] },
          { ko: "입학", spoken: "이팍", vi: "nhập học", wrong: ["입학", "이박"] },
        ],
      },
      {
        title: "Căng hoá",
        body: "Sau âm cuối [k] [t] [p], các phụ âm ㄱ ㄷ ㅂ ㅅ ㅈ đọc thành phụ âm căng.",
        examples: [
          { ko: "학교", spoken: "학꾜", vi: "trường học", wrong: ["학교", "하교"] },
          { ko: "식당", spoken: "식땅", vi: "nhà ăn", wrong: ["식당", "식탕"] },
          { ko: "잡지", spoken: "잡찌", vi: "tạp chí", wrong: ["잡지", "잡치"] },
        ],
      },
    ],
    words: [
      { ko: "한국어", spoken: "한구거", vi: "tiếng Hàn", hanja: "韓國語", hanViet: "Hàn Quốc ngữ" },
      { ko: "음악", spoken: "으막", vi: "âm nhạc", hanja: "音樂", hanViet: "âm nhạc" },
      { ko: "감사합니다", spoken: "감사함니다", vi: "cảm ơn", hanja: "感謝", hanViet: "cảm tạ" },
      { ko: "학교", spoken: "학꾜", vi: "trường học", hanja: "學校", hanViet: "học hiệu" },
      { ko: "식당", spoken: "식땅", vi: "nhà ăn", hanja: "食堂", hanViet: "thực đường" },
      { ko: "좋아요", spoken: "조아요", vi: "tốt, thích" },
    ],
    tip: "ㅎ ở cuối chữ đứng trước nguyên âm thường không đọc: 좋아요 [조아요], 많이 [마니].",
    quiz: "rules",
  },
];

export const getHangulLesson = (id: string) => HANGUL_LESSONS.find((l) => l.id === id);
