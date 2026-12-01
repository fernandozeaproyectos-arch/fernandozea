import { WhatsAppIcon } from "./WhatsAppIcon";
import { whatsappUrl, whatsappUrlRaw } from "@/lib/contact";
import { Button } from "@/components/ui/button";

export function WhatsAppButton({
  children = "Escríbenos por WhatsApp",
  asunto,
  message,
  variant = "solid",
  className = "",
  motion = false,
}: {
  children?: React.ReactNode;
  asunto?: string;
  message?: string;
  variant?: "solid" | "outline";
  className?: string;
  motion?: boolean;
}) {
  const href = message ? whatsappUrlRaw(message) : whatsappUrl(asunto);
  const base =
    "h-auto whitespace-normal justify-start px-7 py-4 rounded-sm font-medium transition text-sm sm:text-base";
  const styles =
    variant === "solid"
      ? "bg-whatsapp text-whatsapp-foreground hover:bg-secondary shadow-gold"
      : "bg-background text-foreground hover:bg-secondary";
  return (
    <Button asChild variant="outline" className={`${base} ${styles} ${className}`}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-motion-border={motion ? true : undefined}
        data-motion-sweep={motion ? true : undefined}
      >
        <WhatsAppIcon className="h-5 w-5" />
        {children}
      </a>
    </Button>
  );
}
