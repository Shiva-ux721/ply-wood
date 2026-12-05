import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Layers,
  MessageCircle,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type {
  ColorSwatchItem,
  QuotePrefill,
  SiteSettings,
} from '../types/store.ts';
import { buildWhatsAppUrl, trackMarketingEvent } from '../lib/analytics.ts';

interface ColorCatalogPageProps {
  colors: ColorSwatchItem[];
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

type LightingPreset = 'daylight' | 'warm' | 'evening';

const LIGHTING_PRESETS: Record<
  LightingPreset,
  { label: string; filter: string; note: string }
> = {
  daylight: {
    label: 'Daylight 5000K',
    filter: 'brightness(1) saturate(1)',
    note: 'Neutral north-facing window light for true undertone inspection.',
  },
  warm: {
    label: 'Warm LED 3000K',
    filter: 'sepia(0.16) saturate(1.06) brightness(0.97)',
    note: 'Typical residential kitchen and living-room warm architectural LEDs.',
  },
  evening: {
    label: 'Evening 2400K',
    filter: 'sepia(0.28) brightness(0.84) contrast(1.04)',
    note: 'Low-glare ambient evening illumination.',
  },
};

const COLOR_FAMILIES = [
  'All',
  'Whites & Neutrals',
  'Warm Beiges & Stones',
  'Woodgrains',
  'Greens & Botanicals',
  'Blues & Slates',
  'Earth & Terracotta',
  'Darks & Charcoals',
];

function getSwatchSurfaceBackground(swatch: ColorSwatchItem): React.CSSProperties {
  const primary = swatch.hexColor || '#D9CEBF';
  const secondary = swatch.secondaryHex || primary;

  if (swatch.surfaceType.toLowerCase().includes('fluted')) {
    return {
      backgroundColor: primary,
      backgroundImage: `repeating-linear-gradient(90deg, ${primary} 0px, ${primary} 12px, ${secondary} 12px, ${secondary} 18px)`,
    };
  }

  if (
    swatch.colorFamily === 'Woodgrains' ||
    swatch.surfaceType.toLowerCase().includes('veneer') ||
    swatch.surfaceType.toLowerCase().includes('timber')
  ) {
    return {
      backgroundColor: primary,
      backgroundImage: `repeating-linear-gradient(100deg, ${primary} 0px, ${primary} 10px, ${secondary}45 14px, ${primary} 22px), linear-gradient(180deg, rgba(255,255,255,0.06), rgba(0,0,0,0.08))`,
    };
  }

  if (swatch.finish.toLowerCase().includes('gloss')) {
    return {
      backgroundColor: primary,
      backgroundImage: `linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.04) 42%, rgba(0,0,0,0.08) 100%)`,
    };
  }

  return {
    backgroundColor: primary,
    backgroundImage: `linear-gradient(145deg, ${primary} 0%, ${secondary} 100%)`,
  };
}

export function ColorCatalogPage({
  colors,
  settings,
  onNavigate,
  onRequestQuote,
}: ColorCatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFamily, setSelectedFamily] = useState('All');
  const [selectedSurface, setSelectedSurface] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [paletteIds, setPaletteIds] = useState<number[]>([]);
  const [inspectedSwatch, setInspectedSwatch] = useState<ColorSwatchItem | null>(
    null
  );
  const [lighting, setLighting] = useState<LightingPreset>('daylight');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const facets = useMemo(() => {
    const surfaces = Array.from(new Set(colors.map((c) => c.surfaceType))).sort();
    const finishes = Array.from(new Set(colors.map((c) => c.finish))).sort();
    const availabilities = Array.from(
      new Set(colors.map((c) => c.availability))
    ).sort();
    return { surfaces, finishes, availabilities };
  }, [colors]);

