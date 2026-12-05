import React, { useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import type { SiteSettings } from '../types/store.ts';
import {
  buildDirectionsUrl,
  buildWhatsAppUrl,
  trackMarketingEvent,
} from '../lib/analytics.ts';

interface ContactPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
}

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

function ShowroomMarker({ settings }: { settings: SiteSettings }) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat: settings.mapLat, lng: settings.mapLng }}
        title={settings.businessName}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#1F4D36"
          borderColor="#3B2618"
          glyphColor="#FAF8F5"
          scale={1.15}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#1C1B18]">
            <p className="font-semibold text-sm">{settings.businessName}</p>
            <p className="mt-1 text-xs text-[#574E45] leading-relaxed">
              {settings.fullAddress}
            </p>
            <a
              href={buildDirectionsUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMarketingEvent('directions_click', { location: 'map_infowindow' })}
              className="inline-block mt-2 text-xs font-semibold text-[#1F4D36] underline"
            >
              Get Directions →
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactPage({ settings, onNavigate }: ContactPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inquiryType: 'contact',
          customerName,
          mobileNumber,
          email,
          city: settings.city,
          requirements: message,
          websiteHoneypot,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setErrorMsg(
          'The live inquiry backend is not connected on this static deployment. Please call or message our showroom directly via WhatsApp.'
        );
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not send message. Please check all fields.');
      } else {
        setSubmitted(true);
        setCustomerName('');
        setMobileNumber('');
        setEmail('');
        setMessage('');
      }
    } catch {
      setErrorMsg('Network error. Please call or WhatsApp our showroom directly.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Contact &amp; Showroom Visit</span>
      </nav>

      <div className="pb-8 border-b border-[#E2D9CC]">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
          Visit Our Timber &amp; Plywood Showroom
        </h1>
        <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
          Inspect full-size natural veneer flitches, compare marine and BWR core sections firsthand, and review laminate shade books with our material consultants.
        </p>
      </div>

      {/* Showroom Details + Interactive Google Maps */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 bg-white rounded-lg border border-[#E2D9CC] p-7 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <p className="text-xs text-[#7A6A58]">Showroom &amp; Warehouse</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1B18]">
                {settings.businessName}
              </h2>
            </div>

            <div className="space-y-4 text-sm text-[#4D443C]">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#1F4D36] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1C1B18]">Store Address</p>
                  <p className="mt-0.5 leading-relaxed">{settings.fullAddress}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#1F4D36] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1C1B18]">Phone &amp; Trade Desk</p>
                  <a
                    href={`tel:${settings.phoneNumber.replace(/\s+/g, '')}`}
                    onClick={() => trackMarketingEvent('phone_click', { location: 'contact_page' })}
                    className="mt-0.5 inline-block font-mono tabular-nums hover:text-[#1F4D36]"
                  >
                    {settings.phoneNumber}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-[#1F4D36] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1C1B18]">Email</p>
                  <a
                    href={`mailto:${settings.emailAddress}`}
                    className="mt-0.5 inline-block hover:text-[#1F4D36]"
                  >
                    {settings.emailAddress}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#1F4D36] shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-[#1C1B18]">Business Hours</p>
                  <p className="mt-0.5 leading-relaxed">{settings.businessHours}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 pt-6 border-t border-[#EFE9DF] flex flex-wrap gap-3">
            <a
              href={buildDirectionsUrl(settings)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMarketingEvent('directions_click', { location: 'contact_card' })}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap"
            >
              <Navigation className="w-4 h-4" />
              Get Directions
            </a>
            <a
              href={buildWhatsAppUrl(
                settings,
                `Hello ${settings.businessName}, I would like to schedule a showroom visit.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackMarketingEvent('whatsapp_click', { location: 'contact_card' })}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium border border-[#E2D9CC] bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4 text-[#1F4D36]" />
              WhatsApp
            </a>
          </div>
        </div>

        {/* Interactive Google Maps Container (Explicit height required per CF2) */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col">
          <div className="w-full h-[420px] lg:h-full min-h-[380px]">
            {MAPS_API_KEY ? (
              <APIProvider apiKey={MAPS_API_KEY} libraries={['marker']} language="en">
                <GoogleMap
                  mapId="DEMO_MAP_ID"
                  defaultZoom={14}
                  defaultCenter={{ lat: settings.mapLat, lng: settings.mapLng }}
                  gestureHandling="cooperative"
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="w-full h-full"
                >
                  <ShowroomMarker settings={settings} />
                </GoogleMap>
              </APIProvider>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-[#EFE9DF] p-8 text-center">
                <MapPin className="w-8 h-8 text-[#3B2618] mb-3" />
                <p className="font-display text-lg font-semibold text-[#1C1B18]">
                  {settings.businessName} · {settings.city}
                </p>
                <p className="mt-1 text-sm text-[#574E45] max-w-md">
                  {settings.fullAddress}
                </p>
                <a
                  href={buildDirectionsUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md"
                >
                  <Navigation className="w-4 h-4" />
                  Open in Google Maps
                </a>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Contact Form */}
      <section className="mt-12 bg-white rounded-lg border border-[#E2D9CC] p-7 sm:p-9 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
          Send a Message to Our Team
        </h2>
        <p className="mt-1.5 text-sm text-[#574E45]">
          Ask about sample swatch boxes, carpenter cut-list support, or showroom appointment timings.
        </p>

        {submitted ? (
          <div className="mt-6 p-6 rounded-md bg-[#FAF8F5] border border-[#1F4D36]/30 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#1F4D36] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[#1C1B18]">Message received.</p>
              <p className="mt-1 text-sm text-[#574E45]">
                Thank you for reaching out. Our showroom team will reply promptly.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="hidden" aria-hidden="true">
              <input
                type="text"
                tabIndex={-1}
                value={websiteHoneypot}
                onChange={(e) => setWebsiteHoneypot(e.target.value)}
              />
            </div>

            {errorMsg && (
              <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
                {errorMsg}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#1C1B18] mb-1">
                  Your Name *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1C1B18] mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  type="tel"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B18] mb-1">
                Email Address *
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1C1B18] mb-1">
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] disabled:opacity-60 text-white rounded-md transition-colors"
            >
              {submitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
