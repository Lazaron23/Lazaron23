export type WatchCategory = 'All' | 'Tourbillon' | 'Chronograph' | 'Diver' | 'GMT' | 'Dress';

export type WatchComplicationType =
  | 'tourbillon'
  | 'skeleton'
  | 'chronograph'
  | 'diver'
  | 'gmt'
  | 'moonphase'
  | 'dress';

export type WatchFinishId =
  | 'rose-obsidian'
  | 'anthracite-skeleton'
  | 'steel-emerald'
  | 'steel-panda'
  | 'twotone-gmt'
  | 'steel-aventurine'
  | 'platinum-silver'
  | 'titanium-midnight'
  | 'bronze-olive';

export type BraceletStyleId =
  | 'oyster'
  | 'jubilee'
  | 'milanese'
  | 'alligator'
  | 'fkm-rubber';

export type BraceletMaterialId =
  | 'match-case'
  | 'two-tone-gold'
  | 'obsidian-dlc'
  | 'espresso'
  | 'midnight-navy'
  | 'alpine-green';

export interface BraceletStyleOption {
  id: BraceletStyleId;
  label: string;
  shortLabel: string;
  kind: 'metal' | 'leather' | 'rubber';
  roughness: number;
}

export interface BraceletMaterialOption {
  id: BraceletMaterialId;
  label: string;
  swatchHex: string;
  metalColorHex: number;
  strapColorHex: number;
  centerColorHex?: number;
}

export const BRACELET_STYLES: BraceletStyleOption[] = [
  { id: 'oyster', label: '3-Link Sport Bracelet', shortLabel: '3-Link Oyster', kind: 'metal', roughness: 0.22 },
  { id: 'jubilee', label: '5-Link Dress Bracelet', shortLabel: '5-Link Jubilee', kind: 'metal', roughness: 0.16 },
  { id: 'milanese', label: 'Milanese Woven Mesh', shortLabel: 'Milanese Mesh', kind: 'metal', roughness: 0.24 },
  { id: 'alligator', label: 'Hand-Stitched Alligator', shortLabel: 'Alligator Leather', kind: 'leather', roughness: 0.72 },
  { id: 'fkm-rubber', label: 'Vulcanized FKM Sport', shortLabel: 'FKM Rubber', kind: 'rubber', roughness: 0.62 },
];

export const BRACELET_MATERIALS: BraceletMaterialOption[] = [
  { id: 'match-case', label: 'Match Case Alloy', swatchHex: '#C5CCD6', metalColorHex: 0xcfd5de, strapColorHex: 0x1a1715 },
  { id: 'two-tone-gold', label: '18k Rose Gold Two-Tone', swatchHex: '#D98B5F', metalColorHex: 0xcfd5de, centerColorHex: 0xd98b5f, strapColorHex: 0x4e2d18 },
  { id: 'obsidian-dlc', label: 'Obsidian Black DLC', swatchHex: '#1F2530', metalColorHex: 0x222730, strapColorHex: 0x14161b },
  { id: 'espresso', label: 'Espresso Brown', swatchHex: '#52301C', metalColorHex: 0x8f6b4e, strapColorHex: 0x452614 },
  { id: 'midnight-navy', label: 'Midnight Navy', swatchHex: '#142B54', metalColorHex: 0x485c7a, strapColorHex: 0x0f2040 },
  { id: 'alpine-green', label: 'Alpine Emerald', swatchHex: '#12402C', metalColorHex: 0x425c4e, strapColorHex: 0x102e1e },
];

export function getDefaultBraceletForFinish(
  finishId: WatchFinishId
): { style: BraceletStyleId; material: BraceletMaterialId } {
  switch (finishId) {
    case 'steel-emerald':
      return { style: 'oyster', material: 'match-case' };
    case 'twotone-gmt':
      return { style: 'oyster', material: 'two-tone-gold' };
    case 'titanium-midnight':
      return { style: 'oyster', material: 'match-case' };
    case 'steel-aventurine':
      return { style: 'alligator', material: 'midnight-navy' };
    case 'platinum-silver':
      return { style: 'alligator', material: 'espresso' };
    case 'bronze-olive':
      return { style: 'alligator', material: 'espresso' };
    case 'anthracite-skeleton':
      return { style: 'fkm-rubber', material: 'obsidian-dlc' };
    default:
      return { style: 'alligator', material: 'obsidian-dlc' };
  }
}

