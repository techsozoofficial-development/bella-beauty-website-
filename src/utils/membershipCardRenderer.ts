import { jsPDF } from 'jspdf';
import {
  CARD_EXPORT_HEIGHT,
  CARD_EXPORT_WIDTH,
  MEMBERSHIP_PLANS,
  buildMembershipWhatsAppMessage,
  formatCardDate,
  getCardFileName,
  type MembershipPlanId,
  type MembershipRecord,
} from '../config/membership';

const SANS_STACK =
  '"DM", "Noto Sans Tamil", "Tamil Sangam MN", "Nirmala UI", "Latha", system-ui, sans-serif';
const DISPLAY_STACK =
  '"Display", "Noto Sans Tamil", "Tamil Sangam MN", Georgia, serif';

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadImage(src: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(src);
  if (existing) return existing;

  const promise = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => {
      imageCache.delete(src);
      reject(new Error(`Failed to load card asset: ${src}`));
    };
    img.src = src;
  });

  imageCache.set(src, promise);
  return promise;
}

function hasTamilCharacters(text: string): boolean {
  return /[\u0B80-\u0BFF]/.test(text);
}

async function ensureFontsReady(sampleText: string): Promise<void> {
  if (typeof document === 'undefined' || !('fonts' in document)) return;
  try {
    await Promise.allSettled([
      document.fonts.load('400 72px "Display"'),
      document.fonts.load('italic 400 32px "Display"'),
      document.fonts.load('400 32px "DM"'),
      document.fonts.load('600 32px "DM"'),
      document.fonts.load('700 44px "DM"'),
      hasTamilCharacters(sampleText)
        ? document.fonts.load('600 32px "Noto Sans Tamil"', sampleText)
        : Promise.resolve(),
    ]);
    await document.fonts.ready;
  } catch {
    // Fallback gracefully to system fonts if custom font load fails offline
  }
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  letterSpacing: number,
): void {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * letterSpacing;
  let x = cx - totalWidth / 2;
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], x, cy);
    x += widths[i] + letterSpacing;
  }
}

