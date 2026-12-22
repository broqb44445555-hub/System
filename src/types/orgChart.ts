export type ThemeId = 'classic-gold' | 'royal-blue-gold' | 'emerald-gold' | 'crimson-gold';
export type PhotoRatio = '4:6' | '4:3' | '1:1';

export interface ThemePreset {
  id: ThemeId;
  label: string;
  swatchPrimary: string;
  swatchSecondary: string;
  canvasBg: string;
  framePrimary: string;
  frameHighlight: string;
  titleColor: string;
  subtitleColor: string;
  mottoColor: string;
  cardBorder: string;
  cardHeaderBg: string;
  cardHeaderBorder: string;
  cardRoleColor: string;
  cardNameColor: string;
}

export const THEME_PRESETS: Record<ThemeId, ThemePreset> = {
  'classic-gold': {
    id: 'classic-gold',
    label: 'មាសបុរាណ (Classic Gold)',
    swatchPrimary: '#E5B842',
    swatchSecondary: '#C59B27',
    canvasBg: '#FAF8F2',
    framePrimary: '#C59B27',
    frameHighlight: '#E5B842',
    titleColor: '#3E2A0E',
    subtitleColor: '#553C14',
    mottoColor: '#553C14',
    cardBorder: '#C59B27',
    cardHeaderBg: 'linear-gradient(180deg, #F3D175 0%, #E5B842 55%, #D4A12A 100%)',
    cardHeaderBorder: '#B58B1E',
    cardRoleColor: '#2D1E05',
    cardNameColor: '#2D1E05',
  },
  'royal-blue-gold': {
    id: 'royal-blue-gold',
    label: 'ខៀវ-មាស (Royal Blue & Gold)',
    swatchPrimary: '#1E3A8A',
    swatchSecondary: '#D4AF37',
    canvasBg: '#FAF8F2',
    framePrimary: '#D4AF37',
    frameHighlight: '#F3D175',
    titleColor: '#1E3A8A',
    subtitleColor: '#1E293B',
    mottoColor: '#1E3A8A',
    cardBorder: '#D4AF37',
    cardHeaderBg: 'linear-gradient(180deg, #2548A8 0%, #1E3A8A 65%, #172554 100%)',
    cardHeaderBorder: '#D4AF37',
    cardRoleColor: '#FEF3C7',
    cardNameColor: '#FFFFFF',
  },
  'emerald-gold': {
    id: 'emerald-gold',
    label: 'បៃតង-មាស (Emerald & Gold)',
    swatchPrimary: '#065F46',
    swatchSecondary: '#D4AF37',
    canvasBg: '#FAF8F2',
    framePrimary: '#D4AF37',
    frameHighlight: '#F3D175',
    titleColor: '#065F46',
    subtitleColor: '#1F2937',
    mottoColor: '#065F46',
    cardBorder: '#D4AF37',
    cardHeaderBg: 'linear-gradient(180deg, #047857 0%, #065F46 65%, #064E3B 100%)',
    cardHeaderBorder: '#D4AF37',
    cardRoleColor: '#FEF3C7',
    cardNameColor: '#FFFFFF',
  },
  'crimson-gold': {
    id: 'crimson-gold',
    label: 'ក្រហម-មាស (Crimson & Gold)',
    swatchPrimary: '#881337',
    swatchSecondary: '#D4AF37',
    canvasBg: '#FAF8F2',
    framePrimary: '#D4AF37',
    frameHighlight: '#F3D175',
    titleColor: '#881337',
    subtitleColor: '#3F1D2B',
    mottoColor: '#881337',
    cardBorder: '#D4AF37',
    cardHeaderBg: 'linear-gradient(180deg, #9F1239 0%, #881337 65%, #6B0F2B 100%)',
    cardHeaderBorder: '#D4AF37',
    cardRoleColor: '#FEF3C7',
    cardNameColor: '#FFFFFF',
  },
};

