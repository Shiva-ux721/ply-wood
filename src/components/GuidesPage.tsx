import React, { useState } from 'react';
import { BookOpen, Download, MessageCircle, X } from 'lucide-react';
import type { GuideItem, QuotePrefill, SiteSettings } from '../types/store.ts';
import { downloadGuidePdf } from '../lib/pdf-generator.ts';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';

interface GuidesPageProps {
  guides: GuideItem[];
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

export function GuidesPage({
  guides,
  settings,
  onNavigate,
  onRequestQuote,
}: GuidesPageProps) {
  const [activeGuide, setActiveGuide] = useState<GuideItem | null>(null);

  const handleDownload = (guide: GuideItem) => {
    downloadGuidePdf(guide, settings);
    trackMarketingEvent('guide_download', { guide: guide.slug });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Material Guides</span>
      </nav>

      <div className="pb-8 border-b border-[#E2D9CC]">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
          Downloadable Plywood &amp; Timber Guides
        </h1>
        <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
          Practical technical references prepared for architects, interior designers, contractors, and homeowners. Read online or download print-ready PDF sheets.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-7">
        {guides.map((guide, index) => (
          <article
            key={guide.id}
            className="bg-white rounded-lg border border-[#E2D9CC] p-7 flex flex-col justify-between"
          >
            <div>
              <p className="text-xs font-mono text-[#7A6A58]">
                Guide 0{index + 1} · PDF Technical Reference
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-[#1C1B18]">
                {guide.title}
              </h2>
              <p className="mt-2.5 text-sm text-[#574E45] leading-relaxed">
                {guide.summary}
              </p>

              <ul className="mt-4 pt-4 border-t border-[#EFE9DF] space-y-1.5 text-xs text-[#4D443C]">
                {guide.topics.map((topic) => (
                  <li key={topic}>· {topic}</li>
                ))}
              </ul>
            </div>

            <div className="mt-6 pt-4 border-t border-[#EFE9DF] flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => handleDownload(guide)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Download Guide (PDF)
              </button>
              <button
                type="button"
                onClick={() => setActiveGuide(guide)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border border-[#E2D9CC] text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Read Online
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Ask an Expert Banner */}
      <section className="mt-14 bg-[#EFE9DF] rounded-lg border border-[#E2D9CC] p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="max-w-xl">
          <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
            Not sure which plywood is right for your project?
          </h2>
          <p className="mt-2 text-sm text-[#4D443C] leading-relaxed">
            Our team can help you choose the right grade, thickness, core timber, and laminate combination for your site conditions and budget.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onRequestQuote({ inquiryType: 'expert' })}
            className="px-5 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors"
          >
            Request Expert Consultation
          </button>
          <a
            href={buildWhatsAppUrl(
              settings,
              `Hello ${settings.businessName}, I would like expert advice choosing the right plywood and timber for my project.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackMarketingEvent('whatsapp_click', { location: 'guides' })}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-white border border-[#E2D9CC] text-[#1C1B18] hover:bg-[#FAF8F5] rounded-md transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#1F4D36]" />
            Chat on WhatsApp
          </a>
        </div>
      </section>

      {/* Online Reader Modal */}
      {activeGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeGuide.title}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-lg border border-[#E2D9CC] max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden shadow-xl">
            <div className="p-6 border-b border-[#EFE9DF] flex items-start justify-between gap-4">
              <div>
                <p className="text-xs text-[#7A6A58]">Material Specification Guide</p>
                <h3 className="mt-1 font-display text-xl font-semibold text-[#1C1B18]">
                  {activeGuide.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide reader"
                className="p-2 rounded-md hover:bg-[#EFE9DF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto whitespace-pre-line text-sm text-[#3B332C] leading-relaxed">
              {activeGuide.contentBody}
            </div>
            <div className="p-5 border-t border-[#EFE9DF] bg-[#FAF8F5] flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleDownload(activeGuide)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF Copy
              </button>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                className="px-4 py-2.5 text-xs font-medium border border-[#E2D9CC] text-[#1C1B18] rounded-md hover:bg-[#EFE9DF]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
