import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { ChevronDown } from "lucide-react";
import { ReadingText } from "./ReadingText";
import { isSubheading } from "./course-fields";

export type SlideBlock = { index: number; kind: "heading" | "paragraph"; text: string };

type Card = { title?: string; body: string[]; reveal: string[] };
type Segment =
  | { type: "block"; block: SlideBlock }
  | { type: "reveal"; cards: Card[] }
  | { type: "bullets"; cards: Card[] };

const examplePattern = /^\*\*Ejemplo[^*]*\*\*/;
const bulletPattern = /^[•·-]\s+/;

function isTitle(block: SlideBlock) {
  return block.kind === "heading" || isSubheading(block.text);
}

function titleText(block: SlideBlock) {
  return block.kind === "heading" ? block.text : block.text.trim().slice(2, -2);
}

/** "• **Pensar.** Antes de…" or "• Conocimiento: aprender…" → a card with a title. */
function bulletCard(text: string): Card {
  const plain = text.replace(bulletPattern, "");
  const bold = /^\*\*([^*]{1,60}?)[.:]?\*\*[.:]?\s+(.+)$/s.exec(plain);
  if (bold) return { title: bold[1], body: [bold[2]], reveal: [] };
  const colon = /^([^:.*]{2,40}):\s+(.+)$/s.exec(plain);
  if (colon) return { title: colon[1], body: [colon[2]], reveal: [] };
  return { body: [plain], reveal: [] };
}

/**
 * The official manual's PDF extraction left an icon-font bullet (a private-use character) inside
 * one paragraph ("  Conocimiento: …  Pensamiento crítico: …"). Each piece is shown as a bullet.
 */
const iconBullet = /\s*[\uE000-\uF8FF]\s*/;
function expandIconBullets(blocks: SlideBlock[]): SlideBlock[] {
  return blocks.flatMap((block) =>
    block.kind === "paragraph" && iconBullet.test(block.text)
      ? block.text
          .split(iconBullet)
          .map((part) => part.trim())
          .filter(Boolean)
          .map((part) => ({ ...block, text: `• ${part}` }))
      : [block],
  );
}

/** Groups a slide's blocks into plain blocks, example cards and bullet cards. */
export function slideSegments(input: SlideBlock[]): Segment[] {
  const blocks = expandIconBullets(input);
  const segments: Segment[] = [];
  let cursor = 0;
  while (cursor < blocks.length) {
    // A run of titled sections that each carry an "Ejemplo" becomes explorable cards.
    const cards: Card[] = [];
    let end = cursor;
    let spill: SlideBlock[] = [];
    while (end < blocks.length && isTitle(blocks[end])) {
      let next = end + 1;
      while (next < blocks.length && !isTitle(blocks[next])) next++;
      const rest = blocks.slice(end + 1, next);
      const example = rest.findIndex(({ text }) => examplePattern.test(text.trim()));
      if (example < 1) break;
      cards.push({
        title: titleText(blocks[end]),
        body: rest.slice(0, example).map(({ text }) => text),
        reveal: rest.slice(example).map(({ text }) => text),
      });
      end = next;
    }
    if (cards.length >= 2) {
      // Notes after the last example belong to the slide, not to the last card.
      const last = cards[cards.length - 1];
      const extra = last.reveal.findIndex((text, i) => i > 0 && !/^Ojo\b/.test(text));
      if (extra > 0) {
        const kept = last.reveal.slice(0, extra);
        spill = last.reveal
          .slice(extra)
          .map((text, i) => ({ index: -1 - i, kind: "paragraph" as const, text }));
        last.reveal = kept;
      }
      segments.push({ type: "reveal", cards });
      spill.forEach((block) => segments.push({ type: "block", block }));
      cursor = end;
      continue;
    }
    let run = cursor;
    while (
      run < blocks.length &&
      blocks[run].kind === "paragraph" &&
      bulletPattern.test(blocks[run].text)
    )
      run++;
    if (run - cursor >= 2) {
      segments.push({
        type: "bullets",
        cards: blocks.slice(cursor, run).map(({ text }) => bulletCard(text)),
      });
      cursor = run;
      continue;
    }
    segments.push({ type: "block", block: blocks[cursor] });
    cursor++;
  }
  return segments;
}

const reveal = (order: number) => ({ "--i": Math.min(order, 12) }) as CSSProperties;

