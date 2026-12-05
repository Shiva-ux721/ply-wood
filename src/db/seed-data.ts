import type { ProductImageItem } from './schema.ts';

export const IMAGE_PATHS = {
  hero: '/src/assets/images/hero_plywood_architectural_1796468137615.jpg',
  plywood: '/src/assets/images/product_marine_plywood_1796468138494.jpg',
  timber: '/src/assets/images/product_natural_timber_1796468138570.jpg',
  veneers: '/src/assets/images/product_decorative_veneers_1796468140707.jpg',
  kitchen: '/src/assets/images/project_modern_kitchen_1796468143173.jpg',
  wardrobe: '/src/assets/images/project_luxury_wardrobe_1796468141138.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS = {
  key: 'default',
  businessName: 'VanaTimber Architectural Woods',
  tagline: 'Architectural Plywood, Kiln-Dried Timber & Surface Studio',
  heroHeadline: 'Premium Plywood & Timber for Every Vision.',
  heroSubheadline:
    'Discover quality plywood, natural timber, decorative laminates, and reliable wood solutions for residential and commercial projects.',
  city: 'Bengaluru',
  fullAddress:
    'Plot 42, Timber Yard Layout, Mysore Road Industrial Corridor, Bengaluru, Karnataka 560026 (Sample Address — Update in Admin)',
  phoneNumber: '+91 98000 00000',
  whatsappNumber: '919800000000',
  emailAddress: 'sales@vanatimber-example.com',
  businessHours: 'Mon – Sat: 9:30 AM – 7:30 PM | Sun: 10:30 AM – 2:30 PM (Appointments)',
  mapLat: 12.9538,
  mapLng: 77.5372,
  currencySymbol: '₹',
  seoTitle: 'VanaTimber — Premium Plywood, Natural Timber & Laminates Supplier',
  seoDescription:
    'Explore marine & BWR plywood, kiln-dried teak & oak timber, HDHMR boards, flush doors, and decorative veneers. Calculate material sheets and request custom quotes.',
  ga4MeasurementId: '',
  metaPixelId: '',
  googleAdsId: '',
  googleBusinessProfileUrl: '',
};

export const SEED_CATEGORIES = [
  {
    slug: 'marine-plywood',
    name: 'Marine Plywood',
    groupName: 'Plywood',
    description:
      'High-density IS:710 grade hardwood plywood bonded with phenol formaldehyde resin for high-moisture kitchens and coastal interiors.',
    imageUrl: IMAGE_PATHS.plywood,
    displayOrder: 1,
  },
  {
    slug: 'commercial-plywood',
    name: 'Commercial Plywood',
    groupName: 'Plywood',
    description:
      'Versatile IS:303 MR grade sheets ideal for dry indoor furniture, bedroom wardrobes, study desks, and residential paneling.',
    imageUrl: IMAGE_PATHS.plywood,
    displayOrder: 2,
  },
  {
    slug: 'bwr-plywood',
    name: 'BWR Plywood',
    groupName: 'Plywood',
    description:
      'Boiling Water Resistant plywood engineered for semi-humid domestic spaces, modular kitchen cabinets, and utility cabinetry.',
    imageUrl: IMAGE_PATHS.plywood,
    displayOrder: 3,
  },
  {
    slug: 'bwp-plywood',
    name: 'BWP Plywood',
    groupName: 'Plywood',
    description:
      'Boiling Water Proof grade architectural panels manufactured with calibrated hardwood cores for demanding wet-area cabinetry.',
    imageUrl: IMAGE_PATHS.plywood,
    displayOrder: 4,
  },
  {
    slug: 'decorative-plywood',
    name: 'Decorative Plywood',
    groupName: 'Plywood',
    description:
      'Natural teak, walnut, and oak face-veneered plywood panels ready for architectural wall cladding and bespoke millwork.',
    imageUrl: IMAGE_PATHS.veneers,
    displayOrder: 5,
  },
  {
    slug: 'flush-doors',
    name: 'Flush Doors',
    groupName: 'Doors',
    description:
      'Solid timber-core flush doors, laminated doors, and seasoned wooden frames built for dimensional stability and acoustic privacy.',
    imageUrl: IMAGE_PATHS.wardrobe,
    displayOrder: 6,
  },
  {
    slug: 'block-boards',
    name: 'Block Boards',
    groupName: 'Boards',
    description:
      'Seasoned pine and hardwood batten-core boards engineered to resist sagging in long wardrobe shutters and bookcases.',
    imageUrl: IMAGE_PATHS.plywood,
    displayOrder: 7,
  },
  {
    slug: 'mdf-boards',
    name: 'MDF & HDHMR Boards',
    groupName: 'Boards',
    description:
      'Uniform-density MDF, HDF, and high-moisture-resistant HDHMR boards tailored for CNC routing, PU finishes, and modular cabinetry.',
    imageUrl: IMAGE_PATHS.veneers,
    displayOrder: 8,
  },
  {
    slug: 'particle-boards',
    name: 'Particle & Laminated Boards',
    groupName: 'Boards',
    description:
      'Pre-laminated and plain engineered wood panels providing economical consistency for office workstations and commercial shelving.',
    imageUrl: IMAGE_PATHS.veneers,
    displayOrder: 9,
  },
  {
    slug: 'natural-timber',
    name: 'Natural Timber',
    groupName: 'Timber and Wood',
    description:
      'Kiln-dried Burma teak, American walnut, white oak, pine, and Indian sheesham planks milled for frames, joinery, and solid furniture.',
    imageUrl: IMAGE_PATHS.timber,
    displayOrder: 10,
  },
  {
    slug: 'decorative-laminates',
    name: 'Decorative Laminates',
    groupName: 'Decorative Materials',
    description:
      'Architectural 1mm high-pressure laminates, anti-fingerprint matte sheets, synchronized wood textures, and matching PVC edge banding.',
    imageUrl: IMAGE_PATHS.veneers,
    displayOrder: 11,
  },
  {
    slug: 'veneers',
    name: 'Natural & Engineered Veneers',
    groupName: 'Decorative Materials',
    description:
      'Hand-selected book-matched natural crown veneers and consistent recon architectural veneers for refined interior surfaces.',
    imageUrl: IMAGE_PATHS.veneers,
    displayOrder: 12,
  },
];