function drawTagline(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  color: string,
  lineColor: string,
): void {
  const tagline = 'Beauty, Beyond Ordinary.';
  ctx.save();
  ctx.font = `italic 400 33px ${DISPLAY_STACK}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(tagline).width;
  ctx.fillText(tagline, cx, cy);

  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - tw / 2 - 125, cy + 1);
  ctx.lineTo(cx - tw / 2 - 22, cy + 1);
  ctx.moveTo(cx + tw / 2 + 22, cy + 1);
  ctx.lineTo(cx + tw / 2 + 125, cy + 1);
  ctx.stroke();
  ctx.restore();
}

function drawPersonIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.4, size * 0.085);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Head
  ctx.beginPath();
  ctx.arc(x + size * 0.5, y + size * 0.29, size * 0.19, 0, Math.PI * 2);
  ctx.stroke();

  // Shoulders
  ctx.beginPath();
  ctx.moveTo(x + size * 0.12, y + size * 0.88);
  ctx.bezierCurveTo(
    x + size * 0.12,
    y + size * 0.56,
    x + size * 0.88,
    y + size * 0.56,
    x + size * 0.88,
    y + size * 0.88,
  );
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawIdCardIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.2, size * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer card rect
  const rx = size * 0.12;
  const top = y + size * 0.18;
  const h = size * 0.64;
  ctx.beginPath();
  ctx.roundRect(x + size * 0.06, top, size * 0.88, h, rx);
  ctx.stroke();

  // Mini avatar
  ctx.beginPath();
  ctx.arc(x + size * 0.31, top + h * 0.38, size * 0.09, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + size * 0.31, top + h * 0.78, size * 0.15, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();

  // Lines
  ctx.beginPath();
  ctx.moveTo(x + size * 0.55, top + h * 0.34);
  ctx.lineTo(x + size * 0.8, top + h * 0.34);
  ctx.moveTo(x + size * 0.55, top + h * 0.54);
  ctx.lineTo(x + size * 0.76, top + h * 0.54);
  ctx.moveTo(x + size * 0.55, top + h * 0.73);
  ctx.lineTo(x + size * 0.72, top + h * 0.73);
  ctx.stroke();
  ctx.restore();
}

function drawCalendarIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2.2, size * 0.08);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const top = y + size * 0.18;
  const h = size * 0.72;
  ctx.beginPath();
  ctx.roundRect(x + size * 0.1, top, size * 0.8, h, size * 0.12);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x + size * 0.1, top + h * 0.34);
  ctx.lineTo(x + size * 0.9, top + h * 0.34);
  ctx.moveTo(x + size * 0.32, y + size * 0.08);
  ctx.lineTo(x + size * 0.32, top + h * 0.12);
  ctx.moveTo(x + size * 0.68, y + size * 0.08);
  ctx.lineTo(x + size * 0.68, top + h * 0.12);
  ctx.stroke();
  ctx.restore();
}

/**
 * Fits a customer name (English or Tamil, short or very long) neatly inside `maxWidth`
 * by scaling font size smoothly and wrapping cleanly to at most 2 lines.
 */
function drawFittedName(
  ctx: CanvasRenderingContext2D,
  name: string,
  x: number,
  cy: number,
  maxWidth: number,
  maxFontSize: number,
  minFontSize: number,
  color: string,
): void {
  const cleanName = name.trim() || 'Valued Guest';
  const tamil = hasTamilCharacters(cleanName);
  const weight = 600;
  let size = tamil ? Math.round(maxFontSize * 0.88) : maxFontSize;

  ctx.save();
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  // Try single line first while scaling down comfortably
  while (size >= minFontSize) {
    ctx.font = `${weight} ${size}px ${SANS_STACK}`;
    if (ctx.measureText(cleanName).width <= maxWidth) {
      ctx.fillText(cleanName, x, cy);
      ctx.restore();
      return;
    }
    size -= 1;
  }

  // Wrap cleanly across 2 balanced lines if still too wide
  const wrapSize = Math.max(minFontSize - 2, 18);
  ctx.font = `${weight} ${wrapSize}px ${SANS_STACK}`;
  const words = cleanName.split(/\s+/);
  let line1 = '';
  let line2 = '';

  for (const word of words) {
    const candidate = line1 ? `${line1} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth || !line1) {
      line1 = candidate;
    } else {
      line2 = line2 ? `${line2} ${word}` : word;
    }
  }

  if (!line2) {
    // Hard wrap single unbroken long string
    let splitIdx = line1.length;
    while (splitIdx > 1 && ctx.measureText(line1.slice(0, splitIdx)).width > maxWidth) {
      splitIdx -= 1;
    }
    line2 = line1.slice(splitIdx).trim();
    line1 = line1.slice(0, splitIdx).trim();
  }

  // Ellipsis safety if line2 still exceeds width
  while (line2.length > 2 && ctx.measureText(line2).width > maxWidth) {
    line2 = `${line2.slice(0, -2).trim()}…`;
  }

  const lineGap = wrapSize * 1.18;
  ctx.fillText(line1, x, cy - lineGap / 2);
  ctx.fillText(line2, x, cy + lineGap / 2);
  ctx.restore();
}

interface TierLayout {
  logoCenterX: number;
  logoTopY: number;
  logoMaxWidth: number;
  logoMaxHeight: number;
  taglineY: number;
  taglineColor: string;
  taglineLineColor: string;
  sealCenterX: number;
  sealPercentY: number;
  sealPercentSize: number;
  sealLabelY: number;
  sealLabelSize: number;
  sealTextColor: string;
  tierCenterX: number;
  tierY: number;
  tierFontSize: number;
  tierTextColor: string;
  tierStrokeColor?: string;
  membershipLabelY: number;
  membershipLabelSize: number;
  membershipLabelSpacing: number;
  membershipLabelColor: string;
  gridTextColor: string;
  gridLabelColor: string;
  gridDividerColor: string;
  gridIconColor: string;
  row1LabelY: number;
  row1ValueY: number;
  row2LabelY: number;
  row2ValueY: number;
  col1X: number;
  col2X: number;
  dividerX: number;
  dividerTopY: number;
  dividerBottomY: number;
  col1MaxWidth: number;
  valueFontSize: number;
  labelFontSize: number;
  iconSize: number;
}

