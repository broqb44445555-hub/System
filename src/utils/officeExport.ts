import {
  OrgCardData,
  PhotoRatio,
  PosterState,
  THEME_PRESETS,
} from '../types/orgChart';

interface DocxGlobal {
  Document: new (options: Record<string, unknown>) => unknown;
  Packer: {
    toBlob: (doc: unknown) => Promise<Blob>;
  };
  Paragraph: new (options: Record<string, unknown>) => unknown;
  TextRun: new (options: Record<string, unknown> | string) => unknown;
  Table: new (options: Record<string, unknown>) => unknown;
  TableRow: new (options: Record<string, unknown>) => unknown;
  TableCell: new (options: Record<string, unknown>) => unknown;
  ImageRun: new (options: Record<string, unknown>) => unknown;
  BorderStyle: {
    SINGLE: string;
    DOUBLE: string;
    NONE: string;
  };
  PageOrientation: {
    LANDSCAPE: string;
  };
  WidthType: {
    PERCENTAGE: string;
    DXA: string;
  };
  AlignmentType: {
    CENTER: string;
    LEFT: string;
  };
  VerticalAlign: {
    CENTER: string;
    TOP: string;
  };
  ShadingType: {
    CLEAR: string;
  };
}

interface XlsxGlobal {
  utils: {
    json_to_sheet: (data: Array<Record<string, unknown>>) => Record<string, unknown>;
    book_new: () => unknown;
    book_append_sheet: (wb: unknown, ws: unknown, name: string) => void;
  };
  writeFile: (wb: unknown, filename: string) => void;
}

declare global {
  interface Window {
    docx?: DocxGlobal;
    XLSX?: XlsxGlobal;
  }
}

const DOCX_CDN_URLS = [
  'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js',
  'https://unpkg.com/docx@8.5.0/build/index.umd.js',
];

const XLSX_CDN_URLS = [
  'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
  'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js',
];

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (existing && existing.dataset.loaded === 'true') {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = src;
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = 'true';
      resolve();
    };
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });
}

async function ensureDocx(): Promise<DocxGlobal> {
  if (window.docx) return window.docx;
  for (const url of DOCX_CDN_URLS) {
    try {
      await loadScript(url);
      if (window.docx) return window.docx;
    } catch {
      // Try next CDN URL
    }
  }
  throw new Error('មិនអាចទាញយកកម្មវិធីបង្កើតឯកសារ Word (docx) ពី CDN បានទេ');
}

async function ensureXlsx(): Promise<XlsxGlobal> {
  if (window.XLSX) return window.XLSX;
  for (const url of XLSX_CDN_URLS) {
    try {
      await loadScript(url);
      if (window.XLSX) return window.XLSX;
    } catch {
      // Try next CDN URL
    }
  }
  throw new Error('មិនអាចទាញយកកម្មវិធីបង្កើតឯកសារ Excel (XLSX) ពី CDN បានទេ');
}

function stripHash(hex: string): string {
  return hex.replace('#', '').toUpperCase();
}

function getRatioDimensions(ratio: PhotoRatio, targetWidth: number): { width: number; height: number } {
  if (ratio === '4:3') {
    return { width: targetWidth, height: Math.round((targetWidth * 3) / 4) };
  }
  if (ratio === '1:1') {
    return { width: targetWidth, height: targetWidth };
  }
  return { width: targetWidth, height: Math.round((targetWidth * 6) / 4) };
}

function bakeCardPhotoToPngBytes(
  card: OrgCardData,
  ratio: PhotoRatio,
  defaultPhotoBg: string,
  outW: number,
  outH: number
): Promise<Uint8Array | null> {
  const photoSrc = card.photo;
  if (!photoSrc) return Promise.resolve(null);

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = outW * scale;
        canvas.height = outH * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.scale(scale, scale);
        ctx.fillStyle = card.photoBg ?? defaultPhotoBg;
        ctx.fillRect(0, 0, outW, outH);

        const coverScale = Math.max(outW / img.width, outH / img.height);
        const drawnW = img.width * coverScale;
        const drawnH = img.height * coverScale;
        const drawX = (outW - drawnW) / 2;
        const drawY = (outH - drawnH) / 2;

        ctx.save();
        ctx.translate(outW / 2 + (card.posX / 100) * outW, outH / 2 + (card.posY / 100) * outH);
        ctx.scale(card.zoom || 1, card.zoom || 1);
        ctx.translate(-outW / 2, -outH / 2);
        ctx.drawImage(img, drawX, drawY, drawnW, drawnH);
        ctx.restore();

        canvas.toBlob(async (blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const buf = await blob.arrayBuffer();
          resolve(new Uint8Array(buf));
        }, 'image/png');
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = photoSrc;
  });
}

