import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Italic,
  Minus,
  Plus,
  Sparkles,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import {
  clampCustomFontSize,
  CUSTOM_TEXT_COLOR_PRESETS,
  getKhmerFontCss,
  KHMER_FONT_OPTIONS,
  KhmerFontFamily,
  TextAlignOption,
} from '../types/orgChart';

interface TextEditorBarProps {
  visible: boolean;
  targetLabel: string;
  canDelete: boolean;
  fontFamily: KhmerFontFamily;
  fontSize: number;
  color: string;
  bold: boolean;
  italic: boolean;
  shadow: boolean;
  align: TextAlignOption;
  onChangeStyle: (patch: {
    fontFamily?: KhmerFontFamily;
    fontSize?: number;
    color?: string;
    bold?: boolean;
    italic?: boolean;
    shadow?: boolean;
    align?: TextAlignOption;
  }) => void;
  onDelete?: () => void;
  onClose: () => void;
}

export const TextEditorBar: React.FC<TextEditorBarProps> = ({
  visible,
  targetLabel,
  canDelete,
  fontFamily,
  fontSize,
  color,
  bold,
  italic,
  shadow,
  align,
  onChangeStyle,
  onDelete,
  onClose,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  useEffect(() => {
    if (!visible) {
      setDropdownOpen(false);
    }
  }, [visible]);

  if (!visible) return null;

  const activeFontOption =
    KHMER_FONT_OPTIONS.find((opt) => opt.value === fontFamily) ?? KHMER_FONT_OPTIONS[2];
  const safeHex = /^#[0-9a-fA-F]{6}$/.test(color) ? color : '#3E2A0E';

  return (
    <div
      className="no-print no-export relative z-40 w-full border-b border-[#C59B27]/50 bg-[#0F172A]/98 shadow-xl backdrop-blur-sm"
      style={{ fontFamily: "'Battambang', sans-serif" }}
      onMouseDown={(e) => {
        const el = e.target as HTMLElement;
        if (el.tagName !== 'INPUT') {
          e.stopPropagation();
        }
      }}
    >
      <div className="mx-auto flex max-w-[1760px] flex-wrap items-center gap-2 px-2.5 py-2 sm:px-4">
        {/* Selected Target Indicator */}
        <div className="flex shrink-0 items-center gap-1.5 rounded-md border border-[#C59B27]/60 bg-[#1E293B] px-2 py-1 text-xs font-bold text-[#F3D175]">
          <Type className="h-3.5 w-3.5" />
          <span>{targetLabel}</span>
        </div>

        {/* Custom Khmer Font Dropdown (each option previewed in its own typeface) */}
        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            title="ជ្រើសរើស Font អក្សរខ្មែរ"
            className="flex h-8 min-w-[185px] max-w-[235px] items-center justify-between gap-2 rounded-lg border border-[#475569] bg-[#1E293B] px-2.5 text-xs text-[#F8FAFC] transition-colors hover:border-[#C59B27] cursor-pointer"
          >
            <span
              className="truncate"
              style={{ fontFamily: activeFontOption.cssFamily }}
            >
              {activeFontOption.label}
            </span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#F3D175]" />
          </button>

          {dropdownOpen && (
            <div
              role="listbox"
              aria-label="បញ្ជី Font អក្សរខ្មែរ"
              className="absolute left-0 top-full z-50 mt-1.5 w-64 overflow-hidden rounded-xl border border-[#C59B27]/65 bg-[#0F172A] py-1 shadow-2xl"
            >
              {KHMER_FONT_OPTIONS.map((opt) => {
                const isSelected = opt.value === fontFamily;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onChangeStyle({ fontFamily: opt.value });
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#D9A726]/20 text-[#F3D175]'
                        : 'text-[#F1F5F9] hover:bg-[#1E293B]'
                    }`}
                    style={{ fontFamily: getKhmerFontCss(opt.value) }}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <span className="ml-2 h-2 w-2 shrink-0 rounded-full bg-[#F3D175]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Font Size Controls (- / px / + and slider 14–96px) */}
        <div className="flex items-center gap-1.5 rounded-lg border border-[#334155] bg-[#1E293B] px-1.5 py-0.5">
          <span className="hidden text-[11px] font-bold text-[#CBD5E1] sm:inline">ទំហំ</span>
          <button
            type="button"
            onClick={() => onChangeStyle({ fontSize: clampCustomFontSize(fontSize - 2) })}
            aria-label="បន្ថយទំហំអក្សរ"
            title="បន្ថយទំហំអក្សរ"
            className="flex h-6 w-6 items-center justify-center rounded text-[#E2E8F0] hover:bg-[#334155] cursor-pointer"
          >
            <Minus className="h-3 w-3" />
          </button>

          <input
            type="number"
            min={14}
            max={96}
            value={Math.round(fontSize)}
            aria-label="ទំហំអក្សរ (px)"
            onChange={(e) => {
              const num = Number(e.target.value);
              if (Number.isFinite(num)) {
                onChangeStyle({ fontSize: clampCustomFontSize(num) });
              }
            }}
            className="h-6 w-12 rounded border border-[#475569] bg-[#0F172A] px-1 text-center text-xs font-bold text-[#F3D175] tabular-nums focus:border-[#C59B27] focus:outline-none"
          />
          <span className="text-[11px] text-[#94A3B8]">px</span>

          <input
            type="range"
            min={14}
            max={96}
            step={1}
            value={clampCustomFontSize(fontSize)}
            aria-label="របារកែទំហំអក្សរ"
            onChange={(e) => onChangeStyle({ fontSize: clampCustomFontSize(Number(e.target.value)) })}
            className="hidden h-1.5 w-20 cursor-pointer accent-[#E5B842] md:block"
          />

          <button
            type="button"
            onClick={() => onChangeStyle({ fontSize: clampCustomFontSize(fontSize + 2) })}
            aria-label="ពង្រីកទំហំអក្សរ"
            title="ពង្រីកទំហំអក្សរ"
            className="flex h-6 w-6 items-center justify-center rounded text-[#E2E8F0] hover:bg-[#334155] cursor-pointer"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        {/* Text Color Picker + Quick Swatches */}
        <div className="flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] px-2 py-1">
          {CUSTOM_TEXT_COLOR_PRESETS.map((preset) => {
            const isActive = safeHex.toUpperCase() === preset.color.toUpperCase();
            return (
              <button
                key={preset.color}
                type="button"
                title={preset.label}
                aria-label={`ពណ៌ ${preset.label}`}
                onClick={() => onChangeStyle({ color: preset.color })}
                className="h-5 w-5 shrink-0 rounded-full cursor-pointer transition-transform hover:scale-110"
                style={{
                  backgroundColor: preset.color,
                  border: isActive
                    ? '2px solid #F3D175'
                    : '1.5px solid rgba(226, 232, 240, 0.55)',
                  boxShadow: isActive ? '0 0 0 1px #0F172A' : 'none',
                }}
              />
            );
          })}

          <input
            type="color"
            value={safeHex}
            aria-label="ជ្រើសរើសពណ៌អក្សរផ្ទាល់ខ្លួន"
            title="ជ្រើសរើសពណ៌អក្សរផ្ទាល់ខ្លួន"
            onChange={(e) => onChangeStyle({ color: e.target.value })}
            className="ml-0.5 h-6 w-6 cursor-pointer rounded border border-[#C59B27]/70 bg-[#0F172A] p-0.5"
          />
        </div>

        {/* Style Toggles: Bold, Italic, Shadow/Outline */}
        <div className="flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] p-0.5">
          <button
            type="button"
            onClick={() => onChangeStyle({ bold: !bold })}
            aria-pressed={bold}
            title="អក្សរដិត (Bold)"
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              bold
                ? 'bg-[#D9A726] text-[#1C1204]'
                : 'text-[#E2E8F0] hover:bg-[#334155]'
            }`}
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onChangeStyle({ italic: !italic })}
            aria-pressed={italic}
            title="អក្សរទ្រេត (Italic)"
            className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
              italic
                ? 'bg-[#D9A726] text-[#1C1204]'
                : 'text-[#E2E8F0] hover:bg-[#334155]'
            }`}
          >
            <Italic className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => onChangeStyle({ shadow: !shadow })}
            aria-pressed={shadow}
            title="ស្រមោល / ស៊ុមអក្សរ (Shadow / Outline)"
            className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
              shadow
                ? 'bg-[#D9A726] text-[#1C1204]'
                : 'text-[#E2E8F0] hover:bg-[#334155]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>ស្រមោល</span>
          </button>
        </div>

        {/* Text Alignment Toggle */}
        <div className="flex items-center gap-0.5 rounded-lg border border-[#334155] bg-[#1E293B] p-0.5">
          {(
            [
              { value: 'left', icon: AlignLeft, title: 'តម្រឹមឆ្វេង' },
              { value: 'center', icon: AlignCenter, title: 'តម្រឹមកណ្តាល' },
              { value: 'right', icon: AlignRight, title: 'តម្រឹមស្តាំ' },
            ] as const
          ).map(({ value, icon: Icon, title }) => {
            const isActive = align === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onChangeStyle({ align: value })}
                aria-pressed={isActive}
                title={title}
                aria-label={title}
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#D9A726] text-[#1C1204]'
                    : 'text-[#E2E8F0] hover:bg-[#334155]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        {/* Right Actions: Delete (Custom Text Only) + Close */}
        <div className="ml-auto flex items-center gap-1.5">
          {canDelete && onDelete && (
            <button
              type="button"
              onClick={onDelete}
              className="flex h-8 items-center gap-1 rounded-lg border border-[#FCA5A5]/50 bg-[#991B1B] px-2.5 text-xs font-bold text-[#FEE2E2] whitespace-nowrap transition-colors hover:bg-[#B91C1C] cursor-pointer"
              title="លុបប្រអប់អក្សរនេះ"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>លុប</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="បិទរបារកែអក្សរ"
            title="បិទរបារកែអក្សរ"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#475569] bg-[#1E293B] text-[#CBD5E1] transition-colors hover:border-[#C59B27] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