const TIER_LAYOUTS: Record<MembershipPlanId, TierLayout> = {
  Silver: {
    logoCenterX: 745,
    logoTopY: 138,
    logoMaxWidth: 440,
    logoMaxHeight: 252,
    taglineY: 438,
    taglineColor: '#2d0c38',
    taglineLineColor: 'rgba(65, 32, 74, 0.55)',
    sealCenterX: 1258,
    sealPercentY: 326,
    sealPercentSize: 66,
    sealLabelY: 381,
    sealLabelSize: 27,
    sealTextColor: '#2f0a3b',
    tierCenterX: 756,
    tierY: 591,
    tierFontSize: 78,
    tierTextColor: '#360944',
    membershipLabelY: 682,
    membershipLabelSize: 30,
    membershipLabelSpacing: 9,
    membershipLabelColor: '#310a3e',
    gridTextColor: '#2e0b39',
    gridLabelColor: 'rgba(54, 24, 63, 0.8)',
    gridDividerColor: 'rgba(54, 24, 63, 0.35)',
    gridIconColor: '#3b1546',
    row1LabelY: 742,
    row1ValueY: 782,
    row2LabelY: 832,
    row2ValueY: 868,
    col1X: 238,
    col2X: 686,
    dividerX: 612,
    dividerTopY: 730,
    dividerBottomY: 882,
    col1MaxWidth: 350,
    valueFontSize: 30,
    labelFontSize: 19,
    iconSize: 40,
  },
  Gold: {
    logoCenterX: 745,
    logoTopY: 136,
    logoMaxWidth: 440,
    logoMaxHeight: 252,
    taglineY: 436,
    taglineColor: '#350a42',
    taglineLineColor: 'rgba(72, 30, 82, 0.5)',
    sealCenterX: 1257,
    sealPercentY: 326,
    sealPercentSize: 66,
    sealLabelY: 381,
    sealLabelSize: 27,
    sealTextColor: '#340942',
    tierCenterX: 756,
    tierY: 595,
    tierFontSize: 78,
    tierTextColor: '#3c0b4b',
    membershipLabelY: 684,
    membershipLabelSize: 30,
    membershipLabelSpacing: 9,
    membershipLabelColor: '#3b0b48',
    gridTextColor: '#340c40',
    gridLabelColor: 'rgba(58, 22, 66, 0.82)',
    gridDividerColor: 'rgba(76, 40, 26, 0.38)',
    gridIconColor: '#481453',
    row1LabelY: 742,
    row1ValueY: 782,
    row2LabelY: 832,
    row2ValueY: 868,
    col1X: 238,
    col2X: 686,
    dividerX: 612,
    dividerTopY: 730,
    dividerBottomY: 882,
    col1MaxWidth: 350,
    valueFontSize: 30,
    labelFontSize: 19,
    iconSize: 40,
  },
  Platinum: {
    logoCenterX: 665,
    logoTopY: 128,
    logoMaxWidth: 430,
    logoMaxHeight: 245,
    taglineY: 416,
    taglineColor: '#320b3f',
    taglineLineColor: 'rgba(68, 26, 78, 0.5)',
    sealCenterX: 1244,
    sealPercentY: 368,
    sealPercentSize: 68,
    sealLabelY: 422,
    sealLabelSize: 25,
    sealTextColor: '#fce5a8',
    tierCenterX: 662,
    tierY: 622,
    tierFontSize: 76,
    tierTextColor: '#3b064c',
    tierStrokeColor: '#e4bd6d',
    membershipLabelY: 715,
    membershipLabelSize: 25,
    membershipLabelSpacing: 7,
    membershipLabelColor: '#340841',
    gridTextColor: '#fff8ec',
    gridLabelColor: '#f5dc9f',
    gridDividerColor: 'rgba(245, 220, 159, 0.55)',
    gridIconColor: '#f5dc9f',
    row1LabelY: 804,
    row1ValueY: 836,
    row2LabelY: 872,
    row2ValueY: 902,
    col1X: 220,
    col2X: 660,
    dividerX: 590,
    dividerTopY: 798,
    dividerBottomY: 912,
    col1MaxWidth: 345,
    valueFontSize: 25,
    labelFontSize: 16,
    iconSize: 34,
  },
};

