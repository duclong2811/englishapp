import { expect, it } from "vitest";
import { ttsText } from "./speaker";

it("ends bare words and phrases with a full stop so the voice finishes the last sound", () => {
  expect(ttsText("cat")).toBe("cat.");
  expect(ttsText(" get used to ")).toBe("get used to.");
  expect(ttsText("I like it.")).toBe("I like it.");
  expect(ttsText("Really?")).toBe("Really?");
  expect(ttsText('He said "stop!"')).toBe('He said "stop!"');
});
