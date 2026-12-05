import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Compass,
  GitCompareArrows,
  Headphones,
  Layers,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  Tag,
} from 'lucide-react';
import type {
  CategoryItem,
  ColorSwatchItem,
  ProductItem,
  ProjectItem,
  QuotePrefill,
  SiteSettings,
  TestimonialItem,
} from '../types/store.ts';
import { SafeImage } from './SafeImage.tsx';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';

interface HomePageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  products: ProductItem[];
  colors: ColorSwatchItem[];
  projects: ProjectItem[];
  testimonials: TestimonialItem[];
  compareIds: number[];
  onToggleCompare: (product: ProductItem) => void;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_plywood_architectural_1796468137615.jpg';

const BUSINESS_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    title: 'Verified Material Grades',
    description:
      'Calibrated IS:710 marine, IS:303 BWR/MR sheets, and kiln-dried solid timber stocked from vetted mills.',
  },
  {
    icon: Layers,
    title: 'Complete Wood Inventory',
    description:
      'Plywood, HDHMR, block boards, solid-core doors, veneers, and HPL laminates available under one roof.',
  },
  {
    icon: Compass,
    title: 'Specification Guidance',
    description:
      'Practical material matching for architects, interior studios, contractors, and residential homeowners.',
  },
  {
    icon: Tag,
    title: 'Transparent Trade Pricing',
    description:
      'Clear indicative rates with structured volume quotations for turnkey residential and commercial orders.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Project Support',
    description:
      'Batch inspection, sheet cutting coordination, and responsive WhatsApp and showroom desk assistance.',
  },
  {
    icon: Award,
    title: 'Consistent Stock Readiness',
    description:
      'Flat-stored climate-protected warehousing designed to preserve sheet flatness and core integrity.',
  },
];

const APPLICATIONS_LIST = [
  {
    title: 'Modular Kitchens',
    spec: 'IS:710 Marine & BWP Plywood · HDHMR Shutters',
    detail: 'High-moisture resilience for under-sink carcasses paired with smooth CNC-ready shutter cores.',
    filter: 'Modular Kitchens',
  },
  {
    title: 'Wardrobes & Storage',
    spec: 'Pine Block Boards · BWR & MR Plywood',
    detail: 'Warp-resistant full-height shutters and high screw-holding carcass assemblies.',
    filter: 'Wardrobes',
  },
  {
    title: 'Furniture Manufacturing',
    spec: 'Kiln-Dried Teak, Walnut & Oak · Calibrated Ply',
    detail: 'Seasoned solid hardwoods and void-free plywood engineered for precision joinery.',
    filter: 'Furniture Manufacturing',
  },
  {
    title: 'Office Interiors',
    spec: 'Pre-Laminated Boards · Matte 1.0mm HPL',
    detail: 'Scratch-resistant workstation surfaces and acoustic timber wall paneling systems.',
    filter: 'Office Interiors',
  },
  {
    title: 'Wall Paneling & Flooring',
    spec: 'Natural Crown Veneers · Decorative Teak Ply',
    detail: 'Book-matched architectural flitches and fluted walnut louvers for cohesive elevations.',
    filter: 'Flooring and Wall Paneling',
  },
  {
    title: 'Doors & Partitions',
    spec: 'IS:2202 Solid-Core Flush Doors · Teak Frames',
    detail: 'Dimensionally stable timber-core doors reinforced for modern mortise and smart locks.',
    filter: 'Doors and Partitions',
  },
];

