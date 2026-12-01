import { foundationFiles } from "@/content/foundation";
import { foundationDaySchema } from "./schema";

export const FOUNDATION_LENGTH = 30;
export const foundationDays = foundationFiles.map((day) => foundationDaySchema.parse(day));
