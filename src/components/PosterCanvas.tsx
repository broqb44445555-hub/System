import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import {
  CustomLineData,
  CustomTextData,
  DEFAULT_HEADER_TEXT_STYLES,
  getKhmerFontCss,
  getTextShadowCss,
  MAX_CARDS_PER_ROW,
  PhotoRatio,
  POSTER_HEIGHT,
  POSTER_WIDTH,
  PosterState,
  SelectedTextTarget,
  THEME_PRESETS,
} from '../types/orgChart';
import { PosterFrame } from './PosterFrame';
import { LogoEmblem } from './LogoEmblem';
import { EditableText } from './EditableText';
import { OrgCard } from './OrgCard';
import { CardBox, ConnectorLines } from './ConnectorLines';
import { CustomLinesLayer } from './CustomLinesLayer';
import { CustomTextLayer } from './CustomTextLayer';

interface PosterCanvasProps {
  state: PosterState;
  scale: number;
  posterRef: React.RefObject<HTMLDivElement | null>;
  selectedLineId: string | null;
  selectedSegmentId: string | null;
  selectedTextTarget: SelectedTextTarget;
  onSelectLine: (id: string | null) => void;
  onSelectSegment: (id: string | null) => void;
  onSelectTextTarget: (target: SelectedTextTarget) => void;
  onHideSegment: (id: string) => void;
  onUpdateCustomLine: (id: string, patch: Partial<CustomLineData>) => void;
  onDeleteCustomLine: (id: string) => void;
  onUpdateCustomText: (id: string, patch: Partial<CustomTextData>) => void;
  onDeleteCustomText: (id: string) => void;
  onToggleCardConnectBottom: (cardId: string, nextValue: boolean) => void;
  onToggleRowConnectBottom: (rowId: string, nextValue: boolean) => void;
  onUpdateMainTitle: (val: string) => void;
  onUpdateSubtitle: (val: string) => void;
  onUpdateMotto: (val: string) => void;
  onUpdateLogo: (dataUrl: string | null) => void;
  onUpdateRole: (id: string, role: string) => void;
  onUpdateName: (id: string, name: string) => void;
  onUpdateCardRoleColor: (id: string, color: string | null) => void;
  onUpdateCardNameColor: (id: string, color: string | null) => void;
  onUpdateFieldScale: (fieldKey: string, nextScale: number) => void;
  onUpdatePhoto: (id: string, dataUrl: string | null) => void;
  onUpdatePhotoTransform: (id: string, zoom: number, posX: number, posY: number) => void;
  onMoveCardLeft: (cardId: string) => void;
  onMoveCardRight: (cardId: string) => void;
  onDuplicateCard: (cardId: string) => void;
  onDeleteCard: (cardId: string) => void;
  onAddCardToRow: (rowId: string) => void;
  onDeleteRow: (rowId: string) => void;
  onError?: (message: string) => void;
}

function getRatioMultiplier(ratio: PhotoRatio): number {
  if (ratio === '4:3') return 0.75;
  if (ratio === '1:1') return 1;
  return 1.5; // 4:6
}

function getRowColumnCenters(count: number, cardWidth: number): number[] {
  const center = 877;
  if (count <= 1) return [center];
  if (count === 2) return [477, 1277];
  if (count === 4) return [277, 677, 1077, 1477];

  const minEdgeMargin = 92;
  const maxSpan = POSTER_WIDTH - minEdgeMargin * 2 - cardWidth;
  const idealStep = Math.max(cardWidth + 32, Math.min(400, maxSpan / Math.max(1, count - 1)));
  const totalSpan = Math.min(maxSpan, idealStep * (count - 1));
  const startX = center - totalSpan / 2;
  const step = totalSpan / (count - 1);

  const centers: number[] = [];
  for (let i = 0; i < count; i++) {
    centers.push(Math.round(startX + i * step));
  }
  return centers;
}

