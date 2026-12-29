import { useCurrency } from "@/hooks/use-currency";

/** Selector "Precios en MXN | USD". Todos los selectores de la página quedan sincronizados. */
export function CurrencySwitch({ className = "" }: { className?: string }) {
  const [currency, setCurrency] = useCurrency();
  return (
    <div
      role="group"
      aria-label="Moneda de los precios"
      className={`inline-flex items-center gap-1 rounded-full border border-border bg-background/60 p-1 text-sm ${className}`}
    >
      <span className="px-2 text-muted-foreground">Precios en</span>
      {(["mxn", "usd"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={currency === option}
          onClick={() => setCurrency(option)}
          className={`min-h-9 rounded-full px-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
            currency === option ? "bg-gold text-background" : "text-foreground hover:text-gold"
          }`}
        >
          {option === "mxn" ? "MXN" : "USD"}
        </button>
      ))}
    </div>
  );
}