function bakeLogoToPngBytes(dataUrl: string | null, sizePx: number): Promise<Uint8Array | null> {
  if (!dataUrl) return Promise.resolve(null);
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = sizePx * scale;
        canvas.height = sizePx * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.arc(sizePx / 2, sizePx / 2, sizePx / 2, 0, Math.PI * 2);
        ctx.clip();

        const coverScale = Math.max(sizePx / img.width, sizePx / img.height);
        const w = img.width * coverScale;
        const h = img.height * coverScale;
        ctx.drawImage(img, (sizePx - w) / 2, (sizePx - h) / 2, w, h);

        canvas.toBlob(async (blob) => {
          if (!blob) {
            resolve(null);
            return;
          }
          const buf = await blob.arrayBuffer();
          resolve(new Uint8Array(buf));
        }, 'image/png');
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function getHeaderFillHex(themeId: string): string {
  switch (themeId) {
    case 'royal-blue-gold':
      return '1E3A8A';
    case 'emerald-gold':
      return '065F46';
    case 'crimson-gold':
      return '881337';
    default:
      return 'E5B842';
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates an A4 Landscape Word (.docx) poster with a double gold page border,
 * header title/subtitle/motto, and visual centered table rows with embedded member photos.
 */
export async function exportPosterToDocx(state: PosterState): Promise<void> {
  const docx = await ensureDocx();
  const theme = THEME_PRESETS[state.design.themeId] ?? THEME_PRESETS['classic-gold'];

  const frameColorHex = stripHash(theme.framePrimary);
  const cardBorderHex = stripHash(theme.cardBorder);
  const headerFillHex = getHeaderFillHex(theme.id);
  const titleColorHex = stripHash(state.textColors?.titleColor ?? theme.titleColor);
  const subtitleColorHex = stripHash(state.textColors?.subtitleMottoColor ?? theme.subtitleColor);
  const mottoColorHex = stripHash(state.textColors?.subtitleMottoColor ?? theme.mottoColor);
  const globalRoleHex = stripHash(state.textColors?.roleColor ?? theme.cardRoleColor);
  const globalNameHex = stripHash(state.textColors?.nameColor ?? theme.cardNameColor);

  const noBorder = {
    style: docx.BorderStyle.NONE,
    size: 0,
    color: 'FFFFFF',
  };
  const noCellBorders = {
    top: noBorder,
    bottom: noBorder,
    left: noBorder,
    right: noBorder,
  };
  const goldCardBorder = {
    style: docx.BorderStyle.SINGLE,
    size: 12,
    color: cardBorderHex,
  };
  const cardCellBorders = {
    top: goldCardBorder,
    bottom: goldCardBorder,
    left: goldCardBorder,
    right: goldCardBorder,
  };

  // Printable landscape width in twips (~15400 twips after 720 twip margins on each side)
  const printableWidthTwips = 15398;
  const maxColsInChart = Math.max(1, ...state.rows.map((r) => r.cards.length));
  const rowFactor = state.rows.length >= 4 ? 0.85 : 1;
  const basePhotoPx = Math.round(Math.min(92, Math.max(54, Math.floor(620 / Math.max(4, maxColsInChart)))) * rowFactor);
  const photoDims = getRatioDimensions(state.design.photoRatio, basePhotoPx);

  // Pre-bake all photos & optional custom logo concurrently
  const [logoBytes, ...photoResults] = await Promise.all([
    bakeLogoToPngBytes(state.customLogoUrl, 64),
    ...state.rows.flatMap((row) =>
      row.cards.map(async (card) => ({
        id: card.id,
        bytes: await bakeCardPhotoToPngBytes(
          card,
          state.design.photoRatio,
          state.design.photoBg,
          photoDims.width,
          photoDims.height
        ),
      }))
    ),
  ]);

  const photoMap = new Map<string, Uint8Array>();
  for (const item of photoResults) {
    if (item.bytes) {
      photoMap.set(item.id, item.bytes);
    }
  }

  const children: unknown[] = [];

  if (logoBytes) {
    children.push(
      new docx.Paragraph({
        alignment: docx.AlignmentType.CENTER,
        spacing: { before: 0, after: 60 },
        children: [
          new docx.ImageRun({
            data: logoBytes,
            transformation: { width: 58, height: 58 },
          }),
        ],
      })
    );
  }

  // Header Title (Khmer Moul)
  children.push(
    new docx.Paragraph({
      alignment: docx.AlignmentType.CENTER,
      spacing: { before: 40, after: 40 },
      children: [
        new docx.TextRun({
          text: state.mainTitle,
          font: 'Moul',
          size: 34, // 17pt
          bold: true,
          color: titleColorHex,
        }),
      ],
    })
  );

  // Subtitle (Khmer Battambang)
  children.push(
    new docx.Paragraph({
      alignment: docx.AlignmentType.CENTER,
      spacing: { before: 0, after: 40 },
      children: [
        new docx.TextRun({
          text: state.subtitle,
          font: 'Battambang',
          size: 24, // 12pt
          bold: true,
          color: subtitleColorHex,
        }),
      ],
    })
  );

  // Motto
  if (state.motto.trim()) {
    children.push(
      new docx.Paragraph({
        alignment: docx.AlignmentType.CENTER,
        spacing: { before: 0, after: 160 },
        children: [
          new docx.TextRun({
            text: state.motto,
            font: 'Battambang',
            size: 18, // 9pt
            bold: true,
            color: mottoColorHex,
          }),
        ],
      })
    );
  }

  // Visual row-by-row member card tables
  state.rows.forEach((row, rIdx) => {
    const count = row.cards.length;
    if (count === 0) return;

    const preferredCardWidth = Math.min(2650, Math.floor((printableWidthTwips - Math.max(0, count - 1) * 180) / Math.max(4, count)));
    const gapTwips = count >= 6 ? 120 : 200;
    const totalCardsWidth = count * preferredCardWidth + Math.max(0, count - 1) * gapTwips;
    const sideSpacerTwips = Math.max(0, Math.floor((printableWidthTwips - totalCardsWidth) / 2));

    const rowCells: unknown[] = [];
    const columnWidthsTwips: number[] = [];

    if (sideSpacerTwips > 120) {
      rowCells.push(
        new docx.TableCell({
          width: { size: sideSpacerTwips, type: docx.WidthType.DXA },
          borders: noCellBorders,
          children: [new docx.Paragraph({ text: '' })],
        })
      );
      columnWidthsTwips.push(sideSpacerTwips);
    }

    row.cards.forEach((card, cIdx) => {
      const roleHex = card.roleColor ? stripHash(card.roleColor) : globalRoleHex;
      const nameHex = card.nameColor ? stripHash(card.nameColor) : globalNameHex;
      const imgBytes = photoMap.get(card.id);
      const photoBgHex = stripHash(card.photoBg ?? state.design.photoBg);

      const cellParagraphs: unknown[] = [
        // Role Header
        new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          spacing: { before: 40, after: 40 },
          shading: {
            type: docx.ShadingType.CLEAR,
            color: 'auto',
            fill: headerFillHex,
          },
          children: [
            new docx.TextRun({
              text: card.role || 'តួនាទី',
              font: 'Battambang',
              size: count >= 6 ? 17 : 19,
              bold: true,
              color: roleHex,
            }),
          ],
        }),
      ];

      if (imgBytes) {
        cellParagraphs.push(
          new docx.Paragraph({
            alignment: docx.AlignmentType.CENTER,
            spacing: { before: 70, after: 70 },
            children: [
              new docx.ImageRun({
                data: imgBytes,
                transformation: {
                  width: photoDims.width,
                  height: photoDims.height,
                },
              }),
            ],
          })
        );
      } else {
        cellParagraphs.push(
          new docx.Paragraph({
            alignment: docx.AlignmentType.CENTER,
            spacing: { before: 220, after: 220 },
            shading: {
              type: docx.ShadingType.CLEAR,
              color: 'auto',
              fill: photoBgHex,
            },
            children: [
              new docx.TextRun({
                text: `រូបថត (${state.design.photoRatio})`,
                font: 'Battambang',
                size: 16,
                color: photoBgHex === 'FFFFFF' || photoBgHex === 'E2E8F0' ? '475569' : 'E6F0FF',
              }),
            ],
          })
        );
      }

      // Name Footer
      cellParagraphs.push(
        new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          spacing: { before: 40, after: 40 },
          shading: {
            type: docx.ShadingType.CLEAR,
            color: 'auto',
            fill: headerFillHex,
          },
          children: [
            new docx.TextRun({
              text: card.name || '.................',
              font: 'Battambang',
              size: count >= 6 ? 17 : 19,
              bold: true,
              color: nameHex,
            }),
          ],
        })
      );

      rowCells.push(
        new docx.TableCell({
          width: { size: preferredCardWidth, type: docx.WidthType.DXA },
          borders: cardCellBorders,
          verticalAlign: docx.VerticalAlign.CENTER,
          shading: {
            type: docx.ShadingType.CLEAR,
            color: 'auto',
            fill: 'FAF8F2',
          },
          margins: {
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          },
          children: cellParagraphs,
        })
      );
      columnWidthsTwips.push(preferredCardWidth);

      if (cIdx < count - 1) {
        rowCells.push(
          new docx.TableCell({
            width: { size: gapTwips, type: docx.WidthType.DXA },
            borders: noCellBorders,
            children: [new docx.Paragraph({ text: '' })],
          })
        );
        columnWidthsTwips.push(gapTwips);
      }
    });

    if (sideSpacerTwips > 120) {
      rowCells.push(
        new docx.TableCell({
          width: { size: sideSpacerTwips, type: docx.WidthType.DXA },
          borders: noCellBorders,
          children: [new docx.Paragraph({ text: '' })],
        })
      );
      columnWidthsTwips.push(sideSpacerTwips);
    }

    const totalRowTwips = columnWidthsTwips.reduce((sum, w) => sum + w, 0);

    children.push(
      new docx.Table({
        alignment: docx.AlignmentType.CENTER,
        width: { size: totalRowTwips, type: docx.WidthType.DXA },
        columnWidths: columnWidthsTwips,
        borders: noCellBorders,
        rows: [
          new docx.TableRow({
            cantSplit: true,
            children: rowCells,
          }),
        ],
      })
    );

    if (rIdx < state.rows.length - 1) {
      children.push(
        new docx.Paragraph({
          alignment: docx.AlignmentType.CENTER,
          spacing: { before: 40, after: 60 },
          children: [
            new docx.TextRun({
              text: '│',
              size: 18,
              color: '2D2D2D',
            }),
          ],
        })
      );
    }
  });

  const doc = new docx.Document({
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: docx.PageOrientation.LANDSCAPE,
              width: 16838,
              height: 11906,
            },
            margins: {
              top: 720,
              right: 720,
              bottom: 720,
              left: 720,
            },
            borders: {
              pageBorders: {
                display: 'allPages',
                offsetFrom: 'page',
                zOrder: 'front',
              },
              pageBorderTop: {
                style: docx.BorderStyle.DOUBLE,
                size: 24,
                color: frameColorHex,
                space: 12,
              },
              pageBorderBottom: {
                style: docx.BorderStyle.DOUBLE,
                size: 24,
                color: frameColorHex,
                space: 12,
              },
              pageBorderLeft: {
                style: docx.BorderStyle.DOUBLE,
                size: 24,
                color: frameColorHex,
                space: 12,
              },
              pageBorderRight: {
                style: docx.BorderStyle.DOUBLE,
                size: 24,
                color: frameColorHex,
                space: 12,
              },
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await docx.Packer.toBlob(doc);
  triggerBlobDownload(blob, '5P-Svay-Por-Org-Chart-A4.docx');
}

/**
 * Exports a structured Excel (.xlsx) spreadsheet listing all committee members
 * with columns: ល.រ (No.), ជួរទី (Tier/Row), តួនាទី (Role), and ឈ្មោះសមាជិក (Full Name).
 */
export async function exportPosterToExcel(state: PosterState): Promise<void> {
  const XLSX = await ensureXlsx();

  const records: Array<Record<string, string | number>> = [];
  let index = 1;

  state.rows.forEach((row, rIdx) => {
    row.cards.forEach((card) => {
      records.push({
        'ល.រ': index++,
        'ជួរទី': `ជួរទី ${rIdx + 1}`,
        'តួនាទី': card.role,
        'ឈ្មោះសមាជិក': card.name,
      });
    });
  });

  const worksheet = XLSX.utils.json_to_sheet(records);
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 14 },
    { wch: 30 },
    { wch: 34 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'រចនាសម្ព័ន្ធ 5P');
  XLSX.writeFile(workbook, '5P-Svay-Por-Org-Chart.xlsx');
}
