import { useCallback, useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import {
  clampCardWidth,
  clampCustomFontSize,
  clampLineThickness,
  clampLogoScale,
  clampRowGap,
  clampTextScale,
  createDefaultPosterState,
  createUid,
  CustomLineData,
  CustomLineOrientation,
  CustomTextData,
  DEFAULT_DESIGN_SETTINGS,
  DEFAULT_HEADER_TEXT_STYLES,
  DEFAULT_LINE_SETTINGS,
  DEFAULT_TEXT_COLORS,
  DEFAULT_TEXT_SIZES,
  DesignSettings,
  KhmerFontFamily,
  LineSettings,
  loadSavedPosterState,
  MAX_CARDS_PER_ROW,
  OrgCardData,
  parseAndValidatePosterState,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  PosterState,
  SelectedTextTarget,
  STORAGE_KEY,
  TextAlignOption,
  TextColorSettings,
  TextSizes,
  THEME_PRESETS,
} from './types/orgChart';
import { Toolbar } from './components/Toolbar';
import { TextEditorBar } from './components/TextEditorBar';
import { PosterCanvas } from './components/PosterCanvas';
import { DesignSettingsPanel } from './components/DesignSettingsPanel';
import { TextColorPanel } from './components/TextColorPanel';
import { ConnectorLinePanel } from './components/ConnectorLinePanel';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { exportPosterToDocx, exportPosterToExcel } from './utils/officeExport';

export default function App() {
  const [posterState, setPosterState] = useState<PosterState>(() => loadSavedPosterState());
  const [scale, setScale] = useState<number>(0.65);
  const [autoFit, setAutoFit] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [isExportingWord, setIsExportingWord] = useState<boolean>(false);
  const [isExportingExcel, setIsExportingExcel] = useState<boolean>(false);
  const [designOpen, setDesignOpen] = useState<boolean>(false);
  const [textColorOpen, setTextColorOpen] = useState<boolean>(false);
  const [linePanelOpen, setLinePanelOpen] = useState<boolean>(false);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [selectedSegmentId, setSelectedSegmentId] = useState<string | null>(null);
  const [selectedTextTarget, setSelectedTextTarget] = useState<SelectedTextTarget>(null);
  const [resetModalOpen, setResetModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ text: string; tone: 'info' | 'error' } | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const posterRef = useRef<HTMLDivElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((text: string, tone: 'info' | 'error' = 'info') => {
    setToast({ text, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3400);
  }, []);

  // Auto-save full project state to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(posterState));
    } catch {
      showToast('ទំហំផ្ទុកក្នុងកម្មវិធីរុករកពេញ សូមប្រើរូបថតដែលមានទំហំតូចជាងនេះ', 'error');
    }
  }, [posterState, showToast]);

  // Compute auto-fit scale based on available viewport width
  const computeFitScale = useCallback(() => {
    const stageEl = stageRef.current;
    const viewportW = stageEl ? stageEl.clientWidth : window.innerWidth;
    const horizontalPadding = viewportW < 640 ? 16 : 48;
    const availableW = Math.max(240, viewportW - horizontalPadding);
    const nextScale = Math.min(1, Math.max(0.15, availableW / POSTER_WIDTH));
    return Number(nextScale.toFixed(4));
  }, []);

  useEffect(() => {
    if (!autoFit) return;

    const updateFit = () => {
      setScale(computeFitScale());
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    if (stageRef.current) {
      observer.observe(stageRef.current);
    }
    window.addEventListener('resize', updateFit);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateFit);
    };
  }, [autoFit, computeFitScale]);

  const handleFitToScreen = useCallback(() => {
    setAutoFit(true);
    setScale(computeFitScale());
  }, [computeFitScale]);

  const handleZoomIn = useCallback(() => {
    setAutoFit(false);
    setScale((prev) => {
      const step = prev < 0.4 ? 0.05 : 0.1;
      return Math.min(3.0, Number((prev + step).toFixed(2)));
    });
  }, []);

  const handleZoomOut = useCallback(() => {
    setAutoFit(false);
    setScale((prev) => {
      const step = prev <= 0.4 ? 0.05 : 0.1;
      return Math.max(0.15, Number((prev - step).toFixed(2)));
    });
  }, []);

  // Dynamic Rows & Cards Actions
  const handleAddRow = useCallback(() => {
    setPosterState((prev) => {
      const lastRow = prev.rows[prev.rows.length - 1];
      const targetCount = lastRow ? Math.min(4, Math.max(1, lastRow.cards.length)) : 4;
      const rowNum = prev.rows.length + 1;
      const newCards: OrgCardData[] = Array.from({ length: targetCount }, (_, idx) => ({
        id: createUid(`c${rowNum}-${idx}`),
        role: rowNum === 4 ? `ជំនួយការទី ${idx + 1}` : `ផ្នែកទី ${idx + 1}`,
        name: 'លោក/លោកស្រី .......',
        photo: null,
        zoom: 1,
        posX: 0,
        posY: 0,
        photoBg: null,
      }));
      return {
        ...prev,
        rows: [
          ...prev.rows,
          {
            id: createUid('row'),
            cards: newCards,
          },
        ],
      };
    });
    showToast('បានបន្ថែមជួរថ្មីរួចរាល់');
  }, [showToast]);

  const handleDeleteRow = useCallback(
    (rowId: string) => {
      setPosterState((prev) => {
        if (prev.rows.length <= 1) return prev;
        return {
          ...prev,
          rows: prev.rows.filter((r) => r.id !== rowId),
        };
      });
      showToast('បានលុបជួររួចរាល់');
    },
    [showToast]
  );

  const handleAddCardToRow = useCallback(
    (rowId: string) => {
      setPosterState((prev) => ({
        ...prev,
        rows: prev.rows.map((row) => {
          if (row.id !== rowId || row.cards.length >= MAX_CARDS_PER_ROW) {
            return row;
          }
          const inheritConnectBottom =
            row.cards.length > 0 && row.cards.every((c) => c.connectBottom === false) ? false : true;
          const newCard: OrgCardData = {
            id: createUid('card'),
            role: `តួនាទីទី ${row.cards.length + 1}`,
            name: 'លោក/លោកស្រី .......',
            photo: null,
            zoom: 1,
            posX: 0,
            posY: 0,
            photoBg: null,
            connectBottom: inheritConnectBottom,
          };
          return {
            ...row,
            cards: [...row.cards, newCard],
          };
        }),
      }));
    },
    []
  );

  const handleMoveCardLeft = useCallback((cardId: string) => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => {
        const idx = row.cards.findIndex((c) => c.id === cardId);
        if (idx <= 0) return row;
        const nextCards = [...row.cards];
        const temp = nextCards[idx - 1];
        nextCards[idx - 1] = nextCards[idx];
        nextCards[idx] = temp;
        return { ...row, cards: nextCards };
      }),
    }));
  }, []);

  const handleMoveCardRight = useCallback((cardId: string) => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => {
        const idx = row.cards.findIndex((c) => c.id === cardId);
        if (idx < 0 || idx >= row.cards.length - 1) return row;
        const nextCards = [...row.cards];
        const temp = nextCards[idx + 1];
        nextCards[idx + 1] = nextCards[idx];
        nextCards[idx] = temp;
        return { ...row, cards: nextCards };
      }),
    }));
  }, []);

  const handleDuplicateCard = useCallback((cardId: string) => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => {
        const idx = row.cards.findIndex((c) => c.id === cardId);
        if (idx < 0 || row.cards.length >= MAX_CARDS_PER_ROW) return row;
        const source = row.cards[idx];
        const copy: OrgCardData = {
          ...source,
          id: createUid('card'),
        };
        const nextCards = [...row.cards];
        nextCards.splice(idx + 1, 0, copy);
        return { ...row, cards: nextCards };
      }),
    }));
  }, []);

  const handleDeleteCard = useCallback((cardId: string) => {
    setPosterState((prev) => {
      const totalCards = prev.rows.reduce((sum, r) => sum + r.cards.length, 0);
      if (totalCards <= 1) return prev;
      const nextRows = prev.rows
        .map((row) => ({
          ...row,
          cards: row.cards.filter((c) => c.id !== cardId),
        }))
        .filter((row) => row.cards.length > 0);
      return {
        ...prev,
        rows: nextRows,
      };
    });
  }, []);

  // Font & Design Handlers
  const handleAdjustAllTextSize = useCallback((delta: number) => {
    setPosterState((prev) => ({
      ...prev,
      textSizes: {
        ...prev.textSizes,
        titleScale: clampTextScale(prev.textSizes.titleScale + delta),
        subtitleScale: clampTextScale(prev.textSizes.subtitleScale + delta),
        mottoScale: clampTextScale(prev.textSizes.mottoScale + delta),
        roleScale: clampTextScale(prev.textSizes.roleScale + delta),
        nameScale: clampTextScale(prev.textSizes.nameScale + delta),
      },
    }));
  }, []);

  const handleUpdateTextSize = useCallback((key: keyof TextSizes, nextScale: number) => {
    const clamped =
      key === 'logoScale' ? clampLogoScale(nextScale) : clampTextScale(nextScale);
    setPosterState((prev) => ({
      ...prev,
      textSizes: {
        ...prev.textSizes,
        [key]: clamped,
      },
    }));
  }, []);

  const handleResetTextSizes = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      textSizes: { ...DEFAULT_TEXT_SIZES },
      customFieldScales: {},
    }));
  }, []);

  const handleUpdateFieldScale = useCallback((fieldKey: string, nextScale: number) => {
    const clamped = clampTextScale(nextScale);
    setPosterState((prev) => {
      const nextCustom = { ...prev.customFieldScales };
      if (clamped === 1) {
        delete nextCustom[fieldKey];
      } else {
        nextCustom[fieldKey] = clamped;
      }
      return {
        ...prev,
        customFieldScales: nextCustom,
      };
    });
  }, []);

  const handleUpdateDesign = useCallback((patch: Partial<DesignSettings>) => {
    setPosterState((prev) => ({
      ...prev,
      design: {
        ...prev.design,
        ...patch,
        cardWidth:
          typeof patch.cardWidth === 'number'
            ? clampCardWidth(patch.cardWidth)
            : prev.design.cardWidth,
        rowGap:
          typeof patch.rowGap === 'number' ? clampRowGap(patch.rowGap) : prev.design.rowGap,
      },
    }));
  }, []);

  const handleResetStyles = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      design: { ...DEFAULT_DESIGN_SETTINGS },
      textSizes: { ...DEFAULT_TEXT_SIZES },
      customFieldScales: {},
    }));
    showToast('បានកំណត់រចនាត្រឡប់ទៅលំនាំដើមវិញ');
  }, [showToast]);

  const handleUpdateTextColors = useCallback((patch: Partial<TextColorSettings>) => {
    setPosterState((prev) => ({
      ...prev,
      textColors: {
        ...prev.textColors,
        ...patch,
      },
    }));
  }, []);

  const handleResetTextColors = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      textColors: { ...DEFAULT_TEXT_COLORS },
    }));
    showToast('បានកំណត់ពណ៌អក្សរតាម Theme ដើមវិញ');
  }, [showToast]);

  const handleClearCardColorOverrides = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => ({
        ...row,
        cards: row.cards.map((c) => ({
          ...c,
          roleColor: null,
          nameColor: null,
        })),
      })),
    }));
    showToast('បានសម្អាតពណ៌ដោយឡែកលើកាតទាំងអស់');
  }, [showToast]);

  // Connector Line Settings & Custom Draggable Lines
  const handleUpdateLineSettings = useCallback((patch: Partial<LineSettings>) => {
    setPosterState((prev) => ({
      ...prev,
      lineSettings: {
        ...prev.lineSettings,
        ...patch,
        thickness:
          typeof patch.thickness === 'number'
            ? clampLineThickness(patch.thickness)
            : prev.lineSettings.thickness,
      },
    }));
  }, []);

  const handleResetLineSettings = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      lineSettings: { ...DEFAULT_LINE_SETTINGS },
    }));
    showToast('បានកំណត់ខ្សែបន្ទាត់តភ្ជាប់ទៅលំនាំដើមវិញ');
  }, [showToast]);

  const handleAddCustomLine = useCallback(
    (orientation: CustomLineOrientation) => {
      const id = createUid('line');
      setPosterState((prev) => {
        const offset = (prev.customLines.length % 6) * 26;
        const newLine: CustomLineData =
          orientation === 'horizontal'
            ? {
                id,
                orientation: 'horizontal',
                x: 720 + offset,
                y: 590 + offset,
                length: 280,
              }
            : {
                id,
                orientation: 'vertical',
                x: 877 + offset,
                y: 440 + offset,
                length: 220,
              };
        return {
          ...prev,
          customLines: [...prev.customLines, newLine],
        };
      });
      setSelectedLineId(id);
      showToast(
        orientation === 'horizontal'
          ? 'បានបន្ថែមខ្សែបន្ទាត់ផ្តេក — អាចអូសប្តូរទីតាំង ឬពង្រីកប្រវែងបាន'
          : 'បានបន្ថែមខ្សែបន្ទាត់បញ្ឈរ — អាចអូសប្តូរទីតាំង ឬពង្រីកប្រវែងបាន'
      );
    },
    [showToast]
  );

  const handleUpdateCustomLine = useCallback((id: string, patch: Partial<CustomLineData>) => {
    setPosterState((prev) => ({
      ...prev,
      customLines: prev.customLines.map((line) =>
        line.id === id ? { ...line, ...patch } : line
      ),
    }));
  }, []);

  const handleDeleteCustomLine = useCallback((id: string) => {
    setPosterState((prev) => ({
      ...prev,
      customLines: prev.customLines.filter((line) => line.id !== id),
    }));
    setSelectedLineId((cur) => (cur === id ? null : cur));
  }, []);

  const handleClearCustomLines = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      customLines: [],
    }));
    setSelectedLineId(null);
    showToast('បានលុបខ្សែបន្ទាត់ផ្ទាល់ខ្លួនទាំងអស់');
  }, [showToast]);

  const handleToggleCardConnectBottom = useCallback((cardId: string, nextValue: boolean) => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => ({
        ...row,
        cards: row.cards.map((c) =>
          c.id === cardId ? { ...c, connectBottom: nextValue } : c
        ),
      })),
    }));
  }, []);

  const handleToggleRowConnectBottom = useCallback((rowId: string, nextValue: boolean) => {
    setPosterState((prev) => ({
      ...prev,
      rows: prev.rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              cards: row.cards.map((c) => ({ ...c, connectBottom: nextValue })),
            }
          : row
      ),
    }));
  }, []);

  const handleHideConnectorSegment = useCallback(
    (segmentId: string) => {
      setPosterState((prev) => ({
        ...prev,
        hiddenLineIds: prev.hiddenLineIds.includes(segmentId)
          ? prev.hiddenLineIds
          : [...prev.hiddenLineIds, segmentId],
      }));
      setSelectedSegmentId((cur) => (cur === segmentId ? null : cur));
      showToast('បានលុប/លាក់បន្ទាត់តភ្ជាប់នេះ — ចុច «បង្ហាញបន្ទាត់ទាំងអស់វិញ» ដើម្បីត្រឡប់វិញ');
    },
    [showToast]
  );

  const handleRestoreAllLines = useCallback(() => {
    setPosterState((prev) => ({
      ...prev,
      hiddenLineIds: [],
    }));
    setSelectedSegmentId(null);
    showToast('បានបង្ហាញបន្ទាត់តភ្ជាប់ទាំងអស់ឡើងវិញ');
  }, [showToast]);

  // Custom Floating Text Layer CRUD & Header Text Style Handlers
  const handleAddCustomText = useCallback(() => {
    const id = createUid('txt');
    setPosterState((prev) => {
      const idx = prev.customTexts.length % 6;
      const newText: CustomTextData = {
        id,
        text: 'វាយអក្សរទីនេះ...',
        x: 720 + idx * 24,
        y: 1120 - idx * 26,
        fontFamily: 'Battambang',
        fontSize: 30,
        color: '#3E2A0E',
        bold: false,
        italic: false,
        shadow: false,
        align: 'center',
      };
      return {
        ...prev,
        customTexts: [...prev.customTexts, newText],
      };
    });
    setSelectedLineId(null);
    setSelectedSegmentId(null);
    setSelectedTextTarget({ kind: 'custom', id });
    setDesignOpen(false);
    setTextColorOpen(false);
    setLinePanelOpen(false);
    showToast('បានបន្ថែមប្រអប់អក្សរថ្មី — អូសប្តូរទីតាំង ឬចុចពីរដងដើម្បីកែអក្សរ');
  }, [showToast]);

  const handleUpdateCustomText = useCallback((id: string, patch: Partial<CustomTextData>) => {
    setPosterState((prev) => ({
      ...prev,
      customTexts: prev.customTexts.map((item) =>
        item.id === id
          ? {
              ...item,
              ...patch,
              fontSize:
                typeof patch.fontSize === 'number'
                  ? clampCustomFontSize(patch.fontSize)
                  : item.fontSize,
            }
          : item
      ),
    }));
  }, []);

  const handleDeleteCustomText = useCallback((id: string) => {
    setPosterState((prev) => ({
      ...prev,
      customTexts: prev.customTexts.filter((item) => item.id !== id),
    }));
    setSelectedTextTarget((cur) => (cur?.kind === 'custom' && cur.id === id ? null : cur));
  }, []);

  const handleEditorStyleChange = useCallback(
    (patch: {
      fontFamily?: KhmerFontFamily;
      fontSize?: number;
      color?: string;
      bold?: boolean;
      italic?: boolean;
      shadow?: boolean;
      align?: TextAlignOption;
    }) => {
      if (!selectedTextTarget) return;
      if (selectedTextTarget.kind === 'custom') {
        handleUpdateCustomText(selectedTextTarget.id, patch);
        return;
      }

      const targetKey = selectedTextTarget.kind;
      setPosterState((prev) => {
        const currentHeaderStyle =
          prev.headerTextStyles?.[targetKey] ?? DEFAULT_HEADER_TEXT_STYLES[targetKey];
        const nextHeaderStyle = {
          ...currentHeaderStyle,
          ...(patch.fontFamily !== undefined ? { fontFamily: patch.fontFamily } : {}),
          ...(patch.fontSize !== undefined
            ? { fontSize: clampCustomFontSize(patch.fontSize) }
            : {}),
          ...(patch.bold !== undefined ? { bold: patch.bold } : {}),
          ...(patch.italic !== undefined ? { italic: patch.italic } : {}),
          ...(patch.shadow !== undefined ? { shadow: patch.shadow } : {}),
          ...(patch.align !== undefined ? { align: patch.align } : {}),
        };
        const nextTextColors =
          patch.color !== undefined
            ? targetKey === 'mainTitle'
              ? { ...prev.textColors, titleColor: patch.color }
              : { ...prev.textColors, subtitleMottoColor: patch.color }
            : prev.textColors;

        return {
          ...prev,
          textColors: nextTextColors,
          headerTextStyles: {
            ...prev.headerTextStyles,
            [targetKey]: nextHeaderStyle,
          },
        };
      });
    },
    [handleUpdateCustomText, selectedTextTarget]
  );

  // Allow Delete/Backspace key to remove a selected custom line, connector segment, or custom text box when not typing
  useEffect(() => {
    const hasCustomTextSelected = selectedTextTarget?.kind === 'custom';
    if (!selectedLineId && !selectedSegmentId && !hasCustomTextSelected) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Delete' && e.key !== 'Backspace') return;
      const activeEl = document.activeElement as HTMLElement | null;
      if (
        activeEl &&
        (activeEl.isContentEditable ||
          activeEl.tagName === 'INPUT' ||
          activeEl.tagName === 'TEXTAREA')
      ) {
        return;
      }
      e.preventDefault();
      if (selectedTextTarget?.kind === 'custom') {
        handleDeleteCustomText(selectedTextTarget.id);
      } else if (selectedLineId) {
        handleDeleteCustomLine(selectedLineId);
      } else if (selectedSegmentId) {
        handleHideConnectorSegment(selectedSegmentId);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    selectedLineId,
    selectedSegmentId,
    selectedTextTarget,
    handleDeleteCustomText,
    handleDeleteCustomLine,
    handleHideConnectorSegment,
  ]);

  // JSON Project Save & Load
  const handleSaveProjectJson = useCallback(() => {
    try {
      const payload = JSON.stringify(posterState, null, 2);
      const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const safeDate = new Date().toISOString().slice(0, 10);
      link.download = `5P-Org-Chart-${safeDate}.json`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast('បានរក្សាទុកឯកសារគម្រោង (.json) ដោយជោគជ័យ');
    } catch {
      showToast('មិនអាចរក្សាទុកឯកសារ .json បានទេ', 'error');
    }
  }, [posterState, showToast]);

  const handleImportProjectJson = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onerror = () => showToast('មិនអាចអានឯកសារ .json បានទេ', 'error');
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          const validated = parseAndValidatePosterState(parsed);
          setPosterState(validated);
          showToast('បានបើកឯកសារគម្រោង (.json) ដោយជោគជ័យ');
        } catch {
          showToast('ទម្រង់ឯកសារ .json មិនត្រឹមត្រូវទេ', 'error');
        }
      };
      reader.readAsText(file);
    },
    [showToast]
  );

  const handleConfirmReset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore clear error
    }
    setPosterState(createDefaultPosterState());
    setResetModalOpen(false);
    showToast('បានកំណត់ទិន្នន័យឡើងវិញទៅលំនាំដើមរួចរាល់');
  }, [showToast]);

  const handlePrint = useCallback(() => {
    setSelectedLineId(null);
    setSelectedSegmentId(null);
    setSelectedTextTarget(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    window.setTimeout(() => {
      window.print();
    }, 60);
  }, []);

  const handleExportPng = useCallback(async () => {
    const posterEl = posterRef.current;
    if (!posterEl || isExporting) return;

    setSelectedLineId(null);
    setSelectedSegmentId(null);
    setSelectedTextTarget(null);
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    setIsExporting(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const activeTheme =
        THEME_PRESETS[posterState.design.themeId] ?? THEME_PRESETS['classic-gold'];

      // Pre-bake object-fit: cover + zoom/pan + circle clipping into crisp 3x canvases
      const bakedCanvases = new Map<string, HTMLCanvasElement>();
      const coverImgs = posterEl.querySelectorAll<HTMLImageElement>('img[data-export-cover="true"]');
      coverImgs.forEach((img) => {
        const exportId = img.dataset.exportId;
        if (!exportId || !img.complete || img.naturalWidth <= 0 || img.naturalHeight <= 0) {
          return;
        }
        const parent = img.parentElement;
        const boxW = parent && parent.clientWidth > 0 ? parent.clientWidth : img.clientWidth;
        const boxH = parent && parent.clientHeight > 0 ? parent.clientHeight : img.clientHeight;
        if (boxW <= 0 || boxH <= 0) return;

        const dpr = 3;
        const baked = document.createElement('canvas');
        baked.width = Math.max(1, Math.round(boxW * dpr));
        baked.height = Math.max(1, Math.round(boxH * dpr));
        const ctx = baked.getContext('2d');
        if (!ctx) return;

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.save();
        ctx.scale(dpr, dpr);

        if (img.dataset.exportCircle === 'true') {
          ctx.beginPath();
          ctx.arc(boxW / 2, boxH / 2, Math.min(boxW, boxH) / 2, 0, Math.PI * 2);
          ctx.clip();
        }

        const zoom = Number(img.dataset.zoom || 1);
        const panX = Number(img.dataset.panX || 0);
        const panY = Number(img.dataset.panY || 0);
        const nw = img.naturalWidth;
        const nh = img.naturalHeight;
        const coverScale = Math.max(boxW / nw, boxH / nh);
        const drawnW = nw * coverScale;
        const drawnH = nh * coverScale;
        const drawX = (boxW - drawnW) / 2;
        const drawY = (boxH - drawnH) / 2;

        ctx.translate(boxW / 2 + (panX / 100) * boxW, boxH / 2 + (panY / 100) * boxH);
        ctx.scale(zoom, zoom);
        ctx.translate(-boxW / 2, -boxH / 2);
        ctx.drawImage(img, drawX, drawY, drawnW, drawnH);
        ctx.restore();

        baked.style.width = '100%';
        baked.style.height = '100%';
        baked.style.display = 'block';
        if (img.dataset.exportCircle === 'true') {
          baked.style.borderRadius = '50%';
        }
        bakedCanvases.set(exportId, baked);
      });

      const canvas = await html2canvas(posterEl, {
        scale: 2,
        width: POSTER_WIDTH,
        height: POSTER_HEIGHT,
        windowWidth: POSTER_WIDTH,
        windowHeight: POSTER_HEIGHT,
        x: 0,
        y: 0,
        scrollX: 0,
        scrollY: 0,
        backgroundColor: activeTheme.canvasBg,
        useCORS: true,
        allowTaint: false,
        logging: false,
        onclone: (clonedDoc) => {
          clonedDoc.documentElement.style.backgroundColor = activeTheme.canvasBg;
          clonedDoc.documentElement.style.color = '#1E293B';
          clonedDoc.body.style.backgroundColor = activeTheme.canvasBg;
          clonedDoc.body.style.color = '#1E293B';
          clonedDoc.body.style.margin = '0';
          clonedDoc.body.style.padding = '0';

          const fixStyle = clonedDoc.createElement('style');
          fixStyle.textContent =
            'body > div > img[width="1"][height="1"] { display: inline !important; vertical-align: baseline !important; }';
          clonedDoc.head.appendChild(fixStyle);

          // Khmer subscript fix on .card-role & .card-name for 2x html2canvas export
          clonedDoc.querySelectorAll<HTMLElement>('.card-role, .card-name').forEach((el) => {
            el.style.display = 'block';
            el.style.textAlign = 'center';
            el.style.paddingTop = '2px';
            el.style.paddingBottom = '8px';
            el.style.lineHeight = '1.3';
          });

          // Hide empty photo/name placeholders when enabled
          if (posterState.design.hideEmptyPlaceholders) {
            clonedDoc.querySelectorAll<HTMLElement>('.empty-placeholder-content').forEach((el) => {
              el.style.visibility = 'hidden';
            });
            clonedDoc.querySelectorAll<HTMLElement>('.empty-name-placeholder').forEach((el) => {
              el.style.visibility = 'hidden';
            });
          }

          // Swap cover <img> nodes with pre-baked aspect-accurate <canvas> nodes
          bakedCanvases.forEach((bakedCanvas, exportId) => {
            const clonedImg = clonedDoc.querySelector<HTMLImageElement>(
              `img[data-export-id="${exportId}"]`
            );
            if (clonedImg && clonedImg.parentNode) {
              clonedImg.parentNode.replaceChild(bakedCanvas, clonedImg);
            }
          });

          // Remove toolbar, settings drawer, and floating controls
          clonedDoc.querySelectorAll('.no-export, .no-print').forEach((node) => node.remove());

          const clonedStage = clonedDoc.querySelector<HTMLElement>('.print-stage');
          if (clonedStage) {
            clonedStage.style.padding = '0';
            clonedStage.style.margin = '0';
            clonedStage.style.display = 'block';
            clonedStage.style.minHeight = '0';
            clonedStage.style.width = `${POSTER_WIDTH}px`;
            clonedStage.style.height = `${POSTER_HEIGHT}px`;
            clonedStage.style.overflow = 'hidden';
          }

          const clonedWrapper = clonedDoc.querySelector<HTMLElement>('.poster-scale-wrapper');
          if (clonedWrapper) {
            clonedWrapper.style.width = `${POSTER_WIDTH}px`;
            clonedWrapper.style.height = `${POSTER_HEIGHT}px`;
            clonedWrapper.style.margin = '0';
            clonedWrapper.style.overflow = 'visible';
            clonedWrapper.style.transform = 'none';
          }

          const clonedScaleBox = clonedDoc.getElementById('scale-box');
          if (clonedScaleBox) {
            clonedScaleBox.style.transform = 'none';
          }

          const clonedPoster = clonedDoc.getElementById('poster-canvas');
          if (clonedPoster) {
            clonedPoster.style.transform = 'none';
            clonedPoster.style.boxShadow = 'none';
            clonedPoster.style.width = `${POSTER_WIDTH}px`;
            clonedPoster.style.height = `${POSTER_HEIGHT}px`;
          }
        },
      });

      const link = document.createElement('a');
      link.download = '5P-Svay-Por-Org-Chart-A4.png';
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      showToast('បានទាញយកផ្ទាំងរូបភាព PNG (3508×2480) ដោយជោគជ័យ');
    } catch (err) {
      console.error('PNG export error:', err);
      showToast('មានបញ្ហាក្នុងការទាញយក PNG សូមព្យាយាមម្តងទៀត', 'error');
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, posterState.design.hideEmptyPlaceholders, posterState.design.themeId, showToast]);

  const handleExportWord = useCallback(async () => {
    if (isExportingWord) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsExportingWord(true);
    try {
      await exportPosterToDocx(posterState);
      showToast('បានទាញយកឯកសារ Word (.docx) ដោយជោគជ័យ');
    } catch (err) {
      console.error('Word export error:', err);
      showToast(
        err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការទាញយក Word (.docx)',
        'error'
      );
    } finally {
      setIsExportingWord(false);
    }
  }, [isExportingWord, posterState, showToast]);

  const handleExportExcel = useCallback(async () => {
    if (isExportingExcel) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsExportingExcel(true);
    try {
      await exportPosterToExcel(posterState);
      showToast('បានទាញយកតារាង Excel (.xlsx) ដោយជោគជ័យ');
    } catch (err) {
      console.error('Excel export error:', err);
      showToast(
        err instanceof Error ? err.message : 'មានបញ្ហាក្នុងការទាញយក Excel (.xlsx)',
        'error'
      );
    } finally {
      setIsExportingExcel(false);
    }
  }, [isExportingExcel, posterState, showToast]);

  // Poster field updaters
  const handleUpdateMainTitle = useCallback((mainTitle: string) => {
    setPosterState((prev) => ({ ...prev, mainTitle }));
  }, []);

  const handleUpdateSubtitle = useCallback((subtitle: string) => {
    setPosterState((prev) => ({ ...prev, subtitle }));
  }, []);

  const handleUpdateMotto = useCallback((motto: string) => {
    setPosterState((prev) => ({ ...prev, motto }));
  }, []);

  const handleUpdateLogo = useCallback((customLogoUrl: string | null) => {
    setPosterState((prev) => ({ ...prev, customLogoUrl }));
  }, []);

  const updateCardById = useCallback(
    (cardId: string, updater: (card: OrgCardData) => OrgCardData) => {
      setPosterState((prev) => ({
        ...prev,
        rows: prev.rows.map((row) => ({
          ...row,
          cards: row.cards.map((c) => (c.id === cardId ? updater(c) : c)),
        })),
      }));
    },
    []
  );

  const handleUpdateRole = useCallback(
    (id: string, role: string) => {
      updateCardById(id, (c) => ({ ...c, role }));
    },
    [updateCardById]
  );

  const handleUpdateName = useCallback(
    (id: string, name: string) => {
      updateCardById(id, (c) => ({ ...c, name }));
    },
    [updateCardById]
  );

  const handleUpdateCardRoleColor = useCallback(
    (id: string, color: string | null) => {
      updateCardById(id, (c) => ({ ...c, roleColor: color }));
    },
    [updateCardById]
  );

  const handleUpdateCardNameColor = useCallback(
    (id: string, color: string | null) => {
      updateCardById(id, (c) => ({ ...c, nameColor: color }));
    },
    [updateCardById]
  );

  const handleUpdatePhoto = useCallback(
    (id: string, photo: string | null) => {
      updateCardById(id, (c) => ({ ...c, photo, zoom: 1, posX: 0, posY: 0 }));
    },
    [updateCardById]
  );

  const handleUpdatePhotoTransform = useCallback(
    (id: string, zoom: number, posX: number, posY: number) => {
      updateCardById(id, (c) => ({ ...c, zoom, posX, posY }));
    },
    [updateCardById]
  );

  const scaledWidth = Math.round(POSTER_WIDTH * scale);
  const scaledHeight = Math.round(POSTER_HEIGHT * scale);
  const activeTheme =
    THEME_PRESETS[posterState.design.themeId] ?? THEME_PRESETS['classic-gold'];
  const customCardColorCount = posterState.rows.reduce(
    (acc, row) =>
      acc +
      row.cards.filter((c) => Boolean(c.roleColor) || Boolean(c.nameColor)).length,
    0
  );

  // Resolve active TextEditorBar props for custom text box, mainTitle, or subtitle
  const isCompactLayout = posterState.rows.length >= 4;
  const activeCustomText =
    selectedTextTarget?.kind === 'custom'
      ? posterState.customTexts.find((item) => item.id === selectedTextTarget.id) ?? null
      : null;

  const editorBarProps = (() => {
    if (selectedTextTarget?.kind === 'custom' && activeCustomText) {
      return {
        visible: true,
        targetLabel: 'ប្រអប់អក្សរ',
        canDelete: true,
        fontFamily: activeCustomText.fontFamily,
        fontSize: activeCustomText.fontSize,
        color: activeCustomText.color,
        bold: activeCustomText.bold,
        italic: activeCustomText.italic,
        shadow: activeCustomText.shadow,
        align: activeCustomText.align,
        onDelete: () => handleDeleteCustomText(activeCustomText.id),
      };
    }
    if (selectedTextTarget?.kind === 'mainTitle') {
      const style =
        posterState.headerTextStyles?.mainTitle ?? DEFAULT_HEADER_TEXT_STYLES.mainTitle;
      const defaultSize =
        (isCompactLayout ? 31 : 38) *
        posterState.textSizes.titleScale *
        (posterState.customFieldScales['mainTitle'] ?? 1);
      return {
        visible: true,
        targetLabel: 'ចំណងជើងធំ',
        canDelete: false,
        fontFamily: style.fontFamily,
        fontSize: style.fontSize ?? Math.round(defaultSize),
        color: posterState.textColors?.titleColor ?? activeTheme.titleColor,
        bold: style.bold,
        italic: style.italic,
        shadow: style.shadow,
        align: style.align,
        onDelete: undefined,
      };
    }
    if (selectedTextTarget?.kind === 'subtitle') {
      const style =
        posterState.headerTextStyles?.subtitle ?? DEFAULT_HEADER_TEXT_STYLES.subtitle;
      const defaultSize =
        (isCompactLayout ? 20.5 : 25) *
        posterState.textSizes.subtitleScale *
        (posterState.customFieldScales['subtitle'] ?? 1);
      return {
        visible: true,
        targetLabel: 'ចំណងជើងរង',
        canDelete: false,
        fontFamily: style.fontFamily,
        fontSize: style.fontSize ?? Math.round(defaultSize),
        color: posterState.textColors?.subtitleMottoColor ?? activeTheme.subtitleColor,
        bold: style.bold,
        italic: style.italic,
        shadow: style.shadow,
        align: style.align,
        onDelete: undefined,
      };
    }
    return null;
  })();

  return (
    <div className="min-h-screen bg-[#1E293B] text-[#F8FAFC]">
      <Toolbar
        scale={scale}
        autoFit={autoFit}
        isExporting={isExporting}
        isExportingWord={isExportingWord}
        isExportingExcel={isExportingExcel}
        designOpen={designOpen}
        textColorOpen={textColorOpen}
        linePanelOpen={linePanelOpen}
        hiddenLineCount={posterState.hiddenLineIds.length}
        textSizes={posterState.textSizes}
        onFitToScreen={handleFitToScreen}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onAdjustAllTextSize={handleAdjustAllTextSize}
        onUpdateTextSize={handleUpdateTextSize}
        onResetTextSizes={handleResetTextSizes}
        onAddRow={handleAddRow}
        onAddCustomText={handleAddCustomText}
        onToggleDesign={() => {
          setDesignOpen((prev) => !prev);
          setTextColorOpen(false);
          setLinePanelOpen(false);
        }}
        onToggleTextColor={() => {
          setTextColorOpen((prev) => !prev);
          setDesignOpen(false);
          setLinePanelOpen(false);
        }}
        onToggleLinePanel={() => {
          setLinePanelOpen((prev) => !prev);
          setDesignOpen(false);
          setTextColorOpen(false);
        }}
        onRestoreAllLines={handleRestoreAllLines}
        onSaveProjectJson={handleSaveProjectJson}
        onImportProjectJson={handleImportProjectJson}
        onRequestReset={() => setResetModalOpen(true)}
        onPrint={handlePrint}
        onExportWord={handleExportWord}
        onExportExcel={handleExportExcel}
        onExportPng={handleExportPng}
      />

      {/* Contextual Text Editor Bar (Custom Text Boxes, Main Title & Subtitle) */}
      {editorBarProps && (
        <TextEditorBar
          visible={editorBarProps.visible}
          targetLabel={editorBarProps.targetLabel}
          canDelete={editorBarProps.canDelete}
          fontFamily={editorBarProps.fontFamily}
          fontSize={editorBarProps.fontSize}
          color={editorBarProps.color}
          bold={editorBarProps.bold}
          italic={editorBarProps.italic}
          shadow={editorBarProps.shadow}
          align={editorBarProps.align}
          onChangeStyle={handleEditorStyleChange}
          onDelete={editorBarProps.onDelete}
          onClose={() => setSelectedTextTarget(null)}
        />
      )}

      {/* Collapsible Connector Line Style & Custom Lines Panel */}
      <ConnectorLinePanel
        open={linePanelOpen}
        rows={posterState.rows}
        lineSettings={posterState.lineSettings}
        customLineCount={posterState.customLines.length}
        hiddenLineCount={posterState.hiddenLineIds.length}
        onClose={() => setLinePanelOpen(false)}
        onUpdateLineSettings={handleUpdateLineSettings}
        onResetLineSettings={handleResetLineSettings}
        onToggleCardConnectBottom={handleToggleCardConnectBottom}
        onToggleRowConnectBottom={handleToggleRowConnectBottom}
        onRestoreAllLines={handleRestoreAllLines}
        onAddCustomLine={handleAddCustomLine}
        onClearCustomLines={handleClearCustomLines}
      />

      {/* Collapsible Text Color Panel */}
      <TextColorPanel
        open={textColorOpen}
        textColors={posterState.textColors}
        theme={activeTheme}
        customCardColorCount={customCardColorCount}
        onClose={() => setTextColorOpen(false)}
        onUpdateTextColors={handleUpdateTextColors}
        onResetTextColors={handleResetTextColors}
        onClearCardColorOverrides={handleClearCardColorOverrides}
      />

      {/* Collapsible Custom Styling & Theme Panel */}
      <DesignSettingsPanel
        open={designOpen}
        design={posterState.design}
        textSizes={posterState.textSizes}
        textColors={posterState.textColors}
        onClose={() => setDesignOpen(false)}
        onUpdateDesign={handleUpdateDesign}
        onUpdateTextSize={handleUpdateTextSize}
        onUpdateTextColors={handleUpdateTextColors}
        onResetStyles={handleResetStyles}
      />

      {/* Poster Stage */}
      <main
        ref={stageRef}
        className="print-stage flex min-h-[calc(100vh-56px)] w-full flex-col items-center overflow-x-auto px-2 py-4 sm:px-6 sm:py-6"
      >
        <div
          id="scale-box"
          className="poster-scale-wrapper relative mx-auto shrink-0"
          style={{
            width: `${scaledWidth}px`,
            height: `${scaledHeight}px`,
          }}
        >
          <PosterCanvas
            state={posterState}
            scale={scale}
            posterRef={posterRef}
            selectedLineId={selectedLineId}
            selectedSegmentId={selectedSegmentId}
            selectedTextTarget={selectedTextTarget}
            onSelectLine={setSelectedLineId}
            onSelectSegment={setSelectedSegmentId}
            onSelectTextTarget={setSelectedTextTarget}
            onHideSegment={handleHideConnectorSegment}
            onUpdateCustomLine={handleUpdateCustomLine}
            onDeleteCustomLine={handleDeleteCustomLine}
            onUpdateCustomText={handleUpdateCustomText}
            onDeleteCustomText={handleDeleteCustomText}
            onToggleCardConnectBottom={handleToggleCardConnectBottom}
            onToggleRowConnectBottom={handleToggleRowConnectBottom}
            onUpdateMainTitle={handleUpdateMainTitle}
            onUpdateSubtitle={handleUpdateSubtitle}
            onUpdateMotto={handleUpdateMotto}
            onUpdateLogo={handleUpdateLogo}
            onUpdateRole={handleUpdateRole}
            onUpdateName={handleUpdateName}
            onUpdateCardRoleColor={handleUpdateCardRoleColor}
            onUpdateCardNameColor={handleUpdateCardNameColor}
            onUpdateFieldScale={handleUpdateFieldScale}
            onUpdatePhoto={handleUpdatePhoto}
            onUpdatePhotoTransform={handleUpdatePhotoTransform}
            onMoveCardLeft={handleMoveCardLeft}
            onMoveCardRight={handleMoveCardRight}
            onDuplicateCard={handleDuplicateCard}
            onDeleteCard={handleDeleteCard}
            onAddCardToRow={handleAddCardToRow}
            onDeleteRow={handleDeleteRow}
            onError={(msg) => showToast(msg, 'error')}
          />
        </div>
      </main>

      {/* Reset Confirmation Dialog */}
      <ResetConfirmModal
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onConfirm={handleConfirmReset}
      />

      {/* Subtle Toast Feedback */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg border px-4 py-2 text-xs font-bold shadow-xl ${
            toast.tone === 'error'
              ? 'border-[#FCA5A5]/40 bg-[#7F1D1D] text-[#FEE2E2]'
              : 'border-[#C59B27]/60 bg-[#0F172A] text-[#FEF3C7]'
          }`}
          style={{ fontFamily: "'Battambang', sans-serif" }}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
