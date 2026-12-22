import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  GitFork,
  Loader2,
  Maximize2,
  Minus,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Settings,
  Type,
} from 'lucide-react';
import { TextSizes } from '../types/orgChart';

interface ToolbarProps {
  scale: number;
  autoFit: boolean;
  isExporting: boolean;
  isExportingWord: boolean;
  isExportingExcel: boolean;
  designOpen: boolean;
  textColorOpen: boolean;
  linePanelOpen: boolean;
  hiddenLineCount: number;
  textSizes: TextSizes;
  onFitToScreen: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onAdjustAllTextSize: (delta: number) => void;
  onUpdateTextSize: (key: keyof TextSizes, nextScale: number) => void;
  onResetTextSizes: () => void;
  onAddRow: () => void;
  onAddCustomText: () => void;
  onToggleDesign: () => void;
  onToggleTextColor: () => void;
  onToggleLinePanel: () => void;
  onRestoreAllLines: () => void;
  onSaveProjectJson: () => void;
  onImportProjectJson: (file: File) => void;
  onRequestReset: () => void;
  onPrint: () => void;
  onExportWord: () => void;
  onExportExcel: () => void;
  onExportPng: () => void;
}

const SIZE_CONTROLS: Array<{ key: keyof TextSizes; label: string; step: number }> = [
  { key: 'titleScale', label: 'ចំណងជើងធំ', step: 0.08 },
  { key: 'subtitleScale', label: 'ចំណងជើងរង', step: 0.08 },
  { key: 'mottoScale', label: 'បាវចនា', step: 0.08 },
  { key: 'roleScale', label: 'តួនាទីក្នុងកាត', step: 0.08 },
  { key: 'nameScale', label: 'ឈ្មោះក្នុងកាត', step: 0.08 },
  { key: 'logoScale', label: 'ទំហំឡូហ្គោ 5P', step: 0.08 },
];