export const PHOTO_BG_OPTIONS: Array<{ color: string; label: string; isLight: boolean }> = [
  { color: '#1652B8', label: 'ខៀវដិត', isLight: false },
  { color: '#3B82F6', label: 'ខៀវស្រាល', isLight: false },
  { color: '#FFFFFF', label: 'ពណ៌ស', isLight: true },
  { color: '#E2E8F0', label: 'ប្រផេះស្រាល', isLight: true },
];

export const TITLE_COLOR_PRESETS: Array<{ color: string; label: string }> = [
  { color: '#3E2A0E', label: 'ត្នោតចាស់' },
  { color: '#1E3A8A', label: 'ខៀវដិត' },
  { color: '#B45309', label: 'មាសទុំ' },
  { color: '#991B1B', label: 'ក្រហម' },
  { color: '#111827', label: 'ខ្មៅ' },
];

export const SUBTITLE_MOTTO_COLOR_PRESETS: Array<{ color: string; label: string }> = [
  { color: '#553C14', label: 'ត្នោត' },
  { color: '#1E3A8A', label: 'ខៀវដិត' },
  { color: '#065F46', label: 'បៃតងចាស់' },
  { color: '#991B1B', label: 'ក្រហម' },
  { color: '#111827', label: 'ខ្មៅ' },
];

export const CARD_TEXT_COLOR_PRESETS: Array<{ color: string; label: string }> = [
  { color: '#2D1E05', label: 'ត្នោតចាស់' },
  { color: '#FFFFFF', label: 'ស' },
  { color: '#0F172A', label: 'ទឹកប៊ិចចាស់' },
  { color: '#991B1B', label: 'ក្រហម' },
];

export type KhmerFontFamily =
  | 'Moul'
  | 'Moulpali'
  | 'Battambang'
  | 'Kantumruy Pro'
  | 'Siemreap'
  | 'Dangrek'
  | 'Content'
  | 'Freehand';

export type TextAlignOption = 'left' | 'center' | 'right';

export interface KhmerFontOption {
  value: KhmerFontFamily;
  label: string;
  cssFamily: string;
}

export const KHMER_FONT_OPTIONS: KhmerFontOption[] = [
  { value: 'Moul', label: 'អក្សរឆ្លាក់មូល (Moul)', cssFamily: "'Moul', serif" },
  { value: 'Moulpali', label: 'អក្សរឆ្លាក់មូលបាលី (Moulpali)', cssFamily: "'Moulpali', serif" },
  { value: 'Battambang', label: 'បាត់ដំបង (Battambang)', cssFamily: "'Battambang', sans-serif" },
  { value: 'Kantumruy Pro', label: 'កន្ទុមរុយ Pro (Kantumruy Pro)', cssFamily: "'Kantumruy Pro', sans-serif" },
  { value: 'Siemreap', label: 'សៀមរាប (Siemreap)', cssFamily: "'Siemreap', sans-serif" },
  { value: 'Dangrek', label: 'ដងរែក (Dangrek)', cssFamily: "'Dangrek', sans-serif" },
  { value: 'Content', label: 'អក្សរទម្រង់ទូទៅ (Content)', cssFamily: "'Content', sans-serif" },
  { value: 'Freehand', label: 'អក្សរសរសេរដៃ (Freehand)', cssFamily: "'Freehand', cursive" },
];

export const CUSTOM_TEXT_COLOR_PRESETS: Array<{ color: string; label: string }> = [
  { color: '#B45309', label: 'មាសទុំ' },
  { color: '#3E2A0E', label: 'ត្នោតចាស់' },
  { color: '#1E3A8A', label: 'ខៀវដិត' },
  { color: '#991B1B', label: 'ក្រហម' },
  { color: '#FFFFFF', label: 'ស' },
  { color: '#111827', label: 'ខ្មៅ' },
];

export interface CustomTextData {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: KhmerFontFamily;
  fontSize: number; // 14 to 96
  color: string;
  bold: boolean;
  italic: boolean;
  shadow: boolean;
  align: TextAlignOption;
}

