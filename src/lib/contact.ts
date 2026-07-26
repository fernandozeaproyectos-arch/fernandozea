export const WHATSAPP_NUMBER = "523315351224";
export const WHATSAPP_DISPLAY = "+52 33 1535 1224";
export const CONTACT_EMAIL = "contacto@fernandozea.com";

export function whatsappUrl(asunto = "mi proyecto") {
  const msg = `Hola, vi fernandozea.com y quiero platicar sobre ${asunto}`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
}

export function whatsappUrlRaw(message: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
