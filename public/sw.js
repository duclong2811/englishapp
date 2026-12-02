importScripts("/push-queue.js");

const ICON = "/icon-192.png";

function wordHref(word) {
  return "/swipe?word=" + encodeURIComponent(word.id);
}

function showWord(data, index) {
  const word = data.words[index];
  if (!word) return self.registration.showNotification("Đã xong lượt này", {
    icon: ICON, tag: "your-word", data: { kind: "words-done" },
  });
  const ios = /iPhone|iPad|iPod/.test(self.navigator.userAgent);
  const actions = ios ? [] : [
    { action: "next", title: "Từ tiếp ▸" },
    { action: "remember", title: "Đã nhớ ✓" },
  ];
  return self.registration.showNotification(
    word.pronunciation ? `${word.word} /${word.pronunciation}/` : word.word,
    {
      body: [word.meaning, word.example?.text].filter(Boolean).join("\n"),
      icon: ICON, tag: "your-word",
      data: { kind: "words", words: data.words, userId: data.userId, index },
      actions,
    },
  );
}

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data;
  try { data = event.data?.json(); } catch { return; }
  if (data?.kind === "words" && data.words?.length && Number.isSafeInteger(data.userId)) {
    event.waitUntil(showWord(data, 0));
  } else if (data?.kind === "reminder") {
    event.waitUntil(self.registration.showNotification(data.title, {
      body: data.body, icon: ICON, tag: "study-reminder",
      data: { href: data.href === "/vocabulary/review" ? data.href : "/" },
    }));
  }
});

async function openPage(path) {
  const destination = new URL(path, self.location.origin).href;
  const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  const existing = windows.find((client) => client.url === destination);
  if (existing) return existing.focus();
  return self.clients.openWindow(destination);
}

self.addEventListener("notificationclick", (event) => {
  const data = event.notification.data;
  event.notification.close();
  if (data?.kind === "words-done") return;
  const word = data?.kind === "words" ? data.words[data.index] : null;
  if (word && event.action === "next") {
    event.waitUntil(showWord(data, data.index + 1));
  } else if (word && event.action === "remember") {
    event.waitUntil((async () => {
      await self.pushWordQueue.enqueueRemembered(data.userId, word.id);
      await showWord(data, data.index + 1);
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const client of windows) client.postMessage({ type: "push-word-remembered" });
    })());
  } else {
    event.waitUntil(openPage(word ? wordHref(word) : data?.href === "/vocabulary/review" ? data.href : "/"));
  }
});