  const filteredSwatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return colors.filter((c) => {
      if (q) {
        const hay = `${c.code} ${c.name} ${c.colorFamily} ${c.surfaceType} ${c.finish} ${c.edgeBandCode || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedFamily !== 'All' && c.colorFamily !== selectedFamily) return false;
      if (selectedSurface && c.surfaceType !== selectedSurface) return false;
      if (selectedFinish && c.finish !== selectedFinish) return false;
      if (selectedAvailability && c.availability !== selectedAvailability) return false;
      return true;
    });
  }, [
    colors,
    searchQuery,
    selectedFamily,
    selectedSurface,
    selectedFinish,
    selectedAvailability,
  ]);

  const paletteSwatches = useMemo(
    () =>
      paletteIds
        .map((id) => colors.find((c) => c.id === id))
        .filter((c): c is ColorSwatchItem => Boolean(c)),
    [paletteIds, colors]
  );

  const togglePalette = (swatch: ColorSwatchItem) => {
    setPaletteIds((prev) => {
      if (prev.includes(swatch.id)) {
        return prev.filter((id) => id !== swatch.id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), swatch.id];
      }
      return [...prev, swatch.id];
    });
  };

  const copyShadeText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedCode(value);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const requestSwatchQuote = (swatches: ColorSwatchItem[]) => {
    const summary = swatches
      .map(
        (s) =>
          `${s.code} ${s.name} (${s.surfaceType}, ${s.finish}${s.edgeBandCode ? `, Edge: ${s.edgeBandCode}` : ''})`
      )
      .join('; ');
    onRequestQuote({
      inquiryType: 'quote',
      productCategory: swatches.length === 1 ? swatches[0].surfaceType : 'Decorative Laminates',
      productName:
        swatches.length === 1
          ? `${swatches[0].code} — ${swatches[0].name}`
          : `Swatch Sample Set (${swatches.map((s) => s.code).join(', ')})`,
      requirements: `Requesting physical shade samples & current sheet pricing for: ${summary}.`,
    });
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedFamily('All');
    setSelectedSurface('');
    setSelectedFinish('');
    setSelectedAvailability('');
  };

  const activeFilterCount = [
    selectedFamily !== 'All',
    Boolean(selectedSurface),
    Boolean(selectedFinish),
    Boolean(selectedAvailability),
    Boolean(searchQuery.trim()),
  ].filter(Boolean).length;

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="hover:text-[#1C1B18]"
        >
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Colour &amp; Surface Catalog</span>
      </nav>

      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2D9CC]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
            Colour &amp; Surface Swatch Catalog
          </h1>
          <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
            Browse curated architectural HPL laminates, natural crown veneers, matte acrylics, fluted louvers, and matching edge-band codes. Pair up to four shades to preview combinations and request physical showroom samples.
          </p>
        </div>

        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-[#7A6A58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search shade code (e.g. VT-302), name, or finish..."
            aria-label="Search colour catalog"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] placeholder:text-[#8E8072] focus:outline-none focus:border-[#1F4D36]"
          />
        </div>
      </div>

      {/* Color Family Filter Bar */}
      <div className="mt-6 flex flex-wrap gap-1.5 p-1 bg-[#EFE9DF] rounded-lg">
        {COLOR_FAMILIES.map((family) => (
          <button
            key={family}
            type="button"
            onClick={() => setSelectedFamily(family)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedFamily === family
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#574E45] hover:text-[#1C1B18]'
            }`}
          >
            {family}
          </button>
        ))}
      </div>

      {/* Secondary Surface / Finish / Availability Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label="Filter by surface type"
            value={selectedSurface}
            onChange={(e) => setSelectedSurface(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
          >
            <option value="">All Surface Types</option>
            {facets.surfaces.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by finish"
            value={selectedFinish}
            onChange={(e) => setSelectedFinish(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
          >
            <option value="">All Finishes</option>
            {facets.finishes.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by availability"
            value={selectedAvailability}
            onChange={(e) => setSelectedAvailability(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
          >
            <option value="">All Stock Statuses</option>
            {facets.availabilities.map((av) => (
              <option key={av} value={av}>
                {av}
              </option>
            ))}
          </select>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-medium text-[#1F4D36] hover:underline"
            >
              Clear All ({activeFilterCount})
            </button>
          )}
        </div>

        <p className="text-xs text-[#574E45] tabular-nums">
          Showing <span className="font-semibold text-[#1C1B18]">{filteredSwatches.length}</span>{' '}
          {filteredSwatches.length === 1 ? 'shade' : 'shades'}
        </p>
      </div>

      {/* Interactive Surface Pairing Moodboard (appears when >= 1 swatch paired) */}
      {paletteSwatches.length > 0 && (
        <section className="mt-7 bg-white rounded-lg border border-[#E2D9CC] p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#EFE9DF]">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-[#1F4D36] shrink-0" />
              <div>
                <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                  Surface Pairing Palette ({paletteSwatches.length}/4)
                </h2>
                <p className="text-xs text-[#7A6A58]">
                  Inspect how your selected cabinetry, veneer, and accent finishes harmonize side by side.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPaletteIds([])}
                className="px-3.5 py-2 text-xs font-medium text-[#574E45] hover:text-[#1C1B18]"
              >
                Clear Palette
              </button>
              <button
                type="button"
                onClick={() => requestSwatchQuote(paletteSwatches)}
                className="px-4 py-2 text-xs font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap"
              >
                Request Sample Swatch Box
              </button>
              <a
                href={buildWhatsAppUrl(
                  settings,
                  `Hello ${settings.businessName}, please share physical samples and pricing for these shades: ${paletteSwatches
                    .map((s) => `${s.code} ${s.name}`)
                    .join(', ')}.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackMarketingEvent('whatsapp_click', {
                    location: 'color_palette',
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#E2D9CC] bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md whitespace-nowrap"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#1F4D36]" />
                Share on WhatsApp
              </a>
            </div>
          </div>

          {/* Side-by-side Split Elevation Preview */}
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 rounded-md overflow-hidden border border-[#E2D9CC]">
            {paletteSwatches.map((swatch, idx) => (
              <div key={swatch.id} className="flex flex-col">
                <div
                  className="h-32 relative"
                  style={getSwatchSurfaceBackground(swatch)}
                >
                  <button
                    type="button"
                    onClick={() => togglePalette(swatch)}
                    aria-label={`Remove ${swatch.name} from palette`}
                    className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-black/45 text-white hover:bg-black/65"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="p-3.5 bg-[#FAF8F5] border-t border-[#E2D9CC]">
                  <p className="text-[11px] font-mono text-[#7A6A58]">
                    0{idx + 1} · {swatch.code} · {swatch.hexColor}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1C1B18] truncate">
                    {swatch.name}
                  </p>
                  <p className="text-xs text-[#574E45] truncate">
                    {swatch.surfaceType}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Swatch Grid */}
      {filteredSwatches.length === 0 ? (
        <div className="mt-8 bg-white rounded-lg border border-[#E2D9CC] p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
            No colour swatches match your filters
          </h2>
          <p className="mt-2 text-sm text-[#574E45] max-w-md mx-auto">
            Reset your filters or ask our showroom desk for custom RAL, NCS, or book-matched veneer shades.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredSwatches.map((swatch) => {
            const inPalette = paletteIds.includes(swatch.id);
            return (
              <article
                key={swatch.id}
                className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => {
                    setLighting('daylight');
                    setInspectedSwatch(swatch);
                  }}
                  aria-label={`Inspect ${swatch.name} (${swatch.code})`}
                  className="block relative aspect-[4/3] w-full text-left border-b border-[#E2D9CC]"
                  style={getSwatchSurfaceBackground(swatch)}
                >
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 text-[11px] font-mono font-medium bg-white/92 text-[#1C1B18] rounded-sm shadow-xs tabular-nums">
                    {swatch.code}
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center justify-between gap-2 text-xs text-[#7A6A58]">
                    <span className="truncate">{swatch.colorFamily}</span>
                    <span className="shrink-0 font-medium text-[#1F4D36]">
                      {swatch.availability}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setLighting('daylight');
                      setInspectedSwatch(swatch);
                    }}
                    className="mt-1.5 text-left font-display text-base font-semibold text-[#1C1B18] hover:text-[#1F4D36] transition-colors"
                  >
                    {swatch.name}
                  </button>

                  <p className="mt-1 text-xs text-[#574E45]">
                    {swatch.surfaceType} · {swatch.finish}
                  </p>

                  <div className="mt-3 pt-3 border-t border-[#EFE9DF] space-y-1 text-xs text-[#574E45] flex-1">
                    <p className="font-mono font-semibold text-[#3B2618] tabular-nums">
                      {settings.currencySymbol}
                      {swatch.pricePerSheet.toLocaleString()} / 8×4 sheet
                    </p>
                    {swatch.edgeBandCode && (
                      <p className="truncate">
                        <span className="text-[#1C1B18] font-medium">Edge Band:</span>{' '}
                        <span className="font-mono">{swatch.edgeBandCode}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EFE9DF] flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePalette(swatch)}
                      className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                        inPalette
                          ? 'bg-[#3B2618] text-white border-[#3B2618]'
                          : 'bg-[#FAF8F5] text-[#1C1B18] border-[#E2D9CC] hover:bg-[#EFE9DF]'
                      }`}
                    >
                      {inPalette ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Paired
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          Pair Shade
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setLighting('daylight');
                        setInspectedSwatch(swatch);
                      }}
                      aria-label={`Inspect ${swatch.name}`}
                      className="p-2 rounded-md border border-[#E2D9CC] text-[#4D443C] hover:bg-[#EFE9DF]"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Honest Screen-Color Accuracy Disclosure */}
      <p className="mt-10 text-xs text-[#6B5E52] leading-relaxed max-w-3xl">
        Color accuracy note: Screen displays vary in brightness and color temperature. Always verify final laminate, acrylic, or natural wood veneer tones using physical showroom swatch books before cutting or pressing.
      </p>

      {/* Swatch Detail & Ambient Lighting Inspector Modal */}
      {inspectedSwatch && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${inspectedSwatch.name} swatch details`}
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <div className="bg-white rounded-lg border border-[#E2D9CC] max-w-2xl w-full overflow-hidden shadow-xl max-h-[90vh] flex flex-col">
            <div className="relative h-56 sm:h-64 border-b border-[#E2D9CC]">
              <div
                className="w-full h-full transition-all duration-200"
                style={{
                  ...getSwatchSurfaceBackground(inspectedSwatch),
                  filter: LIGHTING_PRESETS[lighting].filter,
                }}
              />
              <button
                type="button"
                onClick={() => setInspectedSwatch(null)}
                aria-label="Close swatch inspector"
                className="absolute top-4 right-4 p-2 rounded-md bg-white/90 text-[#1C1B18] hover:bg-white shadow-sm"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                <span className="px-3 py-1.5 text-xs font-mono font-semibold bg-white/92 text-[#1C1B18] rounded-md">
                  {inspectedSwatch.code} · {inspectedSwatch.hexColor}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    copyShadeText(
                      `${inspectedSwatch.code} ${inspectedSwatch.name} (${inspectedSwatch.hexColor})`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/92 text-[#1C1B18] hover:bg-white rounded-md"
                >
                  {copiedCode ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1F4D36]" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Code
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Lighting Condition Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EFE9DF]">
                <div className="flex items-center gap-2 text-xs text-[#574E45]">
                  <Sun className="w-4 h-4 text-[#B58B5B]" />
                  <span>Preview Room Lighting</span>
                </div>
                <div className="inline-flex p-1 bg-[#EFE9DF] rounded-md">
                  {(Object.keys(LIGHTING_PRESETS) as LightingPreset[]).map(
                    (presetKey) => (
                      <button
                        key={presetKey}
                        type="button"
                        onClick={() => setLighting(presetKey)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap ${
                          lighting === presetKey
                            ? 'bg-white text-[#1C1B18] shadow-xs'
                            : 'text-[#574E45] hover:text-[#1C1B18]'
                        }`}
                      >
                        {LIGHTING_PRESETS[presetKey].label}
                      </button>
                    )
                  )}
                </div>
              </div>
              <p className="text-xs text-[#7A6A58] -mt-2">
                {LIGHTING_PRESETS[lighting].note}
              </p>

              <div>
                <p className="text-xs text-[#7A6A58]">
                  {inspectedSwatch.colorFamily} · {inspectedSwatch.availability}
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold text-[#1C1B18]">
                  {inspectedSwatch.name}
                </h2>
                <p className="mt-1.5 font-mono text-base font-semibold text-[#3B2618] tabular-nums">
                  Indicative {settings.currencySymbol}
                  {inspectedSwatch.pricePerSheet.toLocaleString()} per 8×4 ft sheet
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pt-2 border-t border-[#EFE9DF]">
                <div>
                  <p className="text-xs text-[#7A6A58]">Surface Type</p>
                  <p className="mt-0.5 font-medium text-[#1C1B18]">
                    {inspectedSwatch.surfaceType}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6A58]">Finish &amp; Texture</p>
                  <p className="mt-0.5 font-medium text-[#1C1B18]">
                    {inspectedSwatch.finish}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6A58]">Matching Edge Band</p>
                  <p className="mt-0.5 font-mono text-xs font-medium text-[#1C1B18]">
                    {inspectedSwatch.edgeBandCode || 'Available on order'}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#7A6A58]">Recommended Substrate</p>
                  <p className="mt-0.5 font-medium text-[#1C1B18]">
                    {inspectedSwatch.recommendedBase}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs text-[#7A6A58]">Recommended Applications</p>
                  <p className="mt-0.5 font-medium text-[#1C1B18]">
                    {inspectedSwatch.applications.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EFE9DF] flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = inspectedSwatch;
                    setInspectedSwatch(null);
                    requestSwatchQuote([target]);
                  }}
                  className="flex-1 py-2.5 px-5 text-sm font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  Request Sample &amp; Price
                </button>
                <button
                  type="button"
                  onClick={() => togglePalette(inspectedSwatch)}
                  className="py-2.5 px-4 text-sm font-medium border border-[#E2D9CC] bg-[#FAF8F5] hover:bg-[#EFE9DF] text-[#1C1B18] rounded-md whitespace-nowrap"
                >
                  {paletteIds.includes(inspectedSwatch.id)
                    ? 'Remove from Palette'
                    : 'Add to Pairing Palette'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
