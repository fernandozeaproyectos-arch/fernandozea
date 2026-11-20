const fontSizes = {
  "-2": "0.8em",
  "-1": "0.9em",
  "1": "1.15em",
  "2": "1.3em",
} as const;

const linkPattern = /\[([^\[\]\n]+)\]\(([^\s()]+)\)/;
const inlinePattern = /(\[[^\[\]\n]+\]\([^\s()]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;

export function readingLinkUrl(value: string): string | undefined {
  const url = URL.parse(value.trim());
  if (url?.protocol === "https:" || url?.protocol === "http:") return url.href;
}

function sizeSpans(text: string) {
  return text.matchAll(/\[size=(-[12]|[12])\]([\s\S]*?)\[\/size\]/g);
}

export function resizeReadingSelection(text: string, start: number, end: number, step: 1 | -1) {
  if (!text.slice(start, end).trim()) return;

  // Keep emphasis delimiters together when a selection intersects formatted words.
  for (const match of text.matchAll(inlinePattern)) {
    const matchEnd = match.index + match[0].length;
    if (matchEnd <= start || match.index >= end) continue;
    start = Math.min(start, match.index);
    end = Math.max(end, matchEnd);
  }
  let level = 0;
  let from = start;
  let to = end;
  let selected = text.slice(start, end);
  for (const span of sizeSpans(text)) {
    const spanEnd = span.index + span[0].length;
    if (spanEnd <= start || span.index >= end) continue;
    const contentStart = span.index + `[size=${span[1]}]`.length;
    const contentEnd = contentStart + span[2].length;
    if (start < contentStart || end > contentEnd) return;
    from = span.index;
    to = spanEnd;
    level = Number(span[1]);
    selected = span[2];
    break;
  }

  const next = Math.max(-2, Math.min(2, level + step));
  if (next === level) return;
  const prefix = next ? `[size=${next}]` : "";
  const suffix = next ? "[/size]" : "";
  return {
    body: text.slice(0, from) + prefix + selected + suffix + text.slice(to),
    start: from + prefix.length,
    end: from + prefix.length + selected.length,
  };
}

function inlineEmphasis(text: string): React.ReactNode[] {
  return text.split(inlinePattern).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith("[")) {
      const link = linkPattern.exec(part);
      const href = link && readingLinkUrl(link[2]);
      if (!href || !link) return part;
      return (
        <a
          key={index}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sky-300 underline underline-offset-4 hover:text-sky-100"
        >
          {inlineEmphasis(link[1])}
        </a>
      );
    }
    return part.startsWith("**") ? (
      <strong key={index}>{inlineEmphasis(part.slice(2, -2))}</strong>
    ) : (
      <em key={index}>{inlineEmphasis(part.slice(1, -1))}</em>
    );
  });
}

export function ReadingText({ text }: { text: string }) {
  const parts = [];
  let cursor = 0;
  for (const span of sizeSpans(text)) {
    parts.push(
      <span key={`text-${cursor}`}>{inlineEmphasis(text.slice(cursor, span.index))}</span>,
    );
    const size = fontSizes[span[1] as keyof typeof fontSizes];
    parts.push(
      <span key={`size-${span.index}`} style={{ fontSize: size }}>
        {inlineEmphasis(span[2])}
      </span>,
    );
    cursor = span.index + span[0].length;
  }
  return (
    <>
      {parts}
      {inlineEmphasis(text.slice(cursor))}
    </>
  );
}