export interface HeaderTextStyle {
  fontFamily: KhmerFontFamily;
  fontSize: number | null; // null uses responsive default
  bold: boolean;
  italic: boolean;
  shadow: boolean;
  align: TextAlignOption;
}

export interface HeaderTextStyles {
  mainTitle: HeaderTextStyle;
  subtitle: HeaderTextStyle;
}

export type SelectedTextTarget =
  | { kind: 'custom'; id: string }
  | { kind: 'mainTitle' }
  | { kind: 'subtitle' }
  | null;

export function getKhmerFontCss(font: KhmerFontFamily): string {
  const found = KHMER_FONT_OPTIONS.find((opt) => opt.value === font);
  return found ? found.cssFamily : "'Battambang', sans-serif";
}

export function getTextShadowCss(enabled: boolean, color: string): string {
  if (!enabled) return 'none';
  if (isLightBackground(color)) {
    return '0 2px 6px rgba(15, 23, 42, 0.85), 0 0 2px rgba(15, 23, 42, 0.95)';
  }
  return '0 2px 0 rgba(255, 255, 255, 0.9), 0 3px 8px rgba(197, 155, 39, 0.45)';
}

export function clampCustomFontSize(val: number): number {
  return Math.min(96, Math.max(14, Math.round(val)));
}

export type ConnectorMode = 'center-spine' | 'top-down' | 'cross-line';
export type ConnectorLineStyle = 'solid' | 'dashed';
export type CustomLineOrientation = 'horizontal' | 'vertical';

export const LINE_COLOR_PRESETS: Array<{ color: string; label: string }> = [
  { color: '#2D2D2D', label: 'ប្រផេះចាស់' },
  { color: '#B45309', label: 'មាស' },
  { color: '#1E3A8A', label: 'ខៀវដិត' },
  { color: '#991B1B', label: 'ក្រហម' },
];

export interface LineSettings {
  mode: ConnectorMode;
  color: string;
  thickness: number; // 1 to 5
  style: ConnectorLineStyle;
}

export interface CustomLineData {
  id: string;
  orientation: CustomLineOrientation;
  x: number; // poster coordinate 0..POSTER_WIDTH
  y: number; // poster coordinate 0..POSTER_HEIGHT
  length: number; // 24..1600
}

export interface TextColorSettings {
  titleColor: string | null;
  subtitleMottoColor: string | null;
  roleColor: string | null;
  nameColor: string | null;
}

export interface OrgCardData {
  id: string;
  role: string;
  name: string;
  photo: string | null;
  zoom: number; // 1.0 to 5.0
  posX: number; // -60 to 60
  posY: number; // -60 to 60
  photoBg: string | null; // optional per-card override; null uses design.photoBg
  roleColor?: string | null; // optional per-card role text color override
  nameColor?: string | null; // optional per-card name text color override
  connectBottom?: boolean; // whether a vertical connector drops from the bottom of this card
}

export interface OrgRowData {
  id: string;
  cards: OrgCardData[];
}

export interface TextSizes {
  titleScale: number;
  subtitleScale: number;
  mottoScale: number;
  roleScale: number;
  nameScale: number;
  logoScale: number;
}

export interface DesignSettings {
  themeId: ThemeId;
  photoRatio: PhotoRatio;
  photoBg: string;
  cardWidth: number; // 110 to 190
  rowGap: number; // 12 to 60
  hideEmptyPlaceholders: boolean;
}

export interface PosterState {
  mainTitle: string;
  subtitle: string;
  motto: string;
  customLogoUrl: string | null;
  rows: OrgRowData[];
  textSizes: TextSizes;
  textColors: TextColorSettings;
  design: DesignSettings;
  lineSettings: LineSettings;
  customLines: CustomLineData[];
  hiddenLineIds: string[];
  customFieldScales: Record<string, number>;
  customTexts: CustomTextData[];
  headerTextStyles: HeaderTextStyles;
}

