// Korean grammar, Sơ cấp 2 (TOPIK 2), written for Vietnamese learners.
// Format and conventions: src/lib/ko/grammar.ts.

import type { KoGrammarUnit } from "@/lib/ko/grammar";
import { c, o } from "./helpers";

export const BEGINNER_2: KoGrammarUnit[] = [
  {
    id: "linking",
    title: "Nối câu",
    lessons: [
      {
        id: "go-and",
        title: "-고: và, rồi",
        summary: "Nối hai hành động hoặc hai tính chất: ăn cơm rồi đi học, rẻ mà ngon.",
        sections: [
          {
            heading: "Gốc + 고",
            body: [
              "Bỏ **다**, thêm **고** để nối hai vế: liệt kê (**và**) hoặc nói việc này **rồi** đến việc kia.",
              "Thì của câu đặt ở **vế cuối**. Kể hai việc nối tiếp trong quá khứ: 먹**고** 잤어요, không cần 먹었고.",
            ],
            examples: [
              { ko: "이 식당은 [[싸고]] 맛있어요.", vi: "Quán này rẻ mà ngon." },
              { ko: "저는 아침을 [[먹고]] 학교에 가요.", vi: "Tôi ăn sáng rồi đi học." },
              { ko: "어제 숙제를 [[하고]] 잤어요.", vi: "Hôm qua tôi làm bài tập rồi đi ngủ." },
            ],
          },
          {
            heading: "Danh từ: N(이)고",
            body: ["Với danh từ: có phụ âm cuối → **이고**, không có → **고**: 학생이고, 의사고."],
            examples: [{ ko: "제 형은 [[의사고]] 누나는 선생님이에요.", vi: "Anh tôi là bác sĩ, còn chị tôi là giáo viên." }],
          },
        ],
        mistakes: [
          { wrong: "이 식당은 싸요고 맛있어요.", right: "이 식당은 싸고 맛있어요.", why: "고 gắn vào gốc (싸), không gắn vào dạng đã chia 싸요." },
          { wrong: "어제 밥을 먹었고 잤어요.", right: "어제 밥을 먹고 잤어요.", why: "Kể việc nối tiếp: chỉ chia thì ở vế cuối." },
          { wrong: "저는 학생고 동생은 회사원이에요.", right: "저는 학생이고 동생은 회사원이에요.", why: "학생 có phụ âm cuối nên dùng 이고." },
        ],
        exercises: [
          c("Chọn dạng đúng (rẻ và ngon).", "이 식당은 ___ 맛있어요.", ["싸고", "싸요고", "쌌고"], 0, "Gốc 싸 + 고."),
          c("Chọn dạng đúng (ăn sáng rồi đi học).", "아침을 ___ 학교에 가요.", ["먹고", "먹어고", "먹어요고"], 0, "Gốc 먹 + 고."),
          c("Chọn dạng đúng (hôm qua làm bài tập rồi ngủ).", "어제 숙제를 ___ 잤어요.", ["하고", "했고요", "해고"], 0, "Thì quá khứ đặt ở vế cuối (잤어요)."),
          c("Chọn dạng đúng.", "제 동생은 학생___ 저는 회사원이에요.", ["이고", "고"], 0, "학생 có phụ âm cuối → 이고."),
          c("Chọn dạng đúng.", "이 사람은 가수___ 저 사람은 배우예요.", ["이고", "고"], 1, "가수 không có phụ âm cuối → 고."),
          c("\"Căn phòng này rộng và sáng\" là câu nào?", undefined, ["이 방은 넓고 밝아요.", "이 방은 넓어요고 밝아요.", "이 방은 넓고요 밝아요."], 0, "넓 + 고, rồi đến 밝아요."),
          c("-고 trong 밥을 먹고 학교에 가요 nghĩa là gì?", undefined, ["rồi", "vì", "nhưng"], 0, "Ăn cơm rồi đi học."),
          o("Tôi ăn sáng rồi đi làm.", ["저는", "아침을 먹고", "회사에 가요."]),
          o("Quán này rẻ mà ngon.", ["이 식당은", "싸고", "맛있어요."]),
        ],
      },
      {
        id: "jiman",
        title: "-지만: nhưng",
        summary: "Nối hai ý trái ngược: tiếng Hàn khó nhưng thú vị.",
        sections: [
          {
            heading: "Gốc + 지만",
            body: [
              "**지만** nối hai vế trái ngược, nghĩa là **\"nhưng\"**. Gắn vào gốc: 어렵다 → 어렵**지만**.",
              "Vế trước có thể ở quá khứ: 갔**지만**, 먹었**지만**. Danh từ: **이지만** (có phụ âm cuối) / **지만** (không có).",
            ],
            examples: [
              { ko: "한국어는 [[어렵지만]] 재미있어요.", vi: "Tiếng Hàn khó nhưng thú vị." },
              { ko: "어제 시장에 [[갔지만]] 아무것도 안 샀어요.", vi: "Hôm qua tôi đi chợ nhưng không mua gì." },
              { ko: "[[학생이지만]] 일도 해요.", vi: "Tôi là học sinh nhưng cũng đi làm." },
            ],
          },
        ],
        mistakes: [
          { wrong: "어려워지만 재미있어요.", right: "어렵지만 재미있어요.", why: "지만 gắn vào gốc 어렵, không vào dạng đã chia." },
          { wrong: "학생지만 일해요.", right: "학생이지만 일해요.", why: "학생 có phụ âm cuối nên dùng 이지만." },
          { wrong: "비싸요지만 좋아요.", right: "비싸지만 좋아요.", why: "Gắn vào gốc 비싸." },
        ],
        exercises: [
          c("Chọn dạng đúng (khó nhưng thú vị).", "한국어는 ___ 재미있어요.", ["어렵지만", "어려워지만", "어렵고"], 0, "Gốc 어렵 + 지만."),
          c("Chọn dạng đúng (đắt nhưng tốt).", "이 가방은 ___ 좋아요.", ["비싸지만", "비싸요지만", "비싸서"], 0, "Gốc 비싸 + 지만."),
          c("Chọn dạng đúng (đã đi nhưng không mua).", "시장에 ___ 아무것도 안 샀어요.", ["갔지만", "가지만요", "갔어지만"], 0, "Quá khứ 갔 + 지만."),
          c("Chọn dạng đúng.", "저는 학생___ 일도 해요.", ["이지만", "지만"], 0, "학생 có phụ âm cuối → 이지만."),
          c("Chọn dạng đúng.", "제 친구는 의사___ 요리를 잘해요.", ["이지만", "지만"], 1, "의사 không có phụ âm cuối → 지만."),
          c("Câu nào có nghĩa \"Nhà nhỏ nhưng sạch\"?", undefined, ["집이 작지만 깨끗해요.", "집이 작고 깨끗해요.", "집이 작아서 깨끗해요."], 0, "지만 = nhưng; 고 = và; 아서 = vì."),
          c("Chọn vế sau hợp nghĩa.", "날씨가 춥지만 ___", ["기분이 좋아요.", "추워요.", "눈이 와요."], 0, "지만 nối hai ý trái ngược: lạnh nhưng vui."),
          o("Tiếng Hàn khó nhưng thú vị.", ["한국어는", "어렵지만", "재미있어요."]),
          o("Tôi thích cà phê nhưng không uống buổi tối.", ["커피를 좋아하지만", "밤에는", "안 마셔요."]),
        ],
      },
      {
        id: "aseo",
        title: "-아서/어서: vì, rồi",
        summary: "Nói lý do, và nối hai hành động gắn liền nhau.",
        sections: [
          {
            heading: "Lý do: vì… nên…",
            body: [
              "Gốc có nguyên âm **ㅏ/ㅗ** → **아서**, khác → **어서**, **하다** → **해서**: 많아서, 늦어서, 피곤해서.",
              "**Không** đặt thì quá khứ trước 아서/어서: 어제 늦게 **자서** 피곤해요 (không nói 잤어서).",
              "Gốc có **ㅡ** thường rơi ㅡ: 바쁘다 → **바빠서**, 아프다 → **아파서**.",
            ],
            examples: [
              { ko: "배가 [[아파서]] 병원에 가요.", vi: "Tôi đau bụng nên đi bệnh viện." },
              { ko: "[[늦어서]] 죄송합니다.", vi: "Xin lỗi vì tôi đến muộn." },
              { ko: "오늘은 [[바빠서]] 못 만나요.", vi: "Hôm nay bận nên không gặp được." },
            ],
          },
          {
            heading: "Hai hành động gắn liền",
            body: ["**아서/어서** còn nối hai việc **liên quan chặt**: gặp bạn **rồi (cùng bạn)** xem phim; đi đến trường **rồi (ở đó)** học."],
            examples: [{ ko: "친구를 [[만나서]] 영화를 봤어요.", vi: "Tôi gặp bạn rồi cùng xem phim." }],
          },
        ],
        mistakes: [
          { wrong: "어제 늦게 잤어서 피곤해요.", right: "어제 늦게 자서 피곤해요.", why: "Không chia quá khứ trước 아서/어서." },
          { wrong: "비가 와서 우산을 가져가세요.", right: "비가 오니까 우산을 가져가세요.", why: "Vế sau là lời khuyên, đề nghị: dùng -(으)니까, không dùng 아서/어서." },
          { wrong: "바쁘어서 못 가요.", right: "바빠서 못 가요.", why: "바쁘다: ㅡ rơi, thành 바빠서." },
        ],
        exercises: [
          c("Chọn dạng đúng (vì đến muộn).", "___ 죄송합니다.", ["늦어서", "늦아서", "늦었어서"], 0, "늦 có nguyên âm ㅡ (không phải ㅏ/ㅗ) → 어서; không chia quá khứ trước 어서."),
          c("Chọn dạng đúng (vì bận).", "오늘은 ___ 못 만나요.", ["바빠서", "바쁘어서", "바쁘서"], 0, "바쁘다: ㅡ rơi → 바빠서."),
          c("Chọn dạng đúng (hôm qua ngủ muộn nên mệt).", "어제 늦게 ___ 피곤해요.", ["자서", "잤어서", "자고서요"], 0, "Không chia quá khứ trước 아서/어서."),
          c("Chọn dạng đúng (vì nhiều việc).", "일이 ___ 힘들어요.", ["많아서", "많어서", "많해서"], 0, "많 có nguyên âm ㅏ → 아서."),
          c("Chọn dạng đúng (vì mệt).", "___ 일찍 자요.", ["피곤해서", "피곤하아서", "피곤하서"], 0, "하다 → 해서."),
          c("Chọn dạng đúng (gặp bạn rồi cùng ăn).", "친구를 ___ 같이 밥을 먹었어요.", ["만나서", "만나고서요", "만났어서"], 0, "Hai việc gắn liền: 만나서."),
          c("Câu nào đúng?", undefined, ["비가 오니까 우산을 가져가세요.", "비가 와서 우산을 가져가세요.", "비가 왔어서 우산을 가져가세요."], 0, "Vế sau là lời khuyên: dùng -(으)니까."),
          o("Tôi đau bụng nên đi bệnh viện.", ["배가 아파서", "병원에", "가요."]),
          o("Hôm nay bận nên không gặp được.", ["오늘은", "바빠서", "못 만나요."]),
        ],
      },
      {
        id: "nikka",
        title: "-(으)니까: vì… nên (hãy)",
        summary: "Nêu lý do kèm lời khuyên, đề nghị; phân biệt với -아서/어서.",
        sections: [
          {
            heading: "Gốc + (으)니까",
            body: [
              "Gốc **không có phụ âm cuối** → **니까** (오니까), **có** → **으니까** (없으니까). Gốc kết thúc bằng **ㄹ**: bỏ ㄹ + 니까 (멀다 → **머니까**).",
              "Dùng khi vế sau là **lời khuyên, đề nghị, mệnh lệnh** (-(으)세요, -(으)ㄹ까요?), hoặc khi muốn nhấn mạnh lý do. Có thể chia quá khứ: 먹었으니까.",
            ],
            examples: [
              { ko: "비가 [[오니까]] 우산을 가져가세요.", vi: "Trời mưa đấy, mang ô theo nhé." },
              { ko: "시간이 [[없으니까]] 택시를 탈까요?", vi: "Không có thời gian nên mình đi taxi nhé?" },
              { ko: "학교가 [[머니까]] 버스를 타요.", vi: "Trường xa nên tôi đi xe buýt." },
            ],
          },
          {
            heading: "-아서/어서 hay -(으)니까?",
            body: ["Xin lỗi, cảm ơn: dùng **아서/어서** (늦어서 죄송해요). Khuyên, rủ, ra lệnh: dùng **(으)니까**. Kể lý do thông thường: cả hai đều được."],
            table: {
              head: ["Tình huống", "Dùng"],
              rows: [
                ["늦어서 죄송해요 (xin lỗi vì muộn)", "아서/어서"],
                ["추우니까 옷을 입으세요 (lạnh đấy, mặc áo vào)", "(으)니까"],
              ],
            },
            examples: [{ ko: "[[도와줘서]] 고마워요.", vi: "Cảm ơn vì đã giúp mình." }],
          },
        ],
        mistakes: [
          { wrong: "늦으니까 죄송해요.", right: "늦어서 죄송해요.", why: "Xin lỗi, cảm ơn dùng 아서/어서." },
          { wrong: "시간이 없니까 빨리 가요.", right: "시간이 없으니까 빨리 가요.", why: "없 có phụ âm cuối nên thêm 으니까." },
          { wrong: "학교가 멀으니까 버스를 타요.", right: "학교가 머니까 버스를 타요.", why: "Gốc kết thúc bằng ㄹ: bỏ ㄹ rồi thêm 니까." },
        ],
        exercises: [
          c("Chọn dạng đúng.", "비가 ___ 우산을 가져가세요.", ["오니까", "와서", "오으니까"], 0, "Vế sau là lời khuyên → 오니까."),
          c("Chọn dạng đúng.", "시간이 ___ 택시를 탈까요?", ["없으니까", "없니까", "없어서"], 0, "없 có phụ âm cuối → 으니까; vế sau là lời rủ."),
          c("Chọn dạng đúng (trường xa).", "학교가 ___ 버스를 타요.", ["머니까", "멀으니까", "멀니까"], 0, "멀다: bỏ ㄹ + 니까."),
          c("Câu xin lỗi nào đúng?", undefined, ["늦어서 죄송해요.", "늦으니까 죄송해요.", "늦었으니까 죄송해요."], 0, "Xin lỗi dùng 아서/어서."),
          c("Câu cảm ơn nào đúng?", undefined, ["도와줘서 고마워요.", "도와주니까 고마워요.", "도와줬으니까 고마워요."], 0, "Cảm ơn dùng 아서/어서."),
          c("Chọn dạng đúng (đã ăn rồi nên).", "밥을 ___ 커피 마실까요?", ["먹었으니까", "먹었어서", "먹니까요"], 0, "-(으)니까 được chia quá khứ; vế sau là lời rủ."),
          c("Chọn dạng đúng.", "내일 시험이 ___ 일찍 주무세요.", ["있으니까", "있어서", "있니까"], 0, "Vế sau là lời khuyên → 있으니까."),
          o("Trời mưa đấy, mang ô theo nhé.", ["비가 오니까", "우산을", "가져가세요."]),
          o("Không có thời gian nên đi taxi nhé?", ["시간이 없으니까", "택시를", "탈까요?"]),
        ],
      },
    ],
  },
  {
    id: "plans",
    title: "Kế hoạch và đề nghị",
    lessons: [
      {
        id: "future",
        title: "-(으)ㄹ 거예요: sẽ",
        summary: "Nói kế hoạch, dự định và phỏng đoán về tương lai.",
        sections: [
          {
            heading: "Gốc + (으)ㄹ 거예요",
            body: [
              "Gốc **không có phụ âm cuối** → **ㄹ 거예요** (갈 거예요), **có** → **을 거예요** (먹을 거예요), kết thúc bằng **ㄹ** → **거예요** (놀 거예요).",
              "Nghĩa: **sẽ** (kế hoạch), hoặc **chắc là sẽ** (phỏng đoán): 내일 비가 올 거예요.",
            ],
            examples: [
              { ko: "주말에 부산에 [[갈 거예요]].", vi: "Cuối tuần tôi sẽ đi Busan." },
              { ko: "저녁에 뭐 [[먹을 거예요]]?", vi: "Tối nay bạn sẽ ăn gì?" },
              { ko: "내일은 비가 [[올 거예요]].", vi: "Ngày mai chắc trời sẽ mưa." },
            ],
          },
        ],
        mistakes: [
          { wrong: "먹 거예요.", right: "먹을 거예요.", why: "먹 có phụ âm cuối nên thêm 을." },
          { wrong: "놀을 거예요.", right: "놀 거예요.", why: "Gốc kết thúc bằng ㄹ: chỉ thêm 거예요." },
          { wrong: "어제 영화를 볼 거예요.", right: "내일 영화를 볼 거예요.", why: "거예요 nói về tương lai, không đi với 어제." },
        ],
        exercises: [
          c("가다 → sẽ đi?", undefined, ["갈 거예요", "가을 거예요", "가 거예요"], 0, "Không có phụ âm cuối: ㄹ 거예요."),
          c("먹다 → sẽ ăn?", undefined, ["먹을 거예요", "먹 거예요", "멀 거예요"], 0, "Có phụ âm cuối: 을 거예요."),
          c("놀다 → sẽ chơi?", undefined, ["놀 거예요", "놀을 거예요", "노을 거예요"], 0, "Gốc kết thúc bằng ㄹ: 거예요."),
          c("Chọn dạng đúng.", "주말에 뭐 ___?", ["할 거예요", "하을 거예요", "해 거예요"], 0, "하다 → 할 거예요."),
          c("\"Ngày mai chắc trời sẽ mưa\" là câu nào?", undefined, ["내일 비가 올 거예요.", "어제 비가 올 거예요.", "내일 비가 와요 거예요."], 0, "Phỏng đoán tương lai: 올 거예요."),
          c("Chọn dạng đúng (sẽ đọc).", "이 책을 ___.", ["읽을 거예요", "읽 거예요", "일 거예요"], 0, "읽 có phụ âm cuối → 을 거예요."),
          c("Chọn dạng đúng (sẽ làm bánh).", "케이크를 ___.", ["만들 거예요", "만들을 거예요", "만드을 거예요"], 0, "만들다: kết thúc bằng ㄹ."),
          o("Cuối tuần tôi sẽ đi Busan.", ["주말에", "부산에", "갈 거예요."]),
          o("Năm sau tôi sẽ học tiếng Hàn.", ["내년에", "한국어를", "배울 거예요."]),
        ],
      },
      {
        id: "ryeogo",
        title: "-(으)려고 해요: định",
        summary: "Nói ý định: định làm gì (có thể chưa chắc chắn).",
        sections: [
          {
            heading: "Gốc + (으)려고 해요",
            body: [
              "**Không có phụ âm cuối** hoặc kết thúc bằng **ㄹ** → **려고 해요** (가려고, 만들려고). **Có phụ âm cuối** → **으려고 해요** (먹으려고).",
              "Quá khứ **-(으)려고 했어요** = đã định (nhưng có thể không làm).",
            ],
            examples: [
              { ko: "내년에 한국에 [[가려고 해요]].", vi: "Năm sau tôi định đi Hàn Quốc." },
              { ko: "오늘은 집에서 [[쉬려고 해요]].", vi: "Hôm nay tôi định nghỉ ở nhà." },
              { ko: "어제 운동하[[려고 했어요]]. 그런데 비가 왔어요.", vi: "Hôm qua tôi định tập thể dục. Nhưng trời mưa." },
            ],
          },
        ],
        mistakes: [
          { wrong: "먹려고 해요.", right: "먹으려고 해요.", why: "먹 có phụ âm cuối nên thêm 으려고." },
          { wrong: "만들으려고 해요.", right: "만들려고 해요.", why: "Gốc kết thúc bằng ㄹ: chỉ thêm 려고." },
          { wrong: "가려고 있어요.", right: "가려고 해요.", why: "Mẫu là -(으)려고 해요." },
        ],
        exercises: [
          c("가다 → định đi?", undefined, ["가려고 해요", "가으려고 해요", "갈려고 해요"], 0, "Không có phụ âm cuối: 려고 해요."),
          c("먹다 → định ăn?", undefined, ["먹으려고 해요", "먹려고 해요", "먹을려고 해요"], 0, "Có phụ âm cuối: 으려고 해요."),
          c("만들다 → định làm?", undefined, ["만들려고 해요", "만들으려고 해요", "만드려고 해요"], 0, "Kết thúc bằng ㄹ: 려고 해요."),
          c("Chọn dạng đúng (định nghỉ).", "오늘은 집에서 ___.", ["쉬려고 해요", "쉬으려고 해요", "쉬려고 있어요"], 0, "쉬 + 려고 해요."),
          c("\"Tôi đã định gọi điện\" là câu nào?", undefined, ["전화하려고 했어요.", "전화할 거예요.", "전화하려고 해요."], 0, "Quá khứ: -려고 했어요 = đã định."),
          c("Chọn dạng đúng (định đọc sách).", "주말에 책을 ___.", ["읽으려고 해요", "읽려고 해요", "읽어려고 해요"], 0, "읽 có phụ âm cuối → 으려고."),
          c("Chọn dạng đúng (định học).", "내년부터 일본어를 ___.", ["배우려고 해요", "배워려고 해요", "배우으려고 해요"], 0, "배우 + 려고 해요."),
          o("Năm sau tôi định đi Hàn Quốc.", ["내년에", "한국에", "가려고 해요."]),
          o("Tối nay tôi định xem phim.", ["오늘 저녁에", "영화를", "보려고 해요."]),
        ],
      },
      {
        id: "kkayo",
        title: "-(으)ㄹ까요?: nhé, cùng… không?",
        summary: "Rủ ai làm gì, hỏi ý kiến \"để tôi… nhé?\", và tự hỏi \"không biết có… không nhỉ\".",
        sections: [
          {
            heading: "Rủ và hỏi ý kiến",
            body: [
              "**Không có phụ âm cuối** → **ㄹ까요?** (갈까요?), **có** → **을까요?** (먹을까요?), kết thúc bằng **ㄹ** → **까요?** (만들까요?).",
              "**같이 V(으)ㄹ까요?** = mình cùng… nhé? **제가 V(으)ㄹ까요?** = để tôi… nhé? Trả lời: **네, 좋아요** / **네, 그래요**.",
            ],
            examples: [
              { ko: "같이 점심 [[먹을까요]]?", vi: "Mình cùng ăn trưa nhé?" },
              { ko: "제가 창문을 [[열까요]]?", vi: "Để tôi mở cửa sổ nhé?" },
              { ko: "네, [[좋아요]].", vi: "Vâng, được đấy." },
            ],
          },
          {
            heading: "Tự hỏi, phỏng đoán",
            body: ["Cùng mẫu này còn dùng để hỏi ý người khác về điều chưa biết: **có… không nhỉ?**"],
            examples: [{ ko: "내일 비가 [[올까요]]?", vi: "Mai trời có mưa không nhỉ?" }],
          },
        ],
        mistakes: [
          { wrong: "같이 먹까요?", right: "같이 먹을까요?", why: "먹 có phụ âm cuối nên thêm 을까요." },
          { wrong: "케이크를 만들을까요?", right: "케이크를 만들까요?", why: "Gốc kết thúc bằng ㄹ: chỉ thêm 까요." },
          { wrong: "같이 갈까요.", right: "같이 갈까요?", why: "Đây là câu hỏi, kết thúc bằng dấu hỏi." },
        ],
        exercises: [
          c("마시다 → cùng uống nhé?", undefined, ["마실까요?", "마시을까요?", "마셔까요?"], 0, "Không có phụ âm cuối: ㄹ까요."),
          c("앉다 → ngồi nhé?", undefined, ["앉을까요?", "앉까요?", "안질까요?"], 0, "Có phụ âm cuối: 을까요."),
          c("만들다 → làm nhé?", undefined, ["만들까요?", "만들을까요?", "만드을까요?"], 0, "Kết thúc bằng ㄹ: 까요."),
          c("\"Mình cùng ăn trưa nhé?\" là câu nào?", undefined, ["같이 점심 먹을까요?", "같이 점심 먹었어요?", "같이 점심 먹어요?"], 0, "Rủ: 같이 + -(으)ㄹ까요?"),
          c("Người ta hỏi 같이 영화 볼까요? Bạn đồng ý. Trả lời thế nào?", undefined, ["네, 좋아요.", "네, 볼까요.", "네, 봤어요."], 0, "Đồng ý lời rủ: 네, 좋아요."),
          c("\"Để tôi mở cửa sổ nhé?\" là câu nào?", undefined, ["제가 창문을 열까요?", "제가 창문을 열 거예요?", "창문을 여세요?"], 0, "Để tôi… nhé: 제가 + -(으)ㄹ까요?"),
          c("내일 비가 올까요? nghĩa là gì?", undefined, ["Mai trời có mưa không nhỉ?", "Mai trời sẽ mưa.", "Mai cùng đi mưa nhé?"], 0, "Tự hỏi, phỏng đoán."),
          o("Mình cùng đi cà phê nhé?", ["같이", "카페에", "갈까요?"]),
          o("Tối nay ăn gì đây?", ["오늘 저녁에", "뭐", "먹을까요?"]),
        ],
      },
      {
        id: "juseyo",
        title: "-아/어 주세요: làm ơn… giúp",
        summary: "Nhờ người khác làm giúp mình, và phân biệt với N 주세요 (cho tôi N).",
        sections: [
          {
            heading: "V-아/어 주세요",
            body: [
              "Chia gốc như thì hiện tại rồi bỏ **요**, thêm **주세요**: 기다리다 → 기다려 **주세요**, 말하다 → 말해 **주세요**, 쓰다 → 써 **주세요**.",
              "Riêng **도와주세요** (giúp tôi với) viết liền vì 도와주다 là một từ.",
            ],
            examples: [
              { ko: "잠깐만 [[기다려 주세요]].", vi: "Xin đợi một chút." },
              { ko: "천천히 [[말해 주세요]].", vi: "Làm ơn nói chậm thôi." },
              { ko: "사진 좀 [[찍어 주세요]].", vi: "Chụp giúp tôi tấm ảnh nhé." },
            ],
          },
          {
            heading: "N 주세요: cho tôi N",
            body: ["Gọi món, mua hàng: **N 주세요** = cho tôi N: 물 주세요, 커피 두 잔 주세요."],
            examples: [{ ko: "[[아메리카노 한 잔 주세요]].", vi: "Cho tôi một ly Americano." }],
          },
        ],
        mistakes: [
          { wrong: "기다리 주세요.", right: "기다려 주세요.", why: "Chia gốc trước: 기다리 + 어 → 기다려." },
          { wrong: "물을 줘 주세요.", right: "물 주세요.", why: "Xin một thứ: N 주세요 là đủ." },
          { wrong: "도와 주세요.", right: "도와주세요.", why: "도와주다 là một từ, viết liền." },
        ],
        exercises: [
          c("기다리다 → xin hãy đợi?", undefined, ["기다려 주세요", "기다리 주세요", "기다리고 주세요"], 0, "기다리 + 어 → 기다려 + 주세요."),
          c("말하다 → làm ơn nói?", undefined, ["말해 주세요", "말하 주세요", "말하어 주세요"], 0, "하다 → 해 + 주세요."),
          c("쓰다 → làm ơn viết?", undefined, ["써 주세요", "쓰어 주세요", "쓰 주세요"], 0, "쓰다: ㅡ rơi → 써."),
          c("찍다 → chụp giúp?", undefined, ["찍어 주세요", "찍아 주세요", "찍 주세요"], 0, "찍 có nguyên âm ㅣ → 어 주세요."),
          c("\"Cho tôi nước\" là câu nào?", undefined, ["물 주세요.", "물을 줘 주세요.", "물 해 주세요."], 0, "Xin một thứ: N 주세요."),
          c("\"Giúp tôi với!\" viết thế nào?", undefined, ["도와주세요!", "도와 주세요!", "돕아 주세요!"], 0, "도와주다 là một từ, viết liền."),
          c("Chọn dạng đúng (làm ơn mở cửa sổ).", "창문 좀 ___.", ["열어 주세요", "열 주세요", "여세요 주세요"], 0, "열 + 어 주세요."),
          o("Làm ơn nói chậm thôi.", ["천천히", "말해 주세요."]),
          o("Chụp giúp tôi tấm ảnh ở đây nhé.", ["여기에서", "사진 좀", "찍어 주세요."]),
        ],
      },
    ],
  },
  {
    id: "aspects",
    title: "Đang làm, đã thử, phải, nếu",
    lessons: [
      {
        id: "go-itda",
        title: "-고 있어요: đang",
        summary: "Nói việc đang diễn ra bây giờ hoặc dạo gần đây.",
        sections: [
          {
            heading: "Gốc + 고 있어요",
            body: [
              "Gốc động từ + **고 있어요** = **đang**: 먹고 있어요, 공부하고 있어요. Không cần chia gốc.",
              "Cũng dùng cho việc **dạo này** đang làm: 요즘 한국어를 배우고 있어요. Nói về người trên: **고 계세요**.",
            ],
            examples: [
              { ko: "지금 밥을 [[먹고 있어요]].", vi: "Bây giờ tôi đang ăn cơm." },
              { ko: "요즘 한국어를 [[배우고 있어요]].", vi: "Dạo này tôi đang học tiếng Hàn." },
              { ko: "아버지는 신문을 [[읽고 계세요]].", vi: "Bố tôi đang đọc báo." },
            ],
          },
        ],
        mistakes: [
          { wrong: "지금 먹어고 있어요.", right: "지금 먹고 있어요.", why: "고 gắn vào gốc 먹, không chia trước." },
          { wrong: "할머니가 자고 있어요.", right: "할머니께서 주무시고 계세요.", why: "Nói về người lớn tuổi dùng kính ngữ: 주무시다, 고 계세요." },
          { wrong: "지금 비가 와고 있어요.", right: "지금 비가 오고 있어요.", why: "Gốc 오 + 고 있어요." },
        ],
        exercises: [
          c("먹다 → đang ăn?", undefined, ["먹고 있어요", "먹어고 있어요", "먹어 있어요"], 0, "Gốc + 고 있어요."),
          c("공부하다 → đang học?", undefined, ["공부하고 있어요", "공부해고 있어요", "공부하 있어요"], 0, "Gốc 공부하 + 고 있어요."),
          c("Chọn dạng đúng (trời đang mưa).", "지금 비가 ___.", ["오고 있어요", "와고 있어요", "오고 계세요"], 0, "Gốc 오 + 고 있어요; 계세요 chỉ dùng cho người."),
          c("Chọn dạng đúng (bố đang đọc báo).", "아버지는 신문을 ___.", ["읽고 계세요", "읽고 있어", "읽어 있어요"], 0, "Người trên: 고 계세요."),
          c("\"Dạo này tôi đang học tiếng Hàn\" là câu nào?", undefined, ["요즘 한국어를 배우고 있어요.", "요즘 한국어를 배웠어요.", "요즘 한국어를 배울 거예요."], 0, "Việc đang làm dạo này: 고 있어요."),
          c("Chọn dạng đúng (đang nghe nhạc).", "음악을 ___.", ["듣고 있어요", "들고 있어요", "들어고 있어요"], 0, "Gốc 듣 + 고 있어요 (không biến đổi trước 고)."),
          c("Chọn dạng quá khứ (lúc đó đang ngủ).", "그때 저는 ___.", ["자고 있었어요", "자고 있어요", "잤고 있어요"], 0, "Quá khứ tiếp diễn: 고 있었어요."),
          o("Bây giờ tôi đang ăn cơm.", ["지금", "밥을", "먹고 있어요."]),
          o("Dạo này tôi đang học tiếng Hàn.", ["요즘", "한국어를", "배우고 있어요."]),
        ],
      },
      {
        id: "a-boda",
        title: "-아/어 봤어요, -아/어 보세요: đã thử, hãy thử",
        summary: "Kể trải nghiệm đã từng làm, và mời ai đó thử.",
        sections: [
          {
            heading: "V-아/어 봤어요: đã từng (thử)",
            body: [
              "Chia gốc như thì hiện tại, bỏ **요**, thêm **봤어요**: 먹다 → 먹어 **봤어요**, 가다 → 가 **봤어요**.",
              "Hỏi trải nghiệm: **V-아/어 봤어요?** = đã từng… chưa?",
            ],
            examples: [
              { ko: "김치를 [[먹어 봤어요]].", vi: "Tôi đã ăn thử kimchi rồi." },
              { ko: "한국에 [[가 봤어요]]?", vi: "Bạn đã từng đến Hàn Quốc chưa?" },
            ],
          },
          {
            heading: "V-아/어 보세요: hãy thử",
            body: ["Mời, khuyên ai thử: **V-아/어 보세요**: 입어 보세요 (mặc thử đi), 드셔 보세요 (ăn thử đi ạ)."],
            examples: [
              { ko: "이 옷을 [[입어 보세요]].", vi: "Anh mặc thử cái áo này xem." },
              { ko: "이것 좀 [[드셔 보세요]].", vi: "Mời anh ăn thử cái này." },
            ],
          },
        ],
        mistakes: [
          { wrong: "김치를 먹 봤어요.", right: "김치를 먹어 봤어요.", why: "Chia gốc trước: 먹어 + 봤어요." },
          { wrong: "한국에 가아 봤어요.", right: "한국에 가 봤어요.", why: "가 + 아 gộp thành 가." },
          { wrong: "이 옷을 입어 봐세요.", right: "이 옷을 입어 보세요.", why: "Lời mời: 보다 → 보세요." },
        ],
        exercises: [
          c("먹다 → đã ăn thử?", undefined, ["먹어 봤어요", "먹 봤어요", "먹아 봤어요"], 0, "먹어 + 봤어요."),
          c("가다 → đã từng đi?", undefined, ["가 봤어요", "가아 봤어요", "갈 봤어요"], 0, "가 + 아 gộp thành 가."),
          c("입다 → hãy mặc thử?", undefined, ["입어 보세요", "입어 봐세요", "입 보세요"], 0, "입어 + 보세요."),
          c("\"Bạn đã từng đến Hàn Quốc chưa?\" là câu nào?", undefined, ["한국에 가 봤어요?", "한국에 갈 거예요?", "한국에 가고 있어요?"], 0, "Trải nghiệm: -아/어 봤어요?"),
          c("Chọn dạng đúng (đã thử làm).", "한국 음식을 ___.", ["만들어 봤어요", "만들 봤어요", "만드어 봤어요"], 0, "만들어 + 봤어요."),
          c("Chọn dạng đúng (hãy thử uống).", "이 차를 한번 ___.", ["마셔 보세요", "마시 보세요", "마셔 봐세요"], 0, "마셔 + 보세요."),
          c("Mời người lớn ăn thử lịch sự là câu nào?", undefined, ["드셔 보세요.", "먹어 봐.", "먹 보세요."], 0, "Kính ngữ của 먹다 là 드시다: 드셔 보세요."),
          o("Tôi đã ăn thử kimchi rồi.", ["저는", "김치를", "먹어 봤어요."]),
          o("Anh mặc thử cái áo này xem.", ["이 옷을", "입어 보세요."]),
        ],
      },
      {
        id: "aya-haeyo",
        title: "-아/어야 해요: phải",
        summary: "Nói việc bắt buộc phải làm, và \"không cần\" bằng -지 않아도 돼요.",
        sections: [
          {
            heading: "V-아/어야 해요",
            body: [
              "Chia gốc như thì hiện tại, bỏ **요**, thêm **야 해요**: 가다 → 가**야 해요**, 먹다 → 먹어**야 해요**, 하다 → 해**야 해요**.",
              "Quá khứ: **-아/어야 했어요** (đã phải). Không cần làm: **안 V-아/어도 돼요**.",
            ],
            examples: [
              { ko: "내일 일찍 [[일어나야 해요]].", vi: "Ngày mai tôi phải dậy sớm." },
              { ko: "오늘 숙제를 [[해야 해요]].", vi: "Hôm nay tôi phải làm bài tập." },
              { ko: "내일은 학교에 [[안 가도 돼요]].", vi: "Mai không cần đi học." },
            ],
          },
        ],
        mistakes: [
          { wrong: "일찍 일어나요야 해요.", right: "일찍 일어나야 해요.", why: "Bỏ 요 rồi thêm 야 해요." },
          { wrong: "숙제를 하야 해요.", right: "숙제를 해야 해요.", why: "하다 → 해야 해요." },
          { wrong: "약을 먹야 해요.", right: "약을 먹어야 해요.", why: "먹 → 먹어 + 야 해요." },
        ],
        exercises: [
          c("가다 → phải đi?", undefined, ["가야 해요", "가요야 해요", "가아야 해요"], 0, "가 + 야 해요."),
          c("먹다 → phải ăn/uống (thuốc)?", undefined, ["먹어야 해요", "먹야 해요", "먹아야 해요"], 0, "먹어 + 야 해요."),
          c("하다 → phải làm?", undefined, ["해야 해요", "하야 해요", "하어야 해요"], 0, "하다 → 해야 해요."),
          c("Chọn dạng đúng (phải dậy sớm).", "내일 일찍 ___.", ["일어나야 해요", "일어나요야 해요", "일어나어야 해요"], 0, "일어나 + 야 해요."),
          c("\"Hôm qua tôi đã phải làm việc\" là câu nào?", undefined, ["어제 일해야 했어요.", "어제 일해야 해요.", "어제 일할 거예요."], 0, "Quá khứ: -아/어야 했어요."),
          c("\"Mai không cần đi học\" là câu nào?", undefined, ["내일은 학교에 안 가도 돼요.", "내일은 학교에 가야 해요.", "내일은 학교에 못 가요."], 0, "Không cần: 안 V-아/어도 돼요."),
          c("Chọn dạng đúng (phải học).", "시험이 있어서 ___.", ["공부해야 해요", "공부하야 해요", "공부해요야 해요"], 0, "공부하다 → 공부해야 해요."),
          o("Ngày mai tôi phải dậy sớm.", ["내일", "일찍", "일어나야 해요."]),
          o("Hôm nay tôi phải làm bài tập.", ["오늘", "숙제를", "해야 해요."]),
        ],
      },
      {
        id: "myeon",
        title: "-(으)면: nếu, khi",
        summary: "Nêu điều kiện: nếu có thời gian thì cùng đi nhé.",
        sections: [
          {
            heading: "Gốc + (으)면",
            body: [
              "**Không có phụ âm cuối** hoặc kết thúc bằng **ㄹ** → **면** (가면, 살면). **Có phụ âm cuối** → **으면** (먹으면, 있으면).",
              "Nghĩa: **nếu** hoặc **khi (mỗi khi)**: 비가 오면 집에 있어요 (hễ trời mưa là tôi ở nhà).",
            ],
            examples: [
              { ko: "시간이 [[있으면]] 같이 가요.", vi: "Nếu có thời gian thì cùng đi nhé." },
              { ko: "비가 [[오면]] 집에 있어요.", vi: "Hễ trời mưa là tôi ở nhà." },
              { ko: "서울에 [[살면]] 지하철을 자주 타요.", vi: "Sống ở Seoul thì hay đi tàu điện ngầm." },
            ],
          },
        ],
        mistakes: [
          { wrong: "시간이 있면 가요.", right: "시간이 있으면 가요.", why: "있 có phụ âm cuối nên thêm 으면." },
          { wrong: "서울에 살으면 좋겠어요.", right: "서울에 살면 좋겠어요.", why: "Gốc kết thúc bằng ㄹ: chỉ thêm 면." },
          { wrong: "비가 와면 집에 있어요.", right: "비가 오면 집에 있어요.", why: "Gắn 면 vào gốc 오, không chia trước." },
        ],
        exercises: [
          c("가다 → nếu đi?", undefined, ["가면", "가으면", "갈면"], 0, "Không có phụ âm cuối: 면."),
          c("먹다 → nếu ăn?", undefined, ["먹으면", "먹면", "먹어면"], 0, "Có phụ âm cuối: 으면."),
          c("살다 → nếu sống?", undefined, ["살면", "살으면", "사면"], 0, "Kết thúc bằng ㄹ: 면 (살면)."),
          c("Chọn dạng đúng (nếu có thời gian).", "시간이 ___ 같이 가요.", ["있으면", "있면", "있어면"], 0, "있 + 으면."),
          c("Chọn dạng đúng (hễ trời mưa).", "비가 ___ 집에 있어요.", ["오면", "와면", "오으면"], 0, "오 + 면."),
          c("\"Nếu mệt thì nghỉ đi\" là câu nào?", undefined, ["피곤하면 쉬세요.", "피곤해서 쉬세요.", "피곤하고 쉬세요."], 0, "Điều kiện: -(으)면."),
          c("Chọn dạng đúng (nếu không biết thì hỏi).", "모르___ 물어보세요.", ["면", "으면"], 0, "모르 không có phụ âm cuối → 면."),
          o("Nếu có thời gian thì cùng đi nhé.", ["시간이 있으면", "같이", "가요."]),
          o("Nếu trời đẹp thì tôi đi dạo.", ["날씨가 좋으면", "산책해요."]),
        ],
      },
    ],
  },
  {
    id: "describe",
    title: "Mô tả, so sánh và xưng hô",
    lessons: [
      {
        id: "modifier",
        title: "Định ngữ -(으)ㄴ/는: người đang…, món đã…",
        summary: "Đặt tính từ, động từ trước danh từ: túi nhỏ, món tôi thích, phim hôm qua đã xem.",
        sections: [
          {
            heading: "Tính từ + (으)ㄴ + danh từ",
            body: [
              "Tính từ đứng **trước** danh từ (ngược tiếng Việt): **không có phụ âm cuối** → **ㄴ** (예쁜 꽃), **có** → **은** (작은 가방).",
              "**있다/없다** dùng **는**: 맛있**는** 음식, 재미없**는** 영화.",
            ],
            examples: [
              { ko: "[[작은]] 가방을 샀어요.", vi: "Tôi đã mua một cái túi nhỏ." },
              { ko: "[[맛있는]] 음식을 먹고 싶어요.", vi: "Tôi muốn ăn món ngon." },
            ],
          },
          {
            heading: "Động từ + 는 (đang, thường) / (으)ㄴ (đã)",
            body: ["Hiện tại: **는** (제가 좋아하**는** 노래 = bài hát tôi thích). Quá khứ: **ㄴ/은** (어제 본 영화 = phim hôm qua đã xem, 어제 읽**은** 책)."],
            table: {
              head: ["", "Hiện tại", "Quá khứ"],
              rows: [
                ["보다", "보는 영화", "본 영화"],
                ["읽다", "읽는 책", "읽은 책"],
                ["만들다", "만드는 빵", "만든 빵"],
              ],
            },
            examples: [
              { ko: "제가 [[좋아하는]] 음식은 김치예요.", vi: "Món tôi thích là kimchi." },
              { ko: "어제 [[본]] 영화가 재미있었어요.", vi: "Bộ phim hôm qua tôi xem rất hay." },
            ],
          },
        ],
        mistakes: [
          { wrong: "가방 작은을 샀어요.", right: "작은 가방을 샀어요.", why: "Định ngữ đứng trước danh từ." },
          { wrong: "맛있은 음식", right: "맛있는 음식", why: "있다/없다 dùng 는." },
          { wrong: "제가 좋아한 음식은 김치예요.", right: "제가 좋아하는 음식은 김치예요.", why: "Điều thích hiện tại: dùng 는." },
        ],
        exercises: [
          c("\"cái túi nhỏ\" là?", undefined, ["작은 가방", "가방 작은", "작는 가방"], 0, "Tính từ có phụ âm cuối: 은, đứng trước danh từ."),
          c("\"bông hoa đẹp\" là?", undefined, ["예쁜 꽃", "예쁘은 꽃", "예쁘는 꽃"], 0, "예쁘 không có phụ âm cuối: ㄴ."),
          c("\"món ăn ngon\" là?", undefined, ["맛있는 음식", "맛있은 음식", "맛있 음식"], 0, "있다/없다: 는."),
          c("\"bài hát tôi thích\" là?", undefined, ["제가 좋아하는 노래", "제가 좋아한 노래", "노래 제가 좋아하는"], 0, "Động từ hiện tại: 는."),
          c("\"bộ phim hôm qua đã xem\" là?", undefined, ["어제 본 영화", "어제 보는 영화", "어제 볼 영화"], 0, "Động từ quá khứ: ㄴ (본)."),
          c("\"quyển sách tôi đang đọc\" là?", undefined, ["제가 읽는 책", "제가 읽은 책", "제가 읽 책"], 0, "Đang đọc: 는."),
          c("\"chiếc bánh mẹ đã làm\" là?", undefined, ["엄마가 만든 빵", "엄마가 만들은 빵", "엄마가 만드는 빵"], 0, "만들다 quá khứ: bỏ ㄹ + ㄴ → 만든."),
          o("Tôi muốn ăn món ngon.", ["맛있는 음식을", "먹고 싶어요."]),
          o("Món tôi thích là kimchi.", ["제가 좋아하는 음식은", "김치예요."]),
        ],
      },
      {
        id: "compare",
        title: "So sánh: 보다, 더, 제일",
        summary: "So sánh hơn và nhất: Seoul lớn hơn Busan, cái này rẻ nhất.",
        sections: [
          {
            heading: "A이/가 B보다 (더) + tính từ",
            body: [
              "**보다** đứng **sau** vật bị đem ra so: 서울이 부산**보다** 커요 = Seoul lớn hơn Busan. **더** (hơn) có thể thêm cho rõ.",
              "Thích A hơn B: **B보다 A를 더 좋아해요**.",
            ],
            examples: [
              { ko: "서울이 [[부산보다]] 커요.", vi: "Seoul lớn hơn Busan." },
              { ko: "저는 커피보다 차를 [[더]] 좋아해요.", vi: "Tôi thích trà hơn cà phê." },
            ],
          },
          {
            heading: "제일 / 가장: nhất",
            body: ["**제일** (văn nói) hoặc **가장** đứng trước tính từ, động từ: 제일 싸요 (rẻ nhất), 가장 좋아해요 (thích nhất)."],
            examples: [
              { ko: "이게 [[제일]] 싸요.", vi: "Cái này rẻ nhất." },
              { ko: "봄을 [[가장]] 좋아해요.", vi: "Tôi thích mùa xuân nhất." },
            ],
          },
        ],
        mistakes: [
          { wrong: "서울이 보다 부산 커요.", right: "서울이 부산보다 커요.", why: "보다 gắn ngay sau vật bị so (부산보다)." },
          { wrong: "저는 커피를 차보다 좋아해요 더.", right: "저는 차보다 커피를 더 좋아해요.", why: "더 đứng trước tính từ, động từ." },
          { wrong: "이게 싸요 제일.", right: "이게 제일 싸요.", why: "제일 đứng trước từ được nhấn." },
        ],
        exercises: [
          c("\"Seoul lớn hơn Busan\" là câu nào?", undefined, ["서울이 부산보다 커요.", "부산이 서울보다 커요.", "서울보다 부산이 커요."], 0, "보다 gắn sau vật bị so: 부산보다."),
          c("\"Tôi thích trà hơn cà phê\" là câu nào?", undefined, ["저는 커피보다 차를 더 좋아해요.", "저는 차보다 커피를 더 좋아해요.", "저는 커피를 차보다 덜 좋아해요."], 0, "B보다 A를 더 좋아해요: thích A hơn B."),
          c("Chọn từ đúng.", "오늘이 어제___ 더 추워요.", ["보다", "도", "하고"], 0, "So sánh: N보다."),
          c("\"Cái này rẻ nhất\" là câu nào?", undefined, ["이게 제일 싸요.", "이게 싸요 제일.", "이게 더 싸요."], 0, "Nhất: 제일 + tính từ."),
          c("Chọn từ đúng (thích nhất).", "저는 여름을 ___ 좋아해요.", ["가장", "보다", "도"], 0, "가장 = nhất."),
          c("동생이 저보다 키가 커요 nghĩa là gì?", undefined, ["Em tôi cao hơn tôi.", "Tôi cao hơn em tôi.", "Em tôi cao bằng tôi."], 0, "저보다 = hơn tôi."),
          c("Chọn từ đúng.", "버스보다 지하철이 ___ 빨라요.", ["더", "제일", "보다"], 0, "So sánh hơn: 더."),
          o("Seoul lớn hơn Busan.", ["서울이", "부산보다", "커요."]),
          o("Tôi thích mùa xuân nhất.", ["저는", "봄을", "제일 좋아해요."]),
        ],
      },
      {
        id: "honorific",
        title: "Kính ngữ -(으)시-",
        summary: "Nói lịch sự về người trên: thầy cô, ông bà, bố mẹ, khách.",
        sections: [
          {
            heading: "Gốc + (으)세요 / (으)셨어요",
            body: [
              "Khi **chủ ngữ là người trên**, thêm **(으)시** vào động từ. Thì hiện tại: **(으)세요** (오세요, 읽으세요). Quá khứ: **(으)셨어요** (가셨어요, 읽으셨어요).",
              "Trợ từ **이/가** thành **께서** khi nói rất lịch sự: 할머니께서.",
            ],
            examples: [
              { ko: "선생님이 [[오세요]].", vi: "Thầy giáo đến kìa." },
              { ko: "아버지께서 회사에 [[가셨어요]].", vi: "Bố tôi đã đi làm rồi." },
            ],
          },
          {
            heading: "Từ kính ngữ riêng",
            body: ["Một số từ có dạng riêng, cần học thuộc."],
            table: {
              head: ["Thường", "Kính ngữ", "Nghĩa"],
              rows: [
                ["먹다, 마시다", "드시다", "ăn, uống"],
                ["자다", "주무시다", "ngủ"],
                ["있다 (ở)", "계시다", "ở"],
                ["집", "댁", "nhà"],
                ["이름", "성함", "tên"],
                ["나이", "연세", "tuổi"],
              ],
            },
            examples: [
              { ko: "할머니께서 [[주무세요]].", vi: "Bà đang ngủ ạ." },
              { ko: "[[성함]]이 어떻게 되세요?", vi: "Xin hỏi quý danh của anh/chị là gì ạ?" },
            ],
          },
        ],
        mistakes: [
          { wrong: "할머니가 자요.", right: "할머니께서 주무세요.", why: "Nói về ông bà dùng kính ngữ: 주무시다." },
          { wrong: "선생님, 이름이 뭐예요?", right: "선생님, 성함이 어떻게 되세요?", why: "Hỏi tên người trên dùng 성함." },
          { wrong: "저는 학생이세요.", right: "저는 학생이에요.", why: "Không dùng kính ngữ cho chính mình." },
        ],
        exercises: [
          c("Chọn dạng đúng (thầy đang đọc sách).", "선생님께서 책을 ___.", ["읽으세요", "읽어요", "읽세요"], 0, "Người trên + có phụ âm cuối: 으세요."),
          c("Chọn dạng đúng (bố đã đi).", "아버지께서 회사에 ___.", ["가셨어요", "갔어요", "가세요었어요"], 0, "Quá khứ kính ngữ: (으)셨어요."),
          c("Kính ngữ của 먹다 là?", undefined, ["드시다", "주무시다", "계시다"], 0, "먹다/마시다 → 드시다."),
          c("Kính ngữ của 자다 là?", undefined, ["주무시다", "드시다", "계시다"], 0, "자다 → 주무시다."),
          c("\"Bà tôi đang ở nhà\" lịch sự là câu nào?", undefined, ["할머니께서 댁에 계세요.", "할머니가 집에 있어요.", "할머니께서 집에 있으세요."], 0, "있다 (ở) → 계시다; 집 → 댁."),
          c("Hỏi tên người lớn tuổi thế nào?", undefined, ["성함이 어떻게 되세요?", "이름이 뭐야?", "이름이 뭐예요?"], 0, "Lịch sự nhất: 성함이 어떻게 되세요?"),
          c("Câu nào dùng kính ngữ sai?", undefined, ["저는 학생이세요.", "선생님이 오세요.", "할머니께서 주무세요."], 0, "Không dùng kính ngữ cho chính mình."),
          o("Bố tôi đã đi làm rồi.", ["아버지께서", "회사에", "가셨어요."]),
          o("Bà đang ngủ ạ.", ["할머니께서", "주무세요."]),
        ],
      },
      {
        id: "banmal",
        title: "Nói thân mật 반말",
        summary: "Cách nói với bạn thân, người nhỏ tuổi hơn: bỏ 요, 나/너, 응/아니.",
        sections: [
          {
            heading: "Bỏ 요",
            body: [
              "Với **bạn thân, người nhỏ tuổi hơn**, người Hàn dùng **반말**: bỏ **요** ở đuôi câu: 가요 → **가**, 먹어요 → **먹어**, 했어요 → **했어**.",
              "Danh từ: 이에요/예요 → **이야/야**: 학생**이야**, 친구**야**.",
            ],
            examples: [
              { ko: "지금 뭐 [[해]]?", vi: "Cậu đang làm gì đấy?" },
              { ko: "밥 [[먹었어]]?", vi: "Ăn cơm chưa?" },
              { ko: "이거 내 [[책이야]].", vi: "Đây là sách của tớ." },
            ],
          },
          {
            heading: "Đổi từ xưng hô và trả lời",
            body: ["저 → **나**, 제 → **내**, 네 (vâng) → **응**, 아니요 → **아니**. Gọi tên bạn: 민수**야** (tên không có phụ âm cuối), 준영**아** (có phụ âm cuối)."],
            table: {
              head: ["Lịch sự", "Thân mật"],
              rows: [
                ["저는", "나는"],
                ["제 친구", "내 친구"],
                ["네", "응"],
                ["아니요", "아니"],
              ],
            },
            examples: [{ ko: "[[응]], 나도 좋아.", vi: "Ừ, tớ cũng thích." }],
          },
        ],
        mistakes: [
          { wrong: "선생님, 뭐 해?", right: "선생님, 뭐 하세요?", why: "Không dùng 반말 với thầy cô, người trên." },
          { wrong: "나는 학생이에요.", right: "나는 학생이야.", why: "나 đi với đuôi thân mật, không trộn với 요." },
          { wrong: "이거 제 책이야.", right: "이거 내 책이야.", why: "반말: 제 → 내." },
        ],
        exercises: [
          c("가요 ở dạng 반말 là?", undefined, ["가", "가야", "가어"], 0, "Bỏ 요: 가."),
          c("먹었어요 ở dạng 반말 là?", undefined, ["먹었어", "먹었", "먹었야"], 0, "Bỏ 요: 먹었어."),
          c("학생이에요 ở dạng 반말 là?", undefined, ["학생이야", "학생야", "학생이"], 0, "이에요 → 이야."),
          c("친구예요 ở dạng 반말 là?", undefined, ["친구야", "친구이야", "친구예"], 0, "예요 → 야."),
          c("\"Ừ\" trong 반말 là?", undefined, ["응", "네", "예"], 0, "네 → 응."),
          c("\"Sách của tớ\" trong 반말 là?", undefined, ["내 책", "제 책", "나 책"], 0, "제 → 내."),
          c("Bạn nói với thầy giáo. Câu nào đúng?", undefined, ["선생님, 어디 가세요?", "선생님, 어디 가?", "선생님, 어디 가니?"], 0, "Với người trên: kính ngữ, không dùng 반말."),
          o("Đây là sách của tớ.", ["이거", "내 책이야."]),
          o("Cậu đang làm gì đấy?", ["지금", "뭐 해?"]),
        ],
      },
    ],
  },
];
