import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl } from "@/lib/contact";
import { Button } from "@/components/ui/button";

export function FloatingContact() {
  return (
    <div data-track-location="floating" className="fixed bottom-6 right-6 z-40 flex items-center gap-3">
      <Button asChild className="h-auto bg-gradient-gold text-primary-foreground rounded-full px-5 py-3 shadow-gold flex items-center gap-2 font-medium text-sm hover:opacity-90 transition">
      <Link
        to="/contacto"
        aria-label="Solicitar propuesta"
      >
        <FileText className="h-5 w-5" />
        <span className="hidden sm:inline">Solicitar propuesta</span>
      </Link>
      </Button>
      <Button asChild variant="outline" className="h-auto rounded-full p-3 shadow-gold bg-whatsapp text-whatsapp-foreground hover:bg-secondary transition">
      <a
        href={whatsappUrl("mi proyecto")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Escríbenos por WhatsApp"
      >
        <WhatsAppIcon className="h-5 w-5" />
      </a>
      </Button>
    </div>
  );
}