export const POSTER_WIDTH = 1754;
export const POSTER_HEIGHT = 1240;
export const MAX_CARDS_PER_ROW = 8;

export const STORAGE_KEY = 'khmer_org_chart_5p_svay_por_v1';

export const DEFAULT_TEXT_SIZES: TextSizes = {
  titleScale: 1,
  subtitleScale: 1,
  mottoScale: 1,
  roleScale: 1,
  nameScale: 1,
  logoScale: 1,
};

export const DEFAULT_DESIGN_SETTINGS: DesignSettings = {
  themeId: 'classic-gold',
  photoRatio: '4:6',
  photoBg: '#1652B8',
  cardWidth: 150,
  rowGap: 30,
  hideEmptyPlaceholders: false,
};

export const DEFAULT_TEXT_COLORS: TextColorSettings = {
  titleColor: null,
  subtitleMottoColor: null,
  roleColor: null,
  nameColor: null,
};

export const DEFAULT_LINE_SETTINGS: LineSettings = {
  mode: 'center-spine',
  color: '#2D2D2D',
  thickness: 2,
  style: 'solid',
};

export const DEFAULT_HEADER_TEXT_STYLES: HeaderTextStyles = {
  mainTitle: {
    fontFamily: 'Moul',
    fontSize: null,
    bold: false,
    italic: false,
    shadow: true,
    align: 'center',
  },
  subtitle: {
    fontFamily: 'Battambang',
    fontSize: null,
    bold: true,
    italic: false,
    shadow: false,
    align: 'center',
  },
};

export function clampLineThickness(val: number): number {
  return Math.min(5, Math.max(1, Math.round(val)));
}

export function clampTextScale(val: number): number {
  return Math.min(2.2, Math.max(0.6, Number(val.toFixed(2))));
}

export function clampLogoScale(val: number): number {
  return Math.min(1.6, Math.max(0.65, Number(val.toFixed(2))));
}

export function clampCardWidth(val: number): number {
  return Math.min(190, Math.max(110, Math.round(val)));
}

export function clampRowGap(val: number): number {
  return Math.min(60, Math.max(12, Math.round(val)));
}

export function createUid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function isLightBackground(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

export function createDefaultPosterState(): PosterState {
  return {
    mainTitle: 'ប្រព័ន្ធ សហគ្រិន 80/20 369 5P',
    subtitle: 'រចនាសម្ព័ន្ធ ក្រុមគណៈកម្មាធិការ សង្កាត់ស្វាយប៉ោ',
    motto: 'សីលធម៌ 🪷 គុណធម៌ 🪷 បញ្ញាធម៌',
    customLogoUrl: null,
    rows: [
      {
        id: 'row-1',
        cards: [
          {
            id: 'r1-1',
            role: 'ប្រធាន',
            name: 'លោក/លោកស្រី .......',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: true,
          },
        ],
      },
      {
        id: 'row-2',
        cards: [
          {
            id: 'r2-1',
            role: 'អនុប្រធានទី១',
            name: 'ទោង កោសល្យ',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: false,
          },
          {
            id: 'r2-2',
            role: 'អនុប្រធានទី២',
            name: 'ដារ៉ា ជាតិ',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: false,
          },
        ],
      },
      {
        id: 'row-3',
        cards: [
          {
            id: 'r3-1',
            role: 'ផ្នែករដ្ឋបាល',
            name: 'លោក/លោកស្រី .......',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: true,
          },
          {
            id: 'r3-2',
            role: 'អ្នកបច្ចេកទេស',
            name: 'វ៉ាន់ ធឿន',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: true,
          },
          {
            id: 'r3-3',
            role: 'ផ្នែកហិរញ្ញវត្ថុ',
            name: 'នៀម សុភ័ក្ត្រ',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: true,
          },
          {
            id: 'r3-4',
            role: 'ផ្នែកទីផ្សារ',
            name: 'លោក/លោកស្រី .......',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: true,
          },
        ],
      },
    ],
    textSizes: { ...DEFAULT_TEXT_SIZES },
    textColors: { ...DEFAULT_TEXT_COLORS },
    design: { ...DEFAULT_DESIGN_SETTINGS },
    lineSettings: { ...DEFAULT_LINE_SETTINGS },
    customLines: [],
    hiddenLineIds: [],
    customFieldScales: {},
    customTexts: [],
    headerTextStyles: {
      mainTitle: { ...DEFAULT_HEADER_TEXT_STYLES.mainTitle },
      subtitle: { ...DEFAULT_HEADER_TEXT_STYLES.subtitle },
    },
  };
}

interface LegacyMemberCard {
  id: string;
  row: number;
  colIndex: number;
  role: string;
  name: string;
  photoDataUrl: string | null;
  photoTransform?: { zoom?: number; panX?: number; panY?: number };
}

function sanitizeHexColor(val: unknown): string | null {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())) {
    return val.trim();
  }
  return null;
}

