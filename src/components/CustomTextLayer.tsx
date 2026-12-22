import React, { useEffect, useRef, useState } from 'react';
import { Move, Pencil, Trash2 } from 'lucide-react';
import {
  CustomTextData,
  getKhmerFontCss,
  getTextShadowCss,
  POSTER_HEIGHT,
  POSTER_WIDTH,
} from '../types/orgChart';

interface CustomTextLayerProps {
  items: CustomTextData[];
  posterScale: number;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<CustomTextData>) => void;
  onDelete: (id: string) => void;
}

interface ActiveDragState {
  id: string;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  moved: boolean;
  wasSelected: boolean;
  fromHandle: boolean;
}

const MARGIN = 24;

interface CustomTextItemProps {
  item: CustomTextData;
  isSelected: boolean;
  isEditing: boolean;
  invScale: number;
  onPointerDownBody: (e: React.PointerEvent, item: CustomTextData) => void;
  onPointerDownHandle: (e: React.PointerEvent, item: CustomTextData) => void;
  onDoubleClick: (item: CustomTextData) => void;
  onEnterEdit: (id: string) => void;
  onExitEdit: (id: string, nextText: string) => void;
  onChangeText: (id: string, nextText: string) => void;
  onDelete: (id: string) => void;
}

const CustomTextItem: React.FC<CustomTextItemProps> = ({
  item,
  isSelected,
  isEditing,
  invScale,
  onPointerDownBody,
  onPointerDownHandle,
  onDoubleClick,
  onEnterEdit,
  onExitEdit,
  onChangeText,
  onDelete,
}) => {
  const editorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (!isEditing && el.innerText !== item.text) {
      el.innerText = item.text;
    }
  }, [isEditing, item.text]);

  useEffect(() => {
    if (isEditing && editorRef.current) {
      const el = editorRef.current;
      el.focus();
      try {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      } catch {
        // Ignore selection edge cases
      }
    }
  }, [isEditing]);

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const plain = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, plain);
  };

  const fontCss = getKhmerFontCss(item.fontFamily);
  const shadowCss = getTextShadowCss(item.shadow, item.color);

  return (
    <div
      data-custom-text-id={item.id}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => {
        if (!isEditing) {
          onPointerDownBody(e, item);
        } else {
          e.stopPropagation();
        }
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick(item);
      }}
      title={isEditing ? undefined : 'អូសដើម្បីប្តូរទីតាំង ឬចុចពីរដងដើម្បីកែអក្សរ'}
      style={{
        position: 'absolute',
        left: `${item.x}px`,
        top: `${item.y}px`,
        zIndex: isSelected ? 48 : 18,
        cursor: isEditing ? 'text' : 'move',
        touchAction: isEditing ? 'auto' : 'none',
        userSelect: isEditing ? 'text' : 'none',
        minWidth: '84px',
        maxWidth: `${POSTER_WIDTH - 100}px`,
      }}
    >
      {/* Crisp styled Khmer text element (captured by html2canvas & print) */}
      <div
        ref={editorRef}
        contentEditable={isEditing}
        suppressContentEditableWarning
        spellCheck={false}
        role={isEditing ? 'textbox' : undefined}
        aria-label="ប្រអប់អក្សរផ្ទាល់ខ្លួន"
        className="custom-floating-text"
        onInput={() => {
          if (editorRef.current) {
            onChangeText(item.id, editorRef.current.innerText);
          }
        }}
        onBlur={() => {
          if (editorRef.current) {
            const cleaned = editorRef.current.innerText;
            onExitEdit(item.id, cleaned.trim().length > 0 ? cleaned : 'វាយអក្សរទីនេះ...');
          }
        }}
        onPaste={handlePaste}
        style={{
          fontFamily: fontCss,
          fontSize: `${item.fontSize}px`,
          color: item.color,
          fontWeight: item.bold ? 700 : 400,
          fontStyle: item.italic ? 'italic' : 'normal',
          textShadow: shadowCss,
          textAlign: item.align,
          lineHeight: 1.45,
          padding: '6px 14px 9px 14px',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          outline: 'none',
          backgroundColor: 'transparent',
        }}
      >
        {item.text}
      </div>

      {/* Selection halo & quick controls (hidden during PNG export & Print) */}
      {isSelected && (
        <>
          <div
            className="no-export no-print"
            style={{
              position: 'absolute',
              inset: '-2px',
              borderRadius: '8px',
              border: isEditing ? '2px solid #2563EB' : '2px dashed #C59B27',
              backgroundColor: isEditing
                ? 'rgba(37, 99, 235, 0.06)'
                : 'rgba(197, 155, 39, 0.08)',
              pointerEvents: 'none',
            }}
          />

          <div
            className="no-export no-print"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 'calc(100% + 6px)',
              transform: `translateX(-50%) scale(${invScale})`,
              transformOrigin: 'bottom center',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '3px 6px',
              borderRadius: '7px',
              backgroundColor: '#0F172A',
              border: '1.5px solid #C59B27',
              boxShadow: '0 6px 16px rgba(0, 0, 0, 0.4)',
              whiteSpace: 'nowrap',
              fontFamily: "'Battambang', sans-serif",
            }}
          >
            <button
              type="button"
              onPointerDown={(e) => onPointerDownHandle(e, item)}
              title="ចាប់អូសដើម្បីប្តូរទីតាំង"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                height: '22px',
                padding: '0 7px',
                borderRadius: '4px',
                backgroundColor: '#1E293B',
                color: '#F3D175',
                border: '1px solid rgba(197, 155, 39, 0.45)',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'move',
                touchAction: 'none',
              }}
            >
              <Move size={11} />
              <span>អូស</span>
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onEnterEdit(item.id)}
              title="កែប្រែអក្សរ"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                height: '22px',
                padding: '0 7px',
                borderRadius: '4px',
                backgroundColor: isEditing ? '#1D4ED8' : '#1E293B',
                color: '#F8FAFC',
                border: '1px solid rgba(148, 163, 184, 0.4)',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Pencil size={10} />
              <span>កែអក្សរ</span>
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onDelete(item.id)}
              title="លុបប្រអប់អក្សរនេះ"
              aria-label="លុបប្រអប់អក្សរ"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                height: '22px',
                padding: '0 7px',
                borderRadius: '4px',
                backgroundColor: '#7F1D1D',
                color: '#FEE2E2',
                border: '1px solid rgba(252, 165, 165, 0.5)',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <Trash2 size={10} />
              <span>លុប</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export const CustomTextLayer: React.FC<CustomTextLayerProps> = ({
  items,
  posterScale,
  selectedId,
  onSelect,
  onUpdate,
  onDelete,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const dragRef = useRef<ActiveDragState | null>(null);

  // Exit edit mode if selection moves away
  useEffect(() => {
    if (editingId && selectedId !== editingId) {
      setEditingId(null);
    }
  }, [editingId, selectedId]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;

      const rawDx = e.clientX - drag.startClientX;
      const rawDy = e.clientY - drag.startClientY;
      if (!drag.moved && Math.hypot(rawDx, rawDy) > 4) {
        drag.moved = true;
      }
      if (!drag.moved) return;

      const safeScale = Math.max(0.15, posterScale);
      const nextX = Math.round(
        Math.min(POSTER_WIDTH - 100, Math.max(MARGIN, drag.originX + rawDx / safeScale))
      );
      const nextY = Math.round(
        Math.min(POSTER_HEIGHT - 60, Math.max(MARGIN, drag.originY + rawDy / safeScale))
      );
      onUpdate(drag.id, { x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      const drag = dragRef.current;
      dragRef.current = null;
      if (!drag) return;
      // Second tap on an already-selected box body enters Khmer typing mode cleanly
      if (!drag.moved && !drag.fromHandle && drag.wasSelected) {
        setEditingId(drag.id);
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [onUpdate, posterScale]);

  if (items.length === 0) return null;

  const invScale =
    posterScale < 0.85 ? Math.min(2.6, Number((0.85 / Math.max(0.22, posterScale)).toFixed(2))) : 1;

  const beginDrag = (e: React.PointerEvent, item: CustomTextData, fromHandle: boolean) => {
    e.stopPropagation();
    const wasSelected = selectedId === item.id;
    onSelect(item.id);
    if (fromHandle) {
      setEditingId(null);
      e.preventDefault();
    }
    dragRef.current = {
      id: item.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: item.x,
      originY: item.y,
      moved: false,
      wasSelected,
      fromHandle,
    };
  };

  return (
    <>
      {items.map((item) => (
        <CustomTextItem
          key={item.id}
          item={item}
          isSelected={selectedId === item.id}
          isEditing={editingId === item.id}
          invScale={invScale}
          onPointerDownBody={(e, t) => beginDrag(e, t, false)}
          onPointerDownHandle={(e, t) => beginDrag(e, t, true)}
          onDoubleClick={(t) => {
            onSelect(t.id);
            setEditingId(t.id);
          }}
          onEnterEdit={(id) => {
            onSelect(id);
            setEditingId(id);
          }}
          onExitEdit={(id, nextText) => {
            onUpdate(id, { text: nextText });
            setEditingId((cur) => (cur === id ? null : cur));
          }}
          onChangeText={(id, nextText) => onUpdate(id, { text: nextText })}
          onDelete={(id) => {
            setEditingId((cur) => (cur === id ? null : cur));
            onDelete(id);
          }}
        />
      ))}
    </>
  );
};
