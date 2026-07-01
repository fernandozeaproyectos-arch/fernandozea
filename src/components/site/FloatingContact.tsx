import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mail, MessageCircle, X } from "lucide-react";


export function FloatingContact() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-6 right-6 z-40">
      {open && (
        <div className="mb-3 w-64 rounded-md bg-card border border-border shadow-elevated p-4 fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-base text-gold">¿Hablamos?</span>
            <button onClick={() => setOpen(false)} aria-label="Cerrar">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <a
            href="mailto:contacto@fernandozea.com"
            className="flex items-center gap-2 text-sm text-foreground hover:text-gold py-2 border-b border-border"
          >
            <Mail className="h-4 w-4" /> Escribirnos
          </a>
          <Link
            to="/contacto"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 text-sm text-foreground hover:text-gold py-2"
          >
            <MessageCircle className="h-4 w-4" /> Llenar formulario
          </Link>
          <p className="mt-3 text-[11px] text-muted-foreground break-all">
            contacto@fernandozea.com
          </p>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="bg-gradient-gold text-primary-foreground rounded-full px-5 py-3 shadow-gold flex items-center gap-2 font-medium text-sm hover:scale-105 transition"
        aria-label="Contacto rápido"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">¿Hablamos?</span>
      </button>
    </div>
  );
}