function sanitizeCard(
  raw: Partial<OrgCardData>,
  fallbackId: string,
  defaultConnectBottom = true
): OrgCardData {
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : fallbackId,
    role: typeof raw.role === 'string' ? raw.role : 'តួនាទី',
    name: typeof raw.name === 'string' ? raw.name : 'លោក/លោកស្រី .......',
    photo: typeof raw.photo === 'string' ? raw.photo : null,
    zoom: typeof raw.zoom === 'number' && Number.isFinite(raw.zoom) ? Math.min(5, Math.max(1, raw.zoom)) : 1,
    posX: typeof raw.posX === 'number' && Number.isFinite(raw.posX) ? Math.min(60, Math.max(-60, raw.posX)) : 0,
    posY: typeof raw.posY === 'number' && Number.isFinite(raw.posY) ? Math.min(60, Math.max(-60, raw.posY)) : 0,
    photoBg: typeof raw.photoBg === 'string' ? raw.photoBg : null,
    roleColor: sanitizeHexColor(raw.roleColor),
    nameColor: sanitizeHexColor(raw.nameColor),
    connectBottom:
      typeof raw.connectBottom === 'boolean' ? raw.connectBottom : defaultConnectBottom,
  };
}

export function parseAndValidatePosterState(rawInput: unknown): PosterState {
  const defaults = createDefaultPosterState();
  if (!rawInput || typeof rawInput !== 'object') {
    return defaults;
  }

  const parsed = rawInput as Record<string, unknown>;
  const savedSizes = (parsed.textSizes ?? {}) as Record<string, unknown>;
  const savedDesign = (parsed.design ?? {}) as Record<string, unknown>;

  let rows: OrgRowData[] = defaults.rows;

  if (Array.isArray(parsed.rows) && parsed.rows.length > 0) {
    const cleanRows: OrgRowData[] = [];
    parsed.rows.forEach((r, rIdx) => {
      if (!r || typeof r !== 'object') return;
      const rowObj = r as Record<string, unknown>;
      const rawCards = Array.isArray(rowObj.cards) ? rowObj.cards.slice(0, MAX_CARDS_PER_ROW) : [];
      const defaultBottom = rIdx === 1 && parsed.rows && Array.isArray(parsed.rows) && parsed.rows.length >= 3 ? false : true;
      const cleanCards = rawCards
        .filter((c): c is Partial<OrgCardData> => Boolean(c && typeof c === 'object'))
        .map((c, cIdx) => sanitizeCard(c, createUid(`c-${rIdx}-${cIdx}`), defaultBottom));
      if (cleanCards.length > 0) {
        cleanRows.push({
          id: typeof rowObj.id === 'string' && rowObj.id.trim() ? rowObj.id : createUid(`row-${rIdx}`),
          cards: cleanCards,
        });
      }
    });
    if (cleanRows.length > 0) {
      rows = cleanRows;
    }
  } else if (parsed.members && typeof parsed.members === 'object') {
    // Migrate legacy fixed-row structure seamlessly
    const membersMap = parsed.members as Record<string, LegacyMemberCard>;
    const rowBuckets: Record<number, LegacyMemberCard[]> = { 1: [], 2: [], 3: [], 4: [] };
    for (const m of Object.values(membersMap)) {
      if (m && typeof m.row === 'number' && rowBuckets[m.row]) {
        rowBuckets[m.row].push(m);
      }
    }
    const showRow4 = Boolean(parsed.showRow4);
    const maxRow = showRow4 ? 4 : 3;
    const migratedRows: OrgRowData[] = [];
    for (let r = 1; r <= maxRow; r++) {
      const list = rowBuckets[r].sort((a, b) => (a.colIndex ?? 0) - (b.colIndex ?? 0));
      if (list.length > 0) {
        migratedRows.push({
          id: `row-${r}`,
          cards: list.map((m) => ({
            id: m.id,
            role: typeof m.role === 'string' ? m.role : '',
            name: typeof m.name === 'string' ? m.name : '',
            photo: typeof m.photoDataUrl === 'string' ? m.photoDataUrl : null,
            zoom: typeof m.photoTransform?.zoom === 'number' ? m.photoTransform.zoom : 1,
            posX: typeof m.photoTransform?.panX === 'number' ? m.photoTransform.panX : 0,
            posY: typeof m.photoTransform?.panY === 'number' ? m.photoTransform.panY : 0,
            photoBg: null,
          })),
        });
      }
    }
    if (migratedRows.length > 0) {
      rows = migratedRows;
    }
  }

  const legacyCardScale =
    typeof savedSizes.cardScale === 'number' ? clampTextScale(savedSizes.cardScale) : 1;

  const textSizes: TextSizes = {
    titleScale:
      typeof savedSizes.titleScale === 'number'
        ? clampTextScale(savedSizes.titleScale)
        : DEFAULT_TEXT_SIZES.titleScale,
    subtitleScale:
      typeof savedSizes.subtitleScale === 'number'
        ? clampTextScale(savedSizes.subtitleScale)
        : DEFAULT_TEXT_SIZES.subtitleScale,
    mottoScale:
      typeof savedSizes.mottoScale === 'number'
        ? clampTextScale(savedSizes.mottoScale)
        : DEFAULT_TEXT_SIZES.mottoScale,
    roleScale:
      typeof savedSizes.roleScale === 'number'
        ? clampTextScale(savedSizes.roleScale)
        : legacyCardScale,
    nameScale:
      typeof savedSizes.nameScale === 'number'
        ? clampTextScale(savedSizes.nameScale)
        : legacyCardScale,
    logoScale:
      typeof savedSizes.logoScale === 'number'
        ? clampLogoScale(savedSizes.logoScale)
        : DEFAULT_TEXT_SIZES.logoScale,
  };

  const validThemeId = (
    typeof savedDesign.themeId === 'string' && savedDesign.themeId in THEME_PRESETS
      ? savedDesign.themeId
      : DEFAULT_DESIGN_SETTINGS.themeId
  ) as ThemeId;

  const validPhotoRatio: PhotoRatio =
    savedDesign.photoRatio === '4:3' || savedDesign.photoRatio === '1:1' || savedDesign.photoRatio === '4:6'
      ? savedDesign.photoRatio
      : DEFAULT_DESIGN_SETTINGS.photoRatio;

  const legacyCardBoxScale =
    typeof savedSizes.cardBoxScale === 'number' ? savedSizes.cardBoxScale : null;
  const designCardWidth =
    typeof savedDesign.cardWidth === 'number'
      ? clampCardWidth(savedDesign.cardWidth)
      : legacyCardBoxScale
        ? clampCardWidth(150 * legacyCardBoxScale)
        : DEFAULT_DESIGN_SETTINGS.cardWidth;

  const design: DesignSettings = {
    themeId: validThemeId,
    photoRatio: validPhotoRatio,
    photoBg:
      typeof savedDesign.photoBg === 'string' && savedDesign.photoBg.startsWith('#')
        ? savedDesign.photoBg
        : DEFAULT_DESIGN_SETTINGS.photoBg,
    cardWidth: designCardWidth,
    rowGap:
      typeof savedDesign.rowGap === 'number'
        ? clampRowGap(savedDesign.rowGap)
        : DEFAULT_DESIGN_SETTINGS.rowGap,
    hideEmptyPlaceholders: Boolean(savedDesign.hideEmptyPlaceholders),
  };

  const customFieldScales: Record<string, number> = {};
  if (parsed.customFieldScales && typeof parsed.customFieldScales === 'object') {
    for (const [k, v] of Object.entries(parsed.customFieldScales as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) {
        customFieldScales[k] = clampTextScale(v);
      }
    }
  }

  const savedTextColors = (parsed.textColors ?? {}) as Record<string, unknown>;
  const textColors: TextColorSettings = {
    titleColor: sanitizeHexColor(savedTextColors.titleColor),
    subtitleMottoColor: sanitizeHexColor(savedTextColors.subtitleMottoColor),
    roleColor: sanitizeHexColor(savedTextColors.roleColor),
    nameColor: sanitizeHexColor(savedTextColors.nameColor),
  };

  const savedLineSettings = (parsed.lineSettings ?? {}) as Record<string, unknown>;
  const validLineMode: ConnectorMode =
    savedLineSettings.mode === 'top-down' ||
    savedLineSettings.mode === 'cross-line' ||
    savedLineSettings.mode === 'center-spine'
      ? savedLineSettings.mode
      : DEFAULT_LINE_SETTINGS.mode;
  const validLineStyle: ConnectorLineStyle =
    savedLineSettings.style === 'dashed' || savedLineSettings.style === 'solid'
      ? savedLineSettings.style
      : DEFAULT_LINE_SETTINGS.style;
  const lineSettings: LineSettings = {
    mode: validLineMode,
    color: sanitizeHexColor(savedLineSettings.color) ?? DEFAULT_LINE_SETTINGS.color,
    thickness:
      typeof savedLineSettings.thickness === 'number' && Number.isFinite(savedLineSettings.thickness)
        ? clampLineThickness(savedLineSettings.thickness)
        : DEFAULT_LINE_SETTINGS.thickness,
    style: validLineStyle,
  };

  const customLines: CustomLineData[] = [];
  if (Array.isArray(parsed.customLines)) {
    parsed.customLines.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const raw = item as Record<string, unknown>;
      const orientation: CustomLineOrientation =
        raw.orientation === 'vertical' ? 'vertical' : 'horizontal';
      const x =
        typeof raw.x === 'number' && Number.isFinite(raw.x)
          ? Math.min(POSTER_WIDTH - 40, Math.max(40, Math.round(raw.x)))
          : 650;
      const y =
        typeof raw.y === 'number' && Number.isFinite(raw.y)
          ? Math.min(POSTER_HEIGHT - 40, Math.max(40, Math.round(raw.y)))
          : 600;
      const length =
        typeof raw.length === 'number' && Number.isFinite(raw.length)
          ? Math.min(1600, Math.max(24, Math.round(raw.length)))
          : 220;
      customLines.push({
        id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createUid(`line-${idx}`),
        orientation,
        x,
        y,
        length,
      });
    });
  }

  const hiddenLineIds: string[] = Array.isArray(parsed.hiddenLineIds)
    ? parsed.hiddenLineIds.filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
    : [];

  const validFontSet = new Set<string>(KHMER_FONT_OPTIONS.map((f) => f.value));
  const sanitizeFont = (val: unknown, fallback: KhmerFontFamily): KhmerFontFamily =>
    typeof val === 'string' && validFontSet.has(val) ? (val as KhmerFontFamily) : fallback;
  const sanitizeAlign = (val: unknown, fallback: TextAlignOption): TextAlignOption =>
    val === 'left' || val === 'center' || val === 'right' ? val : fallback;

  const customTexts: CustomTextData[] = [];
  if (Array.isArray(parsed.customTexts)) {
    parsed.customTexts.forEach((item, idx) => {
      if (!item || typeof item !== 'object') return;
      const raw = item as Record<string, unknown>;
      const x =
        typeof raw.x === 'number' && Number.isFinite(raw.x)
          ? Math.min(POSTER_WIDTH - 80, Math.max(20, Math.round(raw.x)))
          : 720;
      const y =
        typeof raw.y === 'number' && Number.isFinite(raw.y)
          ? Math.min(POSTER_HEIGHT - 60, Math.max(20, Math.round(raw.y)))
          : 1120;
      const fontSize =
        typeof raw.fontSize === 'number' && Number.isFinite(raw.fontSize)
          ? clampCustomFontSize(raw.fontSize)
          : 28;
      customTexts.push({
        id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : createUid(`txt-${idx}`),
        text: typeof raw.text === 'string' ? raw.text : 'វាយអក្សរទីនេះ...',
        x,
        y,
        fontFamily: sanitizeFont(raw.fontFamily, 'Battambang'),
        fontSize,
        color: sanitizeHexColor(raw.color) ?? '#3E2A0E',
        bold: typeof raw.bold === 'boolean' ? raw.bold : false,
        italic: typeof raw.italic === 'boolean' ? raw.italic : false,
        shadow: typeof raw.shadow === 'boolean' ? raw.shadow : false,
        align: sanitizeAlign(raw.align, 'center'),
      });
    });
  }

  const savedHeaderStyles = (parsed.headerTextStyles ?? {}) as Record<string, unknown>;
  const sanitizeHeaderStyle = (
    rawInputStyle: unknown,
    fallback: HeaderTextStyle
  ): HeaderTextStyle => {
    const raw = (rawInputStyle && typeof rawInputStyle === 'object'
      ? rawInputStyle
      : {}) as Record<string, unknown>;
    return {
      fontFamily: sanitizeFont(raw.fontFamily, fallback.fontFamily),
      fontSize:
        typeof raw.fontSize === 'number' && Number.isFinite(raw.fontSize)
          ? clampCustomFontSize(raw.fontSize)
          : fallback.fontSize,
      bold: typeof raw.bold === 'boolean' ? raw.bold : fallback.bold,
      italic: typeof raw.italic === 'boolean' ? raw.italic : fallback.italic,
      shadow: typeof raw.shadow === 'boolean' ? raw.shadow : fallback.shadow,
      align: sanitizeAlign(raw.align, fallback.align),
    };
  };

  const headerTextStyles: HeaderTextStyles = {
    mainTitle: sanitizeHeaderStyle(
      savedHeaderStyles.mainTitle,
      DEFAULT_HEADER_TEXT_STYLES.mainTitle
    ),
    subtitle: sanitizeHeaderStyle(
      savedHeaderStyles.subtitle,
      DEFAULT_HEADER_TEXT_STYLES.subtitle
    ),
  };

  return {
    mainTitle: typeof parsed.mainTitle === 'string' ? parsed.mainTitle : defaults.mainTitle,
    subtitle: typeof parsed.subtitle === 'string' ? parsed.subtitle : defaults.subtitle,
    motto: typeof parsed.motto === 'string' ? parsed.motto : defaults.motto,
    customLogoUrl: typeof parsed.customLogoUrl === 'string' ? parsed.customLogoUrl : null,
    rows,
    textSizes,
    textColors,
    design,
    lineSettings,
    customLines,
    hiddenLineIds,
    customFieldScales,
    customTexts,
    headerTextStyles,
  };
}

export function loadSavedPosterState(): PosterState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultPosterState();
    return parseAndValidatePosterState(JSON.parse(raw));
  } catch {
    return createDefaultPosterState();
  }
}
