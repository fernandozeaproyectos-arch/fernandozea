type SavedTake = { blob: Blob; seconds: number };

export async function guidedRecording(
  key: string,
  change?: SavedTake | null,
): Promise<SavedTake | undefined> {
  const database = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("academy-guided-recordings", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("takes");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(
        "takes",
        change === undefined ? "readonly" : "readwrite",
      );
      const store = transaction.objectStore("takes");
      const request =
        change === undefined ? store.get(key) : change ? store.put(change, key) : store.delete(key);
      transaction.oncomplete = () =>
        resolve(change === undefined ? (request.result as SavedTake | undefined) : undefined);
      transaction.onabort = () => reject(transaction.error);
      transaction.onerror = () => reject(transaction.error);
    });
  } finally {
    database.close();
  }
}
