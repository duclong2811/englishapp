const DB_NAME = "vo-tieng-anh-push";
const STORE = "remembered";
const EXPIRES_MS = 7 * 86_400_000;

/** @typedef {{ key: string, userId: number, id: string, at: number }} RememberedWord */

/** @returns {Promise<IDBDatabase>} */
function openQueue() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "key" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/** @param {number} userId @param {string} id */
async function enqueueRemembered(userId, id) {
  const db = await openQueue();
  await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    const at = Date.now();
    transaction.objectStore(STORE).put({ key: crypto.randomUUID(), userId, id, at });
    transaction.oncomplete = () => { db.close(); resolve(undefined); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

/** Claims only entries for this account and cards already available on this device.
 * @param {number} userId @param {Set<string>} known @returns {Promise<RememberedWord[]>}
 */
async function claimRemembered(userId, known) {
  const db = await openQueue();
  return await new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE, "readwrite");
    const store = transaction.objectStore(STORE);
    const selected = [];
    const request = store.getAll();
    request.onsuccess = () => {
      for (const entry of request.result) {
        if (entry.at + EXPIRES_MS < Date.now()) store.delete(entry.key);
        else if (entry.userId === userId && known.has(entry.id)) {
          selected.push(entry);
          store.delete(entry.key);
        }
      }
    };
    transaction.oncomplete = () => { db.close(); resolve(selected); };
    transaction.onabort = () => { db.close(); reject(transaction.error); };
  });
}

if (typeof self !== "undefined") self.pushWordQueue = { enqueueRemembered, claimRemembered };