export async function renderMembershipCardToCanvas(
  record: MembershipRecord,
  existingCanvas?: HTMLCanvasElement,
): Promise<HTMLCanvasElement> {
  const plan = MEMBERSHIP_PLANS[record.membershipPlan];
  const layout = TIER_LAYOUTS[record.membershipPlan];

  await ensureFontsReady(`${record.customerName} ${record.membershipId}`);
  const [templateImg, logoImg] = await Promise.all([
    loadImage(plan.templateImage),
    loadImage('/logo.png'),
  ]);

  const canvas = existingCanvas ?? document.createElement('canvas');
  canvas.width = CARD_EXPORT_WIDTH;
  canvas.height = CARD_EXPORT_HEIGHT;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize 2D canvas context for membership card.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // 1. Clean blank metallic background template (exact 1536x1024)
  ctx.drawImage(templateImg, 0, 0, CARD_EXPORT_WIDTH, CARD_EXPORT_HEIGHT);

  // 2. Official Bella Beauty Logo (preserving aspect ratio)
  const logoScale = Math.min(
    layout.logoMaxWidth / logoImg.naturalWidth,
    layout.logoMaxHeight / logoImg.naturalHeight,
  );
  const logoW = logoImg.naturalWidth * logoScale;
  const logoH = logoImg.naturalHeight * logoScale;
  ctx.drawImage(
    logoImg,
    layout.logoCenterX - logoW / 2,
    layout.logoTopY + (layout.logoMaxHeight - logoH) / 2,
    logoW,
    logoH,
  );

  // 3. Tagline
  drawTagline(
    ctx,
    layout.logoCenterX,
    layout.taglineY,
    layout.taglineColor,
    layout.taglineLineColor,
  );

  // 4. Discount Badge Percentage (10% / 15% / 20% — dynamically rendered!)
  ctx.save();
  ctx.fillStyle = layout.sealTextColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${layout.sealPercentSize}px ${SANS_STACK}`;
  ctx.fillText(`${record.discountPercentage}%`, layout.sealCenterX, layout.sealPercentY);
  ctx.font = `700 ${layout.sealLabelSize}px ${SANS_STACK}`;
  drawSpacedText(ctx, 'DISCOUNT', layout.sealCenterX, layout.sealLabelY, 1.2);
  ctx.restore();

  // 5. Tier Title inside plaque (or below crown on Platinum)
  ctx.save();
  ctx.font = `600 ${layout.tierFontSize}px ${DISPLAY_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (layout.tierStrokeColor) {
    ctx.lineWidth = 3;
    ctx.strokeStyle = layout.tierStrokeColor;
    drawSpacedText(
      ctx,
      plan.label.toUpperCase(),
      layout.tierCenterX,
      layout.tierY,
      record.membershipPlan === 'Platinum' ? 6 : 8,
    );
  }
  ctx.fillStyle = layout.tierTextColor;
  drawSpacedText(
    ctx,
    plan.label.toUpperCase(),
    layout.tierCenterX,
    layout.tierY,
    record.membershipPlan === 'Platinum' ? 6 : 8,
  );
  ctx.restore();

  // 6. MEMBERSHIP CARD label
  ctx.save();
  ctx.fillStyle = layout.membershipLabelColor;
  ctx.font = `700 ${layout.membershipLabelSize}px ${SANS_STACK}`;
  ctx.textBaseline = 'middle';
  drawSpacedText(
    ctx,
    'MEMBERSHIP CARD',
    record.membershipPlan === 'Platinum' ? layout.tierCenterX : layout.tierCenterX,
    layout.membershipLabelY,
    layout.membershipLabelSpacing,
  );
  ctx.restore();

  // 7. Bottom aligned 2x2 Member Info Grid (Member Name | Membership ID / Valid From | Valid Until)
  const iconX1 = layout.col1X - layout.iconSize - 16;
  const iconX2 = layout.col2X - layout.iconSize - 14;

  // Vertical divider line
  ctx.save();
  ctx.strokeStyle = layout.gridDividerColor;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(layout.dividerX, layout.dividerTopY);
  ctx.lineTo(layout.dividerX, layout.dividerBottomY);
  ctx.stroke();
  ctx.restore();

  // Icons
  drawPersonIcon(ctx, iconX1, layout.row1LabelY - 4, layout.iconSize, layout.gridIconColor);
  drawIdCardIcon(ctx, iconX2, layout.row1LabelY - 4, layout.iconSize, layout.gridIconColor);
  drawCalendarIcon(ctx, iconX1, layout.row2LabelY - 4, layout.iconSize * 0.88, layout.gridIconColor);
  drawCalendarIcon(ctx, iconX2, layout.row2LabelY - 4, layout.iconSize * 0.88, layout.gridIconColor);

  // Field labels
  ctx.save();
  ctx.fillStyle = layout.gridLabelColor;
  ctx.font = `400 ${layout.labelFontSize}px ${SANS_STACK}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Member Name', layout.col1X, layout.row1LabelY);
  ctx.fillText('Membership ID', layout.col2X, layout.row1LabelY);
  ctx.fillText('Valid From', layout.col1X, layout.row2LabelY);
  ctx.fillText('Valid Until', layout.col2X, layout.row2LabelY);
  ctx.restore();

  // Member Name (supports long & Tamil names without overlap/clipping)
  drawFittedName(
    ctx,
    record.customerName,
    layout.col1X,
    layout.row1ValueY,
    layout.col1MaxWidth,
    layout.valueFontSize,
    20,
    layout.gridTextColor,
  );

  // Membership ID, Valid From, Valid Until
  ctx.save();
  ctx.fillStyle = layout.gridTextColor;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${layout.valueFontSize}px ${SANS_STACK}`;
  ctx.fillText(record.membershipId, layout.col2X, layout.row1ValueY);

  ctx.font = `600 ${Math.round(layout.valueFontSize * 0.9)}px ${SANS_STACK}`;
  ctx.fillText(formatCardDate(record.joiningDate), layout.col1X, layout.row2ValueY);
  ctx.fillText(formatCardDate(record.expiryDate), layout.col2X, layout.row2ValueY);
  ctx.restore();

  return canvas;
}

export async function renderMembershipCardPngBlob(
  record: MembershipRecord,
): Promise<Blob> {
  const canvas = await renderMembershipCardToCanvas(record);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to generate PNG image.'));
      },
      'image/png',
      1,
    );
  });
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadMembershipCardPng(
  record: MembershipRecord,
): Promise<string> {
  const blob = await renderMembershipCardPngBlob(record);
  const filename = getCardFileName(record.membershipId, 'png');
  triggerBlobDownload(blob, filename);
  return filename;
}