export interface WatchFinishConfig {
  id: WatchFinishId;
  name: string;
  metalLabel: string;
  dialLabel: string;
  caseColor: number;
  caseMetalness: number;
  caseRoughness: number;
  bezelColor: number;
  dialPrimary: string;
  dialSecondary: string;
  dialTextColor: string;
  handColor: number;
  secondHandColor: number;
  indexColor: number;
  strapColor: number;
  strapRoughness: number;
  accentHex: string;
}

export interface WatchModel {
  id: string;
  reference: string;
  name: string;
  subtitle: string;
  category: Exclude<WatchCategory, 'All'>;
  complication: WatchComplicationType;
  price: number;
  availability: string;
  image: string;
  finishId: WatchFinishId;
  caseMaterial: string;
  dialDescription: string;
  calibre: string;
  powerReserve: string;
  frequency: string;
  diameterOptions: string[];
  strapOptions: string[];
  waterResistance: string;
  componentsCount: number;
  description: string;
  featured?: boolean;
}

export interface BoutiqueLocation {
  id: string;
  city: string;
  salonName: string;
  address: string;
  hours: string;
  phone: string;
  leadWatchmaker: string;
}

export interface JournalArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  body: string[];
}

export const WATCH_FINISHES: Record<WatchFinishId, WatchFinishConfig> = {
  'rose-obsidian': {
    id: 'rose-obsidian',
    name: '18k Rose Gold & Obsidian',
    metalLabel: '18k 5N Rose Gold',
    dialLabel: 'Deep Obsidian Clous de Paris',
    caseColor: 0xd98b5f,
    caseMetalness: 0.96,
    caseRoughness: 0.14,
    bezelColor: 0xe3996d,
    dialPrimary: '#0c0f16',
    dialSecondary: '#1b2230',
    dialTextColor: '#F0D5AE',
    handColor: 0xebaa7d,
    secondHandColor: 0xebaa7d,
    indexColor: 0xebaa7d,
    strapColor: 0x1a120e,
    strapRoughness: 0.72,
    accentHex: '#D98B5F',
  },
  'anthracite-skeleton': {
    id: 'anthracite-skeleton',
    name: 'Anthracite Titanium Openworked',
    metalLabel: 'Micro-Blasted Titanium',
    dialLabel: 'Openworked Calibre Bridges',
    caseColor: 0x5f6773,
    caseMetalness: 0.9,
    caseRoughness: 0.34,
    bezelColor: 0x484f59,
    dialPrimary: '#11151c',
    dialSecondary: '#202633',
    dialTextColor: '#E2E8F0',
    handColor: 0xe2e8f0,
    secondHandColor: 0xe09f34,
    indexColor: 0xe2e8f0,
    strapColor: 0x16191f,
    strapRoughness: 0.74,
    accentHex: '#5F6773',
  },
  'steel-emerald': {
    id: 'steel-emerald',
    name: 'Brushed Steel & Deep Forest',
    metalLabel: '904L Brushed Steel',
    dialLabel: 'Deep Alpine Emerald Sunburst',
    caseColor: 0xd2d8e0,
    caseMetalness: 0.96,
    caseRoughness: 0.17,
    bezelColor: 0x0b3826,
    dialPrimary: '#05291c',
    dialSecondary: '#0f543b',
    dialTextColor: '#F1F5F9',
    handColor: 0xf1f5f9,
    secondHandColor: 0xe0ac3e,
    indexColor: 0xf1f5f9,
    strapColor: 0xc2c9d4,
    strapRoughness: 0.2,
    accentHex: '#0F543B',
  },
  'steel-panda': {
    id: 'steel-panda',
    name: 'Brushed Steel & Silver Panda',
    metalLabel: '904L Brushed Steel',
    dialLabel: 'Warm Ivory Silver & Obsidian Counters',
    caseColor: 0xd4dae2,
    caseMetalness: 0.96,
    caseRoughness: 0.15,
    bezelColor: 0x11141a,
    dialPrimary: '#dcd8ce',
    dialSecondary: '#f2efe7',
    dialTextColor: '#0F141C',
    handColor: 0x151a22,
    secondHandColor: 0xc21f28,
    indexColor: 0x9aa3af,
    strapColor: 0x15171c,
    strapRoughness: 0.72,
    accentHex: '#E5E1D6',
  },
  'twotone-gmt': {
    id: 'twotone-gmt',
    name: 'Steel & Rose Gold GMT',
    metalLabel: 'Steel & 18k Rose Gold',
    dialLabel: 'Deep Anthracite Slate Dual-Time',
    caseColor: 0xcfd5de,
    caseMetalness: 0.96,
    caseRoughness: 0.16,
    bezelColor: 0xc47748,
    dialPrimary: '#242b36',
    dialSecondary: '#3d4859',
    dialTextColor: '#F5E6D0',
    handColor: 0xe8a578,
    secondHandColor: 0xc92c24,
    indexColor: 0xe8a578,
    strapColor: 0xc3cad4,
    strapRoughness: 0.22,
    accentHex: '#C47748',
  },
  'steel-aventurine': {
    id: 'steel-aventurine',
    name: 'Polished Steel & Aventurine',
    metalLabel: 'Mirror-Polished 904L Steel',
    dialLabel: 'Deep Midnight Aventurine Glass',
    caseColor: 0xdbe0e8,
    caseMetalness: 0.98,
    caseRoughness: 0.09,
    bezelColor: 0xe4e9f0,
    dialPrimary: '#061533',
    dialSecondary: '#0e2b63',
    dialTextColor: '#F1F5F9',
    handColor: 0xf1f5f9,
    secondHandColor: 0xe6b840,
    indexColor: 0xf1f5f9,
    strapColor: 0x0f1f40,
    strapRoughness: 0.68,
    accentHex: '#0E2B63',
  },
  'platinum-silver': {
    id: 'platinum-silver',
    name: '950 Platinum & Opaline',
    metalLabel: '950 Platinum',
    dialLabel: 'Champagne Opaline & Blued Hands',
    caseColor: 0xe0e5ec,
    caseMetalness: 0.98,
    caseRoughness: 0.1,
    bezelColor: 0xebeff5,
    dialPrimary: '#e3ded2',
    dialSecondary: '#d1c9b8',
    dialTextColor: '#0F172A',
    handColor: 0x104796,
    secondHandColor: 0x104796,
    indexColor: 0xbac2cc,
    strapColor: 0x5c2f14,
    strapRoughness: 0.68,
    accentHex: '#5C2F14',
  },
  'titanium-midnight': {
    id: 'titanium-midnight',
    name: 'Grade-5 Titanium & Cobalt',
    metalLabel: 'Brushed Grade-5 Titanium',
    dialLabel: 'Deep Abyssal Cobalt Sunburst',
    caseColor: 0x9aa3b0,
    caseMetalness: 0.93,
    caseRoughness: 0.25,
    bezelColor: 0x09244d,
    dialPrimary: '#071b3d',
    dialSecondary: '#113a7a',
    dialTextColor: '#F1F5F9',
    handColor: 0xf1f5f9,
    secondHandColor: 0xe3b146,
    indexColor: 0xf1f5f9,
    strapColor: 0x8f98a6,
    strapRoughness: 0.27,
    accentHex: '#113A7A',
  },
  'bronze-olive': {
    id: 'bronze-olive',
    name: 'CuSn8 Marine Bronze & Olive',
    metalLabel: 'Brushed CuSn8 Bronze',
    dialLabel: 'Deep Forest Moss Sunburst',
    caseColor: 0xb5763c,
    caseMetalness: 0.92,
    caseRoughness: 0.28,
    bezelColor: 0x182e18,
    dialPrimary: '#112612',
    dialSecondary: '#224724',
    dialTextColor: '#EFE4C8',
    handColor: 0xead092,
    secondHandColor: 0xd97336,
    indexColor: 0xead092,
    strapColor: 0x422614,
    strapRoughness: 0.76,
    accentHex: '#224724',
  },
};