export const Toolbar: React.FC<ToolbarProps> = ({
  scale,
  autoFit,
  isExporting,
  isExportingWord,
  isExportingExcel,
  designOpen,
  textColorOpen,
  linePanelOpen,
  hiddenLineCount,
  textSizes,
  onFitToScreen,
  onZoomIn,
  onZoomOut,
  onAdjustAllTextSize,
  onUpdateTextSize,
  onResetTextSizes,
  onAddRow,
  onAddCustomText,
  onToggleDesign,
  onToggleTextColor,
  onToggleLinePanel,
  onRestoreAllLines,
  onSaveProjectJson,
  onImportProjectJson,
  onRequestReset,
  onPrint,
  onExportWord,
  onExportExcel,
  onExportPng,
}) => {
  const zoomPercent = Math.round(scale * 100);
  const avgTextPercent = Math.round(
    ((textSizes.titleScale +
      textSizes.subtitleScale +
      textSizes.mottoScale +
      textSizes.roleScale +
      textSizes.nameScale) /
      5) *
      100
  );

  const [textMenuOpen, setTextMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const jsonInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!textMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setTextMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTextMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [textMenuOpen]);

  return (
    <header
      className="no-print sticky top-0 z-50 w-full border-b border-[#C59B27]/35 bg-[#0F172A] shadow-lg"
      style={{ fontFamily: "'Battambang', sans-serif" }}
    >
      <input
        ref={jsonInputRef}
        type="file"
        accept="application/json,.json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) onImportProjectJson(file);
        }}
      />

      <div className="mx-auto flex max-w-[1760px] flex-wrap items-center justify-between gap-2 px-2.5 py-2 sm:px-4">
        {/* Left Badge: Gold circle "5P" + title */}
        <div className="flex min-w-0 items-center gap-2 shrink-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F6DC88] text-xs font-black text-[#2B1703] shadow-sm"
            style={{
              background: 'linear-gradient(135deg, #F6DC88 0%, #E5B842 55%, #C59B27 100%)',
            }}
          >
            5P
          </div>
          <span
            className="max-w-[140px] truncate text-sm font-bold text-[#F8FAFC] sm:max-w-[190px]"
            title="រចនាសម្ព័ន្ធក្រុមគណៈកម្មាធិការ សង្កាត់ស្វាយប៉ោ"
          >
            រចនាសម្ព័ន្ធក្រុមគណៈកម្មាធិការ
          </span>
        </div>

        {/* Center: Zoom, Add Row, Font Size, Design Settings */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Zoom Group */}
          <div className="flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] p-0.5">
            <button
              type="button"
              onClick={onFitToScreen}
              className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                autoFit
                  ? 'bg-[#D9A726] text-[#1C1204]'
                  : 'bg-[#C59B27]/85 text-[#1C1204] hover:bg-[#E5B842]'
              }`}
              title="សមតាមទទឹងអេក្រង់"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span>សមអេក្រង់</span>
            </button>

            <button
              type="button"
              onClick={onZoomOut}
              aria-label="បង្រួម"
              title="បង្រួមផ្ទាំង"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#E2E8F0] transition-colors hover:bg-[#334155] cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>

            <span
              className="min-w-[40px] text-center text-xs font-bold text-[#F3D175] tabular-nums select-none"
              aria-live="polite"
            >
              {zoomPercent}%
            </span>

            <button
              type="button"
              onClick={onZoomIn}
              aria-label="ពង្រីក"
              title="ពង្រីកផ្ទាំង"
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#E2E8F0] transition-colors hover:bg-[#334155] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Dynamic Add Row Button */}
          <button
            type="button"
            onClick={onAddRow}
            className="flex items-center gap-1 rounded-lg border border-[#C59B27]/70 bg-[#1E3A8A] px-2.5 py-1.5 text-xs font-bold text-[#FEF3C7] whitespace-nowrap shrink-0 transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            title="បន្ថែមជួរថ្មីនៅខាងក្រោម"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>បន្ថែមជួរថ្មី</span>
          </button>

          {/* Add Custom Floating Text Box Button */}
          <button
            type="button"
            onClick={onAddCustomText}
            className="flex items-center gap-1 rounded-lg border border-[#F3D175]/80 bg-[#78350F] px-2.5 py-1.5 text-xs font-bold text-[#FEF3C7] whitespace-nowrap shrink-0 transition-colors hover:bg-[#92400E] cursor-pointer"
            title="ថែមប្រអប់អក្សរដែលអាចអូសប្តូរទីតាំង និងរើស Font ខ្មែរបាន"
          >
            <Type className="h-3.5 w-3.5 text-[#F3D175]" />
            <span>+ ថែមប្រអប់អក្សរ</span>
          </button>

          {/* Font Size Group */}
          <div ref={menuRef} className="relative">
            <div className="flex items-center gap-1 rounded-lg border border-[#334155] bg-[#1E293B] p-0.5">
              <button
                type="button"
                onClick={() => setTextMenuOpen((prev) => !prev)}
                className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold text-[#F3D175] whitespace-nowrap shrink-0 transition-colors hover:bg-[#334155] cursor-pointer"
                title="ពង្រីក-បង្រួមអក្សរ"
                aria-expanded={textMenuOpen}
              >
                <Type className="h-3.5 w-3.5" />
                <span>អក្សរ</span>
                <ChevronDown className="h-3 w-3 opacity-80" />
              </button>

              <button
                type="button"
                onClick={() => onAdjustAllTextSize(-0.08)}
                aria-label="បន្ថយទំហំអក្សរ"
                title="បន្ថយទំហំអក្សរទាំងអស់"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#E2E8F0] transition-colors hover:bg-[#334155] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setTextMenuOpen((prev) => !prev)}
                className="min-w-[40px] rounded-md px-1 py-1 text-center text-xs font-bold text-[#F8FAFC] tabular-nums transition-colors hover:bg-[#334155] cursor-pointer"
                title="កែទំហំអក្សរតាមផ្នែក"
              >
                {avgTextPercent}%
              </button>

              <button
                type="button"
                onClick={() => onAdjustAllTextSize(0.08)}
                aria-label="ពង្រីកទំហំអក្សរ"
                title="ពង្រីកទំហំអក្សរទាំងអស់"
                className="flex h-7 w-7 items-center justify-center rounded-md text-[#E2E8F0] transition-colors hover:bg-[#334155] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            {textMenuOpen && (
              <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-[#C59B27]/55 bg-[#0F172A] p-3.5 text-[#F8FAFC] shadow-2xl">
                <div className="mb-2.5 flex items-center justify-between border-b border-[#334155] pb-2">
                  <span className="text-xs font-bold text-[#F3D175]">ទំហំអក្សរតាមផ្នែក</span>
                  <button
                    type="button"
                    onClick={onResetTextSizes}
                    className="rounded px-2 py-0.5 text-[11px] font-bold text-[#CBD5E1] transition-colors hover:bg-[#1E293B] hover:text-white cursor-pointer"
                  >
                    កំណត់ដើម 100%
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {SIZE_CONTROLS.map(({ key, label, step }) => {
                    const current = textSizes[key];
                    const pct = Math.round(current * 100);
                    return (
                      <div key={key} className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#E2E8F0]">{label}</span>
                        <div className="flex items-center gap-1 rounded-md border border-[#334155] bg-[#1E293B] p-0.5">
                          <button
                            type="button"
                            onClick={() => onUpdateTextSize(key, current - step)}
                            aria-label={`បន្ថយ ${label}`}
                            className="flex h-6 w-6 items-center justify-center rounded text-[#E2E8F0] hover:bg-[#334155] cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[40px] text-center text-[11px] font-bold text-[#F3D175] tabular-nums">
                            {pct}%
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateTextSize(key, current + step)}
                            aria-label={`ពង្រីក ${label}`}
                            className="flex h-6 w-6 items-center justify-center rounded text-[#E2E8F0] hover:bg-[#334155] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Connector Line Style & Custom Lines Toggle */}
          <button
            type="button"
            onClick={onToggleLinePanel}
            aria-expanded={linePanelOpen}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              linePanelOpen
                ? 'border-[#F3D175] bg-[#D9A726] text-[#1C1204]'
                : 'border-[#475569] bg-[#1E293B] text-[#F1F5F9] hover:border-[#C59B27] hover:bg-[#293548]'
            }`}
            title="ជ្រើសរើសទម្រង់ ពណ៌ កម្រាស់ និងគ្រប់គ្រងខ្សែបន្ទាត់តភ្ជាប់"
          >
            <GitFork className="h-3.5 w-3.5 text-[#F3D175]" style={linePanelOpen ? { color: '#1C1204' } : undefined} />
            <span>ខ្សែបន្ទាត់តភ្ជាប់</span>
          </button>

          {/* Restore All Hidden Lines Button */}
          <button
            type="button"
            onClick={onRestoreAllLines}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              hiddenLineCount > 0
                ? 'border-[#F3D175] bg-[#B45309] text-[#FEF3C7] hover:bg-[#D97706]'
                : 'border-[#334155] bg-[#1E293B] text-[#CBD5E1] hover:border-[#C59B27] hover:text-white'
            }`}
            title="បង្ហាញបន្ទាត់តភ្ជាប់ដែលបានលុប/លាក់ទាំងអស់ឡើងវិញ"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {hiddenLineCount > 0
                ? `បង្ហាញបន្ទាត់ទាំងអស់វិញ (${hiddenLineCount})`
                : 'បង្ហាញបន្ទាត់ទាំងអស់វិញ'}
            </span>
          </button>

          {/* Text Color Drawer Toggle */}
          <button
            type="button"
            onClick={onToggleTextColor}
            aria-expanded={textColorOpen}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              textColorOpen
                ? 'border-[#F3D175] bg-[#D9A726] text-[#1C1204]'
                : 'border-[#475569] bg-[#1E293B] text-[#F1F5F9] hover:border-[#C59B27] hover:bg-[#293548]'
            }`}
            title="កំណត់ពណ៌អក្សរទូទាំងផ្ទាំង"
          >
            <Palette className="h-3.5 w-3.5 text-[#F3D175]" style={textColorOpen ? { color: '#1C1204' } : undefined} />
            <span>ពណ៌អក្សរ</span>
          </button>

          {/* Design Settings Drawer Toggle */}
          <button
            type="button"
            onClick={onToggleDesign}
            aria-expanded={designOpen}
            className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              designOpen
                ? 'border-[#F3D175] bg-[#D9A726] text-[#1C1204]'
                : 'border-[#475569] bg-[#1E293B] text-[#F1F5F9] hover:border-[#C59B27] hover:bg-[#293548]'
            }`}
            title="បើកផ្ទាំងកំណត់រចនា និងពណ៌អក្សរ"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>កំណត់រចនា & ពណ៌អក្សរ</span>
          </button>
        </div>

        {/* Right: JSON Save/Load + Reset + Print + PNG Export */}
        <div className="flex flex-wrap items-center gap-1.5">
          {/* Save JSON */}
          <button
            type="button"
            onClick={onSaveProjectJson}
            className="flex items-center gap-1 rounded-lg border border-[#475569] bg-[#1E293B] px-2.5 py-1.5 text-xs font-bold text-[#E2E8F0] whitespace-nowrap shrink-0 transition-colors hover:border-[#C59B27] hover:text-white cursor-pointer"
            title="រក្សាទុកគម្រោងជាឯកសារ .json"
          >
            <Save className="h-3.5 w-3.5 text-[#F3D175]" />
            <span>រក្សាទុក (.json)</span>
          </button>

          {/* Load JSON */}
          <button
            type="button"
            onClick={() => jsonInputRef.current?.click()}
            className="flex items-center gap-1 rounded-lg border border-[#475569] bg-[#1E293B] px-2.5 py-1.5 text-xs font-bold text-[#E2E8F0] whitespace-nowrap shrink-0 transition-colors hover:border-[#C59B27] hover:text-white cursor-pointer"
            title="បើកឯកសារ .json ដែលបានរក្សាទុក"
          >
            <FolderOpen className="h-3.5 w-3.5 text-[#F3D175]" />
            <span>បើក (.json)</span>
          </button>

          {/* Reset Button */}
          <button
            type="button"
            onClick={onRequestReset}
            className="flex items-center gap-1.5 rounded-lg bg-[#881313] px-2.5 py-1.5 text-xs font-bold text-[#FFF5F5] whitespace-nowrap shrink-0 transition-colors hover:bg-[#A31919] cursor-pointer"
            title="កំណត់ទិន្នន័យឡើងវិញ"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>កំណត់ឡើងវិញ</span>
          </button>

          {/* Print A4 Landscape Button */}
          <button
            type="button"
            onClick={onPrint}
            className="flex items-center gap-1.5 rounded-lg bg-[#15803D] px-2.5 py-1.5 text-xs font-bold text-[#F0FDF4] whitespace-nowrap shrink-0 transition-colors hover:bg-[#16A34A] cursor-pointer"
            title="បោះពុម្ពខ្នាត A4 ផ្តេក"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>បោះពុម្ព A4 ផ្តេក</span>
          </button>

          {/* Export Word (.docx) Button */}
          <button
            type="button"
            onClick={onExportWord}
            disabled={isExportingWord}
            className="flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-2.5 py-1.5 text-xs font-bold text-[#EFF6FF] whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB] disabled:opacity-65 cursor-pointer"
            title="ទាញយកជាឯកសារ Word (.docx) ខ្នាត A4 ផ្តេក"
          >
            {isExportingWord ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileText className="h-3.5 w-3.5" />
            )}
            <span>{isExportingWord ? 'កំពុងបង្កើត...' : 'ទាញយក Word (.docx)'}</span>
          </button>

          {/* Export Excel (.xlsx) Button */}
          <button
            type="button"
            onClick={onExportExcel}
            disabled={isExportingExcel}
            className="flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-2.5 py-1.5 text-xs font-bold text-[#F0FDFA] whitespace-nowrap shrink-0 transition-colors hover:bg-[#0D9488] disabled:opacity-65 cursor-pointer"
            title="ទាញយកជាតារាង Excel (.xlsx)"
          >
            {isExportingExcel ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <FileSpreadsheet className="h-3.5 w-3.5" />
            )}
            <span>{isExportingExcel ? 'កំពុងបង្កើត...' : 'ទាញយក Excel (.xlsx)'}</span>
          </button>

          {/* Export PNG Button */}
          <button
            type="button"
            onClick={onExportPng}
            disabled={isExporting}
            className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold text-[#1C1204] whitespace-nowrap shrink-0 shadow-sm transition-opacity hover:opacity-95 disabled:opacity-65 cursor-pointer"
            style={{
              background: 'linear-gradient(180deg, #F3D175 0%, #E5B842 55%, #C59B27 100%)',
            }}
            title="ទាញយកជារូបភាព PNG គុណភាពខ្ពស់"
          >
            {isExporting ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span>{isExporting ? 'កំពុងបង្កើត...' : 'ទាញយក PNG'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