export async function downloadMembershipCardPdf(
  record: MembershipRecord,
): Promise<string> {
  const canvas = await renderMembershipCardToCanvas(record);
  const imgData = canvas.toDataURL('image/png', 1);
  // Exact 3:2 landscape page with zero white margins
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'px',
    format: [CARD_EXPORT_WIDTH, CARD_EXPORT_HEIGHT],
    hotfixes: ['px_scaling'],
  });
  pdf.addImage(imgData, 'PNG', 0, 0, CARD_EXPORT_WIDTH, CARD_EXPORT_HEIGHT, undefined, 'FAST');
  const filename = getCardFileName(record.membershipId, 'pdf');
  pdf.save(filename);
  return filename;
}

export interface WhatsAppShareResult {
  method: 'web-share' | 'fallback';
  message: string;
}

/**
 * Shares the generated membership card PNG + welcome message:
 * - Uses Web Share API with file attachment on supported browsers/devices.
 * - Falls back cleanly (downloads PNG, copies message, opens customer's wa.me chat)
 *   without falsely claiming the image was attached automatically.
 */
export async function shareMembershipCardOnWhatsApp(
  record: MembershipRecord,
  whatsAppNumber: string,
): Promise<WhatsAppShareResult> {
  const message = buildMembershipWhatsAppMessage(record);
  const filename = getCardFileName(record.membershipId, 'png');
  const pngBlob = await renderMembershipCardPngBlob(record);
  const file = new File([pngBlob], filename, { type: 'image/png' });

  const nav = navigator as Navigator & {
    canShare?: (data?: ShareData) => boolean;
  };

  if (typeof nav.share === 'function' && typeof nav.canShare === 'function') {
    const shareData: ShareData = {
      files: [file],
      title: `${record.membershipPlan} Membership · ${record.membershipId}`,
      text: message,
    };
    if (nav.canShare(shareData)) {
      try {
        await nav.share(shareData);
        return {
          method: 'web-share',
          message: 'Share sheet opened with the card image and welcome message.',
        };
      } catch (err) {
        if ((err as DOMException)?.name === 'AbortError') {
          return {
            method: 'web-share',
            message: 'Share cancelled.',
          };
        }
      }
    }
  }

  // Fallback for desktop / browsers that cannot attach files via wa.me
  triggerBlobDownload(pngBlob, filename);
  try {
    await navigator.clipboard?.writeText(message);
  } catch {
    // Non-blocking
  }

  const digits = whatsAppNumber.replace(/\D/g, '');
  const hasRealWa = /^[6-9]\d{9}$/.test(digits);
  const waUrl = hasRealWa
    ? `https://wa.me/91${digits}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');

  return {
    method: 'fallback',
    message:
      'Your device cannot auto-attach images to wa.me links. The PNG card has been downloaded and WhatsApp opened with the welcome message — please attach the downloaded card before sending.',
  };
}
