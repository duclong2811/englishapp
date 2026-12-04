import { z } from "zod";
import { bookSchema, diagramSchema } from "@/lib/content/book";

export const GUIDE_CATEGORIES = {
  grammar: { title: "Phân biệt ngữ pháp", description: "Hai cấu trúc hay nhầm, đặt cạnh nhau." },
  words: { title: "Từ dễ nhầm", description: "Những cặp từ người Việt hay dùng lẫn." },
  mistakes: { title: "Lỗi người Việt hay mắc", description: "Lỗi phát âm, ngữ pháp và cách nói thường gặp." },
  study: { title: "Mẹo học", description: "Cách học hiệu quả, mỗi ngày một chút." },
  ielts: { title: "Luyện thi IELTS", description: "Kỹ năng làm bài Nghe, Nói, Đọc, Viết. Tài liệu tự soạn, không phải tài liệu chính thức." },
  idioms: { title: "Cách nói tự nhiên", description: "Thành ngữ, tiếng lóng và câu nói theo tình huống." },
  work: { title: "Tiếng Anh công việc", description: "Email, họp, phỏng vấn và giao tiếp nơi làm việc." },
} as const;

export type GuideCategory = keyof typeof GUIDE_CATEGORIES;
const LEVEL = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

const example = z.object({ en: z.string().min(3), vi: z.string().min(2), note: z.string().optional() });

const section = z.object({
  heading: z.string().min(3),
  /** Paragraphs: **bold**, *English*. */
  body: z.array(z.string().min(10)).default([]),
  /** Short bullet points. */
  points: z.array(z.string().min(3)).optional(),
  table: z.object({ head: z.array(z.string()).min(2), rows: z.array(z.array(z.string())).min(1) }).optional(),
  examples: z.array(example).optional(),
  /** A tip box. */
  tip: z.string().optional(),
  /** The point said simply, as to a 10-year-old, with an everyday picture (docs/page-standard.md). */
  easy: z.string().min(10).max(300).optional(),
  /** A drawing that explains the point (e.g. a timeline). */
  diagram: diagramSchema.optional(),
});

const question = z.object({
  prompt: z.string().min(5),
  options: z.array(z.string().min(1)).min(2).max(4),
  answer: z.number().int().min(0),
  explain: z.string().min(5),
});

export const guideSchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  category: z.enum(Object.keys(GUIDE_CATEGORIES) as [GuideCategory, ...GuideCategory[]]),
  title: z.string().min(5).max(90),
  summary: z.string().min(30).max(200),
  /** Levels the guide is written for (lowest to highest). */
  levels: z.array(LEVEL).min(1),
  /** IELTS band range, for IELTS guides. */
  band: z.string().optional(),
  minutes: z.number().int().min(1).max(30),
  sections: z.array(section).min(2),
  quiz: z.array(question).min(3).max(8),
  /** Grammar lesson ids to continue with. */
  related: z.array(z.string()).default([]),
  /** Textbook-page parts: quick answer, FAQ, sources, review date (docs/page-standard.md). */
  book: bookSchema.optional(),
});

export type Guide = z.infer<typeof guideSchema>;
