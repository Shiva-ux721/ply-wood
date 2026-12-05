import React from 'react';
import { Plus, X } from 'lucide-react';
import type { ProductItem, QuotePrefill, SiteSettings } from '../types/store.ts';
import { SafeImage } from './SafeImage.tsx';

interface ComparePageProps {
  allProducts: ProductItem[];
  compareItems: ProductItem[];
  settings: SiteSettings;
  onToggleCompare: (product: ProductItem) => void;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

export function ComparePage({
  allProducts,
  compareItems,
  settings,
  onToggleCompare,
  onNavigate,
  onRequestQuote,
}: ComparePageProps) {
  const availableToAdd = allProducts.filter(
    (p) => !compareItems.some((c) => c.id === p.id)
  );

  const specRows: { label: string; render: (p: ProductItem) => string }[] = [
    { label: 'Brand', render: (p) => p.brandName },
    { label: 'Category', render: (p) => p.categoryName },
    { label: 'Grade / Standard', render: (p) => p.grade },
    {
      label: 'Indicative Price',
      render: (p) =>
        `${settings.currencySymbol}${p.pricePerUnit.toLocaleString()} ${p.priceUnit}`,
    },
    { label: 'Thicknesses', render: (p) => p.thicknesses.join(', ') },
    { label: 'Sheet Dimensions', render: (p) => p.dimensions.join(', ') },
    { label: 'Core Material', render: (p) => p.coreMaterial },
    { label: 'Surface Finish', render: (p) => p.surfaceFinish },
    { label: 'Moisture Resistance', render: (p) => p.moistureResistance },
    { label: 'Strength Rating', render: (p) => p.strengthRating },
    { label: 'Applications', render: (p) => p.applications.join(', ') },
    { label: 'Certifications', render: (p) => p.certifications.join('; ') || 'Batch verified' },
    { label: 'Availability', render: (p) => p.availability },
  ];

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Compare Materials</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E2D9CC]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
            Side-by-Side Material Comparison
          </h1>
          <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
            Compare up to three plywood sheets, boards, doors, or natural timber lines across moisture rating, core construction, thicknesses, and indicative cost.
          </p>
        </div>

        {compareItems.length < 3 && (
          <div className="w-full md:w-72">
            <label htmlFor="add-compare-select" className="block text-xs font-medium text-[#574E45] mb-1">
              Add a product to compare ({compareItems.length}/3)
            </label>
            <select
              id="add-compare-select"
              value=""
              onChange={(e) => {
                const chosen = allProducts.find((p) => p.id === Number(e.target.value));
                if (chosen) onToggleCompare(chosen);
              }}
              className="w-full px-3 py-2.5 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18]"
            >
              <option value="">Select material to add...</option>
              {availableToAdd.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.brandName})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {compareItems.length === 0 ? (
        <div className="mt-8 bg-white rounded-lg border border-[#E2D9CC] p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
            No products selected yet
          </h2>
          <p className="mt-2 text-sm text-[#574E45] max-w-md mx-auto">
            Select up to three products using the selector above or click the compare icon on any catalog item.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {allProducts.slice(0, 3).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onToggleCompare(p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#FAF8F5] border border-[#E2D9CC] rounded-md hover:bg-[#EFE9DF] text-[#1C1B18]"
              >
                <Plus className="w-3.5 h-3.5 text-[#1F4D36]" />
                {p.name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 bg-white rounded-lg border border-[#E2D9CC] overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[720px]">
            <thead>
              <tr className="border-b border-[#E2D9CC] bg-[#FAF8F5]">
                <th className="p-5 w-48 font-semibold text-[#3B2618] align-top">
                  Specification
                </th>
                {compareItems.map((item) => (
                  <th key={item.id} className="p-5 align-top">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${item.slug}`)}
                        className="text-left font-display text-base font-semibold text-[#1C1B18] hover:text-[#1F4D36]"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleCompare(item)}
                        aria-label={`Remove ${item.name} from comparison`}
                        className="p-1 text-[#7A6A58] hover:text-[#1C1B18]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="aspect-[4/3] w-full max-w-[220px] rounded-md overflow-hidden bg-[#EFE9DF] mb-3">
                      <SafeImage
                        src={item.images[0]?.url || ''}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onRequestQuote({
                          inquiryType: 'quote',
                          productCategory: item.categoryName,
                          productName: item.name,
                          brandPreference: item.brandName,
                        })
                      }
                      className="px-3.5 py-2 text-xs font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
                    >
                      Request Quote
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF]">
              {specRows.map((row) => (
                <tr key={row.label}>
                  <td className="p-4 font-medium text-[#1C1B18] bg-[#FAF8F5]/60">
                    {row.label}
                  </td>
                  {compareItems.map((item) => (
                    <td
                      key={`${row.label}-${item.id}`}
                      className="p-4 text-[#4D443C] tabular-nums"
                    >
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Standard Plywood Grade Reference Matrix */}
      <section className="mt-14 bg-white rounded-lg border border-[#E2D9CC] p-7">
        <h2 className="font-display text-2xl font-semibold text-[#1C1B18]">
          Commercial vs BWR vs Marine Plywood Reference
        </h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2D9CC] bg-[#FAF8F5] text-[#3B2618]">
                <th className="py-3.5 px-4 font-semibold">Feature</th>
                <th className="py-3.5 px-4 font-semibold">Commercial (MR)</th>
                <th className="py-3.5 px-4 font-semibold">BWR</th>
                <th className="py-3.5 px-4 font-semibold">Marine (IS:710)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DF] text-[#4D443C]">
              <tr>
                <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Typical application</td>
                <td className="py-3.5 px-4">Indoor furniture</td>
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
                <td className="py-3.5 px-4">Dry areas</td>
                <td className="py-3.5 px-4">Suitable applications</td>
                <td className="py-3.5 px-4">Suitable applications</td>
              </tr>
              <tr>
                <td className="py-3.5 px-4 font-medium text-[#1C1B18]">Typical cost</td>
                <td className="py-3.5 px-4">Lower</td>
                <td className="py-3.5 px-4">Medium</td>
                <td className="py-3.5 px-4">Higher</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-[#6B5E52] leading-relaxed">
          Note: Actual performance depends on the product&apos;s verified grade, certification, manufacturing quality, edge sealing, and intended use. We do not make unsupported claims that any plywood is completely waterproof or termite-proof.
        </p>
      </section>
    </div>
  );
}
