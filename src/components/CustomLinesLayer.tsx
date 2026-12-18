import React, { useEffect, useRef } from 'react';
import { RotateCw, Trash2 } from 'lucide-react';
import {
  CustomLineData,
  LineSettings,
  POSTER_HEIGHT,
  POSTER_WIDTH,
} from '../types/orgChart';

interface CustomLinesLayerProps {
  lines: CustomLineData[];
  lineSettings: LineSettings;
  posterScale: number;
  selectedLineId: string | null;
  onSelectLine: (id: string | null) => void;
  onUpdateLine: (id: string, patch: Partial<CustomLineData>) => void;
  onDeleteLine: (id: string) => void;
}

type DragMode = 'move' | 'resize-start' | 'resize-end';

interface ActiveDragState {
  id: string;
  mode: DragMode;
  startClientX: number;
  startClientY: number;
  origin: CustomLineData;
}

const MIN_LEN = 24;
const MAX_LEN = 1600;
const MARGIN = 36;

export const CustomLinesLayer: React.FC<CustomLinesLayerProps> = ({
  lines,
  lineSettings,
  posterScale,
  selectedLineId,
  onSelectLine,
  onUpdateLine,
  onDeleteLine,
}) => {
  const dragRef = useRef<ActiveDragState | null>(null);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const safeScale = Math.max(0.15, posterScale);
      const dx = (e.clientX - drag.startClientX) / safeScale;
      const dy = (e.clientY - drag.startClientY) / safeScale;
      const { origin } = drag;

      if (drag.mode === 'move') {
        const maxX =
          origin.orientation === 'horizontal'
            ? POSTER_WIDTH - MARGIN - origin.length
            : POSTER_WIDTH - MARGIN;
        const maxY =
          origin.orientation === 'vertical'
            ? POSTER_HEIGHT - MARGIN - origin.length
            : POSTER_HEIGHT - MARGIN;
        const nextX = Math.round(Math.min(maxX, Math.max(MARGIN, origin.x + dx)));
        const nextY = Math.round(Math.min(maxY, Math.max(MARGIN, origin.y + dy)));
        onUpdateLine(drag.id, { x: nextX, y: nextY });
        return;
      }

      if (origin.orientation === 'horizontal') {
        if (drag.mode === 'resize-end') {
          const maxPossible = Math.min(MAX_LEN, POSTER_WIDTH - MARGIN - origin.x);
          const nextLength = Math.round(
            Math.min(maxPossible, Math.max(MIN_LEN, origin.length + dx))
          );
          onUpdateLine(drag.id, { length: nextLength });
        } else {
          const rightEdge = origin.x + origin.length;
          const clampedX = Math.round(
            Math.min(rightEdge - MIN_LEN, Math.max(MARGIN, origin.x + dx))
          );
          const nextLength = Math.min(MAX_LEN, rightEdge - clampedX);
          onUpdateLine(drag.id, { x: rightEdge - nextLength, length: nextLength });
        }
      } else {
        if (drag.mode === 'resize-end') {
          const maxPossible = Math.min(MAX_LEN, POSTER_HEIGHT - MARGIN - origin.y);
          const nextLength = Math.round(
            Math.min(maxPossible, Math.max(MIN_LEN, origin.length + dy))
          );
          onUpdateLine(drag.id, { length: nextLength });
        } else {
          const bottomEdge = origin.y + origin.length;
          const clampedY = Math.round(
            Math.min(bottomEdge - MIN_LEN, Math.max(MARGIN, origin.y + dy))
          );
          const nextLength = Math.min(MAX_LEN, bottomEdge - clampedY);
          onUpdateLine(drag.id, { y: bottomEdge - nextLength, length: nextLength });
        }
      }
    };

    const handlePointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [onUpdateLine, posterScale]);

  if (lines.length === 0) return null;

  const invScale =
    posterScale < 0.85 ? Math.min(2.6, Number((0.85 / Math.max(0.22, posterScale)).toFixed(2))) : 1;

  const startDrag = (
    e: React.PointerEvent,
    line: CustomLineData,
    mode: DragMode
  ) => {
    e.stopPropagation();
    e.preventDefault();
    onSelectLine(line.id);
    dragRef.current = {
      id: line.id,
      mode,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origin: { ...line },
    };
  };

  const handleFlipOrientation = (line: CustomLineData) => {
    const nextOrientation = line.orientation === 'horizontal' ? 'vertical' : 'horizontal';
    const cx = line.orientation === 'horizontal' ? line.x + line.length / 2 : line.x;
    const cy = line.orientation === 'vertical' ? line.y + line.length / 2 : line.y;

    if (nextOrientation === 'horizontal') {
      const nextLen = Math.min(line.length, POSTER_WIDTH - MARGIN * 2);
      const nextX = Math.round(
        Math.min(POSTER_WIDTH - MARGIN - nextLen, Math.max(MARGIN, cx - nextLen / 2))
      );
      const nextY = Math.round(Math.min(POSTER_HEIGHT - MARGIN, Math.max(MARGIN, cy)));
      onUpdateLine(line.id, { orientation: nextOrientation, x: nextX, y: nextY, length: nextLen });
    } else {
      const nextLen = Math.min(line.length, POSTER_HEIGHT - MARGIN * 2);
      const nextX = Math.round(Math.min(POSTER_WIDTH - MARGIN, Math.max(MARGIN, cx)));
      const nextY = Math.round(
        Math.min(POSTER_HEIGHT - MARGIN - nextLen, Math.max(MARGIN, cy - nextLen / 2))
      );
      onUpdateLine(line.id, { orientation: nextOrientation, x: nextX, y: nextY, length: nextLen });
    }
  };

  const hitThickness = 22;

  return (
    <>
      {lines.map((line) => {
        const isHorizontal = line.orientation === 'horizontal';
        const isSelected = selectedLineId === line.id;
        const thickness = lineSettings.thickness;
        const borderStyle = lineSettings.style === 'dashed' ? 'dashed' : 'solid';

        return (
          <div
            key={line.id}
            onClick={(e) => {
              e.stopPropagation();
              onSelectLine(line.id);
            }}
            onPointerDown={(e) => startDrag(e, line, 'move')}
            title="អូសដើម្បីរំកិលខ្សែបន្ទាត់"
            style={{
              position: 'absolute',
              left: isHorizontal ? `${line.x}px` : `${line.x - hitThickness / 2}px`,
              top: isHorizontal ? `${line.y - hitThickness / 2}px` : `${line.y}px`,
              width: isHorizontal ? `${line.length}px` : `${hitThickness}px`,
              height: isHorizontal ? `${hitThickness}px` : `${line.length}px`,
              zIndex: isSelected ? 40 : 6,
              cursor: 'move',
              touchAction: 'none',
              userSelect: 'none',
            }}
          >
            {/* Actual crisp line segment (preserved in PNG export & print) */}
            <div
              style={
                isHorizontal
                  ? {
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: `${Math.round((hitThickness - thickness) / 2)}px`,
                      height: 0,
                      borderTop: `${thickness}px ${borderStyle} ${lineSettings.color}`,
                    }
                  : {
                      position: 'absolute',
                      top: 0,
                      bottom: 0,
                      left: `${Math.round((hitThickness - thickness) / 2)}px`,
                      width: 0,
                      borderLeft: `${thickness}px ${borderStyle} ${lineSettings.color}`,
                    }
              }
            />

            {/* Subtle selection halo + endpoint resize handles + mini toolbar (hidden in export/print) */}
            {isSelected && (
              <>
                <div
                  className="no-export no-print"
                  style={{
                    position: 'absolute',
                    inset: isHorizontal ? '3px -3px' : '-3px 3px',
                    borderRadius: '6px',
                    border: '1.5px dashed #C59B27',
                    backgroundColor: 'rgba(197, 155, 39, 0.12)',
                    pointerEvents: 'none',
                  }}
                />

                {/* Start Endpoint Resize Handle */}
                <div
                  className="no-export no-print"
                  onPointerDown={(e) => startDrag(e, line, 'resize-start')}
                  title="អូសដើម្បីពង្រីក ឬបង្រួមប្រវែង"
                  style={{
                    position: 'absolute',
                    left: isHorizontal ? '-7px' : `${hitThickness / 2 - 7}px`,
                    top: isHorizontal ? `${hitThickness / 2 - 7}px` : '-7px',
                    width: '14px',
                    height: '14px',
                    borderRadius: '9999px',
                    backgroundColor: '#F3D175',
                    border: '2px solid #0F172A',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                    cursor: isHorizontal ? 'ew-resize' : 'ns-resize',
                    touchAction: 'none',
                  }}
                />

                {/* End Endpoint Resize Handle */}
                <div
                  className="no-export no-print"
                  onPointerDown={(e) => startDrag(e, line, 'resize-end')}
                  title="អូសដើម្បីពង្រីក ឬបង្រួមប្រវែង"
                  style={{
                    position: 'absolute',
                    left: isHorizontal ? `${line.length - 7}px` : `${hitThickness / 2 - 7}px`,
                    top: isHorizontal ? `${hitThickness / 2 - 7}px` : `${line.length - 7}px`,
                    width: '14px',
                    height: '14px',
                    borderRadius: '9999px',
                    backgroundColor: '#F3D175',
                    border: '2px solid #0F172A',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.35)',
                    cursor: isHorizontal ? 'ew-resize' : 'ns-resize',
                    touchAction: 'none',
                  }}
                />

                {/* Floating Mini Controls (Flip + Length + Delete) */}
                <div
                  className="no-export no-print"
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    position: 'absolute',
                    left: isHorizontal ? '50%' : 'calc(100% + 8px)',
                    top: isHorizontal ? 'auto' : '50%',
                    bottom: isHorizontal ? 'calc(100% + 6px)' : 'auto',
                    transform: isHorizontal
                      ? `translateX(-50%) scale(${invScale})`
                      : `translateY(-50%) scale(${invScale})`,
                    transformOrigin: isHorizontal ? 'bottom center' : 'left center',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '3px 6px',
                    borderRadius: '7px',
                    backgroundColor: '#0F172A',
                    border: '1.5px solid #C59B27',
                    boxShadow: '0 6px 16px rgba(0, 0, 0, 0.38)',
                    whiteSpace: 'nowrap',
                    fontFamily: "'Battambang', sans-serif",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleFlipOrientation(line)}
                    title={isHorizontal ? 'បង្វិលជាបន្ទាត់ឈរ' : 'បង្វិលជាបន្ទាត់ដេក'}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      height: '22px',
                      padding: '0 6px',
                      borderRadius: '4px',
                      backgroundColor: '#1E293B',
                      color: '#F3D175',
                      border: '1px solid rgba(197, 155, 39, 0.45)',
                      fontSize: '10px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <RotateCw size={11} />
                    <span>{isHorizontal ? 'ឈរ' : 'ដេក'}</span>
                  </button>

                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      color: '#CBD5E1',
                      fontVariantNumeric: 'tabular-nums',
                      padding: '0 2px',
                    }}
                  >
                    {line.length}px
                  </span>

                  <button
                    type="button"
                    onClick={() => onDeleteLine(line.id)}
                    title="លុបខ្សែបន្ទាត់នេះ"
                    aria-label="លុបខ្សែបន្ទាត់"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px',
                      height: '22px',
                      padding: '0 6px',
                      borderRadius: '4px',
                      backgroundColor: '#7F1D1D',
                      color: '#FEE2E2',
                      border: '1px solid rgba(252, 165, 165, 0.5)',
                      fontSize: '10px',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    <Trash2 size={11} />
                    <span>លុប</span>
                  </button>
                </div>
              </>
            )}
          </div>
        );
      })}
    </>
  );
};
