import { WHATSAPP_CONFIG } from "./config";

export function whatsappLink(message: string): string {
  return `https://wa.me/${WHATSAPP_CONFIG.getNumber()}?text=${encodeURIComponent(message)}`;
}

export const propertyMessage = (title: string) =>
  `Hi, I'm interested in the property: ${title}. Please share more details.`;