export const WATCHES: WatchModel[] = [
  {
    id: 'vaucluse-tourbillon-v01',
    reference: 'REF. VCL-01T-RG',
    name: 'Tourbillon Souverain V-01',
    subtitle: 'Flying Tourbillon in 18k Rose Gold',
    category: 'Tourbillon',
    complication: 'tourbillon',
    price: 9450,
    availability: 'By Allocation · 18 Pieces Annually',
    image: '/src/assets/images/watch_tourbillon_gold_1796831263845.jpg',
    finishId: 'rose-obsidian',
    caseMaterial: '18k 5N Rose Gold',
    dialDescription: 'Hand-turned obsidian guilloché with open-heart tourbillon aperture',
    calibre: 'Calibre V-01 Manual',
    powerReserve: '72 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['40 mm', '42 mm'],
    strapOptions: ['Matte Black Alligator', 'Espresso Calfskin'],
    waterResistance: '5 ATM (50m)',
    componentsCount: 312,
    featured: true,
    description:
      'Conceived in our Rue du Rhône workshop, the Tourbillon Souverain V-01 pairs a free-sprung titanium carriage weighing just 0.29 grams with a hand-guilloché obsidian dial and hand-beveled bridges.',
  },
  {
    id: 'vaucluse-squelette-v02',
    reference: 'REF. VCL-02S-TI',
    name: 'Squelette Titane V-02',
    subtitle: 'Openworked Architectural Tourbillon',
    category: 'Tourbillon',
    complication: 'skeleton',
    price: 8800,
    availability: 'Limited Atelier Run · 25 Pieces',
    image: '/src/assets/images/watch_tourbillon_skeleton_1796837503693.jpg',
    finishId: 'anthracite-skeleton',
    caseMaterial: 'Micro-Blasted Grade-5 Titanium',
    dialDescription: 'Full architectural openworked bridges exposing the twin-barrel gear train',
    calibre: 'Calibre V-02 Skeleton',
    powerReserve: '76 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['41 mm', '43 mm'],
    strapOptions: ['Matte Black Alligator-Rubber', 'Anthracite Cordura'],
    waterResistance: '5 ATM (50m)',
    componentsCount: 294,
    description:
      'Stripped to pure structural geometry, the Squelette Titane V-02 suspends blackened anthracite gear bridges around an exposed mainspring barrel and golden 6 o’clock tourbillon.',
  },
  {
    id: 'vaucluse-regulateur-chrono',
    reference: 'REF. VCL-410C-SS',
    name: 'Chronographe Rattrapante',
    subtitle: 'Column-Wheel Mechanical Chronograph',
    category: 'Chronograph',
    complication: 'chronograph',
    price: 6450,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_chrono_steel_1796831265818.jpg',
    finishId: 'steel-emerald',
    caseMaterial: '904L Brushed Stainless Steel',
    dialDescription: 'Smoked forest green fume dial with snailed twin counters',
    calibre: 'Calibre V-41 Column Wheel',
    powerReserve: '68 Hours',
    frequency: '36,000 vph (5 Hz)',
    diameterOptions: ['40 mm', '42 mm'],
    strapOptions: ['904L Integrated Bracelet', 'Olive Suede Strap'],
    waterResistance: '10 ATM (100m)',
    componentsCount: 344,
    description:
      'A high-frequency 5 Hz column-wheel chronograph calibrated to 1/10th of a second. Twin horizontal clutch engagement delivers crisp pusher actuation with zero seconds-hand stutter.',
  },
  {
    id: 'vaucluse-chrono-panda',
    reference: 'REF. VCL-412P-SS',
    name: 'Chronographe Rallye Panda',
    subtitle: 'Tachymeter Bicompax Chronograph',
    category: 'Chronograph',
    complication: 'chronograph',
    price: 5200,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_chrono_panda_1796837501861.jpg',
    finishId: 'steel-panda',
    caseMaterial: '904L Brushed Stainless Steel',
    dialDescription: 'Matte silver dial with contrasting black recessed chronograph registers',
    calibre: 'Calibre V-42 Automatic',
    powerReserve: '64 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['39 mm', '41 mm'],
    strapOptions: ['Perforated Black Rally Calfskin', 'Brushed Steel Link'],
    waterResistance: '10 ATM (100m)',
    componentsCount: 318,
    description:
      'Inspired by 1960s Alpine rally timing instruments, the Rallye Panda frames high-contrast black subdials inside a ceramic tachymeter bezel and crimson-tipped sweep seconds hand.',
  },
  {
    id: 'vaucluse-voyageur-gmt',
    reference: 'REF. VCL-240G-TT',
    name: 'Voyageur GMT Rose',
    subtitle: 'Dual-Time Two-Tone Chronometer',
    category: 'GMT',
    complication: 'gmt',
    price: 4850,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_gmt_rose_1796837501298.jpg',
    finishId: 'twotone-gmt',
    caseMaterial: '904L Steel & 18k Rose Gold Bezel',
    dialDescription: 'Slate grey sunburst dial with independent jumping local hour & 24h GMT hand',
    calibre: 'Calibre V-26 Flyer GMT',
    powerReserve: '72 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['40 mm', '41 mm'],
    strapOptions: ['Two-Tone Oyster Bracelet', 'Chocolate Alligator'],
    waterResistance: '10 ATM (100m)',
    componentsCount: 268,
    description:
      'Built for intercontinental transit, the Voyageur GMT pairs a warm 18k rose gold 24-hour bezel with a slate grey dial and an independently adjustable local hour hand.',
  },
  {
    id: 'vaucluse-astronomie-lune',
    reference: 'REF. VCL-108M-SS',
    name: 'Astronomie Phase de Lune',
    subtitle: 'Aventurine Starfield Moonphase',
    category: 'Dress',
    complication: 'moonphase',
    price: 4200,
    availability: 'Limited Run · 60 Pieces',
    image: '/src/assets/images/watch_moonphase_blue_1796837501710.jpg',
    finishId: 'steel-aventurine',
    caseMaterial: 'Mirror-Polished 904L Steel',
    dialDescription: 'Deep midnight blue aventurine glass with 24k gold lunar disc at 6 o’clock',
    calibre: 'Calibre V-18 Astronomical',
    powerReserve: '68 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['38 mm', '40 mm'],
    strapOptions: ['Midnight Navy Alligator', 'Milanese Steel Mesh'],
    waterResistance: '3 ATM (30m)',
    componentsCount: 242,
    description:
      'A shimmering copper-flecked aventurine dial evokes the night sky over Lake Geneva, tracking the lunar cycle with an astronomical gear train accurate to one day in 122 years.',
  },
  {
    id: 'vaucluse-classique-1924',
    reference: 'REF. VCL-1924-PT',
    name: 'Classique Patrimoine 1924',
    subtitle: 'Ultra-Thin Dress Chronometer',
    category: 'Dress',
    complication: 'dress',
    price: 3600,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_dress_platinum_1796831264941.jpg',
    finishId: 'platinum-silver',
    caseMaterial: '950 Platinum-Finish Alloy',
    dialDescription: 'Silvered opaline dial with flame-blued steel lancet hands & small seconds',
    calibre: 'Calibre V-08 Ultra-Thin',
    powerReserve: '65 Hours',
    frequency: '21,600 vph (3 Hz)',
    diameterOptions: ['38 mm', '40 mm'],
    strapOptions: ['Cognac Barénia Calfskin', 'Anthracite Alligator'],
    waterResistance: '3 ATM (30m)',
    componentsCount: 196,
    description:
      'Measuring only 6.8 mm in total thickness, the Classique Patrimoine honours Vaucluse’s founding year with thermally blued hands, a recessed railway minute track, and double-beveled lugs.',
  },
  {
    id: 'vaucluse-abyssal-300',
    reference: 'REF. VCL-300D-TI',
    name: 'Abyssal Chronomètre 300M',
    subtitle: 'Grade-5 Titanium Marine Instrument',
    category: 'Diver',
    complication: 'diver',
    price: 2450,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_diver_titanium_1796831264719.jpg',
    finishId: 'titanium-midnight',
    caseMaterial: 'Brushed Grade-5 Titanium',
    dialDescription: 'Midnight blue radial sunburst with Super-LumiNova baton indices',
    calibre: 'Calibre V-24 Automatic',
    powerReserve: '70 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['41 mm', '43 mm'],
    strapOptions: ['Integrated Titanium Bracelet', 'Vulcanized Navy FKM'],
    waterResistance: '30 ATM (300m)',
    componentsCount: 248,
    description:
      'Engineered for extreme hydrostatic pressure without sacrificing dress-watch ergonomics. Features a 120-click ceramic bezel, antimagnetic silicon escapement, and quick-adjust clasp.',
  },
  {
    id: 'vaucluse-marine-bronze',
    reference: 'REF. VCL-310B-CU',
    name: 'Marine CuSn8 Bronze 300M',
    subtitle: 'Heritage Bronze Dive Watch',
    category: 'Diver',
    complication: 'diver',
    price: 1650,
    availability: 'In Boutique Stock',
    image: '/src/assets/images/watch_diver_bronze_1796837501800.jpg',
    finishId: 'bronze-olive',
    caseMaterial: 'Brushed CuSn8 Marine Bronze',
    dialDescription: 'Smoked olive green dial with aged radium-tone Super-LumiNova indices',
    calibre: 'Calibre V-22 Automatic',
    powerReserve: '62 Hours',
    frequency: '28,800 vph (4 Hz)',
    diameterOptions: ['40 mm', '42 mm'],
    strapOptions: ['Distressed Saddle Leather', 'Olive Woven Tropic'],
    waterResistance: '30 ATM (300m)',
    componentsCount: 232,
    description:
      'Milled from marine-grade phosphor bronze that develops an individual patina over years at sea, paired with a unidirectional olive ceramic bezel and titanium exhibition caseback.',
  },
];