export function HomePage({
  settings,
  categories,
  products,
  colors,
  projects,
  testimonials,
  compareIds,
  onToggleCompare,
  onNavigate,
  onRequestQuote,
}: HomePageProps) {
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 6);
  const featuredColors = (
    colors.filter((c) => c.isFeatured).length > 0
      ? colors.filter((c) => c.isFeatured)
      : colors
  ).slice(0, 6);
  const previewProjects = projects.slice(0, 3);

  return (
    <div>
      {/* 1. Architectural Hero Section */}
      <section className="relative bg-[#26180F] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={HERO_IMAGE}
            alt="Architectural plywood sheets and walnut timber showroom display"
            loading="eager"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1C1B18]/90 via-[#1C1B18]/65 to-[#1C1B18]/30" />
        </div>

        <div className="relative max-w-[1280px] mx-auto px-5 sm:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#D9C8B2] tracking-wide mb-4">
              {settings.businessName} · {settings.city}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-semibold leading-[1.1] tracking-tight text-white">
              {settings.heroHeadline}
            </h1>
            <p className="mt-6 text-base sm:text-lg text-[#EFE9DF]/90 leading-relaxed max-w-xl">
              {settings.heroSubheadline}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('/catalog')}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#286346] text-white rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                Explore Products
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onRequestQuote({ inquiryType: 'quote' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                Get a Free Quote
              </button>
              <a
                href={buildWhatsAppUrl(
                  settings,
                  `Hello ${settings.businessName}, I am looking for plywood and timber materials for my project.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackMarketingEvent('whatsapp_click', { location: 'hero' })}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-medium border border-white/35 text-white hover:bg-white/10 rounded-md transition-colors duration-150 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Desk
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust & Business Highlights */}
      <section className="border-b border-[#E2D9CC] bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {BUSINESS_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-md bg-[#EFE9DF] text-[#3B2618] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-semibold text-[#1C1B18]">
                      {item.title}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#574E45] leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Featured Product Categories */}
      <section className="py-20 bg-[#FAF8F5]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#7A6A58] mb-2">
                Complete Architectural Collection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
                Explore Material Categories
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/catalog')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4D36] hover:text-[#163A28] whitespace-nowrap"
            >
              Browse Full Catalog
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <article
                key={cat.id}
                className="group bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#EFE9DF]">
                  <SafeImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-xs text-[#7A6A58]">{cat.groupName}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#1C1B18]">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#574E45] leading-relaxed flex-1">
                    {cat.description}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/catalog?category=${encodeURIComponent(cat.slug)}`)}
                    className="mt-4 pt-3 border-t border-[#EFE9DF] inline-flex items-center justify-between w-full text-sm font-medium text-[#1F4D36] hover:text-[#163A28]"
                  >
                    <span>View Products</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Products */}
      <section className="py-20 bg-white border-y border-[#E2D9CC]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#7A6A58] mb-2">
                Architect & Contractor Selections · Sample Inventory Replaceable in Admin
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
                Featured Materials
              </h2>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('/compare')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#3B2618] hover:text-[#1F4D36] whitespace-nowrap"
              >
                <GitCompareArrows className="w-4 h-4" />
                Compare Grades
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/catalog')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4D36] hover:text-[#163A28] whitespace-nowrap"
              >
                All {products.length} Products
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => {
              const isComparing = compareIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="bg-[#FAF8F5] rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(`/product/${product.slug}`)}
                    className="block text-left aspect-[4/3] overflow-hidden bg-[#EFE9DF]"
                  >
                    <SafeImage
                      src={product.images[0]?.url || ''}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#7A6A58]">
                      <span>
                        {product.brandName} · {product.categoryName}
                      </span>
                      <span className="font-medium text-[#1F4D36]">{product.availability}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onNavigate(`/product/${product.slug}`)}
                      className="mt-2 text-left font-display text-lg font-semibold text-[#1C1B18] hover:text-[#1F4D36] transition-colors"
                    >
                      {product.name}
                    </button>

                    <p className="mt-2 font-mono text-sm font-semibold text-[#3B2618] tabular-nums">
                      Indicative {settings.currencySymbol}
                      {product.pricePerUnit.toLocaleString()} {product.priceUnit}
                    </p>

                    <div className="mt-4 pt-4 border-t border-[#E2D9CC] space-y-1.5 text-xs text-[#574E45]">
                      <p>
                        <span className="font-medium text-[#1C1B18]">Thicknesses:</span>{' '}
                        <span className="tabular-nums">{product.thicknesses.join(', ')}</span>
                      </p>
                      <p>
                        <span className="font-medium text-[#1C1B18]">Dimensions:</span>{' '}
                        <span className="tabular-nums">{product.dimensions.join(', ')}</span>
                      </p>
                      <p className="line-clamp-2 pt-1">{product.keyFeatures[0]}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-[#E2D9CC] flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onRequestQuote({
                            inquiryType: 'quote',
                            productCategory: product.categoryName,
                            productName: product.name,
                            brandPreference: product.brandName,
                            thickness: product.thicknesses[product.thicknesses.length - 1],
                          })
                        }
                        className="flex-1 px-4 py-2.5 text-xs font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap"
                      >
                        Request Price
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${product.slug}`)}
                        className="px-4 py-2.5 text-xs font-medium border border-[#3B2618]/25 text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors whitespace-nowrap"
                      >
                        View Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(product)}
                        aria-label={isComparing ? 'Remove from comparison' : 'Add to comparison'}
                        title={isComparing ? 'Added to comparison' : 'Compare material'}
                        className={`p-2.5 rounded-md border transition-colors ${
                          isComparing
                            ? 'bg-[#3B2618] text-white border-[#3B2618]'
                            : 'border-[#E2D9CC] text-[#4D443C] hover:bg-[#EFE9DF]'
                        }`}
                      >
                        <GitCompareArrows className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4B. Colour & Surface Swatch Catalog Preview */}
      {featuredColors.length > 0 && (
        <section className="py-20 bg-[#FAF8F5] border-b border-[#E2D9CC]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
              <div>
                <p className="text-xs font-medium text-[#7A6A58] mb-2">
                  Laminates, Veneers, Acrylics &amp; Fluted Louvers
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
                  Colour &amp; Surface Swatch Catalog
                </h2>
                <p className="mt-2.5 text-sm text-[#574E45] max-w-2xl leading-relaxed">
                  Explore calibrated architectural shades, inspect undertones under daylight and warm LED presets, pair up to 4 finishes side by side, and request physical sample swatches.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/colors')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Explore Colour Catalog
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
              {featuredColors.map((swatch) => {
                const isFluted = swatch.surfaceType.toLowerCase().includes('fluted');
                const isWood =
                  swatch.colorFamily === 'Woodgrains' ||
                  swatch.surfaceType.toLowerCase().includes('veneer') ||
                  swatch.surfaceType.toLowerCase().includes('timber');
                const secondary = swatch.secondaryHex || swatch.hexColor;
                const backgroundStyle = isFluted
                  ? {
                      backgroundColor: swatch.hexColor,
                      backgroundImage: `repeating-linear-gradient(90deg, ${swatch.hexColor} 0px, ${swatch.hexColor} 8px, ${secondary} 8px, ${secondary} 14px)`,
                    }
                  : isWood
                    ? {
                        backgroundColor: swatch.hexColor,
                        backgroundImage: `repeating-linear-gradient(102deg, ${swatch.hexColor} 0px, ${swatch.hexColor} 14px, ${secondary} 18px, ${swatch.hexColor} 28px)`,
                      }
                    : {
                        backgroundColor: swatch.hexColor,
                        backgroundImage: `linear-gradient(145deg, ${swatch.hexColor} 0%, ${secondary} 100%)`,
                      };

                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => onNavigate('/colors')}
                    className="group text-left bg-white rounded-lg border border-[#E2D9CC] overflow-hidden hover:border-[#B58B5B] hover:-translate-y-0.5 transition-all duration-150"
                  >
                    <div
                      className="aspect-[4/3] w-full border-b border-[#EFE9DF]"
                      style={backgroundStyle}
                    />
                    <div className="p-3.5">
                      <p className="font-mono text-[11px] font-medium text-[#7A6A58] tabular-nums">
                        {swatch.code}
                      </p>
                      <h3 className="mt-0.5 font-display text-sm font-semibold text-[#1C1B18] group-hover:text-[#1F4D36] transition-colors truncate">
                        {swatch.name}
                      </h3>
                      <p className="mt-1 text-xs text-[#574E45] truncate">
                        {swatch.surfaceType}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 5. Plywood Comparison Reference & Interactive Tools Strip */}
      <section className="py-20 bg-[#EFE9DF]/65">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#7A6A58] mb-2">
                Engineering Reference
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1B18]">
                Selecting the Right Plywood Grade
              </h2>
              <p className="mt-3 text-sm text-[#574E45] leading-relaxed">
                Match structural cost and moisture tolerance to each room rather than over-specifying dry spaces or under-specifying wet kitchen cabinets.
              </p>

              <div className="mt-6 bg-white rounded-lg border border-[#E2D9CC] overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E2D9CC] bg-[#FAF8F5] text-[#3B2618]">
                      <th className="py-3.5 px-4 font-semibold">Feature</th>
                      <th className="py-3.5 px-4 font-semibold">Commercial (MR)</th>
                      <th className="py-3.5 px-4 font-semibold">BWR Grade</th>
                      <th className="py-3.5 px-4 font-semibold">Marine (IS:710)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DF] text-[#4D443C]">
                    <tr>
                      <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Typical application</td>
                      <td className="py-3.5 px-4">Dry indoor furniture</td>
                      <td className="py-3.5 px-4">Moisture-prone interiors</td>
                      <td className="py-3.5 px-4">High-moisture applications</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Moisture resistance</td>
                      <td className="py-3.5 px-4">Limited</td>
                      <td className="py-3.5 px-4">Higher</td>
                      <td className="py-3.5 px-4">High, subject to grade</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Suitable for kitchens</td>
                      <td className="py-3.5 px-4">Dry areas only</td>
                      <td className="py-3.5 px-4">Suitable applications</td>
                      <td className="py-3.5 px-4">Suitable applications</td>
                    </tr>
                    <tr>
                      <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Typical cost tier</td>
                      <td className="py-3.5 px-4">Lower</td>
                      <td className="py-3.5 px-4">Medium</td>
                      <td className="py-3.5 px-4">Higher</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-[#6B5E52] leading-relaxed">
                Important note: Actual performance depends on the product&apos;s verified grade, certification, manufacturing quality, edge sealing, and intended use. No plywood should be treated as completely waterproof or termite-proof without proper installation and site protection.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-lg border border-[#E2D9CC] p-7">
                <Calculator className="w-6 h-6 text-[#1F4D36] mb-3" />
                <h3 className="font-display text-xl font-semibold text-[#1C1B18]">
                  Smart Material Calculator
                </h3>
                <p className="mt-2 text-sm text-[#574E45] leading-relaxed">
                  Estimate plywood sheets, wastage allowance, backing panels, and edge banding for rooms, wardrobes, kitchens, and custom furniture.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/calculator')}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors"
                >
                  Open Calculator
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white rounded-lg border border-[#E2D9CC] p-7">
                <BookOpen className="w-6 h-6 text-[#3B2618] mb-3" />
                <h3 className="font-display text-xl font-semibold text-[#1C1B18]">
                  Downloadable Material Guides
                </h3>
                <p className="mt-2 text-sm text-[#574E45] leading-relaxed">
                  Download concise PDF specification guides covering Marine vs BWR vs Commercial grades, MDF vs HDHMR, thickness selection, and wood care.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('/guides')}
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#3B2618]/25 text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors"
                >
                  View PDF Guides
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Applications & Project Gallery Preview */}
      <section className="py-20 bg-[#FAF8F5]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-medium text-[#7A6A58] mb-2">
                Where Our Materials Perform
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
                Applications &amp; Project Showcase
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/projects')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1F4D36] hover:text-[#163A28] whitespace-nowrap"
            >
              Explore Project Gallery
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-14">
            {APPLICATIONS_LIST.map((app) => (
              <button
                key={app.title}
                type="button"
                onClick={() => onNavigate(`/catalog?application=${encodeURIComponent(app.filter)}`)}
                className="text-left p-6 bg-white rounded-lg border border-[#E2D9CC] hover:border-[#B58B5B] transition-colors"
              >
                <p className="text-xs text-[#7A6A58]">{app.spec}</p>
                <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1C1B18]">
                  {app.title}
                </h3>
                <p className="mt-2 text-sm text-[#574E45] leading-relaxed">{app.detail}</p>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
            {previewProjects.map((project) => (
              <article
                key={project.id}
                className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-[#EFE9DF] overflow-hidden">
                  <SafeImage
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-xs text-[#7A6A58]">
                    {project.applicationCategory}
                    {project.isIllustrative ? ' · Illustrative Application' : ''}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold text-[#1C1B18]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#574E45] leading-relaxed flex-1">
                    {project.description}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestQuote({
                        inquiryType: 'quote',
                        projectType: project.applicationCategory,
                        requirements: `Interested in materials similar to "${project.title}": ${project.materialsUsed.join(', ')}`,
                      })
                    }
                    className="mt-4 pt-3 border-t border-[#EFE9DF] inline-flex items-center justify-between w-full text-sm font-medium text-[#1F4D36] hover:text-[#163A28]"
                  >
                    <span>Inquire About Materials</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Verified Customer Reviews (Strictly Genuine — No Fabricated Testimonials) */}
      <section className="py-20 bg-white border-t border-[#E2D9CC]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#7A6A58] mb-2">
                Verified Client Feedback
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1C1B18]">
                Customer Reviews
              </h2>
            </div>
            {settings.googleBusinessProfileUrl && (
              <a
                href={settings.googleBusinessProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-[#1F4D36] hover:underline"
              >
                View Google Business Reviews
              </a>
            )}
          </div>

          {testimonials.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((review) => (
                <article
                  key={review.id}
                  className="p-6 bg-[#FAF8F5] rounded-lg border border-[#E2D9CC] flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#B58B5B] mb-3"
                      aria-label={`Rated ${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-4 h-4 ${
                            idx < review.rating ? 'fill-current' : 'opacity-25'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#1C1B18] leading-relaxed">
                      &ldquo;{review.reviewText}&rdquo;
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#E2D9CC]">
                    <p className="text-sm font-semibold text-[#1C1B18]">
                      {review.customerName}
                    </p>
                    <p className="text-xs text-[#7A6A58]">
                      {review.roleAndFirm}
                      {review.projectContext ? ` · ${review.projectContext}` : ''}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="p-8 bg-[#FAF8F5] rounded-lg border border-[#E2D9CC] flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="max-w-2xl">
                <h3 className="font-display text-lg font-semibold text-[#1C1B18]">
                  Genuine Verified Reviews Only
                </h3>
                <p className="mt-2 text-sm text-[#574E45] leading-relaxed">
                  We never publish fabricated testimonials. Verified customer reviews added by the business owner in the Admin Dashboard—or linked via your Google Business Profile—will appear directly in this section.
                </p>
              </div>
              <div className="flex flex-wrap gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('/admin')}
                  className="px-4 py-2.5 text-sm font-medium border border-[#3B2618]/25 text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors whitespace-nowrap"
                >
                  Publish Reviews in Admin
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 8. Ask an Expert & Final CTA */}
      <section className="py-20 bg-[#3B2618] text-[#FAF8F5]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-[#D9C8B2] mb-2">
                Ask a Timber &amp; Plywood Specialist
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
                Let&apos;s Build Something Exceptional Together.
              </h2>
              <p className="mt-4 text-base text-[#EFE9DF]/85 leading-relaxed max-w-xl">
                Not sure which plywood is right for your project? Our team can help you choose the right grade, thickness, and surface finish for lasting durability and value.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3.5">
              <button
                type="button"
                onClick={() => onRequestQuote({ inquiryType: 'expert' })}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#1F4D36] hover:bg-[#286346] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                Contact Our Team
              </button>
              <button
                type="button"
                onClick={() => onRequestQuote({ inquiryType: 'quote' })}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md transition-colors whitespace-nowrap"
              >
                Request a Quote
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border border-white/30 text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
              >
                <MapPin className="w-4 h-4" />
                Visit Our Store
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
