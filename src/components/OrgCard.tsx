import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  Copy,
  Minus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  CARD_TEXT_COLOR_PRESETS,
  isLightBackground,
  OrgCardData,
  PhotoRatio,
  ThemePreset,
} from '../types/orgChart';
import { EditableText } from './EditableText';
import { readAndCompressImage } from '../utils/imageUtils';

interface OrgCardProps {
  card: OrgCardData;
  width: number;
  compact: boolean;
  theme: ThemePreset;
  photoRatio: PhotoRatio;
  defaultPhotoBg: string;
  globalRoleColor: string;
  globalNameColor: string;
  roleScale: number;
  nameScale: number;
  roleFieldScale: number;
  nameFieldScale: number;
  posterScale: number;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  canDuplicate: boolean;
  canDelete: boolean;
  showBottomLineToggle: boolean;
  isActiveControls: boolean;
  onActivateControls: (id: string | null) => void;
  onUpdateRole: (id: string, role: string) => void;
  onUpdateName: (id: string, name: string) => void;
  onUpdateRoleColor: (id: string, color: string | null) => void;
  onUpdateNameColor: (id: string, color: string | null) => void;
  onToggleConnectBottom: (id: string, nextValue: boolean) => void;
  onRoleFieldScaleChange: (id: string, nextScale: number) => void;
  onNameFieldScaleChange: (id: string, nextScale: number) => void;
  onUpdatePhoto: (id: string, dataUrl: string | null) => void;
  onUpdatePhotoTransform: (id: string, zoom: number, posX: number, posY: number) => void;
  onMoveLeft: (id: string) => void;
  onMoveRight: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onError?: (message: string) => void;
  cardRef?: (el: HTMLDivElement | null) => void;
}

function ratioToCss(ratio: PhotoRatio): string {
  if (ratio === '4:3') return '4 / 3';
  if (ratio === '1:1') return '1 / 1';
  return '4 / 6';
}

function isEmptyPlaceholderName(name: string): boolean {
  const trimmed = name.trim();
  return trimmed === '' || trimmed === 'លោក/លោកស្រី .......' || /^[\s.…]+$/.test(trimmed);
}