export const BOUTIQUES: BoutiqueLocation[] = [
  {
    id: 'geneva',
    city: 'Geneva',
    salonName: 'Maison Vaucluse Flagship',
    address: 'Rue du Rhône 42, 1204 Genève, Switzerland',
    hours: 'Mon – Sat · 10:00 – 18:30',
    phone: '+41 22 555 01 94',
    leadWatchmaker: 'Laurent Mercier',
  },
  {
    id: 'paris',
    city: 'Paris',
    salonName: 'Salon Place Vendôme',
    address: '14 Place Vendôme, 75001 Paris, France',
    hours: 'Mon – Sat · 10:30 – 19:00',
    phone: '+33 1 42 55 08 20',
    leadWatchmaker: 'Claire Moreau',
  },
  {
    id: 'tokyo',
    city: 'Tokyo',
    salonName: 'Ginza Horology Lounge',
    address: '6-10-1 Ginza, Chuo-ku, Tokyo 104-0061, Japan',
    hours: 'Daily · 11:00 – 19:30',
    phone: '+81 3 5550 1924',
    leadWatchmaker: 'Kenji Takahashi',
  },
  {
    id: 'new-york',
    city: 'New York',
    salonName: 'Madison Avenue Townhouse',
    address: '712 Madison Avenue, New York, NY 10065',
    hours: 'Mon – Sat · 10:00 – 18:00',
    phone: '+1 212 555 0148',
    leadWatchmaker: 'Julian Vance',
  },
];

