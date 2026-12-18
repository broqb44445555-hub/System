import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  DEFAULT_LINE_SETTINGS,
  LineSettings,
  OrgCardData,
  OrgRowData,
  POSTER_HEIGHT,
  POSTER_WIDTH,
} from '../types/orgChart';

export interface CardBox {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  bottom: number;
  right: number;
}

interface LineSegment {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface ConnectorLinesProps {
  rows: OrgRowData[];
  boxes: Record<string, CardBox>;
  lineSettings?: LineSettings;
  hiddenLineIds?: string[];
  selectedSegmentId?: string | null;
  posterScale?: number;
  onSelectSegment?: (id: string | null) => void;
  onHideSegment?: (id: string) => void;
}

interface CardWithBox {
  card: OrgCardData;
  box: CardBox;
}

/**
 * Dynamically calculates and draws crisp orthogonal tree connector lines
 * in exact 1754x1240 coordinate space:
 * - Default ('center-spine'): President drops one continuous central vertical line straight down
 *   through the middle gap to the horizontal distribution bar above Row 3. Row 2 (VPs) connect
 *   ONLY from the top by default (connectBottom: false), so the space below VP1 & VP2 stays clean
 *   unless the user explicitly toggles "ភ្ជាប់ខ្សែចុះក្រោម" on a VP card.
 * - Supports clicking any individual connector line segment to highlight and hide/delete it.
 */
export const ConnectorLines: React.FC<ConnectorLinesProps> = ({
  rows,
  boxes,
  lineSettings = DEFAULT_LINE_SETTINGS,
  hiddenLineIds = [],
  selectedSegmentId = null,
  posterScale = 1,
  onSelectSegment,
  onHideSegment,
}) => {
  if (rows.length < 2) {
    return null;
  }

  const hiddenSet = new Set(hiddenLineIds);
  const allSegments: LineSegment[] = [];

  const pushLine = (id: string, x1: number, y1: number, x2: number, y2: number) => {
    const rx1 = Math.round(x1);
    const ry1 = Math.round(y1);
    const rx2 = Math.round(x2);
    const ry2 = Math.round(y2);
    if (rx1 === rx2 && ry1 === ry2) return;
    allSegments.push({ id, x1: rx1, y1: ry1, x2: rx2, y2: ry2 });
  };

  const getRowItems = (rowIdx: number): CardWithBox[] => {
    const row = rows[rowIdx];
    if (!row) return [];
    const list: CardWithBox[] = [];
    for (const card of row.cards) {
      const box = boxes[card.id];
      if (box) list.push({ card, box });
    }
    return list;
  };

  const drawStandardBus = (rowIdx: number, parents: CardWithBox[], children: CardWithBox[]) => {
    const parentBottomMax = Math.max(...parents.map((p) => p.box.bottom));
    const childTopMin = Math.min(...children.map((c) => c.box.y));
    const busY = parentBottomMax + (childTopMin - parentBottomMax) / 2;

    const activeParents = parents.filter((p) => p.card.connectBottom !== false);

    for (const p of activeParents) {
      pushLine(`drop-from-${p.card.id}-r${rowIdx}`, p.box.cx, p.box.bottom - 2, p.box.cx, busY);
    }

    const allCenters = [
      ...activeParents.map((p) => p.box.cx),
      ...children.map((c) => c.box.cx),
    ];
    if (allCenters.length > 0) {
      const minX = Math.min(...allCenters);
      const maxX = Math.max(...allCenters);
      if (maxX > minX) {
        pushLine(`bar-r${rowIdx}-r${rowIdx + 1}-h`, minX, busY, maxX, busY);
      }
    }

    for (const c of children) {
      pushLine(`drop-to-${c.card.id}`, c.box.cx, busY, c.box.cx, c.box.y + 2);
    }
  };

  const row0 = getRowItems(0);
  const row1 = getRowItems(1);
  const row2 = getRowItems(2);

  const hasThreeTierHierarchy =
    rows.length >= 3 && row0.length === 1 && row1.length >= 2 && row2.length >= 1;

  const spineX = row0.length === 1 ? row0[0].box.cx : POSTER_WIDTH / 2;
  const spineHitsRow1Card = row1.some(({ box }) => spineX > box.x - 4 && spineX < box.right + 4);

  let startPairIndex = 0;

  if (lineSettings.mode === 'center-spine' && hasThreeTierHierarchy && !spineHitsRow1Card) {
    const president = row0[0];
    const presConnectsDown = president.card.connectBottom !== false;
    const row1TopMin = Math.min(...row1.map((i) => i.box.y));
    const row1BottomMax = Math.max(...row1.map((i) => i.box.bottom));
    const row2TopMin = Math.min(...row2.map((i) => i.box.y));

    const bus01Y = president.box.bottom + (row1TopMin - president.box.bottom) / 2;
    const bus12Y = row1BottomMax + (row2TopMin - row1BottomMax) / 2;

    // 1. Continuous central vertical spine from President bottom straight down to Row 3 bar
    if (presConnectsDown) {
      pushLine(
        `spine-${president.card.id}-r2`,
        president.box.cx,
        president.box.bottom - 2,
        president.box.cx,
        bus12Y
      );
    }

    // 2. Top horizontal branch from President's spine into top-center of Row 2 (VP1 & VP2)
    const topCenters = [
      ...(presConnectsDown ? [president.box.cx] : []),
      ...row1.map((i) => i.box.cx),
    ];
    if (topCenters.length > 0) {
      const topMinX = Math.min(...topCenters);
      const topMaxX = Math.max(...topCenters);
      if (topMaxX > topMinX) {
        pushLine('branch-r0-r1-h', topMinX, bus01Y, topMaxX, bus01Y);
      }
    }
    for (const vp of row1) {
      pushLine(`drop-to-${vp.card.id}`, vp.box.cx, bus01Y, vp.box.cx, vp.box.y + 2);
    }

    // 3. Row 2 bottom drops — ONLY for Row 2 cards where connectBottom === true (false by default for VPs!)
    const connectedVps = row1.filter((vp) => vp.card.connectBottom === true);
    for (const vp of connectedVps) {
      pushLine(
        `drop-from-${vp.card.id}-r1`,
        vp.box.cx,
        vp.box.bottom - 2,
        vp.box.cx,
        bus12Y
      );
    }

    // 4. Row 3 horizontal distribution bar & vertical drops into each Row 3 card top-center
    const bottomCenters = [
      ...(presConnectsDown ? [president.box.cx] : []),
      ...connectedVps.map((vp) => vp.box.cx),
      ...row2.map((d) => d.box.cx),
    ];
    if (bottomCenters.length > 0) {
      const botMinX = Math.min(...bottomCenters);
      const botMaxX = Math.max(...bottomCenters);
      if (botMaxX > botMinX) {
        pushLine('bar-r1-r2-h', botMinX, bus12Y, botMaxX, bus12Y);
      }
    }
    for (const dept of row2) {
      pushLine(`drop-to-${dept.card.id}`, dept.box.cx, bus12Y, dept.box.cx, dept.box.y + 2);
    }

    startPairIndex = 2;
  } else if (lineSettings.mode === 'cross-line' && hasThreeTierHierarchy && !spineHitsRow1Card) {
    const president = row0[0];
    const presConnectsDown = president.card.connectBottom !== false;
    const row1BottomMax = Math.max(...row1.map((i) => i.box.bottom));
    const row2TopMin = Math.min(...row2.map((i) => i.box.y));
    const bus12Y = row1BottomMax + (row2TopMin - row1BottomMax) / 2;

    // 1. Central vertical spine from President bottom straight down to Row 3 horizontal bar
    if (presConnectsDown) {
      pushLine(
        `spine-${president.card.id}-r2`,
        president.box.cx,
        president.box.bottom - 2,
        president.box.cx,
        bus12Y
      );
    }

    // 2. Horizontal crossbar connecting inner sides of Row 2 cards across the central spine
    const sortedRow1 = [...row1].sort((a, b) => a.box.cx - b.box.cx);
    const crossY =
      sortedRow1.reduce((acc, i) => acc + i.box.cy, 0) / Math.max(1, sortedRow1.length);

    for (let idx = 0; idx < sortedRow1.length - 1; idx++) {
      const leftBox = sortedRow1[idx].box;
      const rightBox = sortedRow1[idx + 1].box;
      pushLine(
        `cross-r1-${idx}`,
        leftBox.right - 2,
        crossY,
        rightBox.x + 2,
        crossY
      );
    }

    // Optional bottom drops if user enabled connectBottom on any VP card
    const connectedVps = row1.filter((vp) => vp.card.connectBottom === true);
    for (const vp of connectedVps) {
      pushLine(
        `drop-from-${vp.card.id}-r1`,
        vp.box.cx,
        vp.box.bottom - 2,
        vp.box.cx,
        bus12Y
      );
    }

    // 3. Row 3 horizontal distribution bar & vertical drops into each Row 3 card top
    const bottomCenters = [
      ...(presConnectsDown ? [president.box.cx] : []),
      ...connectedVps.map((vp) => vp.box.cx),
      ...row2.map((d) => d.box.cx),
    ];
    if (bottomCenters.length > 0) {
      const botMinX = Math.min(...bottomCenters);
      const botMaxX = Math.max(...bottomCenters);
      if (botMaxX > botMinX) {
        pushLine('bar-r1-r2-h', botMinX, bus12Y, botMaxX, bus12Y);
      }
    }
    for (const dept of row2) {
      pushLine(`drop-to-${dept.card.id}`, dept.box.cx, bus12Y, dept.box.cx, dept.box.y + 2);
    }

    startPairIndex = 2;
  }

  // Standard top-down orthogonal tree for remaining consecutive row pairs
  for (let i = startPairIndex; i < rows.length - 1; i++) {
    const parents = getRowItems(i);
    const children = getRowItems(i + 1);
    if (parents.length === 0 || children.length === 0) {
      continue;
    }
    drawStandardBus(i, parents, children);
  }

  const visibleSegments = allSegments.filter((seg) => !hiddenSet.has(seg.id));
  const selectedSegment = selectedSegmentId
    ? visibleSegments.find((seg) => seg.id === selectedSegmentId) ?? null
    : null;

  const dashArray =
    lineSettings.style === 'dashed'
      ? `${Math.max(6, lineSettings.thickness * 3)} ${Math.max(4, lineSettings.thickness * 2)}`
      : undefined;

  const invScale =
    posterScale < 0.85 ? Math.min(2.6, Number((0.85 / Math.max(0.22, posterScale)).toFixed(2))) : 1;

  return (
    <>
      <svg
        width={POSTER_WIDTH}
        height={POSTER_HEIGHT}
        viewBox={`0 0 ${POSTER_WIDTH} ${POSTER_HEIGHT}`}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 2,
        }}
        aria-label="ខ្សែបន្ទាត់តភ្ជាប់"
      >
        {visibleSegments.map((seg) => {
          const isSelected = selectedSegment?.id === seg.id;
          return (
            <g key={seg.id}>
              {/* Highlight glow when selected (hidden during PNG export & print) */}
              {isSelected && (
                <line
                  className="no-export no-print"
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="#F59E0B"
                  strokeWidth={lineSettings.thickness + 6}
                  strokeOpacity={0.45}
                  strokeLinecap="round"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {/* Crisp rendered connector line */}
              <line
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                stroke={isSelected ? '#D97706' : lineSettings.color}
                strokeWidth={lineSettings.thickness}
                strokeDasharray={dashArray}
                strokeLinecap={lineSettings.style === 'dashed' ? 'butt' : 'square'}
                shapeRendering="crispEdges"
                style={{ pointerEvents: 'none' }}
              />

              {/* Generous invisible hit stroke for easy click-to-select & delete */}
              {onSelectSegment && (
                <line
                  className="no-export no-print"
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  stroke="transparent"
                  strokeWidth={Math.max(16, lineSettings.thickness + 12)}
                  style={{ pointerEvents: 'stroke', cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectSegment(isSelected ? null : seg.id);
                  }}
                >
                  <title>ចុចដើម្បីជ្រើសរើស ឬលុបបន្ទាត់នេះ</title>
                </line>
              )}
            </g>
          );
        })}
      </svg>

      {/* Floating Delete Bar for the Selected Connector Line Segment (hidden in PNG & Print) */}
      {selectedSegment && onHideSegment && (
        <div
          className="no-export no-print"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            left: `${Math.round((selectedSegment.x1 + selectedSegment.x2) / 2)}px`,
            top: `${Math.round((selectedSegment.y1 + selectedSegment.y2) / 2)}px`,
            transform: `translate(-50%, calc(-100% - 10px)) scale(${invScale})`,
            transformOrigin: 'bottom center',
            zIndex: 58,
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 8px',
            borderRadius: '8px',
            backgroundColor: '#0F172A',
            border: '1.5px solid #F3D175',
            boxShadow: '0 8px 20px rgba(0, 0, 0, 0.42)',
            whiteSpace: 'nowrap',
            fontFamily: "'Battambang', sans-serif",
          }}
        >
          <button
            type="button"
            onClick={() => onHideSegment(selectedSegment.id)}
            title="លុប/លាក់បន្ទាត់តភ្ជាប់នេះ"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 8px',
              borderRadius: '5px',
              backgroundColor: '#991B1B',
              color: '#FEE2E2',
              border: '1px solid #FCA5A5',
              fontSize: '11px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Trash2 size={12} />
            <span>លុបបន្ទាត់នេះ</span>
          </button>
        </div>
      )}
    </>
  );
};