export const PosterCanvas: React.FC<PosterCanvasProps> = ({
  state,
  scale,
  posterRef,
  selectedLineId,
  selectedSegmentId,
  selectedTextTarget,
  onSelectLine,
  onSelectSegment,
  onSelectTextTarget,
  onHideSegment,
  onUpdateCustomLine,
  onDeleteCustomLine,
  onUpdateCustomText,
  onDeleteCustomText,
  onToggleCardConnectBottom,
  onToggleRowConnectBottom,
  onUpdateMainTitle,
  onUpdateSubtitle,
  onUpdateMotto,
  onUpdateLogo,
  onUpdateRole,
  onUpdateName,
  onUpdateCardRoleColor,
  onUpdateCardNameColor,
  onUpdateFieldScale,
  onUpdatePhoto,
  onUpdatePhotoTransform,
  onMoveCardLeft,
  onMoveCardRight,
  onDuplicateCard,
  onDeleteCard,
  onAddCardToRow,
  onDeleteRow,
  onError,
}) => {
  const [activeControlCardId, setActiveControlCardId] = useState<string | null>(null);
  const [hoveredRowId, setHoveredRowId] = useState<string | null>(null);
  const [headerFocused, setHeaderFocused] = useState(false);
  const cardElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const [measuredBoxes, setMeasuredBoxes] = useState<Record<string, CardBox>>({});

  const theme = THEME_PRESETS[state.design.themeId] ?? THEME_PRESETS['classic-gold'];
  const resolvedTitleColor = state.textColors?.titleColor ?? theme.titleColor;
  const resolvedSubtitleColor = state.textColors?.subtitleMottoColor ?? theme.subtitleColor;
  const resolvedMottoColor = state.textColors?.subtitleMottoColor ?? theme.mottoColor;
  const resolvedGlobalRoleColor = state.textColors?.roleColor ?? theme.cardRoleColor;
  const resolvedGlobalNameColor = state.textColors?.nameColor ?? theme.cardNameColor;
  const rowCount = state.rows.length;
  const compact = rowCount >= 4;

  // Compute dynamic per-row widths & vertical positions ensuring ~120px clean bottom space
  const rowGeometry = useMemo(() => {
    const ratioMul = getRatioMultiplier(state.design.photoRatio);
    const headerChromeH = compact ? 53 : 65;
    const basePreferredW = compact ? Math.min(state.design.cardWidth, 126) : state.design.cardWidth;
    const headerTop = compact ? 38 : 46;
    const titleFontSize = compact ? 31 : 38;
    const subtitleFontSize = compact ? 20.5 : 25;
    const headerGap = compact ? 3 : 6;
    const firstRowTop = compact ? 148 : 192;
    const maxBottomAllowed = POSTER_HEIGHT - 130; // ~130px clean empty bottom space
    const availableH = maxBottomAllowed - firstRowTop;

    // Step 1: horizontal fit per row (auto-shrink slightly when a row has 5+ cards)
    const rawWidths = state.rows.map((row) => {
      const k = row.cards.length;
      if (k <= 4) return basePreferredW;
      const maxFitW = Math.floor((1540 - (k - 1) * 18) / k);
      return Math.max(96, Math.min(basePreferredW, maxFitW));
    });

    // Step 2: vertical fit across all rows so nothing crowds the ~120px bottom margin
    let gap = compact ? Math.min(state.design.rowGap, 24) : state.design.rowGap;
    const rawHeights = rawWidths.map((w) => Math.round(w * ratioMul + headerChromeH));
    let totalStackH =
      rawHeights.reduce((acc, h) => acc + h, 0) + Math.max(0, rowCount - 1) * gap;

    if (totalStackH > availableH && rowCount > 1) {
      gap = Math.max(12, Math.floor((availableH - rawHeights.reduce((a, b) => a + b, 0)) / (rowCount - 1)));
      gap = Math.min(state.design.rowGap, gap);
      totalStackH =
        rawHeights.reduce((acc, h) => acc + h, 0) + Math.max(0, rowCount - 1) * gap;
    }

    let vScale = 1;
    if (totalStackH > availableH) {
      const targetCardsH = Math.max(120, availableH - Math.max(0, rowCount - 1) * 12);
      const currentCardsH = rawHeights.reduce((a, b) => a + b, 0);
      vScale = Math.max(0.5, targetCardsH / currentCardsH);
      gap = 12;
    }

    const finalWidths = rawWidths.map((w) => Math.max(86, Math.round(w * vScale)));
    const finalEstHeights = finalWidths.map((w) => Math.round(w * ratioMul + headerChromeH));

    // Also factor in actual measured card heights if cards grew due to larger fonts
    const rowTops: number[] = [];
    let cursorY = firstRowTop;
    for (let i = 0; i < rowCount; i++) {
      rowTops.push(cursorY);
      let rowH = finalEstHeights[i];
      for (const c of state.rows[i].cards) {
        const measured = measuredBoxes[c.id];
        if (measured && measured.h > rowH) {
          rowH = Math.round(measured.h);
        }
      }
      cursorY += rowH + gap;
    }

    return {
      headerTop,
      titleFontSize,
      subtitleFontSize,
      headerGap,
      widths: finalWidths,
      estHeights: finalEstHeights,
      tops: rowTops,
    };
  }, [
    compact,
    measuredBoxes,
    rowCount,
    state.design.cardWidth,
    state.design.photoRatio,
    state.design.rowGap,
    state.rows,
  ]);

  const fallbackBoxes = useMemo(() => {
    const map: Record<string, CardBox> = {};
    state.rows.forEach((row, rIdx) => {
      const w = rowGeometry.widths[rIdx];
      const h = rowGeometry.estHeights[rIdx];
      const y = rowGeometry.tops[rIdx];
      const centers = getRowColumnCenters(row.cards.length, w);
      row.cards.forEach((card, cIdx) => {
        const cx = centers[cIdx];
        const x = cx - w / 2;
        map[card.id] = {
          x,
          y,
          w,
          h,
          cx,
          cy: y + h / 2,
          bottom: y + h,
          right: x + w,
        };
      });
    });
    return map;
  }, [rowGeometry, state.rows]);

  const measureCards = useCallback(() => {
    const posterEl = posterRef.current;
    if (!posterEl) return;
    const posterRect = posterEl.getBoundingClientRect();
    if (posterRect.width <= 0) return;

    const currentScale = posterRect.width / POSTER_WIDTH;
    const nextBoxes: Record<string, CardBox> = {};
    let count = 0;

    for (const row of state.rows) {
      for (const card of row.cards) {
        const el = cardElsRef.current[card.id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const x = (rect.left - posterRect.left) / currentScale;
        const y = (rect.top - posterRect.top) / currentScale;
        const w = rect.width / currentScale;
        const h = rect.height / currentScale;
        nextBoxes[card.id] = {
          x,
          y,
          w,
          h,
          cx: x + w / 2,
          cy: y + h / 2,
          bottom: y + h,
          right: x + w,
        };
        count++;
      }
    }

    if (count > 0) {
      setMeasuredBoxes((prev) => {
        const prevKeys = Object.keys(prev);
        const nextKeys = Object.keys(nextBoxes);
        if (prevKeys.length === nextKeys.length) {
          let changed = false;
          for (const k of nextKeys) {
            const a = prev[k];
            const b = nextBoxes[k];
            if (
              !a ||
              Math.abs(a.x - b.x) > 0.5 ||
              Math.abs(a.y - b.y) > 0.5 ||
              Math.abs(a.w - b.w) > 0.5 ||
              Math.abs(a.h - b.h) > 0.5
            ) {
              changed = true;
              break;
            }
          }
          if (!changed) return prev;
        }
        return nextBoxes;
      });
    }
  }, [posterRef, state.rows]);

  useLayoutEffect(() => {
    let active = true;
    measureCards();
    const raf = window.requestAnimationFrame(measureCards);
    const timer = window.setTimeout(measureCards, 220);
    const ro = new ResizeObserver(() => {
      if (active) measureCards();
    });
    for (const el of Object.values(cardElsRef.current)) {
      if (el) ro.observe(el);
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (active) measureCards();
      });
    }
    return () => {
      active = false;
      ro.disconnect();
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [
    measureCards,
    state.rows,
    state.textSizes,
    state.design,
    state.customFieldScales,
    scale,
  ]);

  const registerCardRef = useCallback(
    (id: string) => (el: HTMLDivElement | null) => {
      cardElsRef.current[id] = el;
    },
    []
  );

  // Merge measured boxes with fallback so freshly added cards render lines immediately
  const activeBoxes = useMemo(() => {
    const merged: Record<string, CardBox> = { ...fallbackBoxes };
    for (const [id, box] of Object.entries(measuredBoxes)) {
      if (merged[id]) {
        merged[id] = box;
      }
    }
    return merged;
  }, [fallbackBoxes, measuredBoxes]);

  const handleRoleFieldScaleChange = useCallback(
    (id: string, nextScale: number) => {
      onUpdateFieldScale(`role:${id}`, nextScale);
    },
    [onUpdateFieldScale]
  );

  const handleNameFieldScaleChange = useCallback(
    (id: string, nextScale: number) => {
      onUpdateFieldScale(`name:${id}`, nextScale);
    },
    [onUpdateFieldScale]
  );

  const titleFieldScale = state.customFieldScales['mainTitle'] ?? 1;
  const subtitleFieldScale = state.customFieldScales['subtitle'] ?? 1;
  const mottoFieldScale = state.customFieldScales['motto'] ?? 1;
  const totalCardCount = state.rows.reduce((sum, r) => sum + r.cards.length, 0);
  const invScale =
    scale < 0.8 ? Math.min(2.6, Number((0.8 / Math.max(0.22, scale)).toFixed(2))) : 1;

  return (
    <div
      id="poster-canvas"
      ref={posterRef}
      onClick={() => {
        setActiveControlCardId(null);
        onSelectLine(null);
        onSelectSegment(null);
        onSelectTextTarget(null);
      }}
      className={state.design.hideEmptyPlaceholders ? 'hide-empty-when-exporting' : ''}
      style={{
        position: 'relative',
        width: `${POSTER_WIDTH}px`,
        height: `${POSTER_HEIGHT}px`,
        backgroundColor: theme.canvasBg,
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45)',
      }}
    >
      {/* Classical Double Gold Frame (no center lotus graphic) */}
      <PosterFrame
        framePrimary={theme.framePrimary}
        frameHighlight={theme.frameHighlight}
        canvasBg={theme.canvasBg}
      />

      {/* Dynamic Orthogonal Tree Connector Lines (clickable to select & delete) */}
      <ConnectorLines
        rows={state.rows}
        boxes={activeBoxes}
        lineSettings={state.lineSettings}
        hiddenLineIds={state.hiddenLineIds}
        selectedSegmentId={selectedSegmentId}
        posterScale={scale}
        onSelectSegment={(id) => {
          onSelectSegment(id);
          if (id) {
            onSelectLine(null);
            onSelectTextTarget(null);
          }
        }}
        onHideSegment={onHideSegment}
      />

      {/* User-added Draggable / Resizable Custom Line Segments */}
      <CustomLinesLayer
        lines={state.customLines}
        lineSettings={state.lineSettings}
        posterScale={scale}
        selectedLineId={selectedLineId}
        onSelectLine={(id) => {
          onSelectLine(id);
          if (id) {
            onSelectSegment(null);
            onSelectTextTarget(null);
          }
        }}
        onUpdateLine={onUpdateCustomLine}
        onDeleteLine={onDeleteCustomLine}
      />

      {/* User-added Draggable / Editable Custom Floating Text Layer */}
      <CustomTextLayer
        items={state.customTexts ?? []}
        posterScale={scale}
        selectedId={selectedTextTarget?.kind === 'custom' ? selectedTextTarget.id : null}
        onSelect={(id) => {
          if (id) {
            onSelectLine(null);
            onSelectSegment(null);
            onSelectTextTarget({ kind: 'custom', id });
          } else {
            onSelectTextTarget(null);
          }
        }}
        onUpdate={onUpdateCustomText}
        onDelete={onDeleteCustomText}
      />

      {/* Top-Left Circular 5P / VSK Logo & Editable Khmer Motto */}
      <LogoEmblem
        customLogoUrl={state.customLogoUrl}
        motto={state.motto}
        mottoColor={resolvedMottoColor}
        compact={compact}
        mottoScale={state.textSizes.mottoScale}
        logoScale={state.textSizes.logoScale}
        mottoFieldScale={mottoFieldScale}
        posterScale={scale}
        onLogoChange={onUpdateLogo}
        onMottoChange={onUpdateMotto}
        onMottoFieldScaleChange={(next) => onUpdateFieldScale('motto', next)}
        onError={onError}
      />

      {/* Top-Center Stacked Header (Main Title + Subtitle + Hairline) */}
      {(() => {
        const titleStyle =
          state.headerTextStyles?.mainTitle ?? DEFAULT_HEADER_TEXT_STYLES.mainTitle;
        const subtitleStyle =
          state.headerTextStyles?.subtitle ?? DEFAULT_HEADER_TEXT_STYLES.subtitle;
        const computedTitleSize =
          titleStyle.fontSize !== null
            ? titleStyle.fontSize
            : Number(
                (rowGeometry.titleFontSize * state.textSizes.titleScale * titleFieldScale).toFixed(1)
              );
        const computedSubtitleSize =
          subtitleStyle.fontSize !== null
            ? subtitleStyle.fontSize
            : Number(
                (
                  rowGeometry.subtitleFontSize *
                  state.textSizes.subtitleScale *
                  subtitleFieldScale
                ).toFixed(1)
              );
        const isTitleSelected = selectedTextTarget?.kind === 'mainTitle';
        const isSubtitleSelected = selectedTextTarget?.kind === 'subtitle';

        return (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: '350px',
              right: '350px',
              top: `${rowGeometry.headerTop}px`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: `${rowGeometry.headerGap}px`,
              zIndex: headerFocused || isTitleSelected || isSubtitleSelected ? 45 : 10,
            }}
          >
            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelectLine(null);
                onSelectSegment(null);
                onSelectTextTarget({ kind: 'mainTitle' });
              }}
              style={{ width: '100%', position: 'relative' }}
            >
              <EditableText
                value={state.mainTitle}
                onChange={onUpdateMainTitle}
                singleLine
                ariaLabel="ចំណងជើងធំ"
                fieldScale={titleFieldScale}
                posterScale={scale}
                onFieldScaleChange={(next) => onUpdateFieldScale('mainTitle', next)}
                onFocusChange={(focused) => {
                  setHeaderFocused(focused);
                  if (focused) {
                    onSelectLine(null);
                    onSelectSegment(null);
                    onSelectTextTarget({ kind: 'mainTitle' });
                  }
                }}
                style={{
                  width: '100%',
                  fontFamily: getKhmerFontCss(titleStyle.fontFamily),
                  fontWeight: titleStyle.bold ? 700 : 400,
                  fontStyle: titleStyle.italic ? 'italic' : 'normal',
                  fontSize: `${computedTitleSize}px`,
                  color: resolvedTitleColor,
                  textAlign: titleStyle.align,
                  lineHeight: 1.48,
                  letterSpacing: 'normal',
                  padding: '2px 14px',
                  textShadow: getTextShadowCss(titleStyle.shadow, resolvedTitleColor),
                  whiteSpace: 'nowrap',
                }}
              />
              {isTitleSelected && (
                <div
                  className="no-export no-print"
                  style={{
                    position: 'absolute',
                    inset: '-2px',
                    borderRadius: '8px',
                    border: '1.5px dashed #C59B27',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>

            <div
              onClick={(e) => {
                e.stopPropagation();
                onSelectLine(null);
                onSelectSegment(null);
                onSelectTextTarget({ kind: 'subtitle' });
              }}
              style={{ width: '100%', position: 'relative' }}
            >
              <EditableText
                value={state.subtitle}
                onChange={onUpdateSubtitle}
                singleLine
                ariaLabel="ចំណងជើងរង"
                fieldScale={subtitleFieldScale}
                posterScale={scale}
                onFieldScaleChange={(next) => onUpdateFieldScale('subtitle', next)}
                onFocusChange={(focused) => {
                  setHeaderFocused(focused);
                  if (focused) {
                    onSelectLine(null);
                    onSelectSegment(null);
                    onSelectTextTarget({ kind: 'subtitle' });
                  }
                }}
                style={{
                  width: '100%',
                  fontFamily: getKhmerFontCss(subtitleStyle.fontFamily),
                  fontWeight: subtitleStyle.bold ? 700 : 400,
                  fontStyle: subtitleStyle.italic ? 'italic' : 'normal',
                  fontSize: `${computedSubtitleSize}px`,
                  color: resolvedSubtitleColor,
                  textAlign: subtitleStyle.align,
                  lineHeight: 1.42,
                  padding: '2px 14px',
                  textShadow: getTextShadowCss(subtitleStyle.shadow, resolvedSubtitleColor),
                  whiteSpace: 'nowrap',
                }}
              />
              {isSubtitleSelected && (
                <div
                  className="no-export no-print"
                  style={{
                    position: 'absolute',
                    inset: '-2px',
                    borderRadius: '8px',
                    border: '1.5px dashed #C59B27',
                    pointerEvents: 'none',
                  }}
                />
              )}
            </div>

        <div
          aria-hidden="true"
          style={{
            marginTop: compact ? '2px' : '4px',
            width: '440px',
            height: '2px',
            background: `linear-gradient(90deg, rgba(197,155,39,0) 0%, ${theme.framePrimary} 25%, ${theme.frameHighlight} 50%, ${theme.framePrimary} 75%, rgba(197,155,39,0) 100%)`,
          }}
        />
      </div>
        );
      })()}

      {/* Dynamic Rows & Cards + Subtle Per-Row Controls */}
      {state.rows.map((row, rIdx) => {
        const w = rowGeometry.widths[rIdx];
        const h = rowGeometry.estHeights[rIdx];
        const top = rowGeometry.tops[rIdx];
        const centers = getRowColumnCenters(row.cards.length, w);
        const canAddCard = row.cards.length < MAX_CARDS_PER_ROW;
        const canDeleteRow = state.rows.length > 1;
        const isRowHovered = hoveredRowId === row.id;

        return (
          <React.Fragment key={row.id}>
            {/* Subtle hover/tap zone across the row */}
            <div
              onMouseEnter={() => setHoveredRowId(row.id)}
              onMouseLeave={() => setHoveredRowId((cur) => (cur === row.id ? null : cur))}
              style={{
                position: 'absolute',
                left: '48px',
                right: '48px',
                top: `${top - 6}px`,
                height: `${h + 12}px`,
                pointerEvents: 'none',
                zIndex: 4,
              }}
            />

            {/* Positioned Cards for this Row */}
            {row.cards.map((card, cIdx) => {
              const cx = centers[cIdx];
              const roleFieldScale = state.customFieldScales[`role:${card.id}`] ?? 1;
              const nameFieldScale = state.customFieldScales[`name:${card.id}`] ?? 1;

              return (
                <div
                  key={card.id}
                  onMouseEnter={() => setHoveredRowId(row.id)}
                  onMouseLeave={() => setHoveredRowId((cur) => (cur === row.id ? null : cur))}
                  style={{
                    position: 'absolute',
                    left: `${cx - w / 2}px`,
                    top: `${top}px`,
                  }}
                >
                  <OrgCard
                    card={card}
                    width={w}
                    compact={compact || w < 135}
                    theme={theme}
                    photoRatio={state.design.photoRatio}
                    defaultPhotoBg={state.design.photoBg}
                    globalRoleColor={resolvedGlobalRoleColor}
                    globalNameColor={resolvedGlobalNameColor}
                    roleScale={state.textSizes.roleScale}
                    nameScale={state.textSizes.nameScale}
                    roleFieldScale={roleFieldScale}
                    nameFieldScale={nameFieldScale}
                    posterScale={scale}
                    canMoveLeft={cIdx > 0}
                    canMoveRight={cIdx < row.cards.length - 1}
                    canDuplicate={canAddCard}
                    canDelete={totalCardCount > 1}
                    showBottomLineToggle={rIdx < state.rows.length - 1}
                    isActiveControls={activeControlCardId === card.id}
                    onActivateControls={setActiveControlCardId}
                    onUpdateRole={onUpdateRole}
                    onUpdateName={onUpdateName}
                    onUpdateRoleColor={onUpdateCardRoleColor}
                    onUpdateNameColor={onUpdateCardNameColor}
                    onToggleConnectBottom={onToggleCardConnectBottom}
                    onRoleFieldScaleChange={handleRoleFieldScaleChange}
                    onNameFieldScaleChange={handleNameFieldScaleChange}
                    onUpdatePhoto={onUpdatePhoto}
                    onUpdatePhotoTransform={onUpdatePhotoTransform}
                    onMoveLeft={onMoveCardLeft}
                    onMoveRight={onMoveCardRight}
                    onDuplicate={onDuplicateCard}
                    onDelete={onDeleteCard}
                    onError={onError}
                    cardRef={registerCardRef(card.id)}
                  />
                </div>
              );
            })}

            {/* Row Action Strip (+ បន្ថែមប្រអប់, ភ្ជាប់ខ្សែចុះក្រោម & លុបជួរ) — subtle, hidden in PNG/Print */}
            <div
              className="no-export no-print"
              onMouseEnter={() => setHoveredRowId(row.id)}
              onMouseLeave={() => setHoveredRowId((cur) => (cur === row.id ? null : cur))}
              onClick={(e) => e.stopPropagation()}
              style={{
                position: 'absolute',
                right: '52px',
                top: `${top + Math.round(h / 2)}px`,
                transform: `translateY(-50%) scale(${invScale})`,
                transformOrigin: 'right center',
                zIndex: isRowHovered ? 35 : 12,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-end',
                gap: '4px',
                opacity: isRowHovered ? 1 : 0.42,
                transition: 'opacity 150ms ease',
                fontFamily: "'Battambang', sans-serif",
              }}
            >
              {rIdx < state.rows.length - 1 && (
                <label
                  title={`ភ្ជាប់ខ្សែចុះក្រោមសម្រាប់ជួរទី ${rIdx + 1}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: row.cards.every((c) => c.connectBottom !== false)
                      ? '#1E3A8A'
                      : '#0F172A',
                    color: row.cards.every((c) => c.connectBottom !== false)
                      ? '#FEF3C7'
                      : '#CBD5E1',
                    border: row.cards.every((c) => c.connectBottom !== false)
                      ? '1px solid #F3D175'
                      : '1px solid #475569',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={row.cards.every((c) => c.connectBottom !== false)}
                    onChange={(e) => onToggleRowConnectBottom(row.id, e.target.checked)}
                    style={{
                      width: '12px',
                      height: '12px',
                      accentColor: '#E5B842',
                      cursor: 'pointer',
                      margin: 0,
                    }}
                  />
                  <span>ភ្ជាប់ខ្សែចុះក្រោម</span>
                </label>
              )}
              {canAddCard && (
                <button
                  type="button"
                  onClick={() => onAddCardToRow(row.id)}
                  title={`បន្ថែមប្រអប់ទៅជួរទី ${rIdx + 1} (${row.cards.length}/${MAX_CARDS_PER_ROW})`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#0F172A',
                    color: '#F3D175',
                    border: '1px solid #C59B27',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <Plus size={12} />
                  <span>+ បន្ថែមប្រអប់</span>
                </button>
              )}
              {canDeleteRow && (
                <button
                  type="button"
                  onClick={() => onDeleteRow(row.id)}
                  title={`លុបជួរទី ${rIdx + 1}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 8px',
                    borderRadius: '6px',
                    backgroundColor: '#7F1D1D',
                    color: '#FEE2E2',
                    border: '1px solid #FCA5A5',
                    fontSize: '11px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                  }}
                >
                  <Trash2 size={11} />
                  <span>លុបជួរ</span>
                </button>
              )}
            </div>
          </React.Fragment>
        );
      })}
    </div>
  );
};
