import React from 'react';
import { EyeOff, Palette, RotateCcw, Sliders, X } from 'lucide-react';
import {
  DesignSettings,
  PHOTO_BG_OPTIONS,
  PhotoRatio,
  TextColorSettings,
  TextSizes,
  THEME_PRESETS,
  ThemeId,
} from '../types/orgChart';

interface DesignSettingsPanelProps {
  open: boolean;
  design: DesignSettings;
  textSizes: TextSizes;
  textColors: TextColorSettings;
  onClose: () => void;
  onUpdateDesign: (patch: Partial<DesignSettings>) => void;
  onUpdateTextSize: (key: keyof TextSizes, nextScale: number) => void;
  onUpdateTextColors: (patch: Partial<TextColorSettings>) => void;
  onResetStyles: () => void;
}

const PHOTO_RATIOS: Array<{ value: PhotoRatio; label: string }> = [
  { value: '4:6', label: '4:6 (ឈរ)' },
  { value: '4:3', label: '4:3 (ផ្តេក)' },
  { value: '1:1', label: '1:1 (ការ៉េ)' },
];

export const DesignSettingsPanel: React.FC<DesignSettingsPanelProps> = ({
  open,
  design,
  textSizes,
  textColors,
  onClose,
  onUpdateDesign,
  onUpdateTextSize,
  onUpdateTextColors,
  onResetStyles,
}) => {
  if (!open) return null;

  const avgCardFont = Number((((textSizes.roleScale + textSizes.nameScale) / 2) * 100).toFixed(0));
  const activeTheme = THEME_PRESETS[design.themeId] ?? THEME_PRESETS['classic-gold'];

  return (
    <aside
      className="no-print fixed right-3 top-[62px] z-40 max-h-[calc(100vh-80px)] w-[320px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-[#C59B27]/60 bg-[#0F172A]/95 p-4 text-[#F8FAFC] shadow-2xl backdrop-blur-md"
      style={{ fontFamily: "'Battambang', sans-serif" }}
      aria-label="កំណត់រចនា"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-[#334155] pb-2.5">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[#F3D175]" />
          <h2 className="text-sm font-bold text-[#F3D175]">កំណត់រចនា & ពណ៌អក្សរ</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetStyles}
            title="កំណត់រចនាដើមវិញ"
            className="flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] px-2 py-1 text-[11px] font-bold text-[#CBD5E1] hover:bg-[#334155] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            <span>ដើមវិញ</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="បិទ"
            className="rounded-md p-1 text-[#94A3B8] hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {/* 1. Theme Presets */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#E2E8F0]">ជ្រើសរើសពណ៌សំបក (Theme)</label>
          <div className="grid grid-cols-1 gap-1.5">
            {(Object.keys(THEME_PRESETS) as ThemeId[]).map((id) => {
              const preset = THEME_PRESETS[id];
              const active = design.themeId === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onUpdateDesign({ themeId: id })}
                  className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F3D175] bg-[#1E293B] text-[#FEF3C7]'
                      : 'border-[#334155] bg-[#1E293B]/60 text-[#CBD5E1] hover:border-[#64748B]'
                  }`}
                >
                  <span className="truncate">{preset.label}</span>
                  <span className="flex shrink-0 items-center gap-1">
                    <span
                      className="h-4 w-4 rounded-full border border-white/40"
                      style={{ backgroundColor: preset.swatchPrimary }}
                    />
                    <span
                      className="h-4 w-4 rounded-full border border-white/40"
                      style={{ backgroundColor: preset.swatchSecondary }}
                    />
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Photo Frame Ratio Toggle */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#E2E8F0]">សមាមាត្រស៊ុមរូបថត</label>
          <div className="grid grid-cols-3 gap-1 rounded-lg border border-[#334155] bg-[#1E293B] p-1">
            {PHOTO_RATIOS.map((opt) => {
              const active = design.photoRatio === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateDesign({ photoRatio: opt.value })}
                  className={`rounded-md py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#D9A726] text-[#1C1204]'
                      : 'text-[#CBD5E1] hover:bg-[#334155]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Photo Background Color Picker */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#E2E8F0]">ពណ៌ផ្ទៃក្រោយស៊ុមរូបថត</label>
          <div className="grid grid-cols-2 gap-1.5">
            {PHOTO_BG_OPTIONS.map((opt) => {
              const active = design.photoBg.toUpperCase() === opt.color.toUpperCase();
              return (
                <button
                  key={opt.color}
                  type="button"
                  onClick={() => onUpdateDesign({ photoBg: opt.color })}
                  className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F3D175] bg-[#1E293B] text-[#FEF3C7]'
                      : 'border-[#334155] bg-[#1E293B]/60 text-[#CBD5E1] hover:border-[#64748B]'
                  }`}
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded border border-white/40"
                    style={{ backgroundColor: opt.color }}
                  />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 4. Quick Text Color Pickers */}
        <div className="rounded-lg border border-[#334155] bg-[#1E293B]/60 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[#F3D175]">🎨 ពណ៌អក្សរ</span>
            {(textColors.titleColor ||
              textColors.subtitleMottoColor ||
              textColors.roleColor ||
              textColors.nameColor) && (
              <button
                type="button"
                onClick={() =>
                  onUpdateTextColors({
                    titleColor: null,
                    subtitleMottoColor: null,
                    roleColor: null,
                    nameColor: null,
                  })
                }
                className="rounded px-1.5 py-0.5 text-[10px] font-bold text-[#CBD5E1] hover:bg-[#334155] hover:text-white cursor-pointer"
              >
                ប្រើពណ៌ Theme
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {[
              {
                key: 'titleColor' as const,
                label: 'ចំណងជើងធំ',
                value: textColors.titleColor ?? activeTheme.titleColor,
              },
              {
                key: 'subtitleMottoColor' as const,
                label: 'ចំណងជើងរង/ស្លោក',
                value: textColors.subtitleMottoColor ?? activeTheme.subtitleColor,
              },
              {
                key: 'roleColor' as const,
                label: 'អក្សរតួនាទី',
                value: textColors.roleColor ?? activeTheme.cardRoleColor,
              },
              {
                key: 'nameColor' as const,
                label: 'អក្សរឈ្មោះ',
                value: textColors.nameColor ?? activeTheme.cardNameColor,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex cursor-pointer items-center justify-between gap-1.5 rounded-md border border-[#334155] bg-[#0F172A]/80 px-2 py-1.5"
              >
                <span className="truncate text-[11px] font-bold text-[#E2E8F0]">{item.label}</span>
                <input
                  type="color"
                  value={item.value}
                  onChange={(e) => onUpdateTextColors({ [item.key]: e.target.value })}
                  aria-label={`ពណ៌ ${item.label}`}
                  className="h-5 w-6 shrink-0 cursor-pointer rounded border-0 bg-transparent p-0"
                />
              </label>
            ))}
          </div>
        </div>

        {/* 5. Font & Spacing Sliders */}
        <div className="flex flex-col gap-3 rounded-lg border border-[#334155] bg-[#1E293B]/60 p-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#F3D175]">
            <Sliders className="h-3.5 w-3.5" />
            <span>ទំហំប្រអប់ គម្លាត និងអក្សរ</span>
          </div>

          {/* Card Width */}
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#CBD5E1]">
              <span>ទទឹងប្រអប់សមាជិក</span>
              <span className="text-[#F3D175] tabular-nums">{design.cardWidth}px</span>
            </div>
            <input
              type="range"
              min={110}
              max={190}
              step={2}
              value={design.cardWidth}
              onChange={(e) => onUpdateDesign({ cardWidth: Number(e.target.value) })}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>

          {/* Row Vertical Gap */}
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#CBD5E1]">
              <span>គម្លាតបញ្ឈររវាងជួរ</span>
              <span className="text-[#F3D175] tabular-nums">{design.rowGap}px</span>
            </div>
            <input
              type="range"
              min={12}
              max={60}
              step={2}
              value={design.rowGap}
              onChange={(e) => onUpdateDesign({ rowGap: Number(e.target.value) })}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>

          {/* Title Font Size */}
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#CBD5E1]">
              <span>ទំហំអក្សរចំណងជើង</span>
              <span className="text-[#F3D175] tabular-nums">
                {Math.round(textSizes.titleScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={60}
              max={180}
              step={5}
              value={Math.round(textSizes.titleScale * 100)}
              onChange={(e) => onUpdateTextSize('titleScale', Number(e.target.value) / 100)}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>

          {/* Card Font Size (Role & Name together) */}
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#CBD5E1]">
              <span>ទំហំអក្សរក្នុងប្រអប់</span>
              <span className="text-[#F3D175] tabular-nums">{avgCardFont}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={180}
              step={5}
              value={avgCardFont}
              onChange={(e) => {
                const next = Number(e.target.value) / 100;
                onUpdateTextSize('roleScale', next);
                onUpdateTextSize('nameScale', next);
              }}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>

          {/* Logo Scale */}
          <div>
            <div className="mb-1 flex justify-between text-[11px] font-bold text-[#CBD5E1]">
              <span>ទំហំឡូហ្គោ 5P</span>
              <span className="text-[#F3D175] tabular-nums">
                {Math.round(textSizes.logoScale * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={65}
              max={150}
              step={5}
              value={Math.round(textSizes.logoScale * 100)}
              onChange={(e) => onUpdateTextSize('logoScale', Number(e.target.value) / 100)}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>
        </div>

        {/* 5. Hide Empty Placeholders Toggle */}
        <label className="flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-[#334155] bg-[#1E293B] px-3 py-2.5">
          <div className="flex items-center gap-2">
            <EyeOff className="h-4 w-4 shrink-0 text-[#F3D175]" />
            <span className="text-xs font-bold leading-snug text-[#E2E8F0]">
              លាក់ប្រអប់អត់រូប/អត់ឈ្មោះពេលទាញយក
            </span>
          </div>
          <input
            type="checkbox"
            checked={design.hideEmptyPlaceholders}
            onChange={(e) => onUpdateDesign({ hideEmptyPlaceholders: e.target.checked })}
            className="h-4 w-4 shrink-0 accent-[#E5B842] cursor-pointer"
          />
        </label>
      </div>
    </aside>
  );
};
