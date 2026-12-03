import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

type AnswerDraft = { value: string; updatedAt: string };
type LegacyKeys = ReadonlyMap<string, string>;
type Status = "idle" | "saving" | "saved" | "error";

const isDraft = (value: unknown): value is AnswerDraft =>
  !!value &&
  typeof value === "object" &&
  "value" in value &&
  typeof value.value === "string" &&
  "updatedAt" in value &&
  typeof value.updatedAt === "string" &&
  Number.isFinite(Date.parse(value.updatedAt));

export function useAcademyAnswers(
  accountId: string,
  enabled: boolean,
  legacyStorageKey: string,
  legacyKeys: LegacyKeys,
) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Status>("idle");
  const [storageFailed, setStorageFailed] = useState(false);
  const pending = useRef(new Map<string, AnswerDraft>());
  const schedule = useRef<(delay?: number) => void>(() => {});
  const prefix = `campus-pending-answer:${accountId}:`;

  const persist = useCallback(
    (key: string, draft: AnswerDraft) => {
      pending.current.set(key, draft);
      try {
        localStorage.setItem(prefix + key, JSON.stringify(draft));
      } catch {
        setStorageFailed(true);
      }
    },
    [prefix],
  );

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    let loaded = false;
    let running = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const queue = pending.current;

    function clearDraft(key: string, expected: AnswerDraft) {
      if (queue.get(key) !== expected) return;
      queue.delete(key);
      try {
        const stored = localStorage.getItem(prefix + key);
        // Another tab may have written a more recent draft while this call was in flight.
        if (stored === JSON.stringify(expected)) localStorage.removeItem(prefix + key);
      } catch {
        if (active) setStorageFailed(true);
      }
    }

    try {
      for (let index = 0; index < localStorage.length; index++) {
        const storageKey = localStorage.key(index);
        if (!storageKey?.startsWith(prefix)) continue;
        const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        if (isDraft(stored)) queue.set(storageKey.slice(prefix.length), stored);
      }
    } catch {
      setStorageFailed(true);
    }
    setAnswers(Object.fromEntries([...queue].map(([key, draft]) => [key, draft.value])));

    async function flush() {
      if (!active || running || (loaded && !queue.size)) return;
      running = true;
      setSaving("saving");
      try {
        if (!loaded) {
          const { data, error } = await supabase
            .from("academy_answers")
            .select("unit_id, field_key, value, updated_at")
            .eq("user_id", accountId);
          if (error) throw error;
          if (!active) return;
          const remote = new Map(data.map((row) => [`${row.unit_id}:${row.field_key}`, row]));
          for (const [key, draft] of queue) {
            const row = remote.get(key);
            if (row && Date.parse(row.updated_at) >= Date.parse(draft.updatedAt))
              clearDraft(key, draft);
          }
          // Old drafts have no timestamp. Restore missing rows only.
          try {
            const legacy: unknown = JSON.parse(sessionStorage.getItem(legacyStorageKey) ?? "null");
            if (legacy && typeof legacy === "object" && !Array.isArray(legacy)) {
              for (const [field, value] of Object.entries(legacy)) {
                const key = legacyKeys.get(field);
                if (
                  !key ||
                  typeof value !== "string" ||
                  !value.trim() ||
                  queue.has(key) ||
                  remote.has(key)
                )
                  continue;
                if (
                  key.includes(":c683b51a4c9fd965:") &&
                  remote.has(field.replace(/:(\d+)$/, ":b$1"))
                )
                  continue;
                persist(key, { value: value.slice(0, 5000), updatedAt: new Date().toISOString() });
              }
            }
          } catch {
            // Old drafts may be absent or unreadable in this browser.
          }
          setAnswers({
            ...Object.fromEntries([...remote].map(([key, row]) => [key, row.value])),
            ...Object.fromEntries([...queue].map(([key, draft]) => [key, draft.value])),
          });
          loaded = true;
        }

        const batch = [...queue];
        if (batch.length) {
          const { error } = await supabase.from("academy_answers").upsert(
            batch.map(([key, draft]) => {
              const split = key.indexOf(":");
              return {
                user_id: accountId,
                unit_id: key.slice(0, split),
                field_key: key.slice(split + 1),
                value: draft.value,
                updated_at: draft.updatedAt,
              };
            }),
            { onConflict: "user_id,unit_id,field_key" },
          );
          if (error) throw error;
          batch.forEach(([key, draft]) => clearDraft(key, draft));
        }
        if (active) {
          setSaving(queue.size ? "saving" : batch.length ? "saved" : "idle");
          if (queue.size) schedule.current(0);
        }
      } catch {
        if (active) setSaving("error");
      } finally {
        running = false;
      }
    }

    function requestSync(delay = 0) {
      clearTimeout(timer);
      timer = setTimeout(() => void flush(), delay);
    }
    function retry() {
      if (!loaded || queue.size) requestSync();
    }

    schedule.current = requestSync;
    requestSync();
    window.addEventListener("online", retry);
    window.addEventListener("focus", retry);
    return () => {
      active = false;
      clearTimeout(timer);
      schedule.current = () => {};
      window.removeEventListener("online", retry);
      window.removeEventListener("focus", retry);
    };
  }, [accountId, enabled, legacyKeys, legacyStorageKey, persist, prefix]);

  function saveAnswer(unitId: string, field: string, value: string) {
    if (!enabled) return;
    const key = `${unitId}:${field}`;
    const draft = { value: value.slice(0, 5000), updatedAt: new Date().toISOString() };
    persist(key, draft);
    setAnswers((current) => ({ ...current, [key]: draft.value }));
    setSaving("saving");
    schedule.current(450);
  }

  return { answers, saveAnswer, saving, storageFailed, retry: () => schedule.current() };
}
