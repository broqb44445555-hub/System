import React, { useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';
import { EditableText } from './EditableText';
import { readAndCompressImage } from '../utils/imageUtils';

interface LogoEmblemProps {
  customLogoUrl: string | null;
  motto: string;
  mottoColor?: string;
  compact: boolean;
  mottoScale: number;
  logoScale: number;
  mottoFieldScale: number;
  posterScale: number;
  onLogoChange: (dataUrl: string | null) => void;
  onMottoChange: (nextMotto: string) => void;
  onMottoFieldScaleChange: (nextScale: number) => void;
  onError?: (message: string) => void;
}

export const LogoEmblem: React.FC<LogoEmblemProps> = ({
  customLogoUrl,
  motto,
  mottoColor = '#6B3E07',
  compact,
  mottoScale,
  logoScale,
  mottoFieldScale,
  posterScale,
  onLogoChange,
  onMottoChange,
  onMottoFieldScaleChange,
  onError,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hovered, setHovered] = useState(false);

  const circleSize = Math.round((compact ? 98 : 112) * logoScale);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file, 420, true);
      onLogoChange(compressed);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'មិនអាចបញ្ចូលឡូហ្គោបានទេ');
    }
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: '64px',
        top: compact ? '48px' : '54px',
        width: '280px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        zIndex: 10,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        style={{ display: 'none' }}
        aria-label="បញ្ចូលឡូហ្គោផ្ទាល់ខ្លួន"
      />

      {/* Circular 5P / VSK Gold-Green-Red Bordered Logo */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        title="ចុចដើម្បីបញ្ចូលឡូហ្គោផ្ទាល់ខ្លួន"
        style={{
          position: 'relative',
          width: `${circleSize}px`,
          height: `${circleSize}px`,
          borderRadius: '50%',
          cursor: 'pointer',
          padding: '4px',
          background: 'linear-gradient(135deg, #F6DC88 0%, #C59B27 50%, #9E7412 100%)',
          boxShadow: '0 4px 12px rgba(74, 44, 6, 0.22)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Emerald Green Ring */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            padding: '3.5px',
            backgroundColor: '#15803D',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Crimson Red Ring */}
          <div
            style={{
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              padding: '3px',
              backgroundColor: '#B91C1C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Inner Circular Medallion */}
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                backgroundColor: '#FFFDF7',
                border: '1.5px solid #D4A12A',
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
              }}
            >
              {customLogoUrl ? (
                <img
                  src={customLogoUrl}
                  alt="ឡូហ្គោក្រុមគណៈកម្មាធិការ"
                  data-export-cover="true"
                  data-export-id="logo"
                  data-export-circle="true"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    display: 'block',
                  }}
                />
              ) : (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                    userSelect: 'none',
                  }}
                >
                  <span
                    style={{
                      fontFamily: "'Battambang', sans-serif",
                      fontWeight: 900,
                      fontSize: `${Math.round((compact ? 26 : 30) * logoScale)}px`,
                      color: '#B91C1C',
                      letterSpacing: '0.5px',
                      lineHeight: 1.05,
                    }}
                  >
                    5P
                  </span>
                  <span
                    style={{
                      width: `${Math.round(44 * logoScale)}px`,
                      height: '2px',
                      backgroundColor: '#C59B27',
                      margin: '3px 0',
                    }}
                  />
                  <span
                    style={{
                      fontFamily: "'Battambang', sans-serif",
                      fontWeight: 900,
                      fontSize: `${Math.round((compact ? 14 : 16) * logoScale)}px`,
                      color: '#15803D',
                      letterSpacing: '1.5px',
                      lineHeight: 1.1,
                    }}
                  >
                    VSK
                  </span>
                </div>
              )}

              {/* Hover upload cue (hidden in export & print) */}
              {hovered && (
                <div
                  className="no-export no-print"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.65)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#FFFFFF',
                    gap: '2px',
                  }}
                >
                  <Upload size={18} color="#F3D175" />
                  <span style={{ fontSize: '10px', fontWeight: 700 }}>ប្តូរឡូហ្គោ</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Remove custom logo button */}
        {customLogoUrl && hovered && (
          <button
            type="button"
            className="no-export no-print"
            onClick={(e) => {
              e.stopPropagation();
              onLogoChange(null);
            }}
            title="ប្រើឡូហ្គោដើមវិញ"
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              width: '24px',
              height: '24px',
              borderRadius: '9999px',
              backgroundColor: '#991B1B',
              color: '#FFFFFF',
              border: '2px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={13} />
          </button>
        )}
      </div>

      {/* Editable Khmer Motto below logo */}
      <EditableText
        value={motto}
        onChange={onMottoChange}
        singleLine
        ariaLabel="បាវចនា"
        fieldScale={mottoFieldScale}
        posterScale={posterScale}
        onFieldScaleChange={onMottoFieldScaleChange}
        style={{
          marginTop: compact ? '6px' : '8px',
          fontFamily: "'Battambang', sans-serif",
          fontWeight: 700,
          fontSize: `${Number(((compact ? 13.5 : 15) * mottoScale * mottoFieldScale).toFixed(1))}px`,
          color: mottoColor,
          textAlign: 'center',
          lineHeight: 1.5,
          padding: '2px 8px',
          whiteSpace: 'nowrap',
        }}
      />
    </div>
  );
};