export const SEED_BRANDS = [
  {
    name: 'VanaCore Select',
    origin: 'India',
    description: 'House architectural line of calibrated eucalyptus and gurjan core plywoods.',
  },
  {
    name: 'SylvaMarine',
    origin: 'India',
    description: 'High-density IS:710 marine and BWP structural wood panels.',
  },
  {
    name: 'NordicPlank Timber',
    origin: 'Imported & Seasoned',
    description: 'Kiln-dried Burmese teak, European white oak, and Appalachian walnut lumber.',
  },
  {
    name: 'TerraBoard Pro',
    origin: 'India',
    description: 'Engineered HDHMR, interior MDF, and pre-laminated particle boards.',
  },
  {
    name: 'AtelierSurfaces',
    origin: 'India / Italy',
    description: '1.0mm architectural HPL laminates, natural smoked veneers, and edge bands.',
  },
  {
    name: 'ArborDoor Systems',
    origin: 'India',
    description: 'Tubular and solid-stave seasoned timber flush doors and door frames.',
  },
];

export interface SeedProductInput {
  slug: string;
  name: string;
  categorySlug: string;
  brandName: string;
  grade: string;
  thicknesses: string[];
  dimensions: string[];
  pricePerUnit: number;
  priceUnit: string;
  coreMaterial: string;
  surfaceFinish: string;
  moistureResistance: string;
  strengthRating: string;
  durabilityInfo: string;
  applications: string[];
  keyFeatures: string[];
  installationNotes: string;
  certifications: string[];
  images: ProductImageItem[];
  brochureContent: string;
  availability: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  popularityScore: number;
  isSample: boolean;
}