function RevealCard({
  card,
  order,
  explored,
  onExplore,
  accent,
}: {
  card: Card;
  order: number;
  explored: boolean;
  onExplore: () => void;
  accent: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    const show = () => {
      setOpen(true);
      onExplore();
    };
    node?.addEventListener("campus-narrate", show);
    return () => node?.removeEventListener("campus-narrate", show);
  }, [onExplore]);
  return (
    <div
      ref={ref}
      data-reveal
      data-say
      data-card
      data-open={open || undefined}
      style={reveal(order)}
      className="campus-card relative rounded-2xl border border-slate-600/80 bg-slate-900/70 p-4 sm:p-5"
    >
      <button
        type="button"
        aria-expanded={open}
        className="block w-full text-left focus-visible:outline-2 focus-visible:outline-sky-300"
        onClick={() => {
          setOpen(!open);
          if (!open) onExplore();
        }}
      >
        <span className="flex items-start justify-between gap-3">
          <span className={`font-display text-xl font-semibold leading-snug ${accent}`}>
            {card.title}
          </span>
          {explored ? (
            <span className="mt-1 text-sm font-semibold text-emerald-300" aria-label="Explorado">
              ✓
            </span>
          ) : null}
        </span>
        {card.body.map((text, i) => (
          <span key={i} className="mt-2 block text-base leading-relaxed text-slate-200">
            <ReadingText text={text} />
          </span>
        ))}
        <span
          data-no-say
          className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-sky-300"
        >
          {open ? "Ocultar ejemplo" : "Ver ejemplo"}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </span>
      </button>
      {open && (
        <div className="campus-card-reveal mt-3 space-y-2 border-l-2 border-amber-300/80 pl-3 text-base leading-relaxed text-slate-50">
          {card.reveal.map((text, i) => (
            <p key={i} className="[overflow-wrap:anywhere]">
              <ReadingText text={text} />
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export function SlideBody({
  blocks,
  accent,
  explored,
  onExplore,
}: {
  blocks: SlideBlock[];
  accent: string;
  /** Card ids already opened on this slide. */
  explored: Set<number>;
  onExplore: (card: number) => void;
}) {
  let order = 0;
  let cardId = 0;
  return (
    <>
      {slideSegments(blocks).map((segment, position) => {
        if (segment.type === "reveal")
          return (
            <div
              key={`r${position}`}
              className={`grid items-start gap-3 sm:grid-cols-2 lg:grid-cols-3 ${segment.cards.length === 5 ? "2xl:grid-cols-5" : segment.cards.length === 4 ? "2xl:grid-cols-4" : ""}`}
            >
              {segment.cards.map((card) => {
                const id = cardId++;
                return (
                  <RevealCard
                    key={id}
                    card={card}
                    order={order++}
                    explored={explored.has(id)}
                    onExplore={() => onExplore(id)}
                    accent={accent}
                  />
                );
              })}
            </div>
          );
        if (segment.type === "bullets")
          return (
            <ul
              key={`b${position}`}
              className={`grid gap-3 ${segment.cards.length > 3 ? "md:grid-cols-2" : ""} ${segment.cards.length !== 4 && segment.cards.some(({ title }) => title) ? "xl:grid-cols-3" : ""}`}
            >
              {segment.cards.map((card, i) => (
                <li
                  key={i}
                  data-reveal
                  data-say
                  style={reveal(order++)}
                  className="campus-card flex gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/55 p-4"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1 grid size-7 shrink-0 place-items-center rounded-full border border-sky-300/60 text-xs font-semibold text-sky-200"
                  >
                    {i + 1}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {card.title && (
                      <span className={`block font-display text-lg font-semibold ${accent}`}>
                        {card.title}
                      </span>
                    )}
                    <span className="block text-base leading-relaxed text-slate-100 sm:text-lg">
                      <ReadingText text={card.body[0]} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          );
        const { block } = segment;
        const text = block.text;
        if (block.kind === "heading")
          return (
            <h2
              key={block.index}
              data-reveal
              data-say
              style={reveal(order++)}
              className="font-editorial text-[1.85rem] font-semibold leading-[1.12] text-white sm:text-[2.6rem] whitespace-pre-wrap [overflow-wrap:anywhere]"
            >
              <ReadingText text={text} />
            </h2>
          );
        if (isSubheading(text))
          return (
            <h3
              key={block.index}
              data-reveal
              data-say
              style={reveal(order++)}
              className={`pt-2 font-display text-xl font-semibold leading-snug sm:text-2xl ${accent}`}
            >
              {text.trim().slice(2, -2)}
            </h3>
          );
        const quote = /^[“"].+[”"]$/.test(text.trim());
        return (
          <p
            key={block.index}
            data-reveal
            data-say
            style={reveal(order++)}
            className={
              quote
                ? "max-w-[34ch] border-l-2 border-amber-300/90 pl-5 font-editorial text-[1.6rem] italic leading-snug text-amber-50 sm:pl-7 sm:text-[2.1rem]"
                : "max-w-[68ch] whitespace-pre-wrap [overflow-wrap:anywhere] text-[1.0625rem] leading-[1.75] text-slate-200 sm:text-[1.1875rem] 2xl:text-[1.3rem]"
            }
          >
            <ReadingText text={text} />
          </p>
        );
      })}
    </>
  );
}

/** Ranks the voices the device offers so Spanish neural voices win over robotic ones. */
export function voiceScore(voice: Pick<SpeechSynthesisVoice, "lang" | "name" | "localService">) {
  const lang = voice.lang.toLowerCase().replace("_", "-");
  if (!lang.startsWith("es")) return -1;
  const name = voice.name.toLowerCase();
  let score = 0;
  if (/natural|neural|premium|enhanced|mejorad/.test(name)) score += 60;
  if (/online/.test(name)) score += 25;
  if (/google/.test(name)) score += 20;
  if (/paulina|m[oó]nica|dalia|jorge|sabina|elvira|alvaro|helena|marisol/.test(name)) score += 10;
  if (!voice.localService) score += 5;
  if (lang === "es-mx") score += 15;
  else if (lang === "es-us" || lang === "es-419") score += 10;
  else if (lang === "es-es") score += 4;
  if (/compact|espeak|eloquence|grandma|grandpa|reed|rocko|shelley|sandy|flo/.test(name))
    score -= 40;
  return score;
}

/** Splits text into sentence-sized pieces: browsers cut off long utterances. */
export function speechChunks(text: string) {
  const clean = text
    .replace(/[“”«»"*]/g, "")
    .replace(/\s*·\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
  const parts = clean.match(/[^.!?…]+[.!?…]*/g) ?? [];
  const chunks: string[] = [];
  for (const part of parts) {
    const piece = part.trim();
    if (!piece) continue;
    const last = chunks[chunks.length - 1];
    if (last && last.length + piece.length < 160) chunks[chunks.length - 1] = `${last} ${piece}`;
    else chunks.push(piece);
  }
  return chunks;
}

function readable(node: HTMLElement) {
  const copy = node.cloneNode(true) as HTMLElement;
  copy.querySelectorAll("[data-no-say], [aria-hidden='true']").forEach((item) => item.remove());
  return copy.textContent ?? "";
}

async function bestVoice() {
  const synth = window.speechSynthesis;
  let voices = synth.getVoices();
  if (!voices.length)
    voices = await new Promise<SpeechSynthesisVoice[]>((resolve) => {
      const done = () => resolve(synth.getVoices());
      synth.addEventListener("voiceschanged", done, { once: true });
      setTimeout(done, 1200);
    });
  return voices
    .filter((voice) => voiceScore(voice) >= 0)
    .sort((a, b) => voiceScore(b) - voiceScore(a))[0];
}

export const narrationSpeeds = [1, 1.25, 1.5, 1.75, 2] as const;
const speedKey = "campus-velocidad";

/** Natural narration recorded once by the campus server; null when it is not available. */
const clips = new Map<string, Promise<string | null>>();
/** After the academy's voice changes, narration is fetched again in the new voice. */
export function clearVoiceClips() {
  clips.clear();
}
function voiceClip(text: string): Promise<string | null> {
  let clip = clips.get(text);
  if (!clip) {
    clip = (async () => {
      try {
        const { supabase } = await import("@/integrations/supabase/client");
        const { data } = await supabase.auth.getSession();
        if (!data.session) return null;
        const response = await fetch("/api/campus/voice", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${data.session.access_token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ text }),
          signal: AbortSignal.timeout(50000),
        });
        if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/"))
          return null;
        return URL.createObjectURL(await response.blob());
      } catch {
        return null;
      }
    })();
    clips.set(text, clip);
    // A failed clip may be retried later.
    void clip.then((url) => url || clips.delete(text));
  }
  return clip;
}

function narrationText(node: HTMLElement) {
  return speechChunks(readable(node)).join(" ");
}

/** Reads the slide aloud, block by block, highlighting what is being read. */
export function useNarrator(container: RefObject<HTMLElement | null>, resetKey: string) {
  const [speaking, setSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);
  const [loading, setLoading] = useState(false);
  const [speed, setSpeedState] = useState<number>(1);
  const run = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const speedRef = useRef(1);
  // Once the natural voice fails, the device voice reads the rest of the visit.
  const fallback = useRef(false);
  useEffect(() => {
    setSupported(typeof window !== "undefined" && typeof Audio !== "undefined");
    try {
      const saved = Number(localStorage.getItem(speedKey));
      if ((narrationSpeeds as readonly number[]).includes(saved)) {
        speedRef.current = saved;
        setSpeedState(saved);
      }
    } catch {
      // Default speed.
    }
  }, []);
  function setSpeed(value: number) {
    speedRef.current = value;
    setSpeedState(value);
    if (audio.current) audio.current.playbackRate = value;
    try {
      localStorage.setItem(speedKey, String(value));
    } catch {
      // The speed applies to this visit only.
    }
  }
  function clear() {
    container.current
      ?.querySelectorAll("[data-speaking]")
      .forEach((node) => node.removeAttribute("data-speaking"));
  }
  function stop() {
    run.current++;
    audio.current?.pause();
    audio.current = null;
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Nothing is playing.
    }
    clear();
    setSpeaking(false);
    setLoading(false);
  }
  useEffect(() => {
    if (!speaking) return;
    stop();
    // A new slide stops the previous narration.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);
  useEffect(() => () => stop(), []); // eslint-disable-line react-hooks/exhaustive-deps

  function playClip(url: string, id: number) {
    return new Promise<boolean>((resolve) => {
      const player = new Audio(url);
      player.playbackRate = speedRef.current;
      audio.current = player;
      player.onended = () => resolve(true);
      player.onerror = () => resolve(false);
      player.play().catch(() => resolve(false));
      const check = setInterval(() => {
        if (run.current !== id) {
          clearInterval(check);
          player.pause();
          resolve(true);
        }
      }, 200);
      player.addEventListener("ended", () => clearInterval(check));
    });
  }

  async function speakWithDevice(text: string, id: number) {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const voice = await bestVoice();
    for (const chunk of speechChunks(text)) {
      if (run.current !== id) return;
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = voice?.lang ?? "es-MX";
        if (voice) utterance.voice = voice;
        utterance.rate = Math.min(2, 1.05 * speedRef.current);
        const timer = setTimeout(resolve, (chunk.length * 95) / speedRef.current + 4000);
        utterance.onend = utterance.onerror = () => {
          clearTimeout(timer);
          resolve();
        };
        synth.speak(utterance);
      });
    }
  }

  async function start() {
    const id = ++run.current;
    setSpeaking(true);
    try {
      window.speechSynthesis?.cancel();
    } catch {
      // Nothing is playing.
    }
    const nodes = [...(container.current?.querySelectorAll<HTMLElement>("[data-say]") ?? [])];
    // Cards open first so their examples are part of what is read.
    nodes.forEach((node) => node.dispatchEvent(new Event("campus-narrate")));
    await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 80)));
    const texts = nodes.map(narrationText);
    if (!fallback.current && texts[0]) voiceClip(texts[0]);
    for (const [position, node] of nodes.entries()) {
      if (run.current !== id) return;
      const text = texts[position];
      if (!text) continue;
      clear();
      node.setAttribute("data-speaking", "true");
      node.scrollIntoView({ block: "nearest", behavior: "smooth" });
      let played = false;
      if (!fallback.current) {
        setLoading(true);
        const url = await voiceClip(text);
        setLoading(false);
        if (run.current !== id) return;
        // Prepare the next block while this one plays.
        if (texts[position + 1]) void voiceClip(texts[position + 1]);
        if (url) played = await playClip(url, id);
        if (!played) fallback.current = true;
      }
      if (!played) await speakWithDevice(text, id);
      await new Promise((resolve) => setTimeout(resolve, 180 / speedRef.current));
    }
    if (run.current === id) {
      clear();
      setSpeaking(false);
    }
  }
  return {
    speaking,
    loading,
    supported,
    speed,
    setSpeed,
    toggle: () => (speaking ? stop() : void start()),
  };
}
