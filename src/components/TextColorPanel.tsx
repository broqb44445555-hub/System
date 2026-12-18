import React from 'react';
import { Palette, RotateCcw, X } from 'lucide-react';
import {
  CARD_TEXT_COLOR_PRESETS,
  SUBTITLE_MOTTO_COLOR_PRESETS,
  TextColorSettings,
  ThemePreset,
  TITLE_COLOR_PRESETS,
} from '../types/orgChart';

interface TextColorPanelProps {
  open: boolean;
  textColors: TextColorSettings;
  theme: ThemePreset;
  customCardColorCount: number;
  onClose: () => void;
  onUpdateTextColors: (patch: Partial<TextColorSettings>) => void;
  onResetTextColors: () => void;
  onClearCardColorOverrides: () => void;
}

interface ColorSectionConfig {
  key: keyof TextColorSettings;
  label: string;
  themeFallback: string;
  presets: Array<{ color: string; label: string }>;
}

export const TextColorPanel: React.FC<TextColorPanelProps> = ({
  open,
  textColors,
  theme,
  customCardColorCount,
  onClose,
  onUpdateTextColors,
  onResetTextColors,
  onClearCardColorOverrides,
}) => {
  if (!open) return null;

  const sections: ColorSectionConfig[] = [
    {
      key: 'titleColor',
      label: 'ពណ៌ចំណងជើងធំ (Main Title)',
      themeFallback: theme.titleColor,
      presets: TITLE_COLOR_PRESETS,
    },
    {
      key: 'subtitleMottoColor',
      label: 'ពណ៌ចំណងជើងរង & ពាក្យស្លោក',
      themeFallback: theme.subtitleColor,
      presets: SUBTITLE_MOTTO_COLOR_PRESETS,
    },
    {
      key: 'roleColor',
      label: 'ពណ៌អក្សរតួនាទី (Role)',
      themeFallback: theme.cardRoleColor,
      presets: CARD_TEXT_COLOR_PRESETS,
    },
    {
      key: 'nameColor',
      label: 'ពណ៌អក្សរឈ្មោះ (Name)',
      themeFallback: theme.cardNameColor,
      presets: CARD_TEXT_COLOR_PRESETS,
    },
  ];

  return (
    <aside
      className="no-print fixed right-3 top-[62px] z-40 max-h-[calc(100vh-80px)] w-[330px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-[#C59B27]/60 bg-[#0F172A]/95 p-4 text-[#F8FAFC] shadow-2xl backdrop-blur-md"
      style={{ fontFamily: "'Battambang', sans-serif" }}
      aria-label="ពណ៌អក្សរ"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-[#334155] pb-2.5">
        <div className="flex items-center gap-2">
          <Palette className="h-4 w-4 text-[#F3D175]" />
          <h2 className="text-sm font-bold text-[#F3D175]">កំណត់ពណ៌អក្សរ</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetTextColors}
            title="ប្រើពណ៌តាម Theme ដើមវិញ"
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

      <div className="flex flex-col gap-3.5">
        {sections.map((section) => {
          const customValue = textColors[section.key];
          const activeColor = customValue ?? section.themeFallback;
          const isCustomized = customValue !== null;

          return (
            <div
              key={section.key}
              className="rounded-lg border border-[#334155] bg-[#1E293B]/65 p-2.5"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#E2E8F0]">{section.label}</span>
                {isCustomized && (
                  <button
                    type="button"
                    onClick={() => onUpdateTextColors({ [section.key]: null })}
                    className="rounded px-1.5 py-0.5 text-[10px] font-bold text-[#F3D175] hover:bg-[#334155] cursor-pointer"
                    title="ប្រើពណ៌តាម Theme"
                  >
                    ប្រើពណ៌រួម
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                {/* Quick Preset Swatches */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {section.presets.map((preset) => {
                    const selected = activeColor.toUpperCase() === preset.color.toUpperCase();
                    return (
                      <button
                        key={preset.color}
                        type="button"
                        onClick={() => onUpdateTextColors({ [section.key]: preset.color })}
                        title={`${preset.label} (${preset.color})`}
                        aria-label={`${section.label} ${preset.label}`}
                        className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                          selected
                            ? 'border-2 border-[#F3D175] ring-2 ring-[#F3D175]/40'
                            : 'border-white/35'
                        }`}
                        style={{ backgroundColor: preset.color }}
                      />
                    );
                  })}
                </div>

                {/* Native Color Picker + Hex Code */}
                <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#475569] bg-[#0F172A] px-2 py-1">
                  <input
                    type="color"
                    value={activeColor}
                    onChange={(e) => onUpdateTextColors({ [section.key]: e.target.value })}
                    aria-label={`ជ្រើសរើស ${section.label}`}
                    className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <span className="text-[10px] font-bold uppercase text-[#CBD5E1] tabular-nums">
                    {activeColor}
                  </span>
                </label>
              </div>
            </div>
          );
        })}

        {/* Tip + Per-Card Override Clear */}
        <div className="rounded-lg border border-[#334155]/80 bg-[#1E293B]/40 p-2.5 text-[11px] leading-relaxed text-[#CBD5E1]">
          <p>
            គន្លឹះ៖ ចុចផ្ទាល់លើអក្សរ <span className="font-bold text-[#F3D175]">តួនាទី</span> ឬ{' '}
            <span className="font-bold text-[#F3D175]">ឈ្មោះ</span> លើកាតណាមួយ
            ដើម្បីកែពណ៌ដោយឡែកសម្រាប់កាតនោះ។
          </p>
          {customCardColorCount > 0 && (
            <button
              type="button"
              onClick={onClearCardColorOverrides}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#C59B27]/50 bg-[#0F172A] py-1.5 text-[11px] font-bold text-[#F3D175] hover:bg-[#1E293B] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>សម្អាតពណ៌ដោយឡែកលើកាត ({customCardColorCount})</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
