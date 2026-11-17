import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, whatsappUrlRaw } from "@/lib/contact";

export function WhatsAppButton({
  children = "Escríbenos por WhatsApp",
  asunto,
  message,
  variant = "solid",
  className = "",
}: {
  children?: React.ReactNode;
  asunto?: string;
  message?: string;
  variant?: "solid" | "outline";
  className?: string;
}) {
  const href = message ? whatsappUrlRaw(message) : whatsappUrl(asunto);
  const base =
    "inline-flex items-center gap-2 px-7 py-4 rounded-sm font-medium transition text-sm sm:text-base";
  const styles =
    variant === "solid"
      ? "bg-whatsapp text-whatsapp-foreground hover:opacity-90 shadow-elevated"
      : "border border-border text-foreground hover:border-gold";
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${base} ${styles} ${className}`}>
      <WhatsAppIcon className="h-5 w-5" />
      {children}
    </a>
  );
}
