import React, { useMemo, useState } from 'react';
import { ArrowRight, Calculator, Info, Layers, RotateCcw } from 'lucide-react';
import type { QuotePrefill, SiteSettings } from '../types/store.ts';
import { trackMarketingEvent } from '../lib/analytics.ts';

interface CalculatorPageProps {
  settings: SiteSettings;
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

type CalculatorMode = 'plywood' | 'furniture';

type FurniturePreset =
  | 'Wardrobe'
  | 'Kitchen Cabinet'
  | 'Table'
  | 'Bed'
  | 'Shelves'
  | 'Custom Furniture';

const SHEET_SIZES: Record<string, { label: string; areaSqFt: number }> = {
  '8x4': { label: '8 × 4 ft (32 sq.ft)', areaSqFt: 32 },
  '7x4': { label: '7 × 4 ft (28 sq.ft)', areaSqFt: 28 },
  '6x4': { label: '6 × 4 ft (24 sq.ft)', areaSqFt: 24 },
};

export function CalculatorPage({
  settings,
  onNavigate,
  onRequestQuote,
}: CalculatorPageProps) {
  const [mode, setMode] = useState<CalculatorMode>('plywood');

  // Plywood Area Calculator state
  const [projectType, setProjectType] = useState('Wall Paneling / Partition');
  const [roomLength, setRoomLength] = useState(14);
  const [roomWidth, setRoomWidth] = useState(10);
  const [thickness, setThickness] = useState('19mm');
  const [sheetKey, setSheetKey] = useState('8x4');
  const [wastagePct, setWastagePct] = useState(12);

  // Furniture Material Calculator state
  const [furnitureType, setFurnitureType] = useState<FurniturePreset>('Wardrobe');
  const [furnWidth, setFurnWidth] = useState(7);
  const [furnHeight, setFurnHeight] = useState(8);
  const [furnDepth, setFurnDepth] = useState(2);
  const [internalPartitions, setInternalPartitions] = useState(4);
  const [furnWastagePct, setFurnWastagePct] = useState(15);

  const areaResult = useMemo(() => {
    const cleanLen = Math.max(1, roomLength);
    const cleanWid = Math.max(1, roomWidth);
    const sheetArea = SHEET_SIZES[sheetKey]?.areaSqFt || 32;
    const netArea = cleanLen * cleanWid;
    const wastageArea = netArea * (wastagePct / 100);
    const grossArea = netArea + wastageArea;
    const sheetsRequired = Math.ceil(grossArea / sheetArea);
    const actualSheetArea = sheetsRequired * sheetArea;
    return {
      netArea,
      wastageArea,
      grossArea,
      sheetsRequired,
      actualSheetArea,
      sheetLabel: SHEET_SIZES[sheetKey]?.label || '8 × 4 ft',
    };
  }, [roomLength, roomWidth, sheetKey, wastagePct]);

  const furnitureResult = useMemo(() => {
    const w = Math.max(1, furnWidth);
    const h = Math.max(1, furnHeight);
    const d = Math.max(0.5, furnDepth);
    const shelves = Math.max(0, internalPartitions);

    let structuralSqFt = 0;
    let backingSqFt = 0;
    let edgeMeters = 0;

    switch (furnitureType) {
      case 'Wardrobe':
        // Top, bottom, 2 sides, front shutters, vertical dividers + shelves
        structuralSqFt = 2 * (h * d) + 2 * (w * d) + w * h + shelves * (w * d) + h * d;
        backingSqFt = w * h;
        edgeMeters = (4 * h + 4 * w + shelves * w) * 0.3048 * 1.4;
        break;
      case 'Kitchen Cabinet':
        structuralSqFt = 2 * (h * d) + 2 * (w * d) + w * h + shelves * (w * d) * 0.9;
        backingSqFt = w * h;
        edgeMeters = (4 * w + 4 * h + shelves * w) * 0.3048 * 1.5;
        break;
      case 'Table':
        structuralSqFt = w * d * 1.4 + 2 * (h * d) * 0.6 + shelves * (w * d * 0.4);
        backingSqFt = 0;
        edgeMeters = (2 * w + 2 * d + 4 * h) * 0.3048 * 1.2;
        break;
      case 'Bed':
        structuralSqFt = w * d + 2 * (w * h) + 2 * (d * h) + shelves * (w * h * 0.6);
        backingSqFt = w * d * 0.5;
        edgeMeters = (4 * w + 4 * d) * 0.3048 * 1.1;
        break;
      case 'Shelves':
        structuralSqFt = 2 * (h * d) + (shelves + 2) * (w * d);
        backingSqFt = w * h;
        edgeMeters = ((shelves + 2) * w + 2 * h) * 0.3048 * 1.2;
        break;
      case 'Custom Furniture':
      default:
        structuralSqFt = 2 * (w * d + h * d) + w * h * 0.8 + shelves * (w * d * 0.7);
        backingSqFt = w * h * 0.8;
        edgeMeters = (3 * w + 3 * h + shelves * w) * 0.3048 * 1.3;
        break;
    }

    const factor = 1 + furnWastagePct / 100;
    const totalStructural = structuralSqFt * factor;
    const totalBacking = backingSqFt * factor;

    const sheets19mm = Math.max(1, Math.ceil(totalStructural / 32));
    const sheets6mm = totalBacking > 0 ? Math.max(1, Math.ceil(totalBacking / 32)) : 0;
    const laminateSheets = Math.max(1, Math.ceil((w * h * 1.35 * factor) / 32));

    return {
      structuralSqFt: totalStructural,
      backingSqFt: totalBacking,
      sheets19mm,
      sheets6mm,
      laminateSheets,
      edgeMeters: Math.ceil(edgeMeters),
    };
  }, [furnitureType, furnWidth, furnHeight, furnDepth, internalPartitions, furnWastagePct]);

  const sendEstimateToQuote = () => {
    trackMarketingEvent('calculator_run', { mode });
    if (mode === 'plywood') {
      onRequestQuote({
        inquiryType: 'quote',
        projectType,
        thickness,
        quantity: `${areaResult.sheetsRequired} sheets (${areaResult.sheetLabel})`,
        requirements: `Calculator estimate for ${projectType}: ${roomLength}ft × ${roomWidth}ft (${areaResult.netArea.toFixed(1)} sq.ft net + ${wastagePct}% wastage = ${areaResult.sheetsRequired} sheets of ${thickness}).`,
      });
    } else {
      onRequestQuote({
        inquiryType: 'quote',
        projectType: furnitureType,
        thickness: '19mm + 6mm Backing',
        quantity: `~${furnitureResult.sheets19mm} structural sheets + ${furnitureResult.sheets6mm} backing sheets`,
        requirements: `Furniture calculator estimate for ${furnitureType} (${furnWidth}ft W × ${furnHeight}ft H × ${furnDepth}ft D, ${internalPartitions} shelves/dividers, ${furnWastagePct}% wastage): ~${furnitureResult.sheets19mm} sheets (19mm), ~${furnitureResult.sheets6mm} backing sheets (6mm), ~${furnitureResult.laminateSheets} decorative laminate/veneer sheets, ~${furnitureResult.edgeMeters}m edge banding.`,
      });
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Smart Material Calculator</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2D9CC]">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
            Smart Plywood &amp; Furniture Material Calculator
          </h1>
          <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
            Plan sheet counts, wastage allowances, backing panels, and laminate requirements before requesting a trade quotation.
          </p>
        </div>

        {/* Mode Toggle */}
        <div className="inline-flex p-1 bg-[#EFE9DF] rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setMode('plywood')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'plywood'
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#574E45] hover:text-[#1C1B18]'
            }`}
          >
            Plywood Sheet Calculator
          </button>
          <button
            type="button"
            onClick={() => setMode('furniture')}
            className={`px-4 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              mode === 'furniture'
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#574E45] hover:text-[#1C1B18]'
            }`}
          >
            Furniture Material Estimator
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input Form */}
        <div className="lg:col-span-7 bg-white rounded-lg border border-[#E2D9CC] p-7">
          {mode === 'plywood' ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                  Room &amp; Surface Inputs
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setRoomLength(14);
                    setRoomWidth(10);
                    setThickness('19mm');
                    setSheetKey('8x4');
                    setWastagePct(12);
                  }}
                  className="inline-flex items-center gap-1 text-xs text-[#7A6A58] hover:text-[#1C1B18]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                  Project Type
                </label>
                <select
                  value={projectType}
                  onChange={(e) => setProjectType(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                >
                  <option>Wall Paneling / Partition</option>
                  <option>Modular Kitchen Carcass</option>
                  <option>Wardrobe Elevation</option>
                  <option>False Ceiling Substrate</option>
                  <option>Sub-Flooring / Decking Base</option>
                  <option>Commercial Store Fit-Out</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Length (feet)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    step={0.5}
                    value={roomLength}
                    onChange={(e) => setRoomLength(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Width / Height (feet)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={500}
                    step={0.5}
                    value={roomWidth}
                    onChange={(e) => setRoomWidth(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Required Sheet Thickness
                  </label>
                  <select
                    value={thickness}
                    onChange={(e) => setThickness(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  >
                    {['6mm', '9mm', '12mm', '16mm', '18mm', '19mm', '25mm'].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Standard Sheet Dimensions
                  </label>
                  <select
                    value={sheetKey}
                    onChange={(e) => setSheetKey(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  >
                    {Object.entries(SHEET_SIZES).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#574E45] mb-1.5">
                  <label htmlFor="wastage-slider" className="font-medium">
                    Estimated Cutting Wastage Allowance
                  </label>
                  <span className="font-mono tabular-nums font-semibold text-[#1C1B18]">
                    {wastagePct}%
                  </span>
                </div>
                <input
                  id="wastage-slider"
                  type="range"
                  min={5}
                  max={25}
                  step={1}
                  value={wastagePct}
                  onChange={(e) => setWastagePct(Number(e.target.value))}
                  className="w-full accent-[#1F4D36]"
                />
                <div className="flex justify-between text-[11px] text-[#7A6A58] mt-1">
                  <span>5% (Simple straight cuts)</span>
                  <span>12–15% (Typical interiors)</span>
                  <span>25% (Complex layouts)</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
                Furniture Unit Specifications
              </h2>

              <div>
                <label className="block text-xs font-medium text-[#574E45] mb-2">
                  Furniture Category
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      'Wardrobe',
                      'Kitchen Cabinet',
                      'Table',
                      'Bed',
                      'Shelves',
                      'Custom Furniture',
                    ] as FurniturePreset[]
                  ).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setFurnitureType(preset);
                        if (preset === 'Wardrobe') {
                          setFurnWidth(7);
                          setFurnHeight(8);
                          setFurnDepth(2);
                          setInternalPartitions(5);
                        } else if (preset === 'Kitchen Cabinet') {
                          setFurnWidth(10);
                          setFurnHeight(2.75);
                          setFurnDepth(2);
                          setInternalPartitions(4);
                        } else if (preset === 'Table') {
                          setFurnWidth(6);
                          setFurnHeight(2.5);
                          setFurnDepth(3);
                          setInternalPartitions(1);
                        } else if (preset === 'Bed') {
                          setFurnWidth(6);
                          setFurnHeight(1.5);
                          setFurnDepth(6.5);
                          setInternalPartitions(2);
                        } else if (preset === 'Shelves') {
                          setFurnWidth(5);
                          setFurnHeight(7);
                          setFurnDepth(1.2);
                          setInternalPartitions(5);
                        }
                      }}
                      className={`px-3 py-2.5 text-xs font-medium rounded-md border transition-colors ${
                        furnitureType === preset
                          ? 'bg-[#3B2618] text-white border-[#3B2618]'
                          : 'bg-[#FAF8F5] text-[#1C1B18] border-[#E2D9CC] hover:bg-[#EFE9DF]'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Width (ft)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    step={0.25}
                    value={furnWidth}
                    onChange={(e) => setFurnWidth(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Height (ft)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    step={0.25}
                    value={furnHeight}
                    onChange={(e) => setFurnHeight(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Depth (ft)
                  </label>
                  <input
                    type="number"
                    min={0.5}
                    max={12}
                    step={0.25}
                    value={furnDepth}
                    onChange={(e) => setFurnDepth(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Internal Shelves / Dividers
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={24}
                    value={internalPartitions}
                    onChange={(e) => setInternalPartitions(Number(e.target.value) || 0)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-[#FAF8F5] border border-[#E2D9CC] rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#574E45] mb-1.5">
                    Cutting Wastage ({furnWastagePct}%)
                  </label>
                  <input
                    type="range"
                    min={8}
                    max={25}
                    value={furnWastagePct}
                    onChange={(e) => setFurnWastagePct(Number(e.target.value))}
                    className="w-full mt-2.5 accent-[#1F4D36]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Output Summary */}
        <div className="lg:col-span-5 bg-[#26180F] text-[#FAF8F5] rounded-lg p-7">
          <div className="flex items-center gap-2 text-[#D9C8B2] text-xs font-medium mb-2">
            {mode === 'plywood' ? (
              <Calculator className="w-4 h-4" />
            ) : (
              <Layers className="w-4 h-4" />
            )}
            <span>Approximate Material Estimate</span>
          </div>

          {mode === 'plywood' ? (
            <>
              <p className="font-display text-4xl font-semibold text-white tabular-nums">
                {areaResult.sheetsRequired}{' '}
                <span className="text-lg font-normal text-[#D9C8B2]">
                  {areaResult.sheetsRequired === 1 ? 'Sheet' : 'Sheets'} ({thickness})
                </span>
              </p>

              <dl className="mt-6 space-y-3.5 text-sm border-t border-white/10 pt-5">
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Net Surface Area</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {areaResult.netArea.toFixed(1)} sq.ft
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Estimated Wastage ({wastagePct}%)</dt>
                  <dd className="font-mono tabular-nums text-white">
                    +{areaResult.wastageArea.toFixed(1)} sq.ft
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Total Required Coverage</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {areaResult.grossArea.toFixed(1)} sq.ft
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Standard Sheet Basis</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {areaResult.sheetLabel}
                  </dd>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/10">
                  <dt className="text-[#D9C8B2]">Approx. Supplied Sheet Area</dt>
                  <dd className="font-mono tabular-nums font-semibold text-white">
                    {areaResult.actualSheetArea} sq.ft
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <p className="font-display text-3xl font-semibold text-white tabular-nums">
                {furnitureResult.sheets19mm} Structural Sheets
              </p>
              <p className="mt-1 text-xs text-[#D9C8B2]">
                Calculated on standard 8 × 4 ft (32 sq.ft) panels for {furnitureType}
              </p>

              <dl className="mt-6 space-y-3.5 text-sm border-t border-white/10 pt-5">
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">18mm / 19mm Carcass &amp; Shutters</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {furnitureResult.sheets19mm} sheets (~{furnitureResult.structuralSqFt.toFixed(0)} sq.ft)
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">6mm Backing Plywood</dt>
                  <dd className="font-mono tabular-nums text-white">
                    {furnitureResult.sheets6mm} sheets
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Outer Laminate / Veneer Sheets</dt>
                  <dd className="font-mono tabular-nums text-white">
                    ~{furnitureResult.laminateSheets} sheets (8×4 ft)
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-[#D9C8B2]">Estimated Edge Banding</dt>
                  <dd className="font-mono tabular-nums text-white">
                    ~{furnitureResult.edgeMeters} running meters
                  </dd>
                </div>
              </dl>
            </>
          )}

          <button
            type="button"
            onClick={sendEstimateToQuote}
            className="mt-7 w-full inline-flex items-center justify-center gap-2 py-3 px-5 text-sm font-medium bg-[#1F4D36] hover:bg-[#286346] text-white rounded-md transition-colors"
          >
            Request Quote With This Estimate
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-start gap-2.5 text-xs text-[#D9C8B2] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#B58B5B]" />
            <p>
              Calculations are planning estimates only. Actual sheet requirements vary depending on carpenter cutting optimization, grain matching, design partitions, and site installation. Contact {settings.businessName} for cut-list verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
