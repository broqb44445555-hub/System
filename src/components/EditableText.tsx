import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';

export interface ColorPresetOption {
  color: string;
  label: string;
}

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
  singleLine?: boolean;
  fieldScale?: number;
  posterScale?: number;
  onFieldScaleChange?: (nextScale: number) => void;
  onFocusChange?: (focused: boolean) => void;
  textColor?: string;
  hasCustomColor?: boolean;
  colorPresets?: ColorPresetOption[];
  onColorChange?: (color: string) => void;
  onColorReset?: () => void;
}

/**
 * Uncontrolled-while-focused contenteditable element that preserves Khmer IME composition,
 * syncs cleanly on reset, and provides a floating per-field size & color bar when focused.
 */
export const EditableText: React.FC<EditableTextProps> = ({
  value,
  onChange,
  className = '',
  style,
  ariaLabel,
  singleLine = false,
  fieldScale = 1,
  posterScale = 1,
  onFieldScaleChange,
  onFocusChange,
  textColor,
  hasCustomColor = false,
  colorPresets,
  onColorChange,
  onColorReset,
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const isFocusedRef = useRef(false);
  const isColorPickingRef = useRef(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!isFocusedRef.current && el.innerText !== value) {
      el.innerText = value;
    }
  }, [value]);

  useEffect(() => {
    onFocusChange?.(isFocused);
  }, [isFocused, onFocusChange]);

  useEffect(() => {
    if (!isFocused) return;
    const handleOutsideMouseDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        isColorPickingRef.current = false;
        isFocusedRef.current = false;
        setIsFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideMouseDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideMouseDown);
    };
  }, [isFocused]);

  const handleInput = () => {
    const el = ref.current;
    if (!el) return;
    onChange(el.innerText);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (singleLine && e.key === 'Enter') {
      e.preventDefault();
      ref.current?.blur();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    const sanitized = singleLine ? text.replace(/\r?\n/g, ' ') : text;
    document.execCommand('insertText', false, sanitized);
  };

  const invScale =
    posterScale < 0.85 ? Math.min(3.0, Number((0.85 / Math.max(0.2, posterScale)).toFixed(2))) : 1;

  const btnStyle: React.CSSProperties = {
    width: '24px',
    height: '24px',
    borderRadius: '4px',
    backgroundColor: '#1E293B',
    color: '#F8FAFC',
    border: '1px solid rgba(197, 155, 39, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
  };

  const showFloatingBar = isFocused && (Boolean(onFieldScaleChange) || Boolean(onColorChange));

  const wrapperDisplay = style?.width === '100%' ? 'block' : 'inline-block';

  return (
    <div
      ref={wrapperRef}
      style={{ position: 'relative', display: wrapperDisplay, width: style?.width }}
    >
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        spellCheck={false}
        role="textbox"
        aria-label={ariaLabel}
        className={`editable-field ${className}`}
        style={style}
        onFocus={() => {
          isFocusedRef.current = true;
          isColorPickingRef.current = false;
          setIsFocused(true);
        }}
        onBlur={(e) => {
          isFocusedRef.current = false;
          if (ref.current) {
            const cleaned = ref.current.innerText.trim() || value;
            if (ref.current.innerText !== cleaned) {
              ref.current.innerText = cleaned;
            }
            onChange(cleaned);
          }
          const related = e.relatedTarget as Node | null;
          if (isColorPickingRef.current || (related && wrapperRef.current?.contains(related))) {
            return;
          }
          setIsFocused(false);
        }}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onPaste={handlePaste}
      />

      {showFloatingBar && (
        <div
          className="no-export no-print"
          onMouseDown={(e) => {
            const target = e.target as HTMLElement;
            if (target.tagName !== 'INPUT') {
              e.preventDefault();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 6px)',
            left: '50%',
            transform: `translateX(-50%) scale(${invScale})`,
            transformOrigin: 'bottom center',
            zIndex: 60,
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 6px',
            borderRadius: '8px',
            backgroundColor: '#0F172A',
            border: '1.5px solid #C59B27',
            boxShadow: '0 8px 22px rgba(0, 0, 0, 0.4)',
            whiteSpace: 'nowrap',
            fontFamily: "'Battambang', sans-serif",
          }}
        >
          {onFieldScaleChange && (
            <>
              <button
                type="button"
                onClick={() => onFieldScaleChange(fieldScale - 0.08)}
                title="បន្ថយទំហំអក្សរត្រង់នេះ"
                aria-label="បន្ថយទំហំអក្សរ"
                style={btnStyle}
              >
                <Minus size={12} />
              </button>
              <span
                style={{
                  minWidth: '38px',
                  textAlign: 'center',
                  fontSize: '11px',
                  fontWeight: 700,
                  color: '#F3D175',
                  fontVariantNumeric: 'tabular-nums',
                  userSelect: 'none',
                }}
              >
                {Math.round(fieldScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => onFieldScaleChange(fieldScale + 0.08)}
                title="ពង្រីកទំហំអក្សរត្រង់នេះ"
                aria-label="ពង្រីកទំហំអក្សរ"
                style={btnStyle}
              >
                <Plus size={12} />
              </button>
              {fieldScale !== 1 && (
                <button
                  type="button"
                  onClick={() => onFieldScaleChange(1)}
                  title="កំណត់ទំហំដើម (100%)"
                  aria-label="កំណត់ទំហំដើម"
                  style={{
                    ...btnStyle,
                    backgroundColor: '#7F1D1D',
                    border: '1px solid rgba(252, 165, 165, 0.4)',
                  }}
                >
                  <RotateCcw size={11} />
                </button>
              )}
            </>
          )}

          {onFieldScaleChange && onColorChange && (
            <span
              aria-hidden="true"
              style={{
                width: '1px',
                height: '18px',
                backgroundColor: 'rgba(148, 163, 184, 0.35)',
                margin: '0 2px',
              }}
            />
          )}

          {onColorChange && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              {colorPresets?.map((preset) => {
                const isSelected =
                  typeof textColor === 'string' &&
                  textColor.toUpperCase() === preset.color.toUpperCase();
                return (
                  <button
                    key={preset.color}
                    type="button"
                    title={preset.label}
                    aria-label={`ប្តូរពណ៌ ${preset.label}`}
                    onClick={() => onColorChange(preset.color)}
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '9999px',
                      backgroundColor: preset.color,
                      border: isSelected
                        ? '2px solid #F3D175'
                        : '1.5px solid rgba(226, 232, 240, 0.6)',
                      boxShadow: isSelected ? '0 0 0 1px #0F172A' : 'none',
                      cursor: 'pointer',
                      padding: 0,
                      flexShrink: 0,
                    }}
                  />
                );
              })}

              <input
                type="color"
                aria-label="ជ្រើសរើសពណ៌អក្សរផ្ទាល់ខ្លួន"
                title="ជ្រើសរើសពណ៌អក្សរ"
                value={textColor && /^#[0-9a-fA-F]{6}$/.test(textColor) ? textColor : '#2D1E05'}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  isColorPickingRef.current = true;
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  isColorPickingRef.current = true;
                }}
                onChange={(e) => onColorChange(e.target.value)}
                onBlur={() => {
                  isColorPickingRef.current = false;
                }}
                style={{
                  width: '22px',
                  height: '22px',
                  padding: '1px',
                  borderRadius: '5px',
                  border: '1px solid rgba(197, 155, 39, 0.7)',
                  backgroundColor: '#1E293B',
                  cursor: 'pointer',
                }}
              />

              {onColorReset && hasCustomColor && (
                <button
                  type="button"
                  onClick={onColorReset}
                  title="ប្រើពណ៌រួម (Reset)"
                  aria-label="ប្រើពណ៌រួម"
                  style={{
                    height: '22px',
                    padding: '0 6px',
                    borderRadius: '4px',
                    backgroundColor: '#334155',
                    color: '#FEF3C7',
                    border: '1px solid rgba(243, 209, 117, 0.45)',
                    fontSize: '10px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <RotateCcw size={10} />
                  <span>ប្រើពណ៌រួម</span>
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
