import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Phone } from 'lucide-react';
import type {
  BrandItem,
  CategoryItem,
  QuotePrefill,
  SiteSettings,
} from '../types/store.ts';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';

interface QuotePageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  brands: BrandItem[];
  prefill: QuotePrefill | null;
  onNavigate: (path: string) => void;
}

export function QuotePage({
  settings,
  categories,
  brands,
  prefill,
  onNavigate,
}: QuotePageProps) {
  const [inquiryType, setInquiryType] = useState<'quote' | 'expert'>(
    prefill?.inquiryType === 'expert' ? 'expert' : 'quote'
  );
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState(settings.city || '');
  const [productCategory, setProductCategory] = useState(
    prefill?.productCategory || ''
  );
  const [productName, setProductName] = useState(prefill?.productName || '');
  const [brandPreference, setBrandPreference] = useState(
    prefill?.brandPreference || ''
  );
  const [thickness, setThickness] = useState(prefill?.thickness || '');
  const [quantity, setQuantity] = useState(prefill?.quantity || '');
  const [projectType, setProjectType] = useState(
    prefill?.projectType || 'Residential Interiors'
  );
  const [requirements, setRequirements] = useState(prefill?.requirements || '');
  const [websiteHoneypot, setWebsiteHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    id: number;
    message: string;
    duplicate?: boolean;
  } | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.inquiryType === 'expert') setInquiryType('expert');
    if (prefill.inquiryType === 'quote') setInquiryType('quote');
    if (prefill.productCategory) setProductCategory(prefill.productCategory);
    if (prefill.productName) setProductName(prefill.productName);
    if (prefill.brandPreference) setBrandPreference(prefill.brandPreference);
    if (prefill.thickness) setThickness(prefill.thickness);
    if (prefill.quantity) setQuantity(prefill.quantity);
    if (prefill.projectType) setProjectType(prefill.projectType);
    if (prefill.requirements) setRequirements(prefill.requirements);
  }, [prefill]);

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
          inquiryType,
          customerName,
          mobileNumber,
          email,
          city,
          productCategory,
          productName,
          brandPreference,
          thickness,
          quantity,
          projectType,
          requirements,
          websiteHoneypot,
        }),
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setErrorMsg(
          'Online quote submission requires the Node.js backend server. You can send your details right now using the WhatsApp or Call buttons on this page.'
        );
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Please check all required fields and try again.');
      } else {
        trackMarketingEvent('quote_submit', {
          inquiry_type: inquiryType,
          category: productCategory || 'General',
        });
        setSuccessInfo({
          id: data.id,
          message: data.message,
          duplicate: data.duplicate,
        });
      }
    } catch {
      setErrorMsg(
        'Could not reach the inquiry server. Please send your quote details via WhatsApp or phone.'
      );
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
        <span className="text-[#1C1B18] font-medium">Request a Quote</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E2D9CC]">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
                {inquiryType === 'expert'
                  ? 'Ask a Plywood & Timber Specialist'
                  : 'Request a Custom Quotation'}
              </h1>
              <p className="mt-2 text-sm text-[#574E45]">
                Share your project dimensions, preferred grades, or bill of materials for accurate pricing and stock availability.
              </p>
            </div>

            <div className="inline-flex p-1 bg-[#EFE9DF] rounded-lg">
              <button
                type="button"
                onClick={() => setInquiryType('quote')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors ${
                  inquiryType === 'quote'
                    ? 'bg-white text-[#1C1B18] shadow-sm'
                    : 'text-[#574E45]'
                }`}
              >
                Project Quote
              </button>
              <button
                type="button"
                onClick={() => setInquiryType('expert')}
                className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors ${
                  inquiryType === 'expert'
                    ? 'bg-white text-[#1C1B18] shadow-sm'
                    : 'text-[#574E45]'
                }`}
              >
                Ask an Expert
              </button>
            </div>
          </div>

          {successInfo ? (
            <div className="mt-8 bg-white rounded-lg border border-[#1F4D36]/30 p-8">
              <div className="flex items-start gap-4">
                <CheckCircle2 className="w-7 h-7 text-[#1F4D36] shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
                    Quotation Request Received (#INQ-{successInfo.id})
                  </h2>
                  <p className="mt-2 text-sm text-[#4D443C] leading-relaxed">
                    {successInfo.message}
                  </p>
                  <p className="mt-3 text-xs text-[#7A6A58]">
                    Your contact details are stored privately for store follow-up only and are never displayed publicly.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSuccessInfo(null);
                        setRequirements('');
                        setQuantity('');
                      }}
                      className="px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
                    >
                      Submit Another Request
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('/catalog')}
                      className="px-5 py-2.5 text-sm font-medium border border-[#E2D9CC] text-[#1C1B18] rounded-md hover:bg-[#EFE9DF]"
                    >
                      Continue Browsing Catalog
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-8 bg-white rounded-lg border border-[#E2D9CC] p-7 space-y-5"
            >
              {/* Hidden honeypot field for spam protection */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="website-field">Website</label>
                <input
                  id="website-field"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={websiteHoneypot}
                  onChange={(e) => setWebsiteHoneypot(e.target.value)}
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Your name or studio name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="+91 98XXX XXXXX"
                    className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    City / Delivery Location *
                  </label>
                  <input
                    required
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bengaluru"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-[#EFE9DF]">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Product Category
                  </label>
                  <select
                    value={productCategory}
                    onChange={(e) => setProductCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  >
                    <option value="">Not sure — recommend best option</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Brand Preference
                  </label>
                  <select
                    value={brandPreference}
                    onChange={(e) => setBrandPreference(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                  >
                    <option value="">Open to store recommendation</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.name}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {productName && (
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Selected Product
                  </label>
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Required Thickness
                  </label>
                  <input
                    type="text"
                    value={thickness}
                    onChange={(e) => setThickness(e.target.value)}
                    placeholder="e.g. 19mm, 12mm, 6mm"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Approx. Quantity
                  </label>
                  <input
                    type="text"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 25 sheets / 40 cu.ft"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                    Project Type
                  </label>
                  <select
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  >
                    <option>Residential Interiors</option>
                    <option>Modular Kitchen</option>
                    <option>Wardrobes &amp; Bedroom</option>
                    <option>Office / Commercial Fit-Out</option>
                    <option>Furniture Manufacturing</option>
                    <option>Doors &amp; Frames</option>
                    <option>Contractor / Bulk Supply</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1C1B18] mb-1.5">
                  Additional Requirements &amp; Project Notes
                </label>
                <textarea
                  rows={4}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Share room conditions, timeline, preferred finishes, or questions for our timber desk..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md focus:outline-none focus:border-[#1F4D36]"
                />
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] disabled:opacity-60 text-white rounded-md transition-colors"
                >
                  {submitting ? 'Submitting Inquiry...' : 'Submit Inquiry'}
                </button>
                <a
                  href={buildWhatsAppUrl(
                    settings,
                    `Hello ${settings.businessName}, I'd like a quote for ${productName || productCategory || 'plywood & timber'} (${thickness || 'standard'}, Qty: ${quantity || 'TBD'}).`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackMarketingEvent('whatsapp_click', { location: 'quote_form' })}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-[#E2D9CC] bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#1F4D36]" />
                  Send via WhatsApp
                </a>
              </div>
            </form>
          )}
        </div>

        {/* Right Sidebar: Direct Trade Desk */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="bg-[#26180F] text-[#FAF8F5] rounded-lg p-7">
            <h2 className="font-display text-xl font-semibold text-white">
              Speak Directly With Our Desk
            </h2>
            <p className="mt-2.5 text-sm text-[#D9C8B2] leading-relaxed">
              Need immediate stock confirmation or bulk architect trade pricing? Call or message our showroom specialists during business hours.
            </p>
            <div className="mt-6 space-y-3">
              <a
                href={`tel:${settings.phoneNumber.replace(/\s+/g, '')}`}
                onClick={() => trackMarketingEvent('phone_click', { location: 'quote_sidebar' })}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-white text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors tabular-nums"
              >
                <Phone className="w-4 h-4 text-[#1F4D36]" />
                Call {settings.phoneNumber}
              </a>
              <a
                href={buildWhatsAppUrl(
                  settings,
                  `Hello ${settings.businessName}, please assist me with a material quotation.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackMarketingEvent('whatsapp_click', { location: 'quote_sidebar' })}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#286346] text-white rounded-md transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Trade Desk
              </a>
            </div>
            <p className="mt-5 pt-4 border-t border-white/10 text-xs text-[#D9C8B2]">
              {settings.businessHours}
            </p>
          </div>

          <div className="bg-white rounded-lg border border-[#E2D9CC] p-6">
            <h3 className="font-display text-base font-semibold text-[#1C1B18]">
              Not sure about sheet count?
            </h3>
            <p className="mt-1.5 text-sm text-[#574E45] leading-relaxed">
              Use our Smart Material Calculator to estimate structural sheets, backing ply, and wastage before finalizing your quote.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('/calculator')}
              className="mt-4 text-sm font-medium text-[#1F4D36] hover:underline"
            >
              Launch Material Calculator →
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