export const SEED_PRODUCTS: SeedProductInput[] = [
  {
    slug: 'sylvamarine-is710-gurjan-marine-ply',
    name: 'SylvaMarine 710 Calibrated Marine Plywood',
    categorySlug: 'marine-plywood',
    brandName: 'SylvaMarine',
    grade: 'IS:710 Marine Grade',
    thicknesses: ['6mm', '9mm', '12mm', '16mm', '19mm'],
    dimensions: ['8x4 ft', '7x4 ft', '6x4 ft'],
    pricePerUnit: 138,
    priceUnit: 'per sq.ft',
    coreMaterial: '100% Selected Gurjan & Eucalyptus Hardwood Core',
    surfaceFinish: 'Double-Sanded Calibrated Face (±0.2mm tolerance)',
    moistureResistance: 'High (Grade-Dependent)',
    strengthRating: 'Heavy Structural',
    durabilityInfo:
      'Bonded with undiluted phenol formaldehyde (PF) resin and vacuum-pressure preservative treated. Suitable for sustained humid interiors when edges are properly sealed during installation.',
    applications: ['Modular Kitchens', 'Bathroom Vanities', 'Coastal Interiors', 'Commercial Construction'],
    keyFeatures: [
      'Cross-banded gapless multi-ply core construction',
      'Calibrated thickness ideal for precision modular CNC pressing',
      'High screw-holding capacity across face and edge profiles',
      'Preservative treated against wood-boring insects per standard grade specs',
    ],
    installationNotes:
      'Acclimatize sheets flat in the installation room for 48 hours. Seal all exposed cut edges with waterproof PU sealer or PVC edge banding in kitchen sink zones.',
    certifications: ['IS:710 Compliant (Verify batch mark on sheet)', 'E1 Low Formaldehyde Emission'],
    images: [
      { url: IMAGE_PATHS.plywood, label: 'Calibrated Multi-Ply Stack', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.kitchen, label: 'Modular Kitchen Application', angle: 'Interior Context' },
      { url: IMAGE_PATHS.hero, label: 'Showroom Sheet Display', angle: 'Edge & Core View' },
    ],
    brochureContent:
      'Technical Datasheet: SylvaMarine 710 Calibrated Marine Plywood. Density ~720-760 kg/m3. Recommended for wet-zone kitchen carcasses, utility cabinets, and high-humidity commercial fixtures.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: false,
    popularityScore: 98,
    isSample: true,
  },
  {
    slug: 'vanacore-bwp-architectural-ply',
    name: 'VanaCore BWP Architectural Hardwood Ply',
    categorySlug: 'bwp-plywood',
    brandName: 'VanaCore Select',
    grade: 'BWP Grade (Boiling Water Proof)',
    thicknesses: ['6mm', '12mm', '16mm', '19mm', '25mm'],
    dimensions: ['8x4 ft', '7x4 ft'],
    pricePerUnit: 124,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Composed Full-Core Eucalyptus Hardwood',
    surfaceFinish: 'Smooth Matte Sanded Okoume Face',
    moistureResistance: 'High (Grade-Dependent)',
    strengthRating: 'Heavy Structural',
    durabilityInfo:
      'Engineered with phenolic resin adhesive for reliable stability in humid domestic areas. Performance depends on verified grade compliance, proper lamination, and edge sealing.',
    applications: ['Modular Kitchens', 'Wardrobes', 'Office Interiors', 'Doors and Partitions'],
    keyFeatures: [
      'Zero core gaps with composed full-panel veneers',
      'Quad-pressed for uniform flatness and warp resistance',
      'Ready for laminate, veneer, or acrylic bonding',
    ],
    installationNotes:
      'Store horizontally on a level dry pallet away from direct sunlight. Use PVA or D3 waterproof adhesive when laminating.',
    certifications: ['IS:710 / BWP Grade Tested (Batch Certificate Available)'],
    images: [
      { url: IMAGE_PATHS.plywood, label: 'Full-Core BWP Stack', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.wardrobe, label: 'Bespoke Wardrobe Carcass', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: VanaCore BWP Architectural Hardwood Ply. Ideal for long-life residential modular cabinetry and commercial millwork.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: true,
    popularityScore: 94,
    isSample: true,
  },
  {
    slug: 'vanacore-bwr-is303-kitchen-ply',
    name: 'VanaCore IS:303 BWR Multi-Purpose Plywood',
    categorySlug: 'bwr-plywood',
    brandName: 'VanaCore Select',
    grade: 'IS:303 BWR Grade',
    thicknesses: ['6mm', '9mm', '12mm', '16mm', '19mm'],
    dimensions: ['8x4 ft', '7x4 ft', '6x4 ft'],
    pricePerUnit: 96,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Alternate Hardwood & Poplar Core',
    surfaceFinish: 'Smooth Calibrated Natural Face',
    moistureResistance: 'Moderate to High',
    strengthRating: 'High Load-Bearing',
    durabilityInfo:
      'Bonded with Boiling Water Resistant phenolic resin to handle intermittent moisture exposure in interior furniture and dry-to-semi-humid kitchen zones.',
    applications: ['Modular Kitchens', 'Wardrobes', 'Furniture Manufacturing', 'Office Interiors'],
    keyFeatures: [
      'Balanced strength-to-cost ratio for full home interiors',
      'Clean machining edges with minimal splintering',
      'Consistent sheet calibration across thicknesses',
    ],
    installationNotes:
      'Use standard carbide-tipped saw blades (60-80 teeth) for splinter-free panel sizing. Apply moisture barrier primer on wall-facing backs.',
    certifications: ['IS:303 BWR Grade'],
    images: [
      { url: IMAGE_PATHS.plywood, label: 'BWR Plywood Sheets', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.kitchen, label: 'Residential Kitchen Use', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: VanaCore IS:303 BWR Plywood. Versatile structural sheet for residential cabinetry and interior woodwork.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: false,
    popularityScore: 92,
    isSample: true,
  },
  {
    slug: 'vanacore-mr-commercial-plywood',
    name: 'VanaCore IS:303 MR Commercial Plywood',
    categorySlug: 'commercial-plywood',
    brandName: 'VanaCore Select',
    grade: 'IS:303 MR (Moisture Resistant)',
    thicknesses: ['4mm', '6mm', '9mm', '12mm', '16mm', '19mm'],
    dimensions: ['8x4 ft', '7x4 ft', '6x4 ft'],
    pricePerUnit: 74,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Selected Poplar & Hardwood Core',
    surfaceFinish: 'Sanded Natural Veneer Face',
    moistureResistance: 'Standard Indoor',
    strengthRating: 'Standard Joinery',
    durabilityInfo:
      'Designed specifically for dry indoor environments including bedrooms, living rooms, and dry office furniture. Not recommended for direct water-contact zones.',
    applications: ['Wardrobes', 'Furniture Manufacturing', 'Office Interiors', 'Flooring and Wall Paneling'],
    keyFeatures: [
      'Lightweight workability for rapid carpentry execution',
      'Economical pricing for dry interior projects',
      'Smooth bonding surface for decorative laminates and veneers',
    ],
    installationNotes:
      'Keep strictly away from damp walls or plumbing lines. Seal surfaces on both sides with matching balancer laminate to prevent bowing.',
    certifications: ['IS:303 MR Grade'],
    images: [
      { url: IMAGE_PATHS.plywood, label: 'MR Commercial Ply Sheets', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.wardrobe, label: 'Dry Bedroom Wardrobe', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: VanaCore IS:303 MR Commercial Plywood. Dependable interior-grade sheet for dry residential and office furniture.',
    availability: 'In Stock',
    isFeatured: false,
    isNewArrival: false,
    popularityScore: 89,
    isSample: true,
  },
  {
    slug: 'nordicplank-kiln-dried-burma-teak',
    name: 'NordicPlank Kiln-Dried Teak Timber Planks',
    categorySlug: 'natural-timber',
    brandName: 'NordicPlank Timber',
    grade: 'Select Heartwood Kiln-Dried',
    thicknesses: ['25mm', '38mm', '50mm', '75mm'],
    dimensions: ['8x0.5 ft', '10x0.75 ft', 'Custom Cut Lengths'],
    pricePerUnit: 4200,
    priceUnit: 'per cu.ft',
    coreMaterial: '100% Solid Seasoned Natural Teakwood',
    surfaceFinish: 'Rough Sawn or 4-Side Planed (S4S)',
    moistureResistance: 'High (Grade-Dependent)',
    strengthRating: 'Heavy Structural',
    durabilityInfo:
      'Naturally rich in teak oleoresins with kiln-dried moisture content stabilized between 10%–12% for superior dimensional stability in main doors and heirloom furniture.',
    applications: ['Wooden Doors', 'Furniture Manufacturing', 'Flooring and Wall Paneling', 'Doors and Partitions'],
    keyFeatures: [
      'Kiln-seasoned to 10–12% moisture content to minimize seasonal movement',
      'Straight golden-brown grain with natural oil sheen',
      'Available in custom-milled door frame chowkhats and dining slabs',
    ],
    installationNotes:
      'Acclimate solid timber planks on site for 7 days before final planing. Finish with breathable Rubio oil, matte PU, or traditional French polish.',
    certifications: ['Responsibly Sourced Plantation & Timber Permit Verified'],
    images: [
      { url: IMAGE_PATHS.timber, label: 'Seasoned Teak, Walnut & Oak Planks', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.hero, label: 'Architectural Timber Millwork', angle: 'Showroom Context' },
    ],
    brochureContent:
      'Technical Datasheet: NordicPlank Kiln-Dried Teak Timber. Seasoned hardwood lumber for main entrance doors, frames, and bespoke furniture.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: false,
    popularityScore: 95,
    isSample: true,
  },
  {
    slug: 'nordicplank-american-walnut-white-oak',
    name: 'NordicPlank FAS American Walnut & White Oak',
    categorySlug: 'natural-timber',
    brandName: 'NordicPlank Timber',
    grade: 'NHLA FAS Architectural Grade',
    thicknesses: ['25mm', '38mm', '50mm'],
    dimensions: ['8x0.6 ft', '10x0.75 ft', 'Custom Sizes'],
    pricePerUnit: 3650,
    priceUnit: 'per cu.ft',
    coreMaterial: 'Solid Kiln-Dried Hardwood Lumber',
    surfaceFinish: 'Planed Smooth S4S Ready for Joinery',
    moistureResistance: 'Moderate to High',
    strengthRating: 'Heavy Structural',
    durabilityInfo:
      'Premium architectural hardwoods prized for fine dining tables, fluted wall louvers, stair treads, and luxury bespoke cabinetry.',
    applications: ['Furniture Manufacturing', 'Flooring and Wall Paneling', 'Office Interiors'],
    keyFeatures: [
      'Consistent kiln-dried stability for fine mortise-and-tenon joinery',
      'Rich natural chocolate walnut and pale European oak tones',
      'Custom ripping and planing available at our timber yard',
    ],
    installationNotes:
      'Maintain indoor relative humidity between 40%–60% for wide solid tabletops. Allow expansion movement with figure-8 tabletop fasteners.',
    certifications: ['FSC / PEFC Chain-of-Custody Available on Select Lots'],
    images: [
      { url: IMAGE_PATHS.timber, label: 'Walnut & White Oak Planks', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.kitchen, label: 'Walnut & Oak Architectural Interior', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: FAS Grade American Walnut & European White Oak Lumber. Available in 4/4, 6/4, and 8/4 rough and planed sections.',
    availability: 'Limited Stock',
    isFeatured: false,
    isNewArrival: true,
    popularityScore: 87,
    isSample: true,
  },
  {
    slug: 'terraboard-hdhmr-green-core',
    name: 'TerraBoard High-Density HDHMR Board',
    categorySlug: 'mdf-boards',
    brandName: 'TerraBoard Pro',
    grade: 'HDHMR (High Density High Moisture Resistant)',
    thicknesses: ['6mm', '12mm', '16.75mm', '18mm', '25mm'],
    dimensions: ['8x4 ft'],
    pricePerUnit: 82,
    priceUnit: 'per sq.ft',
    coreMaterial: 'High-Density Hardwood Wood Fiber (>850 kg/m3)',
    surfaceFinish: 'Ultra-Smooth Calibrated Raw or Pre-Lam',
    moistureResistance: 'Moderate to High',
    strengthRating: 'High Load-Bearing',
    durabilityInfo:
      'Manufactured from hardwood wood fibers pressed at high density with moisture-resistant resin. Ideal for routed cabinet shutters, fluted CNC panels, and PU-painted wardrobes.',
    applications: ['Modular Kitchens', 'Wardrobes', 'Office Interiors', 'Furniture Manufacturing'],
    keyFeatures: [
      'Superior CNC routing precision with zero flaking or core voids',
      'Smooth surface ready for Duco, PU paint, membrane, or laminate',
      'Higher screw-holding and moisture tolerance than standard interior MDF',
    ],
    installationNotes:
      'Always pre-drill pilot holes before driving screws into board edges. Seal routed grooves with primer before top-coat PU painting.',
    certifications: ['IS:12406 Compliant', 'CARB / E1 Low Emission'],
    images: [
      { url: IMAGE_PATHS.veneers, label: 'HDHMR Green-Core & Architectural Samples', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.kitchen, label: 'CNC Shutters in Modular Kitchen', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: TerraBoard HDHMR Board. High-density engineered fiberboard for modular shutters and architectural routing.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: false,
    popularityScore: 96,
    isSample: true,
  },
  {
    slug: 'arbordoor-solid-pine-flush-door',
    name: 'ArborDoor IS:2202 Solid-Core Flush Door',
    categorySlug: 'flush-doors',
    brandName: 'ArborDoor Systems',
    grade: 'IS:2202 BWP Grade Flush Door',
    thicknesses: ['30mm', '32mm', '35mm', '38mm'],
    dimensions: ['7x3 ft', '7x3.25 ft', '8x3.5 ft', 'Custom Sizes'],
    pricePerUnit: 145,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Seasoned Pinewood Battens with Hardwood Lock Rail',
    surfaceFinish: 'Smooth Sanded Face (Ready for Veneer or Laminate)',
    moistureResistance: 'High (Grade-Dependent)',
    strengthRating: 'Heavy Structural',
    durabilityInfo:
      'Tubular-free solid seasoned timber block core with cross-banded hardwood face veneers and double lock-block zones for mortise handles and smart locks.',
    applications: ['Doors and Partitions', 'Commercial Construction', 'Office Interiors'],
    keyFeatures: [
      'Dimensional stability engineered against seasonal warping',
      'Reinforced double-side hardwood lock blocks for smart deadbolts',
      'Factory-pressed decorative veneer or HPL laminate option available',
    ],
    installationNotes:
      'Seal top and bottom edges of door leaf immediately after trimming on site. Use at least 4 heavy-duty SS hinges for doors taller than 7 feet.',
    certifications: ['IS:2202 Part 1 Compliant'],
    images: [
      { url: IMAGE_PATHS.wardrobe, label: 'Installed Natural Oak Flush Door', angle: 'Interior Context' },
      { url: IMAGE_PATHS.timber, label: 'Solid Timber Stave Core Material', angle: 'Core View' },
    ],
    brochureContent:
      'Technical Datasheet: ArborDoor Solid-Core Flush Door. Precision-calibrated residential and commercial interior/entrance door blanks.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: false,
    popularityScore: 91,
    isSample: true,
  },
  {
    slug: 'vanacore-pine-blockboard-bwp',
    name: 'VanaCore Seasoned Pinewood Block Board',
    categorySlug: 'block-boards',
    brandName: 'VanaCore Select',
    grade: 'IS:1659 BWP Grade',
    thicknesses: ['19mm', '25mm'],
    dimensions: ['8x4 ft', '7x4 ft'],
    pricePerUnit: 108,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Kiln-Seasoned Imported Pinewood Battens',
    surfaceFinish: 'Double Cross-Band Hardwood Face Veneer',
    moistureResistance: 'Moderate to High',
    strengthRating: 'High Load-Bearing',
    durabilityInfo:
      'Long-grain seasoned pine battens sandwiched between hardwood cross-bands provide high stiffness-to-weight ratio, preventing sagging in tall wardrobe doors and long shelves.',
    applications: ['Wardrobes', 'Furniture Manufacturing', 'Office Interiors', 'Doors and Partitions'],
    keyFeatures: [
      'Lightweight yet stiff across tall 8ft wardrobe shutter spans',
      'Tightly composed gap-free pinewood strip core',
      'Clean edge finishing with solid wood lipping or edge banding',
    ],
    installationNotes:
      'Orient batten grain vertically for tall shutters and horizontally along span length for bookshelves.',
    certifications: ['IS:1659 Compliant'],
    images: [
      { url: IMAGE_PATHS.plywood, label: 'Calibrated Block Board Stack', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.wardrobe, label: 'Floor-to-Ceiling Wardrobe Shutters', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: VanaCore Seasoned Pinewood Block Board. Ideal for full-height wardrobe doors, study tables, and display shelving.',
    availability: 'In Stock',
    isFeatured: false,
    isNewArrival: false,
    popularityScore: 86,
    isSample: true,
  },
  {
    slug: 'ateliersurfaces-matte-hpl-laminate',
    name: 'AtelierSurfaces 1.0mm Architectural Matte Laminate',
    categorySlug: 'decorative-laminates',
    brandName: 'AtelierSurfaces',
    grade: 'IS:2046 HPL 1.0mm Type S',
    thicknesses: ['1.0mm', '1.25mm'],
    dimensions: ['8x4 ft', '10x4.25 ft'],
    pricePerUnit: 1850,
    priceUnit: 'per sheet',
    coreMaterial: 'Phenolic Kraft Paper Core with Melamine Decorative Layer',
    surfaceFinish: 'Super-Matte Anti-Fingerprint Suede / Synchronized Wood',
    moistureResistance: 'High (Grade-Dependent)',
    strengthRating: 'Standard Joinery',
    durabilityInfo:
      'Scratch-resistant, heat-tolerant architectural high-pressure laminate available in warm alabaster, forest green, charcoal, and synchronized European oak textures.',
    applications: ['Modular Kitchens', 'Wardrobes', 'Office Interiors', 'Commercial Construction'],
    keyFeatures: [
      'Soft-touch anti-fingerprint matte surface',
      'Matching 2mm ABS/PVC edge bands stocked in identical shade codes',
      'Color-fast pigments tested for interior UV durability',
    ],
    installationNotes:
      'Always apply a 0.8mm balancing liner on the reverse side of plywood or HDHMR substrates to prevent panel warping.',
    certifications: ['IS:2046 Certified', 'GREENGUARD Low VOC'],
    images: [
      { url: IMAGE_PATHS.veneers, label: 'Matte Beige & Forest Green Laminates', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.kitchen, label: 'Applied Architectural Surfaces', angle: 'Interior Context' },
    ],
    brochureContent:
      'Technical Datasheet: AtelierSurfaces 1.0mm HPL Collection. Over 120 curated solids, stone textures, and woodgrains stocked locally.',
    availability: 'In Stock',
    isFeatured: true,
    isNewArrival: true,
    popularityScore: 93,
    isSample: true,
  },
  {
    slug: 'ateliersurfaces-smoked-oak-natural-veneer',
    name: 'AtelierSurfaces Natural Smoked Oak & Walnut Veneer',
    categorySlug: 'veneers',
    brandName: 'AtelierSurfaces',
    grade: 'A+ Architectural Crown Cut (4mm Ply Backed)',
    thicknesses: ['3.5mm', '4mm'],
    dimensions: ['8x4 ft', '10x4 ft'],
    pricePerUnit: 215,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Natural 0.55mm Hardwood Flitch on Gurjan Backing Ply',
    surfaceFinish: 'Unfinished Raw Natural Grain (Ready for Matte PU)',
    moistureResistance: 'Standard Indoor',
    strengthRating: 'Standard Joinery',
    durabilityInfo:
      'Book-matched genuine timber flitches pressed onto stable 3.5mm backing plywood so architects can achieve continuous grain flow across feature walls and credenzas.',
    applications: ['Flooring and Wall Paneling', 'Wardrobes', 'Furniture Manufacturing', 'Office Interiors'],
    keyFeatures: [
      'Sequential numbered sheets for seamless book-matched wall elevations',
      '0.55mm thick top natural wood flitch tolerates fine re-sanding',
      'Pairs with matching fluted walnut wall louvers',
    ],
    installationNotes:
      'Inspect and lay out sequential veneer sheets before pressing. Sand gently with 220–320 grit strictly along the wood grain prior to PU sealing.',
    certifications: ['Responsibly Harvested Timber Flitches'],
    images: [
      { url: IMAGE_PATHS.veneers, label: 'Smoked Oak Veneer & Fluted Walnut', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.hero, label: 'Architectural Walnut Feature Wall', angle: 'Showroom Context' },
    ],
    brochureContent:
      'Technical Datasheet: AtelierSurfaces Natural Smoked Oak & Walnut Veneers. Available in sequential architectural groups of 10–30 sheets.',
    availability: 'In Stock',
    isFeatured: false,
    isNewArrival: true,
    popularityScore: 90,
    isSample: true,
  },
  {
    slug: 'terraboard-prelam-particle-board',
    name: 'TerraBoard Pre-Laminated Particle Board (OSR/BSR)',
    categorySlug: 'particle-boards',
    brandName: 'TerraBoard Pro',
    grade: 'Grade II Interior Pre-Laminated',
    thicknesses: ['12mm', '18mm', '25mm'],
    dimensions: ['8x4 ft'],
    pricePerUnit: 54,
    priceUnit: 'per sq.ft',
    coreMaterial: 'Graded Three-Layer Wood Chip Core',
    surfaceFinish: 'Factory-Fused Melamine Matte Woodgrain',
    moistureResistance: 'Standard Indoor',
    strengthRating: 'Standard Joinery',
    durabilityInfo:
      'Cost-effective factory-finished board tailored for modular office desks, dry storage partitions, retail displays, and commercial workstations.',
    applications: ['Office Interiors', 'Commercial Construction', 'Furniture Manufacturing'],
    keyFeatures: [
      'Factory-laminated both sides — zero on-site gluing time',
      'Consistent flat surfaces for commercial bulk installations',
      'Budget-friendly solution for large office fit-outs',
    ],
    installationNotes:
      'Use confirmat screws or cam-lock minifix hardware for durable modular office assembly. Edge-band all exposed sides with 1–2mm PVC tape.',
    certifications: ['IS:12823 Grade II'],
    images: [
      { url: IMAGE_PATHS.veneers, label: 'Pre-Laminated Board Palette', angle: 'Primary Angle' },
      { url: IMAGE_PATHS.hero, label: 'Commercial Studio Display', angle: 'Context View' },
    ],
    brochureContent:
      'Technical Datasheet: TerraBoard Pre-Laminated Particle Board. Economical, quick-install panel system for offices and retail fixtures.',
    availability: 'In Stock',
    isFeatured: false,
    isNewArrival: false,
    popularityScore: 79,
    isSample: true,
  },
  {
    slug: 'vanacore-decorative-teak-plywood',
    name: 'VanaCore Natural Teak Decorative Plywood',
    categorySlug: 'decorative-plywood',
    brandName: 'VanaCore Select',
    grade: 'IS:1328 Decorative Veneered Ply',
    thicknesses: ['4mm', '6mm', '12mm', '19mm'],
    dimensions: ['8x4 ft'],
    pricePerUnit: 175,
    priceUnit: 'per sq.ft',
    coreMaterial: 'BWR Hardwood Plywood Substrate with Natural Teak Face',
    surfaceFinish: 'Quarter-Cut Natural Teak Veneer',
    moistureResistance: 'Moderate to High',
    strengthRating: 'High Load-Bearing',
    durabilityInfo:
      'Combines the structural dependability of BWR plywood with a natural teakwood veneer surface for warm interior ceilings, doors, and living-room paneling.',
    applications: ['Flooring and Wall Paneling', 'Doors and Partitions', 'Furniture Manufacturing'],
    keyFeatures: [
      'Ready-to-polish natural teak grain face',
      'Eliminates manual veneer pressing errors on site',
      'Consistent color harmony across interior elevations',
    ],
    installationNotes:
      'Finish immediately after carpentry installation with clear melamine or matte PU lacquer to protect against site dust and moisture.',
    certifications: ['IS:1328 Compliant'],
    images: [
      { url: IMAGE_PATHS.hero, label: 'Teak & Walnut Wall Cladding', angle: 'Interior Context' },
      { url: IMAGE_PATHS.timber, label: 'Natural Teak Grain Texture', angle: 'Surface Detail' },
    ],
    brochureContent:
      'Technical Datasheet: VanaCore Decorative Teak Plywood. Architectural veneered structural sheet for wall paneling and bespoke furniture.',
    availability: 'Made to Order',
    isFeatured: false,
    isNewArrival: false,
    popularityScore: 84,
    isSample: true,
  },
];

export const SEED_PROJECTS = [
  {
    title: 'Walnut & Quartz Architectural Kitchen',
    applicationCategory: 'Modern Kitchens',
    description:
      'Full modular kitchen cabinetry engineered using 19mm Marine Plywood carcasses, HDHMR routed shutter cores, and book-matched dark walnut natural veneers.',
    materialsUsed: [
      'SylvaMarine 710 Marine Plywood (19mm)',
      'TerraBoard HDHMR Board (18mm)',
      'AtelierSurfaces Smoked Walnut Veneer',
    ],
    productCategories: ['Marine Plywood', 'MDF & HDHMR Boards', 'Natural & Engineered Veneers'],
    imageUrl: IMAGE_PATHS.kitchen,
    locationLabel: 'Illustrative Showcase · Residential Residence',
    isIllustrative: true,
  },
  {
    title: 'Floor-to-Ceiling Natural Oak Suite & Flush Door',
    applicationCategory: 'Luxury Wardrobes',
    description:
      'Bespoke 9-foot wardrobe bank and seamless architectural bedroom door crafted with sag-resistant seasoned pine block boards and solid-core flush door blanks.',
    materialsUsed: [
      'VanaCore Pinewood Block Board (19mm)',
      'ArborDoor Solid-Core Flush Door (35mm)',
      'AtelierSurfaces White Oak Veneer',
    ],
    productCategories: ['Block Boards', 'Flush Doors', 'Natural & Engineered Veneers'],
    imageUrl: IMAGE_PATHS.wardrobe,
    locationLabel: 'Illustrative Showcase · Primary Bedroom Suite',
    isIllustrative: true,
  },
  {
    title: 'Timber Showroom & Acoustic Walnut Wall Cladding',
    applicationCategory: 'Commercial Interiors',
    description:
      'Double-height commercial studio lined with acoustic fluted walnut slats, decorative plywood ceiling baffles, and architectural display plinths.',
    materialsUsed: [
      'VanaCore Decorative Teak & Walnut Plywood',
      'NordicPlank American Walnut Timber',
      'VanaCore BWP Architectural Ply',
    ],
    productCategories: ['Decorative Plywood', 'Natural Timber', 'BWP Plywood'],
    imageUrl: IMAGE_PATHS.hero,
    locationLabel: 'Illustrative Showcase · Architectural Studio',
    isIllustrative: true,
  },
  {
    title: 'Minimalist Oak & Matte Laminate Executive Office',
    applicationCategory: 'Office Interiors',
    description:
      'High-durability conference room storage, acoustic wall panels, and anti-fingerprint matte forest green and warm beige workstation surfaces.',
    materialsUsed: [
      'AtelierSurfaces 1.0mm Matte HPL Laminates',
      'TerraBoard Pre-Laminated Particle Board',
      'VanaCore MR Commercial Plywood',
    ],
    productCategories: ['Decorative Laminates', 'Particle & Laminated Boards', 'Commercial Plywood'],
    imageUrl: IMAGE_PATHS.veneers,
    locationLabel: 'Illustrative Showcase · Corporate Workspace',
    isIllustrative: true,
  },
  {
    title: 'Handcrafted Kiln-Dried Teak & Walnut Dining Joinery',
    applicationCategory: 'Custom Woodworking',
    description:
      'Heirloom solid timber dining tables, benches, and architectural window ledges milled from 50mm kiln-seasoned Burma teak and American walnut.',
    materialsUsed: [
      'NordicPlank Kiln-Dried Teak Timber Planks',
      'NordicPlank FAS American Walnut & White Oak',
    ],
    productCategories: ['Natural Timber'],
    imageUrl: IMAGE_PATHS.timber,
    locationLabel: 'Illustrative Showcase · Bespoke Millwork',
    isIllustrative: true,
  },
  {
    title: 'Solid-Core Entrance & Interior Flush Doors',
    applicationCategory: 'Wooden Doors',
    description:
      'Precision-calibrated BWP flush doors paired with seasoned teak chowkhats and brushed brass recessed architectural hardware.',
    materialsUsed: [
      'ArborDoor IS:2202 Solid-Core Flush Door',
      'NordicPlank Kiln-Dried Teak Frames',
    ],
    productCategories: ['Flush Doors', 'Natural Timber'],
    imageUrl: IMAGE_PATHS.wardrobe,
    locationLabel: 'Illustrative Showcase · Villa Doors',
    isIllustrative: true,
  },
];

export const SEED_GUIDES = [
  {
    slug: 'types-of-plywood-and-grades',
    title: 'Types of Plywood & Understanding IS Grades',
    summary:
      'A clear architectural guide to MR (IS:303), BWR (IS:303), BWP, and Marine (IS:710) plywood standards—what each grade actually tests and where to specify it.',
    topics: [
      'MR vs BWR vs BWP vs Marine IS:710',
      'Resin bonding (UF vs PF) explained',
      'Core veneer species: Gurjan, Eucalyptus, Poplar',
      'Why no plywood is 100% waterproof without sealing',
    ],
    contentBody: `1. UNDERSTANDING PLYWOOD GRADES
Plywood performance depends on veneer quality, core composition, adhesive resin, and adherence to verified Indian Standards (IS).

• MR Grade (IS:303 — Moisture Resistant / Commercial): Bonded with Urea Formaldehyde resin. Suitable strictly for dry indoor spaces such as bedroom wardrobes, study tables, and living room furniture.
• BWR Grade (IS:303 — Boiling Water Resistant): Bonded with Phenol Formaldehyde resin. Designed to tolerate higher ambient humidity and intermittent moisture in dry-to-semi-humid kitchen zones.
• Marine Grade (IS:710 / BWP): High-density hardwood veneers pressed with undiluted Phenol Formaldehyde resin and preservative treatment. Ideal for under-sink kitchen carcasses, coastal homes, and bathroom vanities when edges are sealed properly.

2. IMPORTANT PERFORMANCE DISCLOSURE
No wood-based panel is completely waterproof or permanently termite-proof under neglected standing water. Actual service life depends on verified grade marks, manufacturing quality, proper edge banding, and dry site installation.`,
  },
  {
    slug: 'choosing-correct-plywood-thickness',
    title: 'Choosing the Correct Sheet Thickness (6mm to 25mm)',
    summary:
      'Match structural loads and joinery requirements to the right sheet thickness—from 6mm cabinet backs to 19mm carcasses and 25mm shelving.',
    topics: [
      '4mm–6mm: Drawer bottoms & cabinet backings',
      '9mm–12mm: Wall paneling, drawer sides & dividers',
      '16mm–19mm: Kitchen boxes, wardrobes & bed frames',
      '25mm: Heavy spans & unsupported dining shelves',
    ],
    contentBody: `CHOOSING THE RIGHT THICKNESS
Specifying the right sheet thickness prevents sagging while optimizing project budget:

• 4mm – 6mm: Cabinet back panels, curved decorative bases, and drawer bottoms.
• 9mm – 12mm: Drawer sides, internal cabinet partitions, false ceilings, and wall paneling substrates.
• 16mm – 18mm: Modular factory-pressed kitchen cabinets and contemporary wardrobe shutters.
• 19mm: Heavy-duty residential carcasses, bed platforms, dining table sub-tops, and load-bearing storage.
• 25mm: Long unsupported bookshelves (>900mm span) and heavy commercial counters.

Always specify calibrated (±0.2mm) sheets for factory edge-banding and concealed hinge boring.`,
  },
  {
    slug: 'marine-vs-bwr-vs-commercial-plywood',
    title: 'Marine vs BWR vs Commercial Plywood Comparison',
    summary:
      'Side-by-side decision framework comparing moisture tolerance, cost tiers, structural density, and ideal room-by-room placement.',
    topics: [
      'Kitchen under-sink vs upper cabinets',
      'Budget allocation across a 3BHK interior',
      'Checking ISI stamps & batch verification',
      'Core gap inspection before cutting',
    ],
    contentBody: `MARINE vs BWR vs COMMERCIAL PLYWOOD

1. COMMERCIAL (MR GRADE)
• Best for: Dry living rooms, bedroom shelves, office workstations.
• Moisture tolerance: Limited to normal indoor humidity.
• Cost tier: Most economical.

2. BWR (BOILING WATER RESISTANT)
• Best for: General modular cabinetry, upper kitchen units, utility storage.
• Moisture tolerance: Higher humidity resilience.
• Cost tier: Mid-range balance of value and durability.

3. MARINE (IS:710 GRADE)
• Best for: Lower kitchen sink units, coastal apartments, vanity cabinets, and demanding architectural joinery.
• Moisture tolerance: High, subject to verified IS:710 manufacturing grade and proper edge sealing.
• Cost tier: Premium investment.

SMART SPECIFICATION TIP: You do not need Marine grade everywhere. Combine IS:710 Marine plywood for wet kitchen lower cabinets with BWR or MR Commercial plywood for dry bedroom units to optimize cost without compromising longevity.`,
  },
  {
    slug: 'mdf-vs-hdhmr-vs-plywood',
    title: 'MDF vs HDHMR vs Plywood for Modern Interiors',
    summary:
      'Compare engineered fiberboards with multi-ply hardwood sheets for modular kitchens, CNC fluted panels, and PU-painted shutters.',
    topics: [
      'Density & screw-holding comparison',
      'CNC routing & PU paint finish quality',
      'Weight & hinge load considerations',
      'Best hybrid combinations used by designers',
    ],
    contentBody: `MDF vs HDHMR vs PLYWOOD

• Standard Interior MDF: Smooth fiber surface ideal for dry decorative moldings, paintable wall panels, and light shelving. Avoid in kitchens or bathrooms.
• HDHMR (High Density High Moisture Resistant): Pressed above 850 kg/m3 with moisture-resistant resin. Delivers crisp CNC routing, smooth PU/acrylic finishes, and strong moisture resistance for modern modular shutters.
• Hardwood Plywood: Cross-banded natural wood veneers offer the highest structural tensile strength, lightest weight for strength, and strongest screw retention for load-bearing carcasses.

ARCHITECTURAL BEST PRACTICE: Many leading interior studios pair Marine/BWP Plywood for structural carcasses with HDHMR for flat or CNC-routed shutters.`,
  },
  {
    slug: 'wood-care-and-maintenance-guide',
    title: 'Furniture Material Selection, Wood Care & Maintenance',
    summary:
      'Site storage, acclimatization, laminate balancing, edge sealing, and long-term care tips to protect plywood, veneers, and solid timber.',
    topics: [
      'Flat storage & site acclimatization',
      'Mandatory back-balancer laminates',
      'Edge sealing in wet kitchen zones',
      'Cleaning solid teak, walnut & matte HPL',
    ],
    contentBody: `WOOD CARE, HANDLING & MAINTENANCE GUIDE

1. SITE STORAGE & HANDLING
• Store all plywood, block boards, and HDHMR sheets flat on level horizontal supports—never leaning diagonally against damp walls.
• Keep timber stacks protected from direct sun and rain; allow 48 hours of room acclimatization prior to cutting.

2. PREVENTING WARPING
• Whenever pasting decorative laminate or veneer on one face of a sheet, always paste a matching-thickness balancer liner on the back face.
• Seal all sink cutouts and exposed timber ends with waterproof PU sealer or PVC edge banding.

3. EVERYDAY CARE
• Wipe spills immediately with a soft damp microfiber cloth and dry thoroughly.
• Avoid abrasive scouring pads or ammonia-based cleaners on matte laminates and PU-polished natural veneers.
• Re-oil natural solid teak or walnut dining surfaces every 12–18 months to maintain natural luster.`,
  },
];

export const SEED_COLOR_SWATCHES = [
  {
    code: 'VT-101',
    name: 'Alabaster Chalk Linen',
    hexColor: '#F3EFE8',
    secondaryHex: '#E7E0D5',
    colorFamily: 'Whites & Neutrals',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-101 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm BWP Plywood',
    applications: ['Modular Kitchens', 'Wardrobes', 'Office Interiors'],
    pricePerSheet: 1850,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-104',
    name: 'Warm Travertine Stone',
    hexColor: '#DDD3C2',
    secondaryHex: '#CBBFA9',
    colorFamily: 'Warm Beiges & Stones',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Soft Suede',
    edgeBandCode: 'EB-104 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm BWR Plywood',
    applications: ['Modular Kitchens', 'Wardrobes', 'Living Room Furniture'],
    pricePerSheet: 1920,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-109',
    name: 'Sandstone Weave Taupe',
    hexColor: '#C4B59F',
    secondaryHex: '#B2A189',
    colorFamily: 'Warm Beiges & Stones',
    surfaceType: 'Pre-Laminated Board',
    finish: 'Synchronized Texture',
    edgeBandCode: 'EB-109 (1.5mm PVC)',
    recommendedBase: '18mm Pre-Lam Particle / HDHMR',
    applications: ['Wardrobes', 'Office Interiors', 'Bedroom Furniture'],
    pricePerSheet: 1680,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-112',
    name: 'Cashmere Ivory Silk',
    hexColor: '#E5DCCB',
    secondaryHex: '#D8CEBA',
    colorFamily: 'Whites & Neutrals',
    surfaceType: 'Acrylic Gloss / Matte',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-112 (2mm Acrylic)',
    recommendedBase: '18mm Calibrated HDHMR',
    applications: ['Modular Kitchens', 'Luxury Wardrobes'],
    pricePerSheet: 3450,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-201',
    name: 'Nordic White Oak Crown',
    hexColor: '#C8A982',
    secondaryHex: '#A7845B',
    colorFamily: 'Woodgrains',
    surfaceType: 'Natural Crown Veneer',
    finish: 'Natural Open-Pore',
    edgeBandCode: 'EB-201 (Real Oak Veneer Tape)',
    recommendedBase: '19mm BWP Plywood or Pine Block Board',
    applications: ['Luxury Wardrobes', 'Wall Paneling', 'Furniture Manufacturing'],
    pricePerSheet: 5800,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-206',
    name: 'Honey Natural Ash',
    hexColor: '#D6B88C',
    secondaryHex: '#BA9868',
    colorFamily: 'Woodgrains',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Satin Woodgrain',
    edgeBandCode: 'EB-206 (2mm ABS)',
    recommendedBase: '19mm MR or BWR Plywood',
    applications: ['Bedroom Furniture', 'Office Interiors', 'Wardrobes'],
    pricePerSheet: 2050,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-214',
    name: 'Golden Burma Teak',
    hexColor: '#9C6B3B',
    secondaryHex: '#754C24',
    colorFamily: 'Woodgrains',
    surfaceType: 'Solid Timber Finish',
    finish: 'Natural Open-Pore',
    edgeBandCode: 'Solid Teak Lipping (6mm)',
    recommendedBase: 'Kiln-Dried Teak / Decorative Teak Ply',
    applications: ['Wooden Doors', 'Furniture Manufacturing', 'Wall Paneling'],
    pricePerSheet: 5600,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-219',
    name: 'Smoked American Walnut',
    hexColor: '#5C4030',
    secondaryHex: '#3B2618',
    colorFamily: 'Woodgrains',
    surfaceType: 'Natural Crown Veneer',
    finish: 'Natural Open-Pore',
    edgeBandCode: 'EB-219 (Walnut Veneer Tape)',
    recommendedBase: '19mm Marine or BWP Plywood',
    applications: ['Modular Kitchens', 'Commercial Interiors', 'Wall Paneling'],
    pricePerSheet: 6850,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-225',
    name: 'Fluted Espresso Walnut',
    hexColor: '#4A3122',
    secondaryHex: '#2E1D13',
    colorFamily: 'Woodgrains',
    surfaceType: 'Fluted Wall Louver',
    finish: 'Synchronized Texture',
    edgeBandCode: 'Matching End-Trim Molding',
    recommendedBase: '12mm BWR Plywood Backing',
    applications: ['Wall Paneling', 'Office Interiors', 'Commercial Interiors'],
    pricePerSheet: 3900,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-302',
    name: 'Botanical Forest Suede',
    hexColor: '#1F4D36',
    secondaryHex: '#153726',
    colorFamily: 'Greens & Botanicals',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-302 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm Marine Plywood',
    applications: ['Modular Kitchens', 'Office Interiors', 'Custom Woodworking'],
    pricePerSheet: 2150,
    availability: 'In Stock',
    isFeatured: true,
    isSample: true,
  },
  {
    code: 'VT-308',
    name: 'Sage Eucalyptus Matte',
    hexColor: '#7E917E',
    secondaryHex: '#687B68',
    colorFamily: 'Greens & Botanicals',
    surfaceType: 'Acrylic Gloss / Matte',
    finish: 'Soft Suede',
    edgeBandCode: 'EB-308 (2mm Acrylic)',
    recommendedBase: '18mm HDHMR Board',
    applications: ['Modular Kitchens', 'Wardrobes', 'Bedroom Furniture'],
    pricePerSheet: 3550,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-403',
    name: 'Misty Pebble Slate',
    hexColor: '#9DA3A1',
    secondaryHex: '#848B89',
    colorFamily: 'Blues & Slates',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-403 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm BWR Plywood',
    applications: ['Office Interiors', 'Modular Kitchens', 'Commercial Interiors'],
    pricePerSheet: 1950,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-411',
    name: 'Deep Indigo Marine',
    hexColor: '#25394D',
    secondaryHex: '#1A2938',
    colorFamily: 'Blues & Slates',
    surfaceType: 'Acrylic Gloss / Matte',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-411 (2mm Acrylic)',
    recommendedBase: '18mm HDHMR or 19mm Marine Plywood',
    applications: ['Modular Kitchens', 'Office Interiors', 'Luxury Wardrobes'],
    pricePerSheet: 3650,
    availability: 'Limited Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-504',
    name: 'Terracotta Kiln Clay',
    hexColor: '#A85D44',
    secondaryHex: '#8D4933',
    colorFamily: 'Earth & Terracotta',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Soft Suede',
    edgeBandCode: 'EB-504 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm BWR Plywood',
    applications: ['Commercial Interiors', 'Modular Kitchens', 'Custom Woodworking'],
    pricePerSheet: 2100,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-601',
    name: 'Charcoal Obsidian Matte',
    hexColor: '#262523',
    secondaryHex: '#171614',
    colorFamily: 'Darks & Charcoals',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Super-Matte Anti-Fingerprint',
    edgeBandCode: 'EB-601 (2mm ABS)',
    recommendedBase: '18mm HDHMR or 19mm Marine Plywood',
    applications: ['Modular Kitchens', 'Office Interiors', 'Commercial Interiors'],
    pricePerSheet: 2250,
    availability: 'In Stock',
    isFeatured: false,
    isSample: true,
  },
  {
    code: 'VT-608',
    name: 'Brushed Bronze Graphite',
    hexColor: '#5B4D42',
    secondaryHex: '#43382F',
    colorFamily: 'Darks & Charcoals',
    surfaceType: '1.0mm HPL Laminate',
    finish: 'Synchronized Texture',
    edgeBandCode: 'EB-608 (2mm Metallic ABS)',
    recommendedBase: '18mm HDHMR or 19mm BWP Plywood',
    applications: ['Luxury Wardrobes', 'Commercial Interiors', 'Wooden Doors'],
    pricePerSheet: 2850,
    availability: 'Made to Order',
    isFeatured: false,
    isSample: true,
  },
];

