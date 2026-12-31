import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Play, X } from "lucide-react";
import {
  PRESS_VIDEOS,
  PRESS_VIDEOS_OUTLET,
  pressVideoDate,
  pressVideoDuration,
  type PressVideo,
} from "@/lib/press-videos";

const base = (v: PressVideo) => `/press/multimedios/${v.slug}`;

/** Lista discreta de participaciones en TV con miniatura pequeña y reproductor en ventana. */
export function PressVideos() {
  const [open, setOpen] = useState<PressVideo | null>(null);

  return (
    <section aria-labelledby="prensa-tv" className="mt-20 border-t border-border pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="prensa-tv" className="font-display text-xl lg:text-2xl">
          Participaciones en televisión
        </h2>
        <p className="text-sm text-muted-foreground">
          {PRESS_VIDEOS_OUTLET} · Especialista financiero · 2023–2024
        </p>
      </div>

      <ul className="mt-6 grid gap-x-8 gap-y-1 md:grid-cols-2">
        {PRESS_VIDEOS.map((v) => (
          <li key={v.slug}>
            <button
              type="button"
              onClick={() => setOpen(v)}
              className="group flex w-full items-center gap-4 rounded-sm py-2.5 text-left"
            >
              <span className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-[2px] bg-black ring-1 ring-white/10 transition group-hover:ring-gold/70 sm:w-28">
                <img
                  src={`${base(v)}.webp`}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  width={224}
                  height={126}
                  className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
                />
                <span className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
                  <span className="grid size-7 place-items-center rounded-full bg-black/60 text-white">
                    <Play aria-hidden="true" className="ml-0.5 size-3.5 fill-current" />
                  </span>
                </span>
                <span className="absolute bottom-1 right-1 rounded-[2px] bg-black/75 px-1 text-[10px] leading-4 text-white tabular-nums">
                  {pressVideoDuration(v.seconds)}
                </span>
              </span>
              <span className="min-w-0 flex-1 border-b border-border/60 pb-2.5 group-last:border-0">
                <span className="block text-sm text-foreground transition group-hover:text-gold sm:text-base">
                  {v.title}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {pressVideoDate(v.date)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Dialog.Root open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-[71] w-[min(92vw,960px)] -translate-x-1/2 -translate-y-1/2 outline-none"
          >
            {open && (
              <>
                <div className="mb-3 flex items-start justify-between gap-4">
                  <div>
                    <Dialog.Title className="font-display text-lg text-white sm:text-xl">
                      {open.title}
                    </Dialog.Title>
                    <p className="mt-0.5 text-xs text-white/60 sm:text-sm">
                      {PRESS_VIDEOS_OUTLET} · {pressVideoDate(open.date)}
                    </p>
                  </div>
                  <Dialog.Close
                    aria-label="Cerrar video"
                    className="grid size-10 shrink-0 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
                  >
                    <X className="size-5" />
                  </Dialog.Close>
                </div>
                <video
                  key={open.slug}
                  src={`${base(open)}.mp4`}
                  poster={`${base(open)}.webp`}
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full rounded-[3px] bg-black"
                />
              </>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}
