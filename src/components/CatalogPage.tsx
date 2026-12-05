import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GitCompareArrows,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type {
  BrandItem,
  CategoryItem,
  ProductItem,
  QuotePrefill,
  SiteSettings,
} from '../types/store.ts';
import { SafeImage } from './SafeImage.tsx';

interface CatalogPageProps {
  settings: SiteSettings;
  categories: CategoryItem[];
  brands: BrandItem[];
  products: ProductItem[];
  initialCategorySlug?: string;
  initialApplication?: string;
  compareIds: number[];
  onToggleCompare: (product: ProductItem) => void;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

type SortOption = 'featured' | 'popular' | 'newest' | 'price-asc' | 'price-desc';

const CATEGORY_GROUPS = [
  'All',
  'Plywood',
  'Boards',
  'Timber and Wood',
  'Doors',
  'Decorative Materials',
];

export function CatalogPage({
  settings,
  categories,
  brands,
  products,
  initialCategorySlug = '',
  initialApplication = '',
  compareIds,
  onToggleCompare,
  onNavigate,
  onRequestQuote,
}: CatalogPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState(initialCategorySlug);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedThickness, setSelectedThickness] = useState('');
  const [selectedDimension, setSelectedDimension] = useState('');
  const [selectedMoisture, setSelectedMoisture] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(initialApplication);
  const [selectedStrength, setSelectedStrength] = useState('');
  const [selectedFinish, setSelectedFinish] = useState('');
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(5000);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filterFacets = useMemo(() => {
    const grades = Array.from(new Set(products.map((p) => p.grade))).sort();
    const thicknesses = Array.from(
      new Set(products.flatMap((p) => p.thicknesses))
    ).sort((a, b) => parseFloat(a) - parseFloat(b));
    const dimensions = Array.from(new Set(products.flatMap((p) => p.dimensions))).sort();
    const moistureLevels = Array.from(
      new Set(products.map((p) => p.moistureResistance))
    ).sort();
    const applications = Array.from(
      new Set(products.flatMap((p) => p.applications))
    ).sort();
    const strengths = Array.from(new Set(products.map((p) => p.strengthRating))).sort();
    const finishes = Array.from(new Set(products.map((p) => p.surfaceFinish))).sort();
    const availabilities = Array.from(new Set(products.map((p) => p.availability))).sort();
    const highestPrice = Math.max(5000, ...products.map((p) => p.pricePerUnit));
    return {
      grades,
      thicknesses,
      dimensions,
      moistureLevels,
      applications,
      strengths,
      finishes,
      availabilities,
      highestPrice,
    };
  }, [products]);

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const productMatches = products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brandName.toLowerCase().includes(q) ||
          p.categoryName.toLowerCase().includes(q) ||
          p.grade.toLowerCase().includes(q)
      )
      .slice(0, 6);
    return productMatches;
  }, [products, searchQuery]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = products.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.brandName} ${p.categoryName} ${p.grade} ${p.coreMaterial}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedGroup !== 'All' && p.categoryGroup !== selectedGroup) return false;
      if (selectedCategory && p.categorySlug !== selectedCategory) return false;
      if (selectedBrand && p.brandName !== selectedBrand) return false;
      if (selectedGrade && p.grade !== selectedGrade) return false;
      if (selectedThickness && !p.thicknesses.includes(selectedThickness)) return false;
      if (selectedDimension && !p.dimensions.includes(selectedDimension)) return false;
      if (selectedMoisture && p.moistureResistance !== selectedMoisture) return false;
      if (selectedApplication && !p.applications.includes(selectedApplication)) return false;
      if (selectedStrength && p.strengthRating !== selectedStrength) return false;
      if (selectedFinish && p.surfaceFinish !== selectedFinish) return false;
      if (selectedAvailability && p.availability !== selectedAvailability) return false;
      if (p.pricePerUnit > maxPrice) return false;
      return true;
    });

    return [...result].sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.pricePerUnit - b.pricePerUnit;
        case 'price-desc':
          return b.pricePerUnit - a.pricePerUnit;
        case 'popular':
          return b.popularityScore - a.popularityScore;
        case 'newest':
          return Number(b.isNewArrival) - Number(a.isNewArrival) || b.id - a.id;
        case 'featured':
        default:
          return Number(b.isFeatured) - Number(a.isFeatured) || b.popularityScore - a.popularityScore;
      }
    });
  }, [
    products,
    searchQuery,
    selectedGroup,
    selectedCategory,
    selectedBrand,
    selectedGrade,
    selectedThickness,
    selectedDimension,
    selectedMoisture,
    selectedApplication,
    selectedStrength,
    selectedFinish,
    selectedAvailability,
    maxPrice,
    sortBy,
  ]);

  const activeFilterCount = [
    selectedGroup !== 'All',
    Boolean(selectedCategory),
    Boolean(selectedBrand),
    Boolean(selectedGrade),
    Boolean(selectedThickness),
    Boolean(selectedDimension),
    Boolean(selectedMoisture),
    Boolean(selectedApplication),
    Boolean(selectedStrength),
    Boolean(selectedFinish),
    Boolean(selectedAvailability),
    maxPrice < filterFacets.highestPrice,
    Boolean(searchQuery.trim()),
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedGroup('All');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedGrade('');
    setSelectedThickness('');
    setSelectedDimension('');
    setSelectedMoisture('');
    setSelectedApplication('');
    setSelectedStrength('');
    setSelectedFinish('');
    setSelectedAvailability('');
    setMaxPrice(filterFacets.highestPrice);
  };

  const renderFilterControls = () => (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-[#1C1B18]">
          Refine Materials
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAllFilters}
            className="text-xs font-medium text-[#1F4D36] hover:underline"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Category
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} ({c.groupName})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">Brand</label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Grade / Standard
        </label>
        <select
          value={selectedGrade}
          onChange={(e) => setSelectedGrade(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Grades</option>
          {filterFacets.grades.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#574E45] mb-1.5">
            Thickness
          </label>
          <select
            value={selectedThickness}
            onChange={(e) => setSelectedThickness(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
          >
            <option value="">Any</option>
            {filterFacets.thicknesses.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-[#574E45] mb-1.5">
            Dimensions
          </label>
          <select
            value={selectedDimension}
            onChange={(e) => setSelectedDimension(e.target.value)}
            className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
          >
            <option value="">Any</option>
            {filterFacets.dimensions.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-xs text-[#574E45] mb-1.5">
          <label htmlFor="catalog-price-range" className="font-medium">
            Max Indicative Price
          </label>
          <span className="font-mono tabular-nums font-medium text-[#1C1B18]">
            {settings.currencySymbol}
            {maxPrice.toLocaleString()}
          </span>
        </div>
        <input
          id="catalog-price-range"
          type="range"
          min={50}
          max={filterFacets.highestPrice}
          step={25}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1F4D36]"
        />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Moisture Resistance
        </label>
        <select
          value={selectedMoisture}
          onChange={(e) => setSelectedMoisture(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">Any Level</option>
          {filterFacets.moistureLevels.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Application
        </label>
        <select
          value={selectedApplication}
          onChange={(e) => setSelectedApplication(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Applications</option>
          {filterFacets.applications.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Strength Rating
        </label>
        <select
          value={selectedStrength}
          onChange={(e) => setSelectedStrength(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">Any Strength</option>
          {filterFacets.strengths.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Surface Finish
        </label>
        <select
          value={selectedFinish}
          onChange={(e) => setSelectedFinish(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Finishes</option>
          {filterFacets.finishes.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#574E45] mb-1.5">
          Availability
        </label>
        <select
          value={selectedAvailability}
          onChange={(e) => setSelectedAvailability(e.target.value)}
          className="w-full px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
        >
          <option value="">All Statuses</option>
          {filterFacets.availabilities.map((av) => (
            <option key={av} value={av}>
              {av}
            </option>
          ))}
        </select>
      </div>
    </div>
  );

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      {/* Breadcrumb & Page Heading */}
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Product Catalog</span>
      </nav>

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E2D9CC]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
            Plywood, Timber &amp; Surface Catalog
          </h1>
          <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
            Filter verified architectural grades, sheet dimensions, thicknesses, and moisture ratings. Sample demonstration pricing is configurable in the Admin Dashboard.
          </p>
        </div>

        {/* Search Input with Live Suggestions */}
        <div className="relative w-full lg:w-96">
          <Search className="w-4 h-4 text-[#7A6A58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search by product name, brand, or grade..."
            aria-label="Search plywood and timber products"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] placeholder:text-[#8E8072] focus:outline-none focus:border-[#1F4D36]"
          />
          {showSuggestions && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-[#E2D9CC] rounded-md shadow-lg z-30 divide-y divide-[#EFE9DF]">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={() => onNavigate(`/product/${item.slug}`)}
                  className="w-full px-4 py-2.5 text-left hover:bg-[#FAF8F5] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1C1B18] truncate">{item.name}</p>
                    <p className="text-xs text-[#7A6A58]">
                      {item.brandName} · {item.categoryName}
                    </p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#7A6A58] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Interactive Category Group Segmented Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#EFE9DF] rounded-lg">
          {CATEGORY_GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => {
                setSelectedGroup(group);
                setSelectedCategory('');
              }}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                selectedGroup === group
                  ? 'bg-white text-[#1C1B18] shadow-sm'
                  : 'text-[#574E45] hover:text-[#1C1B18]'
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
          </button>

          <div className="flex items-center gap-2">
            <label htmlFor="catalog-sort" className="text-xs text-[#7A6A58] whitespace-nowrap">
              Sort by
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 text-sm bg-white border border-[#E2D9CC] rounded-md text-[#1C1B18] focus:outline-none focus:border-[#1F4D36]"
            >
              <option value="featured">Featured Products</option>
              <option value="popular">Most Popular</option>
              <option value="newest">New Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Sidebar + Product Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Desktop Filter Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 bg-white border border-[#E2D9CC] rounded-lg p-6 sticky top-24">
          {renderFilterControls()}
        </aside>

        {/* Product Results Column */}
        <div className="lg:col-span-9">
          <div className="flex items-center justify-between mb-5 text-sm text-[#574E45]">
            <p className="tabular-nums">
              Showing <span className="font-semibold text-[#1C1B18]">{filteredProducts.length}</span>{' '}
              {filteredProducts.length === 1 ? 'material' : 'materials'}
            </p>
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="text-xs font-medium text-[#1F4D36] hover:underline"
              >
                Reset all filters
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white border border-[#E2D9CC] rounded-lg p-12 text-center">
              <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                No materials match these exact filters
              </h2>
              <p className="mt-2 text-sm text-[#574E45] max-w-md mx-auto">
                Try broadening your thickness, moisture rating, or price ceiling—or ask our timber desk for custom mill sizes.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md hover:bg-[#163A28]"
                >
                  Clear All Filters
                </button>
                <button
                  type="button"
                  onClick={() => onRequestQuote({ inquiryType: 'expert' })}
                  className="px-5 py-2.5 text-sm font-medium border border-[#E2D9CC] bg-[#FAF8F5] text-[#1C1B18] rounded-md hover:bg-[#EFE9DF]"
                >
                  Ask an Expert
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredProducts.map((product) => {
                const isComparing = compareIds.includes(product.id);
                return (
                  <article
                    key={product.id}
                    className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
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

                    <div className="p-5 flex-1 flex flex-col">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#7A6A58]">
                        <span className="truncate">
                          {product.brandName} · {product.grade}
                        </span>
                        <span className="shrink-0 font-medium text-[#1F4D36]">
                          {product.availability}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate(`/product/${product.slug}`)}
                        className="mt-1.5 text-left font-display text-base font-semibold text-[#1C1B18] hover:text-[#1F4D36] transition-colors"
                      >
                        {product.name}
                      </button>

                      <p className="mt-2 font-mono text-sm font-semibold text-[#3B2618] tabular-nums">
                        {settings.currencySymbol}
                        {product.pricePerUnit.toLocaleString()} {product.priceUnit}
                      </p>

                      <div className="mt-3 pt-3 border-t border-[#EFE9DF] space-y-1 text-xs text-[#574E45] flex-1">
                        <p className="tabular-nums">
                          <span className="text-[#1C1B18] font-medium">Thickness:</span>{' '}
                          {product.thicknesses.join(', ')}
                        </p>
                        <p className="tabular-nums">
                          <span className="text-[#1C1B18] font-medium">Sizes:</span>{' '}
                          {product.dimensions.join(', ')}
                        </p>
                        <p>
                          <span className="text-[#1C1B18] font-medium">Moisture:</span>{' '}
                          {product.moistureResistance}
                        </p>
                      </div>

                      <div className="mt-5 pt-3 border-t border-[#EFE9DF] flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onRequestQuote({
                              inquiryType: 'quote',
                              productCategory: product.categoryName,
                              productName: product.name,
                              brandPreference: product.brandName,
                              thickness: product.thicknesses[0],
                            })
                          }
                          className="flex-1 px-3 py-2 text-xs font-medium bg-[#1F4D36] hover:bg-[#163A28] text-white rounded-md transition-colors whitespace-nowrap"
                        >
                          Request Price
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate(`/product/${product.slug}`)}
                          className="px-3 py-2 text-xs font-medium border border-[#E2D9CC] text-[#1C1B18] hover:bg-[#EFE9DF] rounded-md transition-colors whitespace-nowrap"
                        >
                          Details
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleCompare(product)}
                          aria-label="Compare product"
                          className={`p-2 rounded-md border transition-colors ${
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
          )}
        </div>
      </div>

      {/* Mobile Slide-Over Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative ml-auto w-full max-w-sm bg-[#FAF8F5] h-full overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E2D9CC]">
              <h2 className="font-display text-lg font-semibold text-[#1C1B18]">
                Filter Catalog
              </h2>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-2 rounded-md hover:bg-[#EFE9DF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 text-sm font-medium bg-[#1F4D36] text-white rounded-md"
            >
              Show {filteredProducts.length} Results
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