export const OrgCard: React.FC<OrgCardProps> = ({
  card,
  width,
  compact,
  theme,
  photoRatio,
  defaultPhotoBg,
  globalRoleColor,
  globalNameColor,
  roleScale,
  nameScale,
  roleFieldScale,
  nameFieldScale,
  posterScale,
  canMoveLeft,
  canMoveRight,
  canDuplicate,
  canDelete,
  showBottomLineToggle,
  isActiveControls,
  onActivateControls,
  onUpdateRole,
  onUpdateName,
  onUpdateRoleColor,
  onUpdateNameColor,
  onToggleConnectBottom,
  onRoleFieldScaleChange,
  onNameFieldScaleChange,
  onUpdatePhoto,
  onUpdatePhotoTransform,
  onMoveLeft,
  onMoveRight,
  onDuplicate,
  onDelete,
  onError,
  cardRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cardHovered, setCardHovered] = useState(false);
  const [photoHovered, setPhotoHovered] = useState(false);
  const [isTextFocused, setIsTextFocused] = useState(false);

  const effectiveRoleColor = card.roleColor ?? globalRoleColor;
  const effectiveNameColor = card.nameColor ?? globalNameColor;

  const showPhotoControls = Boolean(card.photo) && (photoHovered || isActiveControls);
  const showQuickActions = cardHovered || isActiveControls;

  const activePhotoBg = card.photoBg ?? defaultPhotoBg;
  const lightBg = isLightBackground(activePhotoBg);
  const silhouetteFill = lightBg ? '#64748B' : '#DCE8FC';
  const placeholderTextColor = lightBg ? '#334155' : '#E6F0FF';

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const compressed = await readAndCompressImage(file, 720, file.type === 'image/png');
      onUpdatePhoto(card.id, compressed);
      onActivateControls(card.id);
    } catch (err) {
      onError?.(err instanceof Error ? err.message : 'មិនអាចបញ្ចូលរូបថតបានទេ');
    }
  };

  const adjustZoom = (delta: number) => {
    const nextZoom = Math.min(5, Math.max(1, Number((card.zoom + delta).toFixed(2))));
    onUpdatePhotoTransform(card.id, nextZoom, card.posX, card.posY);
  };

  const adjustPan = (dx: number, dy: number) => {
    const nextPanX = Math.min(60, Math.max(-60, card.posX + dx));
    const nextPanY = Math.min(60, Math.max(-60, card.posY + dy));
    onUpdatePhotoTransform(card.id, card.zoom, nextPanX, nextPanY);
  };

  const invScale =
    posterScale < 0.8 ? Math.min(2.6, Number((0.8 / Math.max(0.22, posterScale)).toFixed(2))) : 1;

  const controlBtnStyle: React.CSSProperties = {
    width: compact ? '20px' : '22px',
    height: compact ? '20px' : '22px',
    borderRadius: '4px',
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    color: '#FFFFFF',
    border: '1px solid rgba(243, 209, 117, 0.65)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
  };

  const quickBtnStyle: React.CSSProperties = {
    width: '22px',
    height: '22px',
    borderRadius: '4px',
    backgroundColor: '#0F172A',
    color: '#F8FAFC',
    border: '1px solid rgba(197, 155, 39, 0.55)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    padding: 0,
    fontSize: '11px',
    lineHeight: 1,
  };

  const emptyName = isEmptyPlaceholderName(card.name);

  return (
    <div
      ref={cardRef}
      onMouseEnter={() => setCardHovered(true)}
      onMouseLeave={() => setCardHovered(false)}
      style={{
        width: `${width}px`,
        borderRadius: '10px',
        border: `2.2px solid ${theme.cardBorder}`,
        backgroundColor: theme.canvasBg,
        boxShadow: '0 3px 10px rgba(74, 44, 6, 0.16)',
        overflow: 'visible',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: isTextFocused ? 45 : showQuickActions ? 25 : 5,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        aria-label={`បញ្ចូលរូបថតសម្រាប់ ${card.role}`}
      />

      {/* Subtle Card Quick-Action Bar (◀ / ▶ / 📋 / 🗑️) — hidden in PNG & Print */}
      {showQuickActions && !isTextFocused && (
        <div
          className="no-export no-print"
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 4px)',
            left: '50%',
            transform: `translateX(-50%) scale(${invScale})`,
            transformOrigin: 'bottom center',
            zIndex: 55,
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            padding: '2px 4px',
            borderRadius: '6px',
            backgroundColor: 'rgba(15, 23, 42, 0.94)',
            border: '1px solid #C59B27',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            whiteSpace: 'nowrap',
          }}
        >
          <button
            type="button"
            disabled={!canMoveLeft}
            onClick={() => onMoveLeft(card.id)}
            title="រំកិលទៅឆ្វេង"
            aria-label="រំកិលប្រអប់ទៅឆ្វេង"
            style={{
              ...quickBtnStyle,
              opacity: canMoveLeft ? 1 : 0.35,
              cursor: canMoveLeft ? 'pointer' : 'not-allowed',
            }}
          >
            ◀
          </button>
          <button
            type="button"
            disabled={!canMoveRight}
            onClick={() => onMoveRight(card.id)}
            title="រំកិលទៅស្តាំ"
            aria-label="រំកិលប្រអប់ទៅស្តាំ"
            style={{
              ...quickBtnStyle,
              opacity: canMoveRight ? 1 : 0.35,
              cursor: canMoveRight ? 'pointer' : 'not-allowed',
            }}
          >
            ▶
          </button>
          <button
            type="button"
            disabled={!canDuplicate}
            onClick={() => onDuplicate(card.id)}
            title="ចម្លងប្រអប់នេះ"
            aria-label="ចម្លងប្រអប់"
            style={{
              ...quickBtnStyle,
              opacity: canDuplicate ? 1 : 0.35,
              cursor: canDuplicate ? 'pointer' : 'not-allowed',
            }}
          >
            <Copy size={11} />
          </button>
          {canDelete && (
            <button
              type="button"
              onClick={() => onDelete(card.id)}
              title="លុបប្រអប់នេះ"
              aria-label="លុបប្រអប់"
              style={{
                ...quickBtnStyle,
                backgroundColor: '#7F1D1D',
                border: '1px solid #FCA5A5',
              }}
            >
              <Trash2 size={11} />
            </button>
          )}
          {showBottomLineToggle && (
            <label
              title="ភ្ជាប់ខ្សែចុះក្រោម (Connect Bottom Line)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                height: '22px',
                padding: '0 6px',
                borderRadius: '4px',
                backgroundColor: card.connectBottom !== false ? '#1E3A8A' : '#1E293B',
                color: card.connectBottom !== false ? '#FEF3C7' : '#CBD5E1',
                border:
                  card.connectBottom !== false
                    ? '1px solid #F3D175'
                    : '1px solid rgba(148, 163, 184, 0.45)',
                fontSize: '10px',
                fontWeight: 700,
                cursor: 'pointer',
                fontFamily: "'Battambang', sans-serif",
                marginLeft: '2px',
              }}
            >
              <input
                type="checkbox"
                checked={card.connectBottom !== false}
                onChange={(e) => onToggleConnectBottom(card.id, e.target.checked)}
                style={{
                  width: '11px',
                  height: '11px',
                  accentColor: '#E5B842',
                  cursor: 'pointer',
                  margin: 0,
                }}
              />
              <span>ភ្ជាប់ខ្សែចុះក្រោម</span>
            </label>
          )}
        </div>
      )}

      {/* Top Header Bar: Theme Gradient + Bold Editable Role */}
      <div
        style={{
          background: theme.cardHeaderBg,
          borderBottom: `1.5px solid ${theme.cardHeaderBorder}`,
          borderTopLeftRadius: '7.5px',
          borderTopRightRadius: '7.5px',
          padding: compact ? '1px 2px' : '2px 3px',
          display: 'block',
        }}
      >
        <EditableText
          value={card.role}
          onChange={(val) => onUpdateRole(card.id, val)}
          singleLine
          ariaLabel="តួនាទី"
          className="card-role"
          fieldScale={roleFieldScale}
          posterScale={posterScale}
          onFieldScaleChange={(next) => onRoleFieldScaleChange(card.id, next)}
          onFocusChange={setIsTextFocused}
          textColor={effectiveRoleColor}
          hasCustomColor={Boolean(card.roleColor)}
          colorPresets={CARD_TEXT_COLOR_PRESETS}
          onColorChange={(color) => onUpdateRoleColor(card.id, color)}
          onColorReset={() => onUpdateRoleColor(card.id, null)}
          style={{
            display: 'block',
            fontFamily: "'Battambang', sans-serif",
            fontWeight: 700,
            fontSize: `${Number(((compact ? 11.5 : 13.5) * roleScale * roleFieldScale).toFixed(1))}px`,
            color: effectiveRoleColor,
            textAlign: 'center',
            lineHeight: 1.3,
            padding: '4px 4px 7px 4px',
            width: '100%',
          }}
        />
      </div>

      {/* Center Photo Frame */}
      <div
        onMouseEnter={() => setPhotoHovered(true)}
        onMouseLeave={() => setPhotoHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          if (!card.photo) {
            fileInputRef.current?.click();
          } else {
            onActivateControls(isActiveControls ? null : card.id);
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            fileInputRef.current?.click();
          }
        }}
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: ratioToCss(photoRatio),
          backgroundColor: activePhotoBg,
          overflow: 'hidden',
          cursor: 'pointer',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {card.photo ? (
          <>
            <img
              src={card.photo}
              alt={`${card.role} ${card.name}`}
              draggable={false}
              data-export-cover="true"
              data-export-id={`photo-${card.id}`}
              data-zoom={card.zoom}
              data-pan-x={card.posX}
              data-pan-y={card.posY}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
                transform: `translate(${card.posX}%, ${card.posY}%) scale(${card.zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 120ms ease-out',
              }}
            />

            {/* Floating Hover / Tap Photo Controls */}
            {showPhotoControls && (
              <div
                className="no-export no-print"
                onClick={(e) => e.stopPropagation()}
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(15, 23, 42, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '5px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    title="ប្តូររូបថត"
                    style={controlBtnStyle}
                  >
                    <Camera size={12} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdatePhoto(card.id, null);
                      onActivateControls(null);
                    }}
                    title="លុបរូបថត"
                    style={{
                      ...controlBtnStyle,
                      backgroundColor: 'rgba(153, 27, 27, 0.92)',
                      border: '1px solid #FCA5A5',
                    }}
                  >
                    <X size={12} />
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '3px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => adjustPan(0, -6)}
                    title="រំកិលឡើងលើ"
                    style={controlBtnStyle}
                  >
                    <ArrowUp size={11} />
                  </button>
                  <div style={{ display: 'flex', gap: '3px' }}>
                    <button
                      type="button"
                      onClick={() => adjustPan(-6, 0)}
                      title="រំកិលទៅឆ្វេង"
                      style={controlBtnStyle}
                    >
                      <ArrowLeft size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustPan(0, 6)}
                      title="រំកិលចុះក្រោម"
                      style={controlBtnStyle}
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustPan(6, 0)}
                      title="រំកិលទៅស្តាំ"
                      style={controlBtnStyle}
                    >
                      <ArrowRight size={11} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                    <button
                      type="button"
                      onClick={() => adjustZoom(-0.15)}
                      title="បង្រួមរូប"
                      style={controlBtnStyle}
                    >
                      <Minus size={11} />
                    </button>
                    <button
                      type="button"
                      onClick={() => adjustZoom(0.15)}
                      title="ពង្រីករូប"
                      style={controlBtnStyle}
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Default Silhouette & Ratio Placeholder */
          <div
            className="empty-placeholder-content"
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              height: '100%',
              padding: '6px',
              background:
                activePhotoBg === '#1652B8'
                  ? 'linear-gradient(180deg, #1A5FD1 0%, #1652B8 60%, #12439A 100%)'
                  : activePhotoBg,
              userSelect: 'none',
            }}
          >
            <svg
              width={compact ? 48 : 62}
              height={compact ? 56 : 72}
              viewBox="0 0 80 94"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="40" cy="28" r="17" fill={silhouetteFill} fillOpacity="0.82" />
              <path
                d="M12 84C12 65.5 24.5 53 40 53C55.5 53 68 65.5 68 84V90H12V84Z"
                fill={silhouetteFill}
                fillOpacity="0.82"
              />
            </svg>
            <span
              style={{
                marginTop: compact ? '4px' : '8px',
                fontFamily: "'Battambang', sans-serif",
                fontWeight: 700,
                fontSize: compact ? '10px' : '11.5px',
                color: placeholderTextColor,
                textAlign: 'center',
                lineHeight: 1.35,
              }}
            >
              {`ចុចដាក់រូប (${photoRatio})`}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Footer Bar: Theme Gradient + Bold Editable Name */}
      <div
        style={{
          background: theme.cardHeaderBg,
          borderTop: `1.5px solid ${theme.cardHeaderBorder}`,
          borderBottomLeftRadius: '7.5px',
          borderBottomRightRadius: '7.5px',
          padding: compact ? '1px 2px' : '2px 3px',
          display: 'block',
        }}
      >
        <EditableText
          value={card.name}
          onChange={(val) => onUpdateName(card.id, val)}
          singleLine
          ariaLabel="ឈ្មោះសមាជិក"
          className={`card-name ${emptyName ? 'empty-name-placeholder' : ''}`}
          fieldScale={nameFieldScale}
          posterScale={posterScale}
          onFieldScaleChange={(next) => onNameFieldScaleChange(card.id, next)}
          onFocusChange={setIsTextFocused}
          textColor={effectiveNameColor}
          hasCustomColor={Boolean(card.nameColor)}
          colorPresets={CARD_TEXT_COLOR_PRESETS}
          onColorChange={(color) => onUpdateNameColor(card.id, color)}
          onColorReset={() => onUpdateNameColor(card.id, null)}
          style={{
            display: 'block',
            fontFamily: "'Battambang', sans-serif",
            fontWeight: 700,
            fontSize: `${Number(((compact ? 11.5 : 13.5) * nameScale * nameFieldScale).toFixed(1))}px`,
            color: effectiveNameColor,
            textAlign: 'center',
            lineHeight: 1.3,
            padding: '4px 4px 7px 4px',
            width: '100%',
          }}
        />
      </div>
    </div>
  );
};
