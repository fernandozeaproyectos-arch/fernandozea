import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Mail, MessageCircle, X } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, WHATSAPP_DISPLAY, CONTACT_EMAIL } from "@/lib/contact";

export function FloatingContact() {
  const [open, setOpen] = useState(false);
  return (
    <div data-track-location="floating" className="fixed bottom-6 right-6 z-40 flex flex-col items-end gap-3">
      {open && (
        <div className="w-64 rounded-md bg-card border border-border shadow-elevated p-4 fade-in-up">
          <div className="flex items-center justify-between mb-3">
            <span className="font-display text-base text-gold">¿Hablamos?</span>
            <button onClick={() => setOpen(false)} aria-label="Cerrar">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </div>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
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
          <p className="mt-3 text-[11px] text-muted-foreground break-all">{CONTACT_EMAIL}</p>
          <p className="text-[11px] text-muted-foreground">{WHATSAPP_DISPLAY}</p>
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

      <a
        href={whatsappUrl("mi proyecto")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
        className="rounded-full p-4 shadow-elevated bg-[#25D366] text-black hover:scale-105 transition"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>
    </div>
  );
}