export const CALIBRE_BENCHMARKS = [
  { label: 'Oscillation Rate', value: '28,800 vph', detail: '4 Hz free-sprung balance' },
  { label: 'Power Reserve', value: '72 Hours', detail: 'Twin series-coupled barrels' },
  { label: 'Hand-Finished Parts', value: '312', detail: 'Anglage & Geneva stripes' },
  { label: 'Accessible Luxury', value: '$1,650 – $9,450', detail: 'Direct Geneva manufacture' },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'titanium-tourbillon-physics',
    category: 'Calibre Engineering',
    date: 'November 2026',
    readTime: '5 min read',
    title: 'Why a 0.29-Gram Titanium Tourbillon Still Matters',
    excerpt:
      'Invented for pocket watches in 1795, the rotating escapement carriage remains a masterwork of inertia management when machined from featherweight grade-5 titanium.',
    image: '/src/assets/images/watch_tourbillon_skeleton_1796837503693.jpg',
    body: [
      'A mechanical watch gains or loses fractions of a second as gravity tugs asymmetrically on the hairspring in vertical wrist positions. By enclosing the entire balance wheel, pallet fork, and escape wheel inside a rotating carriage that completes one revolution every sixty seconds, positional rate errors cancel out across every compass bearing.',
      'Traditional brass carriages imposed a steep energy tax on the mainspring. At Maison Vaucluse, our CNC-milled and hand-chamfered grade-5 titanium carriage weighs just 0.29 grams—less than a single raindrop—allowing a full 72-hour power reserve from twin series-coupled barrels.',
      'In the 3D Atelier, toggling the Exploded Calibre view reveals how the tourbillon bridge sits suspended directly beneath the open-heart dial ring without touching the mainplate perimeter.',
    ],
  },
  {
    id: 'aventurine-lunar-astronomy',
    category: 'Materials & Dial Craft',
    date: 'October 2026',
    readTime: '4 min read',
    title: 'Aventurine Glass & the 122-Year Lunar Gear Train',
    excerpt:
      'How 17th-century Venetian glassmaking chemistry meets a 135-tooth astronomical wheel accurate to a single day in over a century.',
    image: '/src/assets/images/watch_moonphase_blue_1796837501710.jpg',
    body: [
      'Conventional moonphase watches use a 59-tooth gear that drifts by one full day every 32 months because a true synodic lunar month lasts 29 days, 12 hours, 44 minutes, and 2.8 seconds.',
      'Calibre V-18 replaces the standard 59-tooth wheel with a precision-cut 135-tooth gear train driven directly off the hour wheel. Provided the watch remains wound, the golden lunar disc requires only a single one-day correction every 122.6 years.',
      'Each dial blank is sliced from solid midnight aventurine glass infused with microscopic copper crystals that catch oblique light like stars above Lake Geneva.',
    ],
  },
  {
    id: 'column-wheel-chronograph',
    category: 'High-Frequency Mechanics',
    date: 'September 2026',
    readTime: '6 min read',
    title: 'Inside the 5 Hz Column-Wheel Chronograph',
    excerpt:
      'Comparing cam-actuated chronographs to the crisp mechanical resistance of a hand-polished eight-pillar steel column wheel.',
    image: '/src/assets/images/watch_chrono_panda_1796837501861.jpg',
    body: [
      'Pressing the start pusher at 2 o’clock on a Vaucluse chronograph yields an unmistakable tactile click—never spongy, never hesitant. That sensation comes from our eight-pillar steel column wheel machined from a single bar and hardened to 60 HRC.',
      'Operating at 36,000 vibrations per hour (5 Hz), Calibre V-41 divides every second into ten discrete beats, enabling crisp 1/10th-second elapsed timing on the recessed twin counters.',
      'Even when the chronograph is engaged continuously, our horizontal friction-free clutch keeps balance amplitude steady within 8 degrees.',
    ],
  },
];
