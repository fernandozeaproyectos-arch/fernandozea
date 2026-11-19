import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen, X } from "lucide-react";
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
  if (!response.ok) throw new Error(response.status === 403 ? "Esta cuenta no tiene acceso a este manual." : "No se pudo cargar el manual. Intenta nuevamente.");
  return response;
}

export function ManualReader({ kind }: { kind: "instructor" | "participant" }) {
  const [open, setOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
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
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "No se pudo cargar el manual.");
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
        {open ? "Cerrar manual" : kind === "instructor" ? "Manual del instructor" : "Manual de la participante"}
      </Button>
      {open && (
        <div className="mt-4 min-w-0 space-y-4" onContextMenu={(event) => event.preventDefault()}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button variant="outline" aria-label="Página anterior del manual" disabled={page <= 1 || !image} onClick={() => setPage(page - 1)}><ArrowLeft /></Button>
            <p role="status">Página {page} de {count || "…"}</p>
            <Button variant="outline" aria-label="Página siguiente del manual" disabled={page >= count || !image} onClick={() => setPage(page + 1)}><ArrowRight /></Button>
          </div>
          {error ? <div className="space-y-3"><p role="alert">{error}</p><Button variant="outline" onClick={() => setRetry(retry + 1)}>Reintentar</Button></div> : image ? (
            <img src={image} alt={`Manual ${kind === "instructor" ? "del instructor" : "de la participante"}, página ${page}`} draggable={false} className="mx-auto h-auto w-full max-w-3xl select-none" />
          ) : <p role="status">Cargando página…</p>}
        </div>
      )}
    </section>
  );
}