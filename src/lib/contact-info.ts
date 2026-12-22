/** Single source for the contact channels shown across the site. */
export const WHATSAPP_NUMBER = "5493584241371";

export function whatsappUrl(text?: string): string {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const ITEC_SITE_URL = "https://www.itecriocuarto.org.ar";
