import type { SiteSettings } from '../types/store.ts';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type MarketingEventName =
  | 'product_view'
  | 'whatsapp_click'
  | 'phone_click'
  | 'quote_submit'
  | 'calculator_run'
  | 'directions_click'
  | 'guide_download';

export function trackMarketingEvent(
  eventName: MarketingEventName,
  params: Record<string, string | number> = {}
) {
  try {
    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, params);
    }
    if (typeof window.fbq === 'function') {
      const fbMap: Record<MarketingEventName, string> = {
        product_view: 'ViewContent',
        whatsapp_click: 'Contact',
        phone_click: 'Contact',
        quote_submit: 'Lead',
        calculator_run: 'CustomizeProduct',
        directions_click: 'FindLocation',
        guide_download: 'ViewContent',
      };
      window.fbq('track', fbMap[eventName], params);
    }
  } catch {
    // Non-blocking analytics hook
  }
}

export function buildWhatsAppUrl(settings: SiteSettings, message: string): string {
  const digits = (settings.whatsappNumber || '').replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildDirectionsUrl(settings: SiteSettings): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${settings.mapLat},${settings.mapLng}`
  )}`;
}
