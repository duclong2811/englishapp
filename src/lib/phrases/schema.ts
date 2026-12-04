import { z } from "zod";
import { slugify } from "./search";

/**
 * Tra câu: "how do you say … in English?" Each entry answers one thing a
 * Vietnamese learner wants to say, with the most natural English first.
 * Content rules: docs/phrases-brief.md.
 */
export const PHRASE_TOPICS = {
  greetings: { title: "Chào hỏi, làm quen", description: "Chào, giới thiệu bản thân, hỏi thăm." },
  "thanks-sorry": { title: "Cảm ơn, xin lỗi", description: "Cảm ơn, xin lỗi và đáp lại cho tự nhiên." },
  daily: { title: "Ở nhà, hằng ngày", description: "Những câu nói mỗi ngày trong nhà." },
  eating: { title: "Ăn uống", description: "Gọi món, mời ăn, khen món, trả tiền." },
  shopping: { title: "Mua sắm", description: "Hỏi giá, mặc cả, đổi trả hàng." },
  travel: { title: "Đi lại, du lịch", description: "Hỏi đường, đi xe, khách sạn, sân bay." },
  work: { title: "Công việc", description: "Họp, email, nói với sếp và đồng nghiệp." },
  study: { title: "Học tập", description: "Trên lớp, hỏi thầy cô, làm bài." },
  phone: { title: "Điện thoại, tin nhắn", description: "Gọi điện, nhắn tin, mạng xã hội." },
  feelings: { title: "Cảm xúc", description: "Nói mình vui, buồn, mệt, lo, bực." },
  health: { title: "Sức khỏe", description: "Ốm đau, đi khám, hỏi thăm người ốm." },
  requests: { title: "Nhờ vả, đề nghị", description: "Nhờ giúp, xin phép, mời, từ chối khéo." },
  opinions: { title: "Ý kiến, bàn luận", description: "Đồng ý, phản đối, khuyên, khen chê." },
} as const;

export type PhraseTopic = keyof typeof PHRASE_TOPICS;
export const PHRASE_TOPIC_IDS = Object.keys(PHRASE_TOPICS) as PhraseTopic[];

export const REGISTERS = {
  neutral: "Dùng được mọi lúc",
  informal: "Thân mật",
  formal: "Trang trọng",
} as const;

const LEVEL = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);
const en = z.string().min(2).max(140);
const vi = z.string().min(2).max(160);

export const phraseSchema = z
  .object({
    /** slugify(vi): the page address /cau/<id>. */
    id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(80),
    /** What the learner wants to say, in plain Vietnamese ("Xin lỗi vì đến muộn"). */
    vi: z.string().min(2).max(90),
    /** The most natural English for everyday use. */
    en,
    /** Other ways to say it, each with when to choose it. */
    alts: z.array(z.object({ en, note: z.string().min(3).max(160).optional() })).max(4).default([]),
    /** When and how to use it: 1–3 sentences, the nuance a learner would miss. */
    note: z.string().min(20).max(320),
    /** How people usually answer. */
    reply: z.object({ en, vi }).optional(),
    /** A short exchange showing it in use. */
    example: z.array(z.object({ who: z.enum(["A", "B"]), en, vi })).min(2).max(4).optional(),
    register: z.enum(["neutral", "informal", "formal"]),
    level: LEVEL,
    topic: z.enum(PHRASE_TOPIC_IDS as [PhraseTopic, ...PhraseTopic[]]),
    /** Other Vietnamese wordings people search for ("đến trễ", "tới muộn"). */
    also: z.array(vi).max(5).default([]),
    /** A grammar lesson id that explains the structure. */
    lesson: z.string().optional(),
  })
  .refine((p) => p.id === slugify(p.vi), { message: "id must be slugify(vi)", path: ["id"] });

export const phraseBatchSchema = z.object({
  batch: z.number().int().min(1),
  phrases: z.array(phraseSchema).min(1).max(100),
});

export type Phrase = z.infer<typeof phraseSchema>;
