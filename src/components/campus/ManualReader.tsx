import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, X, ZoomIn, ZoomOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

async function manualRequest(kind: string, page?: number, signal?: AbortSignal) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error("Inicia sesión para consultar el manual.");
  const query = new URLSearchParams({ kind, ...(page ? { page: String(page) } : {}) });
  const response = await fetch(`/api/campus/manual?${query}`, {
    headers: { Authorization: `Bearer ${data.session.access_token}` },
    cache: "no-store",
    signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(20000)]),
  });
  if (!response.ok)
    throw new Error(
      response.status === 403
        ? "Esta cuenta no tiene acceso a este manual."
        : "No se pudo cargar el manual. Intenta nuevamente.",
    );
  return response;
}

export function ManualReader({ kind }: { kind: "instructor" | "participant" }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [image, setImage] = useState("");
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    let objectUrl = "";
    setImage("");
    setError("");
    void (async () => {
      const info = await (await manualRequest(kind, undefined, controller.signal)).json();
      if (controller.signal.aborted) return;
      setCount(info.pageCount);
      const blob = await (await manualRequest(kind, page, controller.signal)).blob();
      if (controller.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      setImage(objectUrl);
    })().catch((reason) => {
      if (!controller.signal.aborted)
        setError(reason instanceof Error ? reason.message : "No se pudo cargar el manual.");
    });
    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [kind, open, page, retry]);
  return (
    <section className="min-w-0 print:hidden">
      <Button variant="outline" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? <X aria-hidden="true" /> : <BookOpen aria-hidden="true" />}
        {open
          ? "Cerrar manual"
          : kind === "instructor"
            ? "Manual del instructor"
            : "Manual de la participante"}
      </Button>
      {open && (
        <div data-campus-panel className="mt-4 min-w-0 space-y-4" onContextMenu={(event) => event.preventDefault()}>
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
            <Button
              variant="outline"
              aria-label="Página anterior del manual"
              disabled={page <= 1 || !image}
              onClick={() => setPage(page - 1)}
            >
              <ArrowLeft />
            </Button>
            <p role="status" className="text-center text-sm">
              Página {page} de {count || "…"}
            </p>
            <Button
              variant="outline"
              aria-label="Página siguiente del manual"
              disabled={page >= count || !image}
              onClick={() => setPage(page + 1)}
            >
              <ArrowRight />
            </Button>
          </div>
          {error ? (
            <div className="space-y-3">
              <p role="alert">{error}</p>
              <Button variant="outline" onClick={() => setRetry(retry + 1)}>
                Reintentar
              </Button>
            </div>
          ) : image ? (
            <>
              <div
                className="flex flex-wrap items-center justify-center gap-2"
                role="group"
                aria-label="Tamaño del manual"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11"
                  aria-label="Alejar manual"
                  disabled={zoom === 100}
                  onClick={() => setZoom((current) => Math.max(current - 50, 100))}
                >
                  <ZoomOut aria-hidden="true" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="min-w-20 tabular-nums"
                  aria-label="Restablecer zoom del manual"
                  onClick={() => setZoom(100)}
                >
                  {zoom}%
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="size-11"
                  aria-label="Acercar manual"
                  disabled={zoom === 250}
                  onClick={() => setZoom((current) => Math.min(current + 50, 250))}
                >
                  <ZoomIn aria-hidden="true" />
                </Button>
              </div>
              <div
                className="mx-auto min-w-0 max-w-3xl overflow-x-auto rounded-md focus-visible:outline-2 focus-visible:outline-ring"
                tabIndex={zoom > 100 ? 0 : undefined}
                aria-label="Página ampliada del manual"
              >
                <img
                  src={image}
                  alt={`Manual ${kind === "instructor" ? "del instructor" : "de la participante"}, página ${page}`}
                  draggable={false}
                  className="block h-auto max-w-none select-none"
                  style={{ width: `${zoom}%` }}
                />
              </div>
            </>
          ) : (
            <p role="status">Cargando página…</p>
          )}
        </div>
      )}
    </section>
  );
}
