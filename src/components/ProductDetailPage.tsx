import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  GitCompareArrows,
  Maximize2,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { ProductItem, QuotePrefill, SiteSettings } from '../types/store.ts';
import { SafeImage } from './SafeImage.tsx';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';
import { downloadProductBrochurePdf } from '../lib/pdf-generator.ts';

interface ProductDetailPageProps {
  product: ProductItem;
  allProducts: ProductItem[];
  settings: SiteSettings;
  compareIds: number[];
  onToggleCompare: (product: ProductItem) => void;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

export function ProductDetailPage({
  product,
  allProducts,
  settings,
  compareIds,
  onToggleCompare,
  onNavigate,
  onRequestQuote,
}: ProductDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedThickness, setSelectedThickness] = useState(
    product.thicknesses[product.thicknesses.length - 1] || ''
  );
  const [selectedDimension, setSelectedDimension] = useState(
    product.dimensions[0] || ''
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    setSelectedThickness(product.thicknesses[product.thicknesses.length - 1] || '');
    setSelectedDimension(product.dimensions[0] || '');
    trackMarketingEvent('product_view', {
      product_name: product.name,
      category: product.categoryName,
    });
  }, [product.id, product.name, product.categoryName, product.thicknesses, product.dimensions]);

  // Inject Product Schema.org JSON-LD for SEO
  useEffect(() => {
    const scriptId = 'product-jsonld-schema';
    const existing = document.getElementById(scriptId);
    if (existing) existing.remove();

    const schemaObj = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      brand: { '@type': 'Brand', name: product.brandName },
      category: product.categoryName,
      description: product.durabilityInfo,
      offers: {
        '@type': 'Offer',
        priceCurrency: settings.currencySymbol === '₹' ? 'INR' : 'USD',
        price: product.pricePerUnit,
        availability:
          product.availability === 'Out of Stock'
            ? 'https://schema.org/OutOfStock'
            : 'https://schema.org/InStock',
      },
    };

    const script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(schemaObj);
    document.head.appendChild(script);

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [product, settings.currencySymbol]);

  const images = product.images.length > 0 ? product.images : [];
  const activeImage = images[activeImageIdx] || images[0];
  const isComparing = compareIds.includes(product.id);

  const relatedProducts = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categoryGroup === product.categoryGroup ||
          p.categoryId === product.categoryId)
    )
    .slice(0, 3);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-[#7A6A58] mb-6"
      >
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() => onNavigate('/catalog')}
          className="hover:text-[#1C1B18]"
        >
          Catalog
        </button>
        <span>/</span>
        <button
          type="button"
          onClick={() =>
            onNavigate(`/catalog?category=${encodeURIComponent(product.categorySlug)}`)
          }
          className="hover:text-[#1C1B18]"
        >
          {product.categoryName}
        </button>
        <span>/</span>
        <span className="text-[#1C1B18] font-medium">{product.name}</span>
      </nav>

      {/* Top Split: Sticky Image Gallery + Contiguous Specification/Inquiry Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: High-Resolution Gallery with Hover-to-Zoom + Lightbox */}
        <div className="lg:col-span-7 space-y-4">
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setZoomPos(null)}
            className="relative aspect-[4/3] bg-[#EFE9DF] rounded-lg border border-[#E2D9CC] overflow-hidden cursor-zoom-in"
          >
            {activeImage && (
              <div
                className="w-full h-full transition-transform duration-150"
                style={
                  zoomPos
                    ? {
                        transform: 'scale(1.65)',
                        transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                      }
                    : undefined
                }
              >
                <SafeImage
                  src={activeImage.url}
                  alt={`${product.name} — ${activeImage.label}`}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
              <span className="px-3 py-1.5 text-xs bg-[#1C1B18]/80 text-white rounded-md">
                {activeImage?.angle} · {activeImage?.label}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label="Open full-screen viewer"
                className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/95 text-[#1C1B18] rounded-md shadow-sm hover:bg-white"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                Full Screen
              </button>
            </div>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[4/3] rounded-md overflow-hidden border-2 transition-colors ${
                    activeImageIdx === idx
                      ? 'border-[#1F4D36]'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <SafeImage
                    src={img.url}
                    alt={img.label}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Core Cross-Section Architectural Diagram */}
          <div className="bg-white rounded-lg border border-[#E2D9CC] p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display text-base font-semibold text-[#1C1B18]">
                  Cross-Band Core Structure &amp; Surface Profile
                </h2>
                <p className="text-xs text-[#7A6A58]">
                  Core: {product.coreMaterial} · Finish: {product.surfaceFinish}
                </p>
              </div>
            </div>
            <svg
              viewBox="0 0 640 120"
              role="img"
              aria-label="Cross-banded wood core layer illustration"
              className="w-full h-24 rounded-md bg-[#FAF8F5] border border-[#EFE9DF]"
            >
              <rect x="20" y="16" width="600" height="12" fill="#8C6239" />
              <rect x="20" y="28" width="600" height="14" fill="#D2B48C" />
              <rect x="20" y="42" width="600" height="14" fill="#A67B5B" />
              <rect x="20" y="56" width="600" height="16" fill="#C49A6C" />
              <rect x="20" y="72" width="600" height="14" fill="#A67B5B" />
              <rect x="20" y="86" width="600" height="14" fill="#D2B48C" />
              <rect x="20" y="100" width="600" height="12" fill="#8C6239" />
              <text x="32" y="25" fontSize="9" fill="#FFFFFF" fontFamily="monospace">
                CALIBRATED FACE VENEER
              </text>
              <text x="32" y="67" fontSize="9" fill="#26180F" fontFamily="monospace">
                CROSS-BANDED HIGH-DENSITY CORE LAYERS (PHENOLIC / GRADE-SPEC BOND)
              </text>
            </svg>
          </div>
        </div>

        {/* Right: Contiguous Purchase & Specification Module */}
        <div className="lg:col-span-5 bg-white rounded-lg border border-[#E2D9CC] p-7 lg:sticky lg:top-24">
          <div className="flex items-center justify-between gap-2 text-xs text-[#7A6A58]">
            <span>
              {product.brandName} · {product.categoryName}
            </span>
            <span className="font-medium text-[#1F4D36]">{product.availability}</span>
          </div>

          <h1 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-[#1C1B18]">
            {product.name}
          </h1>
          <p className="mt-1.5 text-sm text-[#574E45]">{product.grade}</p>

          <div className="mt-5 pb-5 border-b border-[#EFE9DF]">
            <p className="font-mono text-2xl font-semibold text-[#3B2618] tabular-nums">
              {settings.currencySymbol}
              {product.pricePerUnit.toLocaleString()}{' '}
              <span className="text-sm font-normal text-[#7A6A58]">
                {product.priceUnit} (indicative)
              </span>
            </p>
            {product.isSample && (
              <p className="mt-1 text-xs text-[#7A6A58]">
                Sample catalog rate · Request a confirmed volume quote for your project.
              </p>
            )}
          </div>

          {/* Interactive Thickness Selector */}
          <div className="mt-5">
            <label className="block text-xs font-semibold text-[#1C1B18] mb-2">
              Select Thickness
            </label>
            <div className="flex flex-wrap gap-2">
              {product.thicknesses.map((th) => (
                <button
                  key={th}
                  type="button"
                  onClick={() => setSelectedThickness(th)}
                  className={`px-3.5 py-2 text-xs font-mono tabular-nums rounded-md border transition-colors ${
                    selectedThickness === th
                      ? 'bg-[#3B2618] text-white border-[#3B2618]'
                      : 'bg-[#FAF8F5] text-[#1C1B18] border-[#E2D9CC] hover:border-[#B58B5B]'
                  }`}
                >
                  {th}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Dimension Selector */}
          <div className="mt-5">
            <label className="block text-xs font-semibold text-[#1C1B18] mb-2">
              Available Sheet Dimensions
            </label>
            <div className="flex flex-wrap gap-2">
              {product.dimensions.map((dim) => (
                <button
                  key={dim}
                  type="button"
                  onClick={() => setSelectedDimension(dim)}
                  className={`px-3.5 py-2 text-xs font-mono tabular-nums rounded-md border transition-colors ${
                    selectedDimension === dim
                      ? 'bg-[#3B2618] text-white border-[#3B2618]'
                      : 'bg-[#FAF8F5] text-[#1C1B18] border-[#E2D9CC] hover:border-[#B58B5B]'
                  }`}
                >
                  {dim}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() =>
                onRequestQuote({
                  inquiryType: 'quote',
                  productCategory: product.categoryName,
                  productName: product.name,
                  brandPreference: product.brandName,
                  thickness: selectedThickness,
                  requirements: `Preferred sheet dimension: ${selectedDimension}.`,
                })
              }
              className="w-full py-3 px-5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors"
            >
              Request Price &amp; Trade Quote
            </button>

            <a
              href={buildWhatsAppUrl(
                settings,
                `Hello ${settings.businessName}, please share current pricing and stock for ${product.name} (${selectedThickness}, ${selectedDimension}).`
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() =>
                trackMarketingEvent('whatsapp_click', { product: product.name })
              }
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] border border-[#E2D9CC] rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#1F4D36]" />
              WhatsApp Inquiry for This Material
            </a>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium rounded-md border transition-colors ${
                  isComparing
                    ? 'bg-[#3B2618] text-white border-[#3B2618]'
                    : 'bg-white text-[#1C1B18] border-[#E2D9CC] hover:bg-[#EFE9DF]'
                }`}
              >
                <GitCompareArrows className="w-3.5 h-3.5" />
                {isComparing ? 'In Compare' : 'Compare'}
              </button>
              <button
                type="button"
                onClick={() => {
                  downloadProductBrochurePdf(product, settings);
                  trackMarketingEvent('guide_download', { product: product.slug });
                }}
                className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 text-xs font-medium bg-white text-[#1C1B18] border border-[#E2D9CC] hover:bg-[#EFE9DF] rounded-md transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                Brochure PDF
              </button>
            </div>
          </div>

          {/* Key Features Summary */}
          <div className="mt-6 pt-6 border-t border-[#EFE9DF]">
            <h2 className="text-xs font-semibold text-[#1C1B18] mb-3">Key Highlights</h2>
            <ul className="space-y-2 text-sm text-[#4D443C]">
              {product.keyFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#1F4D36] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Full Technical Specification Sheet */}
      <section className="mt-14 bg-white rounded-lg border border-[#E2D9CC] p-7 sm:p-9">
        <h2 className="font-display text-2xl font-semibold text-[#1C1B18] mb-6">
          Technical Specifications &amp; Handling
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-6 text-sm">
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Product Grade</p>
            <p className="mt-1 font-medium text-[#1C1B18]">{product.grade}</p>
          </div>
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Core Material</p>
            <p className="mt-1 font-medium text-[#1C1B18]">{product.coreMaterial}</p>
          </div>
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Surface Finish</p>
            <p className="mt-1 font-medium text-[#1C1B18]">{product.surfaceFinish}</p>
          </div>
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Moisture Resistance</p>
            <p className="mt-1 font-medium text-[#1C1B18]">{product.moistureResistance}</p>
          </div>
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Strength Characteristics</p>
            <p className="mt-1 font-medium text-[#1C1B18]">{product.strengthRating}</p>
          </div>
          <div className="pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Recommended Applications</p>
            <p className="mt-1 font-medium text-[#1C1B18]">
              {product.applications.join(' · ')}
            </p>
          </div>
          <div className="md:col-span-2 pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Durability Information</p>
            <p className="mt-1 text-[#4D443C] leading-relaxed">{product.durabilityInfo}</p>
          </div>
          <div className="md:col-span-2 pb-4 border-b border-[#EFE9DF]">
            <p className="text-xs text-[#7A6A58]">Installation &amp; Site Handling</p>
            <p className="mt-1 text-[#4D443C] leading-relaxed">
              {product.installationNotes}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-xs text-[#7A6A58]">Verified Certifications &amp; Standards</p>
            <p className="mt-1 text-[#4D443C]">
              {product.certifications.length > 0
                ? product.certifications.join(' · ')
                : 'Batch conformity documentation available upon request.'}
            </p>
          </div>
        </div>
      </section>

      {/* Related Materials */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
              Related Materials
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('/catalog')}
              className="inline-flex items-center gap-1 text-sm font-medium text-[#1F4D36] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Catalog
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedProducts.map((rel) => (
              <article
                key={rel.id}
                className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onNavigate(`/product/${rel.slug}`)}
                  className="aspect-[4/3] bg-[#EFE9DF] overflow-hidden"
                >
                  <SafeImage
                    src={rel.images[0]?.url || ''}
                    alt={rel.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#7A6A58]">
                    {rel.brandName} · {rel.categoryName}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/product/${rel.slug}`)}
                    className="mt-1 text-left font-display text-base font-semibold text-[#1C1B18] hover:text-[#1F4D36]"
                  >
                    {rel.name}
                  </button>
                  <p className="mt-2 font-mono text-sm font-semibold text-[#3B2618] tabular-nums">
                    {settings.currencySymbol}
                    {rel.pricePerUnit.toLocaleString()} {rel.priceUnit}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Full-Screen Lightbox Viewer */}
      {lightboxOpen && activeImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full-screen product image viewer"
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close full-screen viewer"
            className="absolute top-5 right-5 p-2.5 rounded-md bg-white/10 text-white hover:bg-white/20"
          >
            <X className="w-6 h-6" />
          </button>

          <div className="relative max-w-4xl w-full flex items-center justify-center">
            {images.length > 1 && (
              <button
                type="button"
                onClick={() =>
                  setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
                }
                aria-label="Previous image"
                className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 mr-3"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <img
              src={activeImage.url}
              alt={activeImage.label}
              referrerPolicy="no-referrer"
              className="max-h-[78vh] max-w-full rounded-md object-contain"
            />
            {images.length > 1 && (
              <button
                type="button"
                onClick={() => setActiveImageIdx((prev) => (prev + 1) % images.length)}
                aria-label="Next image"
                className="p-3 rounded-full bg-white/10 text-white hover:bg-white/20 ml-3"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>
          <p className="mt-4 text-sm text-white/80">
            {activeImage.angle} — {activeImage.label} ({activeImageIdx + 1} / {images.length})
          </p>
        </div>
      )}
    </div>
  );
}
