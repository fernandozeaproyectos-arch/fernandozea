import { useRef, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { trackFormStart, trackFormSubmit } from "@/lib/analytics";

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
  "Otro / No estoy seguro aún",
];

export function ContactForm() {
  const [sent, setSent] = useState(false);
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
    trackFormSubmit("contacto", {
      servicio: String(data.get("servicio") || ""),
      origen: String(data.get("origen") || ""),
      pais: String(data.get("pais") || ""),
    });
    window.location.href = `mailto:contacto@fernandozea.com?subject=${subject}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  if (sent) {
    return (
      <div className="bg-card border border-border rounded-md p-10 text-center">
        <CheckCircle2 className="h-12 w-12 text-gold mx-auto mb-4" />
        <h3 className="font-display text-2xl mb-3">Gracias por contactarnos</h3>
        <p className="text-muted-foreground">
          Revisaremos tu consulta y te responderemos en máximo 24 horas hábiles.
          <br />— Equipo Fernando Zea
        </p>
      </div>
    );
  }

  const inputCls =
    "w-full bg-background border border-border rounded-sm px-4 py-3 text-sm text-foreground focus:outline-none focus:border-gold transition";
  const labelCls = "block text-xs uppercase tracking-widest text-muted-foreground mb-2";

  return (
    <form onSubmit={onSubmit} onFocusCapture={onFirstInteraction} onInputCapture={onFirstInteraction} data-track-location="form-contacto" className="bg-card border border-border rounded-md p-6 md:p-8 space-y-5">
      <input type="text" name="website" className="hidden" tabIndex={-1} autoComplete="off" />
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Nombre completo *</label>
          <input required name="nombre" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Empresa u organización *</label>
          <input required name="empresa" className={inputCls} />
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>País *</label>
          <input required name="pais" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Correo electrónico *</label>
          <input required type="email" name="email" className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Teléfono / WhatsApp</label>
        <input name="telefono" className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Tipo de servicio *</label>
        <select required name="servicio" className={inputCls} defaultValue="">
          <option value="" disabled>Selecciona un servicio</option>
          {SERVICES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className={labelCls}>Cuéntanos tu situación o proyecto *</label>
        <textarea required name="mensaje" rows={5} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>¿Cómo nos encontraste?</label>
        <select name="origen" className={inputCls} defaultValue="">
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
        Enviar consulta
      </button>
      <p className="text-xs text-muted-foreground text-center">
        Toda la información que compartas con nosotros es estrictamente confidencial.
      </p>
    </form>
  );
}
