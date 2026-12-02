import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { expect, it, vi } from "vitest";

const script = await readFile(new URL("../../../public/sw.js", import.meta.url), "utf8");
const words = {
  kind: "words", userId: 42,
  words: [{ id: "tea", word: "tea", pronunciation: "ti", meaning: "trà" }, { id: "go", word: "go", meaning: "đi" }],
};

function worker(userAgent: string) {
  const handlers = new Map<string, (event: unknown) => void>();
  const showNotification = vi.fn(async () => undefined);
  const enqueueRemembered = vi.fn(async () => undefined);
  const openWindow = vi.fn(async () => undefined);
  const postMessage = vi.fn();
  const self = {
      navigator: { userAgent }, location: { origin: "https://app.example" },
      registration: { showNotification },
      clients: { matchAll: async () => [{ postMessage }], openWindow },
      addEventListener: (type: string, handler: (event: unknown) => void) => handlers.set(type, handler),
    pushWordQueue: undefined as { enqueueRemembered: typeof enqueueRemembered } | undefined,
  };
  runInNewContext(script, {
    self,
    importScripts: (path: string) => {
      expect(path).toBe("/push-queue.js");
      self.pushWordQueue = { enqueueRemembered };
    },
    URL,
  });
  async function dispatch(type: string, data: Record<string, unknown>) {
    let task: Promise<unknown> | undefined;
    handlers.get(type)!({ ...data, waitUntil: (promise: Promise<unknown>) => { task = promise; } });
    await task;
  }
  return { dispatch, showNotification, enqueueRemembered, openWindow, postMessage };
}

it("continues offline, keeps a fixed notification tag, and queues the rated word for its account", async () => {
  const { dispatch, showNotification, enqueueRemembered, postMessage } = worker("Chrome Windows");
  await dispatch("push", { data: { json: () => words } });
  expect(showNotification).toHaveBeenCalledWith("tea /ti/", expect.objectContaining({
    tag: "your-word", actions: [{ action: "next", title: "Từ tiếp ▸" }, { action: "remember", title: "Đã nhớ ✓" }],
  }));
  const close = vi.fn();
  await dispatch("notificationclick", { action: "next", notification: { close, data: { ...words, index: 0 } } });
  expect(showNotification).toHaveBeenLastCalledWith("go", expect.objectContaining({ tag: "your-word" }));
  await dispatch("notificationclick", { action: "remember", notification: { close, data: { ...words, index: 0 } } });
  expect(enqueueRemembered).toHaveBeenCalledWith(42, "tea");
  expect(showNotification).toHaveBeenLastCalledWith("go", expect.objectContaining({ tag: "your-word" }));
  await dispatch("notificationclick", { action: "remember", notification: { close, data: { ...words, index: 1 } } });
  expect(enqueueRemembered).toHaveBeenCalledWith(42, "go");
  expect(showNotification).toHaveBeenLastCalledWith("Đã xong lượt này", {
    icon: "/icon-192.png", tag: "your-word", data: { kind: "words-done" },
  });
  expect(postMessage).toHaveBeenCalledWith({ type: "push-word-remembered" });
});

it("opens the exact word on iPhone and keeps reminder navigation same-origin", async () => {
  const { dispatch, showNotification, openWindow } = worker("iPhone");
  await dispatch("push", { data: { json: () => words } });
  expect(showNotification).toHaveBeenCalledWith("tea /ti/", expect.objectContaining({ actions: [] }));
  await dispatch("notificationclick", { action: "", notification: { close: () => {}, data: { ...words, index: 1 } } });
  expect(openWindow).toHaveBeenLastCalledWith("https://app.example/swipe?word=go");
  await dispatch("notificationclick", { action: "", notification: { close: () => {}, data: { href: "https://elsewhere.example/" } } });
  expect(openWindow).toHaveBeenLastCalledWith("https://app.example/");
});
