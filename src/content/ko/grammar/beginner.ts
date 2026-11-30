// Korean grammar for beginners (TOPIK 1–2), written for Vietnamese learners.
// Format and conventions: src/lib/ko/grammar.ts.

import type { KoExercise, KoGrammarUnit } from "@/lib/ko/grammar";

const c = (prompt: string, sentence: string | undefined, options: string[], answer: number, explain: string): KoExercise => ({
  type: "choice",
  prompt,
  ...(sentence ? { sentence } : {}),
  options,
  answer,
  explain,
});
const o = (vi: string, words: string[], explain?: string): KoExercise => ({ type: "order", vi, words, ...(explain ? { explain } : {}) });

export const KO_GRAMMAR_UNITS: KoGrammarUnit[] = [
  {
    id: "intro",
    title: "Giới thiệu bản thân",
    lessons: [
      {
        id: "imnida",
        title: "N입니다: là (trang trọng)",
        summary: "Nói \"tôi là…\", \"đây là…\" theo cách trang trọng, và hỏi lại bằng 입니까?",
        sections: [
          {
            heading: "N + 입니다",
            body: [
              "**입니다** gắn liền sau danh từ, nghĩa là **\"là\"**. Dùng khi giới thiệu trang trọng: phỏng vấn, phát biểu, nói với người lạ.",
              "입니다 đọc là **[임니다]** (quy tắc mũi hoá).",
            ],
            examples: [
              { ko: "저는 [[학생입니다]].", vi: "Tôi là học sinh." },
              { ko: "이것은 [[책입니다]].", vi: "Đây là quyển sách." },
              { ko: "김민수[[입니다]].", vi: "Tôi là Kim Minsu.", note: "Tự giới thiệu: chỉ cần tên + 입니다." },
            ],
          },
          {
            heading: "N + 입니까?: có phải là… không?",
            body: ["Đổi **입니다** thành **입니까?** để hỏi. Trả lời: **네** (vâng) hoặc **아니요** (không)."],
            table: {
              head: ["", "Trang trọng"],
              rows: [
                ["Khẳng định", "학생입니다."],
                ["Câu hỏi", "학생입니까?"],
              ],
            },
            examples: [
              { ko: "선생님[[입니까]]?", vi: "Anh là giáo viên phải không ạ?" },
              { ko: "네, 선생님[[입니다]].", vi: "Vâng, tôi là giáo viên." },
            ],
          },
        ],
        mistakes: [
          { wrong: "저는 학생 입니다.", right: "저는 학생입니다.", why: "입니다 viết liền với danh từ, không có khoảng trắng." },
          { wrong: "학생입니까.", right: "학생입니까?", why: "입니까 là câu hỏi, kết thúc bằng dấu hỏi." },
          { wrong: "베트남 사람입니다?", right: "베트남 사람입니까?", why: "Câu hỏi trang trọng phải đổi đuôi thành 입니까, không chỉ lên giọng." },
        ],
        exercises: [
          c("Chọn đuôi đúng (câu khẳng định).", "저는 베트남 사람___.", ["입니다", "입니까"], 0, "Câu khẳng định: 입니다."),
          c("Chọn đuôi đúng (câu hỏi).", "학생___?", ["입니다", "입니까"], 1, "Câu hỏi trang trọng: 입니까?"),
          c("Chọn đuôi đúng.", "이것은 가방___.", ["입니다", "입니까"], 0, "Giới thiệu đồ vật: 가방입니다 (Đây là cái cặp)."),
          c("Chọn câu viết đúng.", undefined, ["저는 회사원입니다.", "저는 회사원 입니다.", "저는회사원입니다."], 0, "입니다 viết liền với danh từ, còn 저는 và 회사원 cách nhau."),
          c("회사원입니다 nghĩa là gì?", undefined, ["Tôi là nhân viên công ty.", "Tôi là học sinh.", "Tôi là bác sĩ."], 0, "회사원 (會社員, hội xã viên) là nhân viên công ty."),
          c("입니다 đọc thế nào?", undefined, ["[임니다]", "[입니다]", "[인니다]"], 0, "ㅂ đứng trước ㄴ đọc thành ㅁ: [임니다]."),
          c("Người ta hỏi 의사입니까? Bạn là bác sĩ. Trả lời thế nào?", undefined, ["네, 의사입니다.", "아니요, 의사입니다.", "네, 의사입니까?"], 0, "네 = vâng; câu trả lời dùng 입니다."),
          o("Tôi là người Việt Nam.", ["저는", "베트남 사람입니다."]),
          o("Đây là quyển sách.", ["이것은", "책입니다."]),
          o("Vị này là giáo viên phải không ạ?", ["이분은", "선생님입니까?"], "Khi hỏi về người khác một cách lịch sự, dùng 이분 (vị này) thay cho 이 사람."),
        ],
      },
      {
        id: "topic-eun-neun",
        title: "은/는: trợ từ chủ đề",
        summary: "Đánh dấu \"nói về ai, về cái gì\": 저는, 이름은. Chọn 은 hay 는 theo phụ âm cuối.",
        sections: [
          {
            heading: "Danh từ + 은/는",
            body: [
              "**은/는** đứng sau danh từ để nêu **chủ đề** của câu: \"còn về…, thì…\". Tiếng Việt không có từ tương ứng, thường không dịch.",
              "Chữ cuối **có phụ âm cuối** (batchim) → **은**. Chữ cuối **không có** → **는**.",
            ],
            table: {
              head: ["Chữ cuối", "Trợ từ", "Ví dụ"],
              rows: [
                ["Có phụ âm cuối", "은", "이름은, 선생님은, 동생은"],
                ["Không có", "는", "저는, 친구는, 아버지는"],
              ],
            },
            examples: [
              { ko: "제 이름[[은]] 마이입니다.", vi: "Tên tôi là Mai." },
              { ko: "제 친구[[는]] 의사입니다.", vi: "Bạn tôi là bác sĩ." },
            ],
          },
          {
            heading: "So sánh hai người, hai vật",
            body: ["은/는 còn dùng để **đối chiếu**: \"tôi thì…, còn em tôi thì…\"."],
            examples: [{ ko: "저[[는]] 회사원입니다. 동생[[은]] 대학생입니다.", vi: "Tôi là nhân viên công ty. Còn em tôi là sinh viên." }],
          },
        ],
        mistakes: [
          { wrong: "제 이름는 마이입니다.", right: "제 이름은 마이입니다.", why: "이름 kết thúc bằng ㅁ (có phụ âm cuối) nên dùng 은." },
          { wrong: "저은 학생입니다.", right: "저는 학생입니다.", why: "저 không có phụ âm cuối nên dùng 는." },
          { wrong: "저 는 학생입니다.", right: "저는 학생입니다.", why: "Trợ từ viết liền với danh từ." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "제 이름___ 투안입니다.", ["은", "는"], 0, "이름 có phụ âm cuối ㅁ → 은."),
          c("Chọn trợ từ đúng.", "제 친구___ 의사입니다.", ["은", "는"], 1, "친구 không có phụ âm cuối → 는."),
          c("Chọn trợ từ đúng.", "선생님___ 한국 사람입니다.", ["은", "는"], 0, "님 có phụ âm cuối ㅁ → 은."),
          c("Chọn trợ từ đúng.", "이것___ 볼펜입니다.", ["은", "는"], 0, "것 có phụ âm cuối ㅅ → 은."),
          c("Chọn trợ từ đúng.", "저___ 회사원입니다.", ["은", "는"], 1, "저 không có phụ âm cuối → 는."),
          c("Chọn trợ từ đúng.", "동생___ 대학생입니다.", ["은", "는"], 0, "생 có phụ âm cuối ㅇ → 은."),
          c("Chọn trợ từ đúng.", "아버지___ 선생님입니다.", ["은", "는"], 1, "지 không có phụ âm cuối → 는."),
          c("Câu nào có nghĩa \"Tôi là nhân viên, còn em tôi là sinh viên\"?", undefined, ["저는 회사원입니다. 동생은 대학생입니다.", "저는 대학생입니다. 동생은 회사원입니다.", "동생은 회사원입니다. 저는 대학생입니다."], 0, "저는 → tôi thì; 동생은 → còn em tôi thì."),
          o("Bạn tôi là người Hàn Quốc.", ["제 친구는", "한국 사람입니다."]),
          o("Tên tôi là Lan.", ["제 이름은", "란입니다."]),
        ],
      },
      {
        id: "ieyo-yeyo",
        title: "이에요/예요 và 이/가 아니에요",
        summary: "Cách nói \"là\" và \"không phải là\" lịch sự, dùng hằng ngày.",
        sections: [
          {
            heading: "N + 이에요/예요: là (lịch sự)",
            body: [
              "**이에요/예요** cũng nghĩa là \"là\" nhưng **mềm hơn** 입니다, dùng nhiều nhất trong đời sống.",
              "Chữ cuối có phụ âm cuối → **이에요**. Không có → **예요**. Câu hỏi giữ nguyên, chỉ thêm dấu hỏi và lên giọng.",
            ],
            examples: [
              { ko: "저는 [[학생이에요]].", vi: "Tôi là học sinh." },
              { ko: "제 이름은 [[민수예요]].", vi: "Tên tôi là Minsu." },
              { ko: "이거 [[커피예요]]?", vi: "Cái này là cà phê à?" },
            ],
          },
          {
            heading: "N + 이/가 아니에요: không phải là",
            body: ["Phủ định của \"là\": **N이 아니에요** (có phụ âm cuối) hoặc **N가 아니에요** (không có)."],
            table: {
              head: ["", "Có phụ âm cuối", "Không có"],
              rows: [
                ["Là", "학생이에요", "의사예요"],
                ["Không phải là", "학생이 아니에요", "의사가 아니에요"],
              ],
            },
            examples: [
              { ko: "저는 [[의사가 아니에요]].", vi: "Tôi không phải là bác sĩ." },
              { ko: "이건 제 [[책이 아니에요]].", vi: "Cái này không phải sách của tôi." },
            ],
          },
        ],
        mistakes: [
          { wrong: "저는 학생예요.", right: "저는 학생이에요.", why: "생 có phụ âm cuối nên dùng 이에요." },
          { wrong: "저는 의사이 아니에요.", right: "저는 의사가 아니에요.", why: "사 không có phụ âm cuối nên dùng 가." },
          { wrong: "저는 의사 아니에요가.", right: "저는 의사가 아니에요.", why: "Trợ từ 이/가 đứng ngay sau danh từ, 아니에요 đứng cuối." },
        ],
        exercises: [
          c("Chọn đuôi đúng.", "저는 학생___.", ["이에요", "예요"], 0, "생 có phụ âm cuối → 이에요."),
          c("Chọn đuôi đúng.", "제 이름은 민수___.", ["이에요", "예요"], 1, "수 không có phụ âm cuối → 예요."),
          c("Chọn đuôi đúng.", "이것은 사과___.", ["이에요", "예요"], 1, "과 không có phụ âm cuối → 예요."),
          c("Chọn đuôi đúng.", "저 사람은 선생님___.", ["이에요", "예요"], 0, "님 có phụ âm cuối → 이에요."),
          c("Chọn trợ từ đúng.", "저는 의사___ 아니에요.", ["이", "가"], 1, "사 không có phụ âm cuối → 가 아니에요."),
          c("Chọn trợ từ đúng.", "이것은 제 책___ 아니에요.", ["이", "가"], 0, "책 có phụ âm cuối → 이 아니에요."),
          c("Câu nào lịch sự, dùng hằng ngày?", undefined, ["학생이에요.", "학생입니다.", "학생이야."], 0, "이에요/예요 là cách nói lịch sự hằng ngày; 입니다 trang trọng; 이야 thân mật."),
          c("\"Tôi không phải là người Hàn Quốc\" là câu nào?", undefined, ["저는 한국 사람이 아니에요.", "저는 한국 사람이에요.", "저는 한국 사람이 없어요."], 0, "Không phải là: N이/가 아니에요."),
          o("Tôi không phải là bác sĩ.", ["저는", "의사가 아니에요."]),
          o("Đây là cà phê.", ["이것은", "커피예요."]),
        ],
      },
    ],
  },
  {
    id: "basic",
    title: "Câu đơn giản",
    lessons: [
      {
        id: "itda-eopda",
        title: "이/가 있어요/없어요: có, không có",
        summary: "Nói có hay không có cái gì, và trợ từ chủ ngữ 이/가.",
        sections: [
          {
            heading: "N + 이/가 있어요 / 없어요",
            body: [
              "**있어요** = có, **없어요** = không có. Thứ được \"có\" đi với trợ từ **이/가**: có phụ âm cuối → **이**, không có → **가**.",
              "Đọc: 있어요 **[이써요]**, 없어요 **[업써요]**.",
            ],
            examples: [
              { ko: "저는 동생[[이 있어요]].", vi: "Tôi có em." },
              { ko: "오늘은 시간[[이 없어요]].", vi: "Hôm nay tôi không có thời gian." },
              { ko: "집에 고양이[[가 있어요]].", vi: "Nhà tôi có mèo." },
            ],
          },
          {
            heading: "Hỏi và trả lời",
            body: ["Hỏi chỉ cần lên giọng: **있어요?** Trả lời: **네, 있어요** / **아니요, 없어요**."],
            examples: [
              { ko: "질문[[이 있어요]]?", vi: "Bạn có câu hỏi không?" },
              { ko: "아니요, [[없어요]].", vi: "Không, tôi không có." },
            ],
          },
        ],
        mistakes: [
          { wrong: "저는 시간가 없어요.", right: "저는 시간이 없어요.", why: "간 có phụ âm cuối nên dùng 이." },
          { wrong: "저는 돈이 안 있어요.", right: "저는 돈이 없어요.", why: "\"Không có\" là một từ riêng: 없어요, không nói 안 있어요." },
          { wrong: "우유이 있어요.", right: "우유가 있어요.", why: "유 không có phụ âm cuối nên dùng 가." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "저는 동생___ 있어요.", ["이", "가"], 0, "생 có phụ âm cuối → 이."),
          c("Chọn trợ từ đúng.", "오늘은 시간___ 없어요.", ["이", "가"], 0, "간 có phụ âm cuối → 이."),
          c("Chọn trợ từ đúng.", "집에 고양이___ 있어요.", ["이", "가"], 1, "고양이 kết thúc bằng 이, không có phụ âm cuối → 가."),
          c("Chọn trợ từ đúng.", "질문___ 있어요?", ["이", "가"], 0, "문 có phụ âm cuối → 이."),
          c("Chọn trợ từ đúng.", "냉장고에 우유___ 없어요.", ["이", "가"], 1, "유 không có phụ âm cuối → 가."),
          c("\"Tôi không có tiền\" là câu nào?", undefined, ["돈이 없어요.", "돈이 안 있어요.", "돈이 있어요."], 0, "Không có: 없어요."),
          c("없어요 đọc thế nào?", undefined, ["[업써요]", "[없어요]", "[어써요]"], 0, "ㅄ đứng trước nguyên âm: ㅂ giữ lại, ㅅ chuyển sang chữ sau và đọc căng: [업써요]."),
          c("Người ta hỏi 동생이 있어요? Bạn không có em. Trả lời thế nào?", undefined, ["아니요, 없어요.", "네, 없어요.", "아니요, 있어요."], 0, "아니요 = không; 없어요 = không có."),
          o("Hôm nay tôi không có thời gian.", ["오늘은", "시간이", "없어요."]),
          o("Nhà tôi có mèo.", ["집에", "고양이가", "있어요."]),
        ],
      },
      {
        id: "ayo-eoyo",
        title: "Đuôi -아요/어요: thì hiện tại lịch sự",
        summary: "Chia động từ, tính từ ở thì hiện tại theo cách lịch sự dùng hằng ngày.",
        sections: [
          {
            heading: "Quy tắc chia",
            body: [
              "Bỏ **다** để lấy gốc. Nguyên âm cuối của gốc là **ㅏ hoặc ㅗ** → thêm **아요**. Nguyên âm khác → thêm **어요**. Động từ **하다** → **해요**.",
              "Câu khẳng định và câu hỏi giống nhau, chỉ khác dấu câu và ngữ điệu.",
            ],
            table: {
              head: ["Từ điển", "Gốc", "Thêm", "Thì hiện tại"],
              rows: [
                ["좋다 (tốt)", "좋", "아요", "좋아요"],
                ["살다 (sống)", "살", "아요", "살아요"],
                ["먹다 (ăn)", "먹", "어요", "먹어요"],
                ["읽다 (đọc)", "읽", "어요", "읽어요"],
                ["공부하다 (học)", "공부하", "→", "공부해요"],
              ],
            },
            examples: [
              { ko: "저는 하노이에 [[살아요]].", vi: "Tôi sống ở Hà Nội." },
              { ko: "매일 한국어를 [[공부해요]].", vi: "Ngày nào tôi cũng học tiếng Hàn." },
            ],
          },
          {
            heading: "Gốc kết thúc bằng nguyên âm: rút gọn",
            body: ["Khi gốc không có phụ âm cuối, hai nguyên âm gộp lại thành một."],
            table: {
              head: ["Từ điển", "Gộp", "Thì hiện tại"],
              rows: [
                ["가다 (đi)", "가 + 아요", "가요"],
                ["오다 (đến)", "오 + 아요", "와요"],
                ["보다 (xem)", "보 + 아요", "봐요"],
                ["마시다 (uống)", "마시 + 어요", "마셔요"],
                ["배우다 (học)", "배우 + 어요", "배워요"],
              ],
            },
            examples: [
              { ko: "주말에 영화를 [[봐요]].", vi: "Cuối tuần tôi xem phim." },
              { ko: "아침에 커피를 [[마셔요]].", vi: "Buổi sáng tôi uống cà phê." },
            ],
          },
        ],
        mistakes: [
          { wrong: "밥을 먹아요.", right: "밥을 먹어요.", why: "Nguyên âm của 먹 là ㅓ, không phải ㅏ/ㅗ, nên thêm 어요." },
          { wrong: "공부하요.", right: "공부해요.", why: "하다 luôn chia thành 해요." },
          { wrong: "커피를 마시어요.", right: "커피를 마셔요.", why: "Trong văn nói, 시 + 어 gộp thành 셔: 마셔요." },
        ],
        exercises: [
          c("먹다 chia thành?", undefined, ["먹어요", "먹아요", "먹해요"], 0, "Nguyên âm ㅓ → 어요."),
          c("살다 chia thành?", undefined, ["살아요", "살어요", "사요"], 0, "Nguyên âm ㅏ → 아요."),
          c("좋다 chia thành?", undefined, ["좋아요", "좋어요", "좋해요"], 0, "Nguyên âm ㅗ → 아요."),
          c("가다 chia thành?", undefined, ["가요", "가아요", "가어요"], 0, "가 + 아요 gộp thành 가요."),
          c("오다 chia thành?", undefined, ["와요", "오어요", "오요"], 0, "오 + 아요 gộp thành 와요."),
          c("마시다 chia thành?", undefined, ["마셔요", "마시아요", "마시요"], 0, "시 + 어요 gộp thành 셔요."),
          c("공부하다 chia thành?", undefined, ["공부해요", "공부하아요", "공부하요"], 0, "하다 → 해요."),
          c("배우다 chia thành?", undefined, ["배워요", "배우아요", "배우요"], 0, "우 + 어요 gộp thành 워요."),
          c("Chọn dạng đúng.", "저는 매일 운동___.", ["해요", "하요", "하아요"], 0, "운동하다 → 운동해요."),
          o("Tôi uống cà phê.", ["저는", "커피를", "마셔요."]),
        ],
      },
      {
        id: "object-eul-reul",
        title: "을/를: tân ngữ và trật tự câu",
        summary: "Đánh dấu tân ngữ và đặt động từ ở cuối câu: Tôi + cơm + ăn.",
        sections: [
          {
            heading: "N + 을/를 + động từ",
            body: [
              "**을/를** đứng sau thứ chịu tác động của hành động. Có phụ âm cuối → **을**, không có → **를**.",
              "Trật tự câu tiếng Hàn: **Chủ ngữ + Tân ngữ + Động từ**. Động từ luôn ở **cuối câu**, ngược với tiếng Việt.",
            ],
            examples: [
              { ko: "저는 [[밥을]] 먹어요.", vi: "Tôi ăn cơm." },
              { ko: "친구가 [[책을]] 읽어요.", vi: "Bạn tôi đọc sách." },
              { ko: "주말에 [[영화를]] 봐요.", vi: "Cuối tuần tôi xem phim." },
            ],
          },
          {
            heading: "Trong văn nói",
            body: ["Khi nói nhanh, người Hàn hay **bỏ 을/를**: 커피 마셔요? (Uống cà phê không?). Khi học và khi viết, nên giữ trợ từ."],
            examples: [{ ko: "[[커피]] 마셔요?", vi: "Uống cà phê không?" }],
          },
        ],
        mistakes: [
          { wrong: "저는 먹어요 밥을.", right: "저는 밥을 먹어요.", why: "Động từ đứng cuối câu." },
          { wrong: "물를 마셔요.", right: "물을 마셔요.", why: "물 có phụ âm cuối ㄹ nên dùng 을." },
          { wrong: "사과을 먹어요.", right: "사과를 먹어요.", why: "과 không có phụ âm cuối nên dùng 를." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "저는 사과___ 먹어요.", ["을", "를"], 1, "과 không có phụ âm cuối → 를."),
          c("Chọn trợ từ đúng.", "친구가 책___ 읽어요.", ["을", "를"], 0, "책 có phụ âm cuối → 을."),
          c("Chọn trợ từ đúng.", "아침에 커피___ 마셔요.", ["을", "를"], 1, "피 không có phụ âm cuối → 를."),
          c("Chọn trợ từ đúng.", "한국어___ 공부해요.", ["을", "를"], 1, "어 không có phụ âm cuối → 를."),
          c("Chọn trợ từ đúng.", "물___ 마셔요.", ["을", "를"], 0, "물 có phụ âm cuối → 을."),
          c("Chọn trợ từ đúng.", "음악___ 들어요.", ["을", "를"], 0, "악 có phụ âm cuối → 을."),
          c("Câu nào đúng trật tự?", undefined, ["저는 빵을 먹어요.", "저는 먹어요 빵을.", "먹어요 저는 빵을."], 0, "Động từ 먹어요 đứng cuối câu."),
          o("Tôi xem phim.", ["저는", "영화를", "봐요."]),
          o("Bạn tôi học tiếng Hàn.", ["제 친구는", "한국어를", "공부해요."]),
          o("Mẹ tôi uống trà.", ["엄마는", "차를", "마셔요."]),
        ],
      },
      {
        id: "place-e",
        title: "에: đi đến đâu, ở đâu",
        summary: "Nơi đến với 가요/와요, nơi ở với 있어요, và các từ chỉ vị trí.",
        sections: [
          {
            heading: "N + 에 가요 / 와요: đi đến, đến",
            body: ["**에** đánh dấu **nơi đến** với các động từ di chuyển: 가다 (đi), 오다 (đến), 다니다 (đi lại thường xuyên)."],
            examples: [
              { ko: "내일 [[학교에]] 가요.", vi: "Ngày mai tôi đến trường." },
              { ko: "친구가 [[집에]] 와요.", vi: "Bạn tôi đến nhà." },
            ],
          },
          {
            heading: "N + 에 있어요: ở đâu",
            body: ["**에** cũng chỉ **nơi một thứ đang ở** với 있어요/없어요. Ghép với từ chỉ vị trí: 위 (trên), 아래 (dưới), 안 (trong), 앞 (trước), 뒤 (sau), 옆 (bên cạnh)."],
            table: {
              head: ["Từ", "Nghĩa", "Ví dụ"],
              rows: [
                ["위", "trên", "책상 위에"],
                ["안", "trong", "가방 안에"],
                ["앞", "trước", "학교 앞에"],
                ["옆", "bên cạnh", "은행 옆에"],
              ],
            },
            examples: [
              { ko: "화장실이 [[어디에]] 있어요?", vi: "Nhà vệ sinh ở đâu ạ?" },
              { ko: "핸드폰이 [[가방 안에]] 있어요.", vi: "Điện thoại ở trong túi." },
            ],
          },
        ],
        mistakes: [
          { wrong: "학교를 가요.", right: "학교에 가요.", why: "Nơi đến dùng 에." },
          { wrong: "책이 책상 위 있어요.", right: "책이 책상 위에 있어요.", why: "Từ chỉ vị trí cần 에 phía sau." },
          { wrong: "엄마는 집에서 있어요.", right: "엄마는 집에 있어요.", why: "있어요 (ở) đi với 에, không đi với 에서." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "내일 학교___ 가요.", ["에", "를", "가"], 0, "Nơi đến với 가요: 에."),
          c("Chọn từ đúng (\"trên\").", "고양이가 책상 ___에 있어요.", ["위", "아래", "안"], 0, "위 = trên."),
          c("Chọn trợ từ đúng.", "은행이 어디___ 있어요?", ["에", "를", "은"], 0, "Ở đâu với 있어요: 어디에."),
          c("\"Mẹ tôi ở nhà\" là câu nào?", undefined, ["엄마는 집에 있어요.", "엄마는 집을 있어요.", "엄마는 집에서 있어요."], 0, "Nơi ở với 있어요: 에."),
          c("옆 nghĩa là gì?", undefined, ["bên cạnh", "phía trước", "phía sau"], 0, "옆 = bên cạnh; 앞 = phía trước; 뒤 = phía sau."),
          c("Chọn trợ từ đúng.", "주말에 친구가 우리 집___ 와요.", ["에", "을", "이"], 0, "Nơi đến với 와요: 에."),
          o("Tôi đi Hàn Quốc.", ["저는", "한국에", "가요."]),
          o("Điện thoại ở trong túi.", ["핸드폰이", "가방 안에", "있어요."]),
          o("Ngân hàng ở bên cạnh trường học.", ["은행이", "학교 옆에", "있어요."]),
        ],
      },
      {
        id: "place-eseo",
        title: "에서: làm gì ở đâu",
        summary: "Phân biệt 에 (nơi đến, nơi ở) với 에서 (nơi diễn ra hành động).",
        sections: [
          {
            heading: "N + 에서 + hành động",
            body: [
              "**에서** chỉ **nơi một hành động diễn ra**: học ở thư viện, ăn ở nhà hàng, làm việc ở công ty.",
              "Mẹo: có **làm gì** ở đó → **에서**. Chỉ **ở** đó hoặc **đi đến** đó → **에**.",
            ],
            table: {
              head: ["에", "에서"],
              rows: [
                ["집에 있어요 (ở nhà)", "집에서 쉬어요 (nghỉ ở nhà)"],
                ["학교에 가요 (đi đến trường)", "학교에서 공부해요 (học ở trường)"],
              ],
            },
            examples: [
              { ko: "[[도서관에서]] 공부해요.", vi: "Tôi học ở thư viện." },
              { ko: "[[식당에서]] 점심을 먹어요.", vi: "Tôi ăn trưa ở nhà hàng." },
              { ko: "[[회사에서]] 일해요.", vi: "Tôi làm việc ở công ty." },
            ],
          },
        ],
        mistakes: [
          { wrong: "도서관에 공부해요.", right: "도서관에서 공부해요.", why: "Học là một hành động diễn ra ở đó: 에서." },
          { wrong: "부산에서 가요.", right: "부산에 가요.", why: "Đi đến Busan là nơi đến: 에. (부산에서 가요 nghĩa là đi từ Busan.)" },
          { wrong: "방에서 컴퓨터가 있어요.", right: "방에 컴퓨터가 있어요.", why: "있어요 (ở, có) đi với 에." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "도서관___ 책을 읽어요.", ["에", "에서"], 1, "Đọc sách là hành động: 에서."),
          c("Chọn trợ từ đúng.", "주말에 부산___ 가요.", ["에", "에서"], 0, "Nơi đến: 에."),
          c("Chọn trợ từ đúng.", "카페___ 친구를 만나요.", ["에", "에서"], 1, "Gặp bạn là hành động: 에서."),
          c("Chọn trợ từ đúng.", "제 방___ 컴퓨터가 있어요.", ["에", "에서"], 0, "있어요: 에."),
          c("Chọn trợ từ đúng.", "공원___ 산책해요.", ["에", "에서"], 1, "Đi dạo là hành động: 에서."),
          c("Chọn trợ từ đúng.", "지금 집___ 있어요.", ["에", "에서"], 0, "있어요: 에."),
          c("Chọn trợ từ đúng.", "회사___ 일해요.", ["에", "에서"], 1, "Làm việc là hành động: 에서."),
          o("Tôi ăn cơm ở nhà hàng.", ["저는", "식당에서", "밥을", "먹어요."]),
          o("Tôi học tiếng Hàn ở trường.", ["저는", "학교에서", "한국어를", "배워요."]),
        ],
      },
    ],
  },
  {
    id: "time",
    title: "Thời gian, con số và phủ định",
    lessons: [
      {
        id: "past",
        title: "Thì quá khứ -았어요/었어요",
        summary: "Kể việc đã xảy ra: đã đi, đã ăn, đã là.",
        sections: [
          {
            heading: "Quy tắc giống thì hiện tại",
            body: [
              "Nguyên âm cuối của gốc là **ㅏ hoặc ㅗ** → **았어요**. Nguyên âm khác → **었어요**. **하다** → **했어요**.",
              "Gốc không có phụ âm cuối thì gộp nguyên âm như thì hiện tại: 가다 → **갔어요**, 오다 → **왔어요**, 마시다 → **마셨어요**.",
            ],
            table: {
              head: ["Từ điển", "Hiện tại", "Quá khứ"],
              rows: [
                ["먹다", "먹어요", "먹었어요"],
                ["가다", "가요", "갔어요"],
                ["보다", "봐요", "봤어요"],
                ["만나다", "만나요", "만났어요"],
                ["공부하다", "공부해요", "공부했어요"],
              ],
            },
            examples: [
              { ko: "어제 친구를 [[만났어요]].", vi: "Hôm qua tôi đã gặp bạn." },
              { ko: "아침을 [[먹었어요]]?", vi: "Bạn ăn sáng chưa?" },
            ],
          },
          {
            heading: "Danh từ: 이었어요/였어요",
            body: ["\"Đã là\": có phụ âm cuối → **이었어요**, không có → **였어요**."],
            examples: [
              { ko: "저는 작년에 [[학생이었어요]].", vi: "Năm ngoái tôi là học sinh." },
              { ko: "그 사람은 [[의사였어요]].", vi: "Người đó từng là bác sĩ." },
            ],
          },
        ],
        mistakes: [
          { wrong: "어제 영화를 봐요.", right: "어제 영화를 봤어요.", why: "어제 (hôm qua) là quá khứ: 봤어요." },
          { wrong: "밥을 먹았어요.", right: "밥을 먹었어요.", why: "Nguyên âm ㅓ → 었어요." },
          { wrong: "공부하았어요.", right: "공부했어요.", why: "하다 → 했어요." },
        ],
        exercises: [
          c("먹다 ở thì quá khứ?", undefined, ["먹었어요", "먹았어요", "먹했어요"], 0, "Nguyên âm ㅓ → 었어요."),
          c("가다 ở thì quá khứ?", undefined, ["갔어요", "가았어요", "가었어요"], 0, "가 + 았어요 gộp thành 갔어요."),
          c("보다 ở thì quá khứ?", undefined, ["봤어요", "보었어요", "봐었어요"], 0, "보 + 았어요 gộp thành 봤어요."),
          c("공부하다 ở thì quá khứ?", undefined, ["공부했어요", "공부하았어요", "공부하었어요"], 0, "하다 → 했어요."),
          c("만나다 ở thì quá khứ?", undefined, ["만났어요", "만나었어요", "만낫어요"], 0, "나 + 았어요 gộp thành 났어요."),
          c("Chọn dạng đúng.", "어제 친구를 ___.", ["만났어요", "만나요", "만날 거예요"], 0, "어제 (hôm qua) → quá khứ."),
          c("Chọn đuôi đúng.", "저는 작년에 학생___.", ["이었어요", "였어요"], 0, "생 có phụ âm cuối → 이었어요."),
          c("Chọn đuôi đúng.", "그 사람은 의사___.", ["이었어요", "였어요"], 1, "사 không có phụ âm cuối → 였어요."),
          o("Hôm qua tôi đã xem phim.", ["어제", "영화를", "봤어요."]),
          o("Cuối tuần trước tôi đã đi Busan.", ["지난 주말에", "부산에", "갔어요."]),
        ],
      },
      {
        id: "negation",
        title: "Phủ định 안 và -지 않아요",
        summary: "Nói \"không\" với động từ và tính từ.",
        sections: [
          {
            heading: "안 + động từ/tính từ",
            body: [
              "Đặt **안** ngay trước động từ hoặc tính từ: 안 가요 (không đi), 안 먹어요 (không ăn), 안 비싸요 (không đắt).",
              "Với động từ dạng **danh từ + 하다**, đặt 안 **trước 하다**: 공부 **안** 해요, không nói 안 공부해요.",
            ],
            examples: [
              { ko: "저는 고기를 [[안 먹어요]].", vi: "Tôi không ăn thịt." },
              { ko: "오늘은 [[운동 안 해요]].", vi: "Hôm nay tôi không tập thể dục." },
            ],
          },
          {
            heading: "-지 않아요",
            body: [
              "Cách thứ hai: **gốc + 지 않아요**: 가지 않아요, 먹지 않아요. Nghĩa giống 안 nhưng hơi trang trọng hơn, gặp nhiều trong văn viết.",
              "Với danh từ, \"không phải là\" vẫn dùng **이/가 아니에요**; \"không có\" dùng **없어요**.",
            ],
            examples: [{ ko: "이 가방은 [[비싸지 않아요]].", vi: "Cái túi này không đắt." }],
          },
        ],
        mistakes: [
          { wrong: "안 공부해요.", right: "공부 안 해요.", why: "Với N + 하다, 안 đứng trước 하다." },
          { wrong: "비싸지 안아요.", right: "비싸지 않아요.", why: "Viết là 않아요 (có ㅎ), dù đọc giống [아나요]." },
          { wrong: "저는 의사 안 이에요.", right: "저는 의사가 아니에요.", why: "\"Không phải là\" với danh từ: 이/가 아니에요." },
        ],
        exercises: [
          c("\"Tôi không ăn thịt\" là câu nào?", undefined, ["저는 고기를 안 먹어요.", "저는 고기를 먹어요 안.", "저는 안 고기를 먹어요."], 0, "안 đứng ngay trước động từ."),
          c("\"Không học\" (공부하다) nói thế nào?", undefined, ["공부 안 해요", "안 공부해요", "공부해요 안"], 0, "N + 하다: 안 đứng trước 하다."),
          c("Dạng -지 않아요 của 비싸다?", undefined, ["비싸지 않아요", "비싸지 안아요", "비싸 않아요"], 0, "Gốc + 지 않아요, viết 않 có ㅎ."),
          c("\"Tôi không phải là bác sĩ\" là câu nào?", undefined, ["저는 의사가 아니에요.", "저는 의사 안 이에요.", "저는 의사가 없어요."], 0, "Danh từ: 이/가 아니에요."),
          c("Chọn dạng đúng (không đi làm).", "오늘은 회사에 ___.", ["안 가요", "가요 안", "안 가지 않아요"], 0, "안 + động từ."),
          c("Chọn dạng đúng (không đọc).", "저는 신문을 ___.", ["읽지 않아요", "읽지 안아요", "안 읽지 않아요"], 0, "Gốc 읽 + 지 않아요."),
          c("\"Tôi không có xe\" là câu nào?", undefined, ["저는 차가 없어요.", "저는 차가 안 있어요.", "저는 차가 아니에요."], 0, "Không có: 없어요."),
          o("Tôi không uống cà phê.", ["저는", "커피를", "안 마셔요."]),
          o("Hôm nay trời không lạnh.", ["오늘은", "춥지 않아요."]),
        ],
      },
      {
        id: "numbers",
        title: "Hai hệ số đếm",
        summary: "Số Hán Hàn (일, 이, 삼) và số thuần Hàn (하나, 둘, 셋): dùng cái nào khi nào.",
        sections: [
          {
            heading: "Số Hán Hàn: 일, 이, 삼…",
            body: [
              "**일 이 삼 사 오 육 칠 팔 구 십** (1–10), 백 (100), 천 (1.000), 만 (10.000). Đọc gần giống Hán Việt: 삼 – tam, 십 – thập.",
              "Dùng cho: **tiền** (원), **phút** (분), **ngày tháng**, **số tầng** (층), số điện thoại. Lưu ý: tháng 6 là **유월**, tháng 10 là **시월**.",
            ],
            examples: [
              { ko: "[[오천 원]]이에요.", vi: "5.000 won." },
              { ko: "[[삼 층]]에 있어요.", vi: "Ở tầng 3." },
              { ko: "생일은 [[유월]] 십오 일이에요.", vi: "Sinh nhật tôi là ngày 15 tháng 6." },
            ],
          },
          {
            heading: "Số thuần Hàn: 하나, 둘, 셋…",
            body: [
              "**하나 둘 셋 넷 다섯 여섯 일곱 여덟 아홉 열** (1–10), 스물 (20). Đứng trước đơn vị đếm thì 하나 → **한**, 둘 → **두**, 셋 → **세**, 넷 → **네**, 스물 → **스무**.",
              "Dùng cho: **đếm đồ vật, người** (개, 명, 마리, 잔, 권), **tuổi** (살), **giờ** (시).",
            ],
            table: {
              head: ["Cần nói", "Đúng", "Hệ số"],
              rows: [
                ["3 giờ 30 phút", "세 시 삼십 분", "giờ: thuần Hàn; phút: Hán Hàn"],
                ["2 người", "두 명", "thuần Hàn"],
                ["20 tuổi", "스무 살", "thuần Hàn"],
                ["1 quả táo", "사과 한 개", "thuần Hàn"],
              ],
            },
            examples: [
              { ko: "학생이 [[두 명]] 있어요.", vi: "Có hai học sinh." },
              { ko: "지금 [[세 시 삼십 분]]이에요.", vi: "Bây giờ là 3 giờ 30 phút." },
            ],
          },
        ],
        mistakes: [
          { wrong: "삼 시", right: "세 시", why: "Giờ dùng số thuần Hàn." },
          { wrong: "이 명", right: "두 명", why: "Đếm người dùng số thuần Hàn: 두 명." },
          { wrong: "육월", right: "유월", why: "Tháng 6 viết và đọc là 유월." },
        ],
        exercises: [
          c("\"3 giờ\" nói thế nào?", undefined, ["세 시", "삼 시", "셋 시"], 0, "Giờ: số thuần Hàn, 셋 → 세."),
          c("\"30 phút\" nói thế nào?", undefined, ["삼십 분", "서른 분", "세 분"], 0, "Phút: số Hán Hàn."),
          c("\"2 người\" nói thế nào?", undefined, ["두 명", "이 명", "둘 명"], 0, "Đếm người: số thuần Hàn, 둘 → 두."),
          c("\"20 tuổi\" nói thế nào?", undefined, ["스무 살", "이십 살", "스물 살"], 0, "Tuổi: số thuần Hàn, 스물 → 스무 trước đơn vị."),
          c("\"5.000 won\" nói thế nào?", undefined, ["오천 원", "다섯천 원", "오만 원"], 0, "Tiền: số Hán Hàn; 천 = nghìn."),
          c("\"Tháng 6\" là?", undefined, ["유월", "육월", "여섯월"], 0, "Tháng 6 là 유월."),
          c("\"1 quả táo\" nói thế nào?", undefined, ["사과 한 개", "사과 일 개", "사과 하나 개"], 0, "Đếm đồ vật: 한 개."),
          c("\"Tầng 3\" nói thế nào?", undefined, ["삼 층", "세 층", "셋 층"], 0, "Tầng: số Hán Hàn."),
          c("\"4 con mèo\" nói thế nào?", undefined, ["고양이 네 마리", "고양이 사 마리", "고양이 넷 마리"], 0, "Đếm con vật: 마리 với số thuần Hàn, 넷 → 네."),
          o("Tôi 25 tuổi.", ["저는", "스물다섯 살이에요."]),
        ],
      },
      {
        id: "time-e",
        title: "Thời gian + 에, ngày trong tuần",
        summary: "Nói lúc mấy giờ, thứ mấy, buổi nào, và khi nào không dùng 에.",
        sections: [
          {
            heading: "Thời gian + 에",
            body: [
              "**에** đứng sau mốc thời gian: **세 시에** (lúc 3 giờ), **월요일에** (vào thứ Hai), **아침에** (buổi sáng), **주말에** (cuối tuần).",
              "**Không dùng 에** sau 오늘 (hôm nay), 내일 (ngày mai), 어제 (hôm qua), 지금 (bây giờ).",
            ],
            examples: [
              { ko: "[[월요일에]] 학교에 가요.", vi: "Thứ Hai tôi đi học." },
              { ko: "[[아침 일곱 시에]] 일어나요.", vi: "Tôi dậy lúc 7 giờ sáng." },
              { ko: "[[내일]] 만나요.", vi: "Mai gặp nhé." },
            ],
          },
          {
            heading: "Các ngày trong tuần",
            body: ["월요일 (thứ Hai), 화요일 (thứ Ba), 수요일 (thứ Tư), 목요일 (thứ Năm), 금요일 (thứ Sáu), 토요일 (thứ Bảy), 일요일 (Chủ nhật)."],
            examples: [{ ko: "[[토요일에]] 뭐 해요?", vi: "Thứ Bảy bạn làm gì?" }],
          },
        ],
        mistakes: [
          { wrong: "내일에 만나요.", right: "내일 만나요.", why: "내일, 오늘, 어제, 지금 không đi với 에." },
          { wrong: "월요일 학교에 가요.", right: "월요일에 학교에 가요.", why: "Ngày trong tuần cần 에 (trong văn nói đôi khi lược, nhưng nên giữ)." },
          { wrong: "세 시에서 만나요.", right: "세 시에 만나요.", why: "Mốc thời gian dùng 에, không dùng 에서." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "월요일___ 학교에 가요.", ["에", "에서", "를"], 0, "Ngày trong tuần + 에."),
          c("Câu nào đúng?", undefined, ["내일 만나요.", "내일에 만나요.", "내일에서 만나요."], 0, "내일 không đi với 에."),
          c("Chọn trợ từ đúng.", "몇 시___ 일어나요?", ["에", "에서", "가"], 0, "Giờ + 에."),
          c("Câu nào đúng?", undefined, ["오늘 바빠요.", "오늘에 바빠요.", "오늘을 바빠요."], 0, "오늘 không đi với 에."),
          c("금요일 là thứ mấy?", undefined, ["thứ Sáu", "thứ Năm", "thứ Bảy"], 0, "금요일 = thứ Sáu."),
          c("일요일 là ngày nào?", undefined, ["Chủ nhật", "thứ Hai", "thứ Bảy"], 0, "일요일 = Chủ nhật."),
          c("Chọn trợ từ đúng.", "주말___ 영화를 봐요.", ["에", "에서", "을"], 0, "주말에 = vào cuối tuần."),
          o("Tôi dậy lúc 7 giờ sáng.", ["저는", "아침 일곱 시에", "일어나요."]),
          o("Thứ Bảy tôi gặp bạn.", ["토요일에", "친구를", "만나요."]),
        ],
      },
    ],
  },
  {
    id: "wants",
    title: "Muốn, có thể, mời",
    lessons: [
      {
        id: "go-sipeoyo",
        title: "-고 싶어요: muốn",
        summary: "Nói điều mình muốn làm, và câu \"nhớ\" quen thuộc 보고 싶어요.",
        sections: [
          {
            heading: "Gốc động từ + 고 싶어요",
            body: [
              "Bỏ **다**, thêm **고 싶어요**: 가고 싶어요 (muốn đi), 먹고 싶어요 (muốn ăn). Không cần chia gốc theo ㅏ/ㅓ.",
              "**보고 싶어요** nghĩa đen là \"muốn gặp\", thường dùng để nói **\"nhớ ai\"**.",
            ],
            examples: [
              { ko: "한국에 [[가고 싶어요]].", vi: "Tôi muốn đi Hàn Quốc." },
              { ko: "뭐 [[먹고 싶어요]]?", vi: "Bạn muốn ăn gì?" },
              { ko: "엄마가 [[보고 싶어요]].", vi: "Con nhớ mẹ." },
            ],
          },
          {
            heading: "Không muốn",
            body: ["**안 + V고 싶어요** hoặc **V고 싶지 않아요**. Khi nói về người khác (anh ấy muốn…), người Hàn dùng **-고 싶어해요**."],
            examples: [{ ko: "오늘은 [[나가고 싶지 않아요]].", vi: "Hôm nay tôi không muốn ra ngoài." }],
          },
        ],
        mistakes: [
          { wrong: "한국에 가요 싶어요.", right: "한국에 가고 싶어요.", why: "Gốc + 고 싶어요, không chia 가요 trước." },
          { wrong: "물을 마셔고 싶어요.", right: "물을 마시고 싶어요.", why: "Dùng gốc nguyên dạng: 마시 + 고 싶어요." },
          { wrong: "제 친구는 한국에 가고 싶어요.", right: "제 친구는 한국에 가고 싶어해요.", why: "Nói về mong muốn của người khác: -고 싶어해요." },
        ],
        exercises: [
          c("\"Tôi muốn đi Hàn Quốc\" là câu nào?", undefined, ["한국에 가고 싶어요.", "한국에 가요 싶어요.", "한국에 가서 싶어요."], 0, "Gốc 가 + 고 싶어요."),
          c("\"Tôi muốn uống nước\" là câu nào?", undefined, ["물을 마시고 싶어요.", "물을 마셔고 싶어요.", "물을 마시 싶어요."], 0, "Gốc 마시 + 고 싶어요."),
          c("\"Con nhớ mẹ\" là câu nào?", undefined, ["엄마가 보고 싶어요.", "엄마를 봐요.", "엄마가 있어요."], 0, "보고 싶어요 = nhớ."),
          c("Chọn dạng đúng.", "뭐 ___ 싶어요?", ["먹고", "먹어", "먹었고"], 0, "Gốc + 고 싶어요."),
          c("\"Bạn tôi muốn học tiếng Hàn\" là câu nào?", undefined, ["제 친구는 한국어를 배우고 싶어해요.", "제 친구는 한국어를 배우고 싶어요.", "제 친구는 한국어를 배워 싶어해요."], 0, "Người khác muốn: -고 싶어해요."),
          c("\"Tôi không muốn ra ngoài\" là câu nào?", undefined, ["나가고 싶지 않아요.", "나가고 안 싶어요.", "안 나가요 싶어요."], 0, "V고 싶지 않아요 (hoặc 안 나가고 싶어요)."),
          o("Tôi muốn học tiếng Hàn.", ["저는", "한국어를", "배우고 싶어요."]),
          o("Cuối tuần tôi muốn xem phim.", ["주말에", "영화를", "보고 싶어요."]),
          o("Tôi muốn ăn kimchi.", ["저는", "김치를", "먹고 싶어요."]),
        ],
      },
      {
        id: "can",
        title: "-(으)ㄹ 수 있어요: có thể",
        summary: "Nói mình làm được hay không làm được việc gì.",
        sections: [
          {
            heading: "Gốc + (으)ㄹ 수 있어요 / 없어요",
            body: [
              "Gốc **không có phụ âm cuối** → **ㄹ 수 있어요**: 가다 → 갈 수 있어요. Gốc **có phụ âm cuối** → **을 수 있어요**: 먹다 → 먹을 수 있어요.",
              "Gốc kết thúc bằng **ㄹ** → chỉ thêm **수 있어요**: 만들다 → 만들 수 있어요.",
              "Không làm được: **-(으)ㄹ 수 없어요**, hoặc **못 + động từ** (văn nói): 못 가요.",
            ],
            table: {
              head: ["Từ điển", "Có thể", "Không thể"],
              rows: [
                ["가다", "갈 수 있어요", "갈 수 없어요 / 못 가요"],
                ["먹다", "먹을 수 있어요", "먹을 수 없어요 / 못 먹어요"],
                ["만들다", "만들 수 있어요", "만들 수 없어요"],
              ],
            },
            examples: [
              { ko: "저는 한국어를 조금 [[할 수 있어요]].", vi: "Tôi nói được một chút tiếng Hàn." },
              { ko: "매운 음식을 [[먹을 수 있어요]]?", vi: "Bạn ăn được đồ cay không?" },
              { ko: "내일은 [[못 가요]].", vi: "Ngày mai tôi không đi được." },
            ],
          },
        ],
        mistakes: [
          { wrong: "먹 수 있어요.", right: "먹을 수 있어요.", why: "먹 có phụ âm cuối nên thêm 을." },
          { wrong: "만들을 수 있어요.", right: "만들 수 있어요.", why: "Gốc kết thúc bằng ㄹ: chỉ thêm 수 있어요." },
          { wrong: "수영하을 수 없어요.", right: "수영할 수 없어요.", why: "하 không có phụ âm cuối: 할 수." },
        ],
        exercises: [
          c("\"Có thể đi\" (가다) là?", undefined, ["갈 수 있어요", "가을 수 있어요", "가 수 있어요"], 0, "Không có phụ âm cuối: ㄹ 수 있어요."),
          c("\"Có thể ăn\" (먹다) là?", undefined, ["먹을 수 있어요", "먹 수 있어요", "멀 수 있어요"], 0, "Có phụ âm cuối: 을 수 있어요."),
          c("\"Có thể làm (món ăn)\" (만들다) là?", undefined, ["만들 수 있어요", "만들을 수 있어요", "만드을 수 있어요"], 0, "Gốc kết thúc bằng ㄹ: 수 있어요."),
          c("\"Có thể đọc\" (읽다) là?", undefined, ["읽을 수 있어요", "읽 수 있어요", "일 수 있어요"], 0, "Có phụ âm cuối: 을 수 있어요."),
          c("\"Tôi không bơi được\" là câu nào?", undefined, ["수영할 수 없어요.", "수영할 수 있어요.", "수영하을 수 없어요."], 0, "Không thể: ㄹ 수 없어요."),
          c("못 가요 nghĩa là gì?", undefined, ["Không đi được.", "Không muốn đi.", "Không đi."], 0, "못 = không thể; 안 = không (chủ ý)."),
          c("Chọn dạng đúng.", "내일 만날 수 ___?", ["있어요", "싶어요", "해요"], 0, "-(으)ㄹ 수 있어요? = có thể… không?"),
          o("Tôi nói được một chút tiếng Hàn.", ["저는", "한국어를", "조금", "할 수 있어요."]),
          o("Ngày mai tôi không đi được.", ["내일은", "못 가요."]),
        ],
      },
      {
        id: "seyo",
        title: "-(으)세요: mời, hãy (lịch sự)",
        summary: "Đề nghị lịch sự, câu chào tạm biệt và vài động từ kính ngữ thường gặp.",
        sections: [
          {
            heading: "Gốc + (으)세요",
            body: [
              "Gốc không có phụ âm cuối → **세요**: 가세요, 보세요. Có phụ âm cuối → **으세요**: 앉으세요, 읽으세요. Gốc kết thúc bằng **ㄹ** thì **bỏ ㄹ**: 만들다 → 만드세요.",
              "Dùng để **mời, đề nghị lịch sự** (hãy…), và để **hỏi lịch sự** về việc người khác làm: 어디 가세요? (Anh/chị đi đâu ạ?).",
            ],
            examples: [
              { ko: "여기 [[앉으세요]].", vi: "Mời anh ngồi đây." },
              { ko: "천천히 [[말해 주세요]].", vi: "Xin hãy nói chậm thôi.", note: "-아/어 주세요 = làm ơn… (cho tôi)." },
            ],
          },
          {
            heading: "Động từ kính ngữ riêng",
            body: ["Một số động từ có từ riêng: 먹다/마시다 → **드세요**, 있다 (ở) → **계세요**, 자다 → **주무세요**."],
            table: {
              head: ["Câu", "Khi nào"],
              rows: [
                ["안녕히 가세요", "Chào người **ra về** (mình ở lại)"],
                ["안녕히 계세요", "Chào người **ở lại** (mình ra về)"],
                ["맛있게 드세요", "Chúc ăn ngon (lịch sự)"],
                ["안녕히 주무세요", "Chúc ngủ ngon (lịch sự)"],
              ],
            },
            examples: [{ ko: "[[안녕히 계세요]].", vi: "Tôi về nhé, chào anh (người ở lại)." }],
          },
        ],
        mistakes: [
          { wrong: "앉세요.", right: "앉으세요.", why: "앉 có phụ âm cuối nên thêm 으세요." },
          { wrong: "만들으세요.", right: "만드세요.", why: "Gốc kết thúc bằng ㄹ: bỏ ㄹ rồi thêm 세요." },
          { wrong: "(Bạn ra về) 안녕히 가세요.", right: "안녕히 계세요.", why: "Người ra về nói 계세요 với người ở lại." },
        ],
        exercises: [
          c("\"Mời ngồi\" (앉다) là?", undefined, ["앉으세요", "앉세요", "앉아세요"], 0, "Có phụ âm cuối: 으세요."),
          c("\"Xin hãy xem\" (보다) là?", undefined, ["보세요", "보으세요", "봐세요"], 0, "Không có phụ âm cuối: 세요."),
          c("\"Xin hãy đọc\" (읽다) là?", undefined, ["읽으세요", "읽세요", "일세요"], 0, "Có phụ âm cuối: 으세요."),
          c("\"Xin hãy làm\" (만들다) là?", undefined, ["만드세요", "만들으세요", "만들세요"], 0, "Gốc kết thúc bằng ㄹ: bỏ ㄹ + 세요."),
          c("Khách ra về, bạn ở lại. Bạn chào khách thế nào?", undefined, ["안녕히 가세요.", "안녕히 계세요.", "안녕히 주무세요."], 0, "Chào người ra về: 가세요."),
          c("Bạn ra về, chủ nhà ở lại. Bạn chào thế nào?", undefined, ["안녕히 계세요.", "안녕히 가세요.", "맛있게 드세요."], 0, "Chào người ở lại: 계세요."),
          c("Chúc ăn ngon lịch sự là câu nào?", undefined, ["맛있게 드세요.", "맛있게 먹어세요.", "맛있게 마셔요."], 0, "먹다 kính ngữ: 드시다 → 드세요."),
          o("Mời anh ngồi đây.", ["여기", "앉으세요."]),
          o("Anh đi đâu ạ?", ["어디", "가세요?"]),
        ],
      },
      {
        id: "and-too",
        title: "하고, 와/과 và 도: và, với, cũng",
        summary: "Nối hai danh từ, nói \"cùng với ai\", và \"cũng\".",
        sections: [
          {
            heading: "N하고 N, N와/과 N: và",
            body: [
              "**하고** dùng nhiều trong văn nói, không phụ thuộc phụ âm cuối: 빵하고 우유.",
              "**와/과** dùng trong văn viết: không có phụ âm cuối → **와**, có → **과**: 우유와 빵, 빵과 우유.",
              "**N하고 같이** = cùng với N: 친구하고 같이 (cùng với bạn).",
            ],
            examples: [
              { ko: "[[빵하고 우유]]를 샀어요.", vi: "Tôi đã mua bánh mì và sữa." },
              { ko: "[[친구하고 같이]] 영화를 봐요.", vi: "Tôi xem phim cùng bạn." },
              { ko: "[[책과 공책]]이 있어요.", vi: "Có sách và vở." },
            ],
          },
          {
            heading: "N도: cũng",
            body: ["**도** = cũng. Nó **thay** cho 은/는, 이/가, 을/를, không đi kèm: 저**도** (tôi cũng), 커피**도** (cà phê cũng)."],
            examples: [
              { ko: "[[저도]] 학생이에요.", vi: "Tôi cũng là học sinh." },
              { ko: "[[커피도]] 마셔요.", vi: "Tôi cũng uống cà phê." },
            ],
          },
        ],
        mistakes: [
          { wrong: "저는도 학생이에요.", right: "저도 학생이에요.", why: "도 thay cho 는, không đi cùng." },
          { wrong: "책와 공책", right: "책과 공책", why: "책 có phụ âm cuối nên dùng 과." },
          { wrong: "커피도를 마셔요.", right: "커피도 마셔요.", why: "도 thay cho 를." },
        ],
        exercises: [
          c("Chọn trợ từ đúng.", "사과___ 바나나", ["와", "과"], 0, "사과 kết thúc bằng 과, không có phụ âm cuối → 와."),
          c("Chọn trợ từ đúng.", "책___ 공책", ["와", "과"], 1, "책 có phụ âm cuối → 과."),
          c("Chọn trợ từ đúng.", "빵___ 우유", ["와", "과"], 1, "빵 có phụ âm cuối → 과."),
          c("Chọn từ đúng.", "친구___ 같이 영화를 봐요.", ["하고", "를", "에"], 0, "Cùng với: N하고 같이."),
          c("\"Tôi cũng là học sinh\" là câu nào?", undefined, ["저도 학생이에요.", "저는도 학생이에요.", "저가도 학생이에요."], 0, "도 thay cho 는."),
          c("\"Tôi cũng thích cà phê\" là câu nào?", undefined, ["저도 커피를 좋아해요.", "저는도 커피를 좋아해요.", "저 커피도를 좋아해요."], 0, "도 thay cho 는."),
          c("커피도 마셔요 nghĩa là gì?", undefined, ["Tôi cũng uống cà phê.", "Tôi chỉ uống cà phê.", "Tôi không uống cà phê."], 0, "도 = cũng."),
          o("Tôi ăn bánh mì với sữa.", ["저는", "빵하고 우유를", "먹어요."]),
          o("Tôi đi Seoul cùng với bạn.", ["친구하고 같이", "서울에", "가요."]),
        ],
      },
    ],
  },
];

export const KO_GRAMMAR_LESSONS = KO_GRAMMAR_UNITS.flatMap((u) => u.lessons.map((l) => ({ ...l, unit: u.id })));
export const getKoGrammarLesson = (id: string) => KO_GRAMMAR_LESSONS.find((l) => l.id === id);
