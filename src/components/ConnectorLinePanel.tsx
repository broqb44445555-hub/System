import React from 'react';
import { Eye, GitFork, Plus, RotateCcw, Scissors, Trash2, X } from 'lucide-react';
import {
  ConnectorLineStyle,
  ConnectorMode,
  CustomLineOrientation,
  LINE_COLOR_PRESETS,
  LineSettings,
  OrgRowData,
} from '../types/orgChart';

interface ConnectorLinePanelProps {
  open: boolean;
  rows: OrgRowData[];
  lineSettings: LineSettings;
  customLineCount: number;
  hiddenLineCount: number;
  onClose: () => void;
  onUpdateLineSettings: (patch: Partial<LineSettings>) => void;
  onResetLineSettings: () => void;
  onToggleCardConnectBottom: (cardId: string, nextValue: boolean) => void;
  onToggleRowConnectBottom: (rowId: string, nextValue: boolean) => void;
  onRestoreAllLines: () => void;
  onAddCustomLine: (orientation: CustomLineOrientation) => void;
  onClearCustomLines: () => void;
}

const MODE_OPTIONS: Array<{
  id: ConnectorMode;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'center-spine',
    title: 'ទម្រង់ទី ១ — បន្ទាត់បញ្ឈរកណ្តាល',
    subtitle: 'ប្រធានភ្ជាប់កណ្តាលត្រង់ដល់ជួរទី ៣ • អនុប្រធានភ្ជាប់តែខាងលើ (លំនាំដើម)',
  },
  {
    id: 'top-down',
    title: 'ទម្រង់ទី ២ — តភ្ជាប់តាមលំដាប់ថ្នាក់',
    subtitle: 'ជួរទី ១ → ជួរទី ២ → ជួរទី ៣ គ្មានបន្ទាត់កាត់កណ្តាល',
  },
  {
    id: 'cross-line',
    title: 'ទម្រង់ទី ៣ — បន្ទាត់កាកបាទកណ្តាល',
    subtitle: 'បន្ទាត់បញ្ឈរកណ្តាល + បន្ទាត់ផ្តេកភ្ជាប់សងខាងអនុប្រធាន',
  },
];

const ModeDiagram: React.FC<{ mode: ConnectorMode; active: boolean }> = ({ mode, active }) => {
  const stroke = active ? '#F3D175' : '#94A3B8';
  const boxFill = active ? '#1E3A8A' : '#334155';
  const boxStroke = active ? '#F3D175' : '#64748B';

  return (
    <svg width="54" height="40" viewBox="0 0 54 40" className="shrink-0" aria-hidden="true">
      {/* Connector lines */}
      {mode === 'center-spine' && (
        <g stroke={stroke} strokeWidth="1.5" fill="none">
          <line x1="27" y1="8" x2="27" y2="28" />
          <line x1="13" y1="12" x2="41" y2="12" />
          <line x1="13" y1="12" x2="13" y2="16" />
          <line x1="41" y1="12" x2="41" y2="16" />
          <line x1="6" y1="28" x2="48" y2="28" />
          <line x1="6" y1="28" x2="6" y2="32" />
          <line x1="20" y1="28" x2="20" y2="32" />
          <line x1="34" y1="28" x2="34" y2="32" />
          <line x1="48" y1="28" x2="48" y2="32" />
        </g>
      )}
      {mode === 'top-down' && (
        <g stroke={stroke} strokeWidth="1.5" fill="none">
          <line x1="27" y1="8" x2="27" y2="12" />
          <line x1="13" y1="12" x2="41" y2="12" />
          <line x1="13" y1="12" x2="13" y2="16" />
          <line x1="41" y1="12" x2="41" y2="16" />
          <line x1="13" y1="23" x2="13" y2="28" />
          <line x1="41" y1="23" x2="41" y2="28" />
          <line x1="6" y1="28" x2="48" y2="28" />
          <line x1="6" y1="28" x2="6" y2="32" />
          <line x1="20" y1="28" x2="20" y2="32" />
          <line x1="34" y1="28" x2="34" y2="32" />
          <line x1="48" y1="28" x2="48" y2="32" />
        </g>
      )}
      {mode === 'cross-line' && (
        <g stroke={stroke} strokeWidth="1.5" fill="none">
          <line x1="27" y1="8" x2="27" y2="28" />
          <line x1="18" y1="19.5" x2="36" y2="19.5" />
          <line x1="6" y1="28" x2="48" y2="28" />
          <line x1="6" y1="28" x2="6" y2="32" />
          <line x1="20" y1="28" x2="20" y2="32" />
          <line x1="34" y1="28" x2="34" y2="32" />
          <line x1="48" y1="28" x2="48" y2="32" />
        </g>
      )}

      {/* Mini Card Rects */}
      <rect x="22" y="2" width="10" height="6" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="8" y="16" width="10" height="7" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="36" y="16" width="10" height="7" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="2" y="32" width="8" height="6" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="16" y="32" width="8" height="6" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="30" y="32" width="8" height="6" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
      <rect x="44" y="32" width="8" height="6" rx="1" fill={boxFill} stroke={boxStroke} strokeWidth="0.9" />
    </svg>
  );
};

