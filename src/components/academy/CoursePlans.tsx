import { ChevronDown, Laptop, MapPin, Video } from "lucide-react";
import {
  COURSE_MODALITIES,
  type CourseModality,
  LAUNCH_PRICE_NOTE,
  paymentAmount,
  paymentSchedule,
  planTotal,
} from "@/lib/academy-pricing";

const ICONS: Record<CourseModality["id"], typeof Video> = {
  autodidacta: Laptop,
  zoom: Video,
  presencial: MapPin,
};

/**
 * Tarjetas de modalidades e inversión de los cursos de 12 clases.
 * `detailed` muestra cada pago en pesos y dólares; sin él, solo totales y calendario de pagos.
 */
export function CoursePlans({ detailed = false }: { detailed?: boolean }) {
  return (
    <div>
      <LaunchPriceNote />
      <div className="grid items-start gap-4 lg:grid-cols-3 lg:gap-5">
        {COURSE_MODALITIES.map((mode) => {
          const Icon = ICONS[mode.id];
          const featured = mode.id === "autodidacta";
          return (
            <article
              key={mode.id}
              data-motion-pointer
              data-motion-card
              className={`relative min-w-0 rounded-md border bg-card p-5 sm:p-6 ${
                featured ? "border-gold/60" : "border-border"
              }`}
            >
              {featured && (
                <p className="mb-3 inline-block rounded-full bg-gold/15 px-3 py-1 text-xs font-medium text-gold">
                  20 % menos que la mentoría grupal
                </p>
              )}
              <div className="flex items-start gap-3">
                <Icon aria-hidden="true" className="mt-1 size-5 shrink-0 text-gold" />
                <div>
                  <h3 className="font-display text-xl leading-tight">{mode.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {mode.liveClasses} · {mode.minutes} min por clase en vivo
                  </p>
                </div>
              </div>
              <p className="mt-3 hidden text-sm leading-relaxed text-muted-foreground sm:block">
                {mode.summary}
              </p>
              {mode.plans.map((plan) => (
                <div key={plan.id} className="mt-4 border-t border-border pt-4">
                  {mode.plans.length > 1 && (
                    <h4 className="font-medium">
                      {plan.title}{" "}
                      <span className="text-sm font-normal text-muted-foreground">
                        · {plan.participants}
                      </span>
                    </h4>
                  )}
                  <p className="mt-1 font-display leading-tight text-gold">
                    <span className="text-3xl tabular-nums">
                      {paymentAmount(planTotal(plan, "mxn"), "mxn")}
                    </span>{" "}
                    <span className="text-sm">MXN · curso completo</span>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {plan.payments.length} pagos {paymentSchedule(plan)} ·{" "}
                    {paymentAmount(planTotal(plan, "usd"), "usd")} en total
                  </p>
                  {detailed && (
                    <details className="group mt-2 text-sm">
                      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1 text-gold [&::-webkit-details-marker]:hidden">
                        Ver cada pago en pesos y dólares
                        <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
                      </summary>
                      <ol className="space-y-1.5 rounded-md border border-border bg-background/40 p-3">
                        {plan.payments.map((payment, index) => (
                          <li
                            key={payment.beforeClass}
                            className="flex flex-wrap items-baseline justify-between gap-x-3"
                          >
                            <span className="text-muted-foreground">
                              Pago {index + 1} · antes de la clase {payment.beforeClass}
                            </span>
                            <span className="font-medium tabular-nums">
                              {paymentAmount(payment.mxn, "mxn")}{" "}
                              <span className="text-muted-foreground">
                                · {paymentAmount(payment.usd, "usd")}
                              </span>
                            </span>
                          </li>
                        ))}
                      </ol>
                    </details>
                  )}
                </div>
              ))}
            </article>
          );
        })}
      </div>
    </div>
  );
}

/** Aviso de precio de lanzamiento (cursos y Entrenamiento Continuo). */
export function LaunchPriceNote() {
  return (
    <p className="mb-5 rounded-md border border-gold/40 bg-gold/10 px-4 py-3 text-sm leading-relaxed">
      <strong className="font-medium text-gold">Precio de lanzamiento.</strong>{" "}
      <span className="text-muted-foreground">
        {LAUNCH_PRICE_NOTE.replace(/^Precios de lanzamiento /, "Vigente ")}
      </span>
    </p>
  );
}
