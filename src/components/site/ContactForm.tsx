import { useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { trackEvent, trackFormStart } from "@/lib/analytics";

const SERVICES = [
  "Relaciones Públicas y Posicionamiento en Medios",
  "Manejo de Crisis y Contención Mediática",
  "Relaciones Corporativas",
  "Relaciones Estratégicas y Alianzas",
  "Comunicación Institucional",
  "Eventos Corporativos",
  "Desarrollo Web Profesional",
  "Posicionamiento Web (SEO)",
  "Optimización de Sitio Web",
  "Diseño Digital y Branding",
  "Inteligencia Artificial para Marketing",
  "Automatización de Marketing",
  "Gestión de Redes Sociales",
  "Publicidad Digital (SEM / Meta Ads)",
  "Consultoría en Transformación Digital",
  "Colaboración entre Agencias (B2B)",
  "Academia de Oratoria",
  "Otro / No estoy seguro aún",
];

export function ContactForm() {
  const [draft, setDraft] = useState("");
  const startedRef = useRef(false);

  function onFirstInteraction() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackFormStart("contacto");
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    // Honeypot check
    if (data.get("website")) return;
    const body = Array.from(data.entries())
      .filter(([k]) => k !== "website")
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
    const subject = encodeURIComponent(`Consulta de ${data.get("nombre") || "sitio web"}`);
    trackEvent("contact_draft_prepared", {
      form_name: "contacto",
      servicio: String(data.get("servicio") || ""),
      origen: String(data.get("origen") || ""),
      pais: String(data.get("pais") || ""),
    });
    setDraft(`mailto:contacto@fernandozea.com?subject=${subject}&body=${encodeURIComponent(body)}`);
  }

  if (draft) {
    return (
      <div className="bg-card border border-border rounded-md p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-gold mx-auto mb-4" />
        <h3 className="font-display text-2xl mb-3">Termina de enviar tu consulta</h3>
        <p className="text-muted-foreground">
          Abre el correo preparado para enviarlo desde tu aplicación. También puedes escribirnos por WhatsApp.
        </p>
        <a href={draft} className="mt-5 inline-flex min-h-11 items-center gap-2 px-3 text-gold font-medium underline underline-offset-4">
          Abrir aplicación de correo
        </a>
      </div>
    );
  }

  const inputCls =
    "w-full bg-background border border-border rounded-sm px-4 py-3 text-base md:text-sm text-foreground focus:outline-none focus:border-gold transition";
  const labelCls = "block text-xs uppercase tracking-widest text-muted-foreground mb-2";

  return (
    <form onSubmit={onSubmit} onFocusCapture={onFirstInteraction} onInputCapture={onFirstInteraction} data-track-location="form-contacto" className="bg-card border border-border rounded-md p-6 md:p-8 space-y-5">
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-nombre" className={labelCls}>Nombre completo *</label>
          <input required name="nombre" id="contact-nombre" className={inputCls} />
        </div>
        <div>
          <label htmlFor="contact-empresa" className={labelCls}>Empresa u organización *</label>
          <input required name="empresa" id="contact-empresa" className={inputCls} />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-pais" className={labelCls}>País *</label>
          <input required name="pais" id="contact-pais" className={inputCls} />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelCls}>Correo electrónico *</label>
          <input required type="email" name="email" id="contact-email" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-telefono" className={labelCls}>Teléfono / WhatsApp</label>
        <input name="telefono" id="contact-telefono" className={inputCls} />
      </div>
      <div>
        <label htmlFor="contact-servicio" className={labelCls}>Tipo de servicio *</label>
        <select required name="servicio" id="contact-servicio" className={inputCls} defaultValue="">
          <option value="" disabled>Selecciona un servicio</option>
          {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="contact-mensaje" className={labelCls}>Cuéntanos tu situación o proyecto *</label>
        <textarea required name="mensaje" id="contact-mensaje" rows={5} className={inputCls} />
      </div>
      <div>
        <label htmlFor="contact-origen" className={labelCls}>¿Cómo nos encontraste?</label>
        <select name="origen" id="contact-origen" className={inputCls} defaultValue="">
          <option value="">Selecciona una opción</option>
          <option>Google</option>
          <option>Referido</option>
          <option>Redes sociales</option>
          <option>Otro</option>
        </select>
      </div>
      <button
        type="submit"
        className="w-full bg-gradient-gold text-primary-foreground font-medium py-4 rounded-sm shadow-gold hover:opacity-95 transition text-base"
      >
        Preparar correo
      </button>
      <p className="text-xs text-muted-foreground text-center">
        Toda la información que compartas con nosotros es estrictamente confidencial.
      </p>
    </form>
  );
}