export const ConnectorLinePanel: React.FC<ConnectorLinePanelProps> = ({
  open,
  rows,
  lineSettings,
  customLineCount,
  hiddenLineCount,
  onClose,
  onUpdateLineSettings,
  onResetLineSettings,
  onToggleCardConnectBottom,
  onToggleRowConnectBottom,
  onRestoreAllLines,
  onAddCustomLine,
  onClearCustomLines,
}) => {
  if (!open) return null;

  const lineStyles: Array<{ id: ConnectorLineStyle; label: string }> = [
    { id: 'solid', label: 'បន្ទាត់ជាប់ (Solid)' },
    { id: 'dashed', label: 'បន្ទាត់ដាច់ៗ (Dashed)' },
  ];

  // Upper rows that can drop lines downward into lower rows
  const upperRows = rows.slice(0, Math.max(0, rows.length - 1));

  return (
    <aside
      className="no-print fixed right-3 top-[62px] z-40 max-h-[calc(100vh-80px)] w-[360px] max-w-[calc(100vw-24px)] overflow-y-auto rounded-xl border border-[#C59B27]/60 bg-[#0F172A]/95 p-4 text-[#F8FAFC] shadow-2xl backdrop-blur-md"
      style={{ fontFamily: "'Battambang', sans-serif" }}
      aria-label="ខ្សែបន្ទាត់តភ្ជាប់"
    >
      {/* Header */}
      <div className="mb-3 flex items-center justify-between border-b border-[#334155] pb-2.5">
        <div className="flex items-center gap-2">
          <GitFork className="h-4 w-4 text-[#F3D175]" />
          <h2 className="text-sm font-bold text-[#F3D175]">ខ្សែបន្ទាត់តភ្ជាប់</h2>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onResetLineSettings}
            title="កំណត់ខ្សែបន្ទាត់ដើមវិញ"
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
        {/* 1. Connector Line Mode Selector (3 Options) */}
        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#E2E8F0]">
            ជ្រើសរើសទម្រង់ខ្សែតភ្ជាប់
          </label>
          <div className="flex flex-col gap-2">
            {MODE_OPTIONS.map((opt) => {
              const active = lineSettings.mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdateLineSettings({ mode: opt.id })}
                  className={`flex items-center gap-2.5 rounded-lg border p-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#F3D175] bg-[#1E293B] text-[#FEF3C7] shadow-sm'
                      : 'border-[#334155] bg-[#1E293B]/55 text-[#CBD5E1] hover:border-[#64748B]'
                  }`}
                >
                  <ModeDiagram mode={opt.id} active={active} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold leading-snug">{opt.title}</div>
                    <div className="mt-0.5 text-[10.5px] leading-snug text-[#94A3B8]">
                      {opt.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Per-Row / Per-Card Bottom Line Toggle & Delete Controls (✂️ គ្រប់គ្រងខ្សែតភ្ជាប់) */}
        <div className="rounded-lg border border-[#C59B27]/45 bg-[#1E293B]/75 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#F3D175]">
              <Scissors className="h-3.5 w-3.5" />
              <span>គ្រប់គ្រងខ្សែតភ្ជាប់</span>
            </div>
            {hiddenLineCount > 0 && (
              <span className="rounded bg-[#7F1D1D] px-1.5 py-0.5 text-[10px] font-bold text-[#FEE2E2] tabular-nums">
                លាក់ {hiddenLineCount} បន្ទាត់
              </span>
            )}
          </div>

          {upperRows.length > 0 && (
            <div className="flex flex-col gap-2">
              {upperRows.map((row, rIdx) => {
                const allConnected = row.cards.every((c) => c.connectBottom !== false);
                return (
                  <div
                    key={row.id}
                    className="rounded-md border border-[#334155] bg-[#0F172A]/80 p-2"
                  >
                    <label className="flex cursor-pointer items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-[#F3D175]">
                        ជួរទី {rIdx + 1} — ភ្ជាប់ខ្សែចុះក្រោម
                      </span>
                      <input
                        type="checkbox"
                        checked={allConnected}
                        onChange={(e) => onToggleRowConnectBottom(row.id, e.target.checked)}
                        className="h-3.5 w-3.5 accent-[#E5B842] cursor-pointer"
                      />
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {row.cards.map((card) => {
                        const checked = card.connectBottom !== false;
                        return (
                          <label
                            key={card.id}
                            className={`flex cursor-pointer items-center gap-1.5 rounded border px-2 py-1 text-[10.5px] font-bold transition-colors ${
                              checked
                                ? 'border-[#C59B27]/70 bg-[#1E3A8A]/70 text-[#FEF3C7]'
                                : 'border-[#334155] bg-[#1E293B] text-[#94A3B8]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                onToggleCardConnectBottom(card.id, e.target.checked)
                              }
                              className="h-3 w-3 accent-[#E5B842] cursor-pointer"
                            />
                            <span className="max-w-[110px] truncate">{card.role || 'តួនាទី'}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="mt-2 text-[10.5px] leading-relaxed text-[#94A3B8]">
            ចុចផ្ទាល់លើខ្សែបន្ទាត់ណាមួយលើផ្ទាំង ដើម្បីរំលេច និងចុច <span className="font-bold text-[#FCA5A5]">«លុបបន្ទាត់នេះ»</span>។
          </p>

          {hiddenLineCount > 0 && (
            <button
              type="button"
              onClick={onRestoreAllLines}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#F3D175]/60 bg-[#D9A726] py-1.5 text-xs font-bold text-[#1C1204] hover:bg-[#E5B842] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>បង្ហាញបន្ទាត់ទាំងអស់វិញ ({hiddenLineCount})</span>
            </button>
          )}
        </div>

        {/* 3. Line Color Picker */}
        <div className="rounded-lg border border-[#334155] bg-[#1E293B]/65 p-3">
          <label className="mb-2 block text-xs font-bold text-[#E2E8F0]">ពណ៌ខ្សែបន្ទាត់</label>
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              {LINE_COLOR_PRESETS.map((preset) => {
                const selected = lineSettings.color.toUpperCase() === preset.color.toUpperCase();
                return (
                  <button
                    key={preset.color}
                    type="button"
                    onClick={() => onUpdateLineSettings({ color: preset.color })}
                    title={`${preset.label} (${preset.color})`}
                    aria-label={`ពណ៌ខ្សែ ${preset.label}`}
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

            <label className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[#475569] bg-[#0F172A] px-2 py-1">
              <input
                type="color"
                value={lineSettings.color}
                onChange={(e) => onUpdateLineSettings({ color: e.target.value })}
                aria-label="ជ្រើសរើសពណ៌ខ្សែបន្ទាត់"
                className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0"
              />
              <span className="text-[10px] font-bold uppercase text-[#CBD5E1] tabular-nums">
                {lineSettings.color}
              </span>
            </label>
          </div>
        </div>

        {/* 4. Thickness Slider & Solid/Dashed Style */}
        <div className="flex flex-col gap-3 rounded-lg border border-[#334155] bg-[#1E293B]/65 p-3">
          <div>
            <div className="mb-1 flex justify-between text-xs font-bold text-[#E2E8F0]">
              <span>កម្រាស់ខ្សែបន្ទាត់</span>
              <span className="text-[#F3D175] tabular-nums">{lineSettings.thickness}px</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              step={1}
              value={lineSettings.thickness}
              onChange={(e) => onUpdateLineSettings({ thickness: Number(e.target.value) })}
              className="w-full accent-[#E5B842] cursor-pointer"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#E2E8F0]">ប្រភេទខ្សែ</label>
            <div className="grid grid-cols-2 gap-1.5 rounded-lg border border-[#334155] bg-[#0F172A] p-1">
              {lineStyles.map((st) => {
                const active = lineSettings.style === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateLineSettings({ style: st.id })}
                    className={`rounded-md py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D9A726] text-[#1C1204]'
                        : 'text-[#CBD5E1] hover:bg-[#1E293B]'
                    }`}
                  >
                    {st.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 5. Add Custom Draggable/Resizable Line Segments */}
        <div className="rounded-lg border border-[#334155] bg-[#1E293B]/65 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[#F3D175]">បន្ថែមខ្សែបន្ទាត់ផ្ទាល់ខ្លួន</span>
            {customLineCount > 0 && (
              <span className="rounded bg-[#0F172A] px-1.5 py-0.5 text-[10px] font-bold text-[#F3D175] tabular-nums">
                {customLineCount} ខ្សែ
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => onAddCustomLine('horizontal')}
              className="flex items-center justify-center gap-1 rounded-lg border border-[#C59B27]/70 bg-[#1E3A8A] px-2.5 py-2 text-xs font-bold text-[#FEF3C7] transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ខ្សែផ្តេក (ដេក)</span>
            </button>
            <button
              type="button"
              onClick={() => onAddCustomLine('vertical')}
              className="flex items-center justify-center gap-1 rounded-lg border border-[#C59B27]/70 bg-[#1E3A8A] px-2.5 py-2 text-xs font-bold text-[#FEF3C7] transition-colors hover:bg-[#1D4ED8] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>ខ្សែបញ្ឈរ (ឈរ)</span>
            </button>
          </div>

          <p className="mt-2 text-[10.5px] leading-relaxed text-[#94A3B8]">
            ចុចលើខ្សែដើម្បីអូសប្តូរទីតាំង អូសចំណុចមូលសងខាងដើម្បីពង្រីក/បង្រួមប្រវែង ឬចុចលុប។
          </p>

          {customLineCount > 0 && (
            <button
              type="button"
              onClick={onClearCustomLines}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border border-[#FCA5A5]/40 bg-[#7F1D1D]/85 py-1.5 text-[11px] font-bold text-[#FEE2E2] hover:bg-[#991B1B] cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              <span>លុបខ្សែផ្ទាល់ខ្លួនទាំងអស់ ({customLineCount})</span>
            </button>
          )}
        </div>
      </div>
    </aside>
  );
};
