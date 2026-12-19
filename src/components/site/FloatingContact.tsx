import { Link } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, whatsappUrlRaw } from "@/lib/contact";
import { Button } from "@/components/ui/button";

/**
 * Botones flotantes de contacto. En la Academia solo se muestra WhatsApp (con un mensaje sobre
 * los cursos) y en un tamaño compacto, para no tapar el contenido en el celular.
 */
export function FloatingContact({ academy = false }: { academy?: boolean }) {
  return (
    <div
      data-track-location="floating"
      className={`fixed z-40 flex items-center gap-3 ${academy ? "bottom-4 right-4 sm:bottom-6 sm:right-6" : "bottom-6 right-6"}`}
    >
      {!academy && (
        <Button
          asChild
          className="h-auto bg-gradient-gold text-primary-foreground rounded-full px-5 py-3 shadow-gold flex items-center gap-2 font-medium text-sm hover:opacity-90 transition"
        >
          <Link to="/contacto" aria-label="Solicitar propuesta">
            <FileText className="h-5 w-5" />
            <span className="hidden sm:inline">Solicitar propuesta</span>
          </Link>
        </Button>
      )}
      <Button
        asChild
        variant="outline"
        className="h-auto rounded-full p-3 shadow-gold bg-whatsapp text-whatsapp-foreground hover:bg-secondary transition"
      >
        <a
          href={
            academy
              ? whatsappUrlRaw(
                  "Hola, quiero información sobre los cursos de la Academia de Oratoria Fernando Zea.",
                )
              : whatsappUrl("mi proyecto")
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label={academy ? "Pregunta por los cursos en WhatsApp" : "Escríbenos por WhatsApp"}
        >
          <WhatsAppIcon className="h-5 w-5" />
        </a>
      </Button>
    </div>
  );
}
