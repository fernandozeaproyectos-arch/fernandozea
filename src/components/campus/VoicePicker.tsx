import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, Mic, Play, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { clearVoiceClips } from "./SlideBody";

type Option = { id: string; label: string; description: string };

async function voiceRequest(body: Record<string, unknown>) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Vuelve a iniciar sesión.");
  return fetch("/api/campus/voice", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(50000),
  });
}

/** Administrators try each voice and choose the one every student will hear. */
export function VoicePicker() {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<Option[]>([]);
  const [current, setCurrent] = useState<string>();
  const [busy, setBusy] = useState<string>();
  const [message, setMessage] = useState("");
  const player = useRef<HTMLAudioElement | null>(null);
  const samples = useRef(new Map<string, string>());

  useEffect(() => {
    if (!open || options.length) return;
    voiceRequest({ settings: true })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        const data = (await response.json()) as { voice?: string; options?: Option[] };
        if (!Array.isArray(data.options) || !data.options.length) throw new Error();
        setOptions(data.options);
        setCurrent(data.voice);
      })
      .catch(() => setMessage("No se pudieron cargar las voces. Vuelve a intentar."));
  }, [open, options.length]);
  useEffect(() => () => player.current?.pause(), []);

  async function sample(id: string) {
    player.current?.pause();
    setMessage("");
    setBusy(`play:${id}`);
    try {
      let url = samples.current.get(id);
      if (!url) {
        const response = await voiceRequest({ sample: id });
        if (!response.ok || !response.headers.get("content-type")?.startsWith("audio/"))
          throw new Error();
        url = URL.createObjectURL(await response.blob());
        samples.current.set(id, url);
      }
      const audio = new Audio(url);
      player.current = audio;
      await audio.play();
    } catch {
      setMessage("Esta voz no respondió. Prueba otra.");
    } finally {
      setBusy(undefined);
    }
  }

  async function choose(id: string) {
    setBusy(`use:${id}`);
    setMessage("");
    try {
      const response = await voiceRequest({ select: id });
      if (!response.ok) throw new Error();
      setCurrent(id);
      clearVoiceClips();
      setMessage("Listo: todo el campus usará esta voz.");
    } catch {
      setMessage("No se pudo guardar la voz. Vuelve a intentar.");
    } finally {
      setBusy(undefined);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
        className="h-9 rounded-full border-slate-500 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:text-white"
      >
        <Mic aria-hidden="true" />
        <span className="hidden md:inline">Elegir voz</span>
        <span className="sr-only md:hidden">Elegir voz</span>
      </Button>
      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="voice-picker-title"
          onClick={(event) => event.target === event.currentTarget && setOpen(false)}
        >
          <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-600 bg-slate-950 p-5 text-left text-slate-100 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="voice-picker-title" className="font-display text-xl font-semibold">
                  Voz del campus
                </h2>
                <p className="mt-1 text-sm text-slate-300">
                  Escucha cada voz y elige la que oirán todas las personas inscritas. Solo tú ves
                  esta opción.
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Cerrar"
                onClick={() => {
                  player.current?.pause();
                  setOpen(false);
                }}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
            {!options.length && !message && (
              <p className="mt-6 flex items-center gap-2 text-sm text-slate-300">
                <LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Cargando voces…
              </p>
            )}
            <ul className="mt-4 space-y-2">
              {options.map((option) => (
                <li
                  key={option.id}
                  className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${current === option.id ? "border-amber-300/80 bg-amber-300/10" : "border-slate-700"}`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {option.label}
                      {current === option.id && (
                        <span className="ml-2 text-xs font-medium text-amber-200">En uso</span>
                      )}
                    </p>
                    <p className="text-sm text-slate-300">{option.description}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!!busy}
                    onClick={() => sample(option.id)}
                    className="border-sky-300/60 bg-slate-900 text-sky-100 hover:bg-slate-800 hover:text-white"
                  >
                    {busy === `play:${option.id}` ? (
                      <LoaderCircle aria-hidden="true" className="animate-spin" />
                    ) : (
                      <Play aria-hidden="true" />
                    )}
                    Probar
                  </Button>
                  {current !== option.id && (
                    <Button
                      size="sm"
                      disabled={!!busy}
                      onClick={() => choose(option.id)}
                      className="bg-amber-300 text-slate-950 hover:bg-amber-200"
                    >
                      {busy === `use:${option.id}` ? (
                        <LoaderCircle aria-hidden="true" className="animate-spin" />
                      ) : (
                        <Check aria-hidden="true" />
                      )}
                      Usar
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            {message && (
              <p role="status" className="mt-4 text-sm text-amber-100">
                {message}
              </p>
            )}
            <p className="mt-4 text-xs text-slate-400">
              Cada muestra dura unos 10 segundos y cuesta una fracción mínima de crédito. Al cambiar
              de voz, cada diapositiva se vuelve a generar la primera vez que alguien la escuche.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
