export interface ExifMetadata {
  hasExif: boolean;
  make?: string;
  model?: string;
  software?: string;
  dateTime?: string;
  orientation?: number;
  fileType: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  aspectRatio: string;
}

export interface HistogramData {
  r: number[];
  g: number[];
  b: number[];
  luma: number[];
  avgBrightness: number;
  avgSaturation: number;
  contrastScore: number;
  highClipPercent: number;
}

export interface ForensicAnalysisResult {
  originalDataUrl: string;
  elaDataUrl: string;
  edgeDataUrl: string;
  histogram: HistogramData;
  elaMeanDiff: number;
  elaMaxDiff: number;
  width: number;
  height: number;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function formatAspectRatio(w: number, h: number): string {
  if (!w || !h) return '—';
  const divisor = gcd(w, h);
  const rw = Math.round(w / divisor);
  const rh = Math.round(h / divisor);
  if (rw > 32 || rh > 32) {
    return `${(w / h).toFixed(2)}:1`;
  }
  return `${rw}:${rh}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Lightweight binary JPEG APP1 EXIF reader (client-side, zero external dependencies).
 * Extracts Make (0x010F), Model (0x0110), Orientation (0x0112), Software (0x0131), DateTime (0x0132).
 */
export function parseExifFromBuffer(buffer: ArrayBuffer): Partial<ExifMetadata> {
  const view = new DataView(buffer);
  if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) {
    return { hasExif: false };
  }

  let offset = 2;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset, false);
    offset += 2;

    if (marker === 0xffe1) {
      // APP1 segment
      const segmentLength = view.getUint16(offset, false);
      if (offset + segmentLength > view.byteLength) break;

      // Verify "Exif\0\0" header
      const exifHeader =
        view.getUint32(offset + 2, false) === 0x45786966 &&
        view.getUint16(offset + 6, false) === 0x0000;
      if (!exifHeader) {
        offset += segmentLength;
        continue;
      }

      const tiffStart = offset + 8;
      if (tiffStart + 8 > view.byteLength) return { hasExif: false };

      const littleEndian = view.getUint16(tiffStart, false) === 0x4949;
      if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) {
        return { hasExif: false };
      }

      const firstIfdOffset = view.getUint32(tiffStart + 4, littleEndian);
      const ifdStart = tiffStart + firstIfdOffset;
      if (ifdStart + 2 > view.byteLength) return { hasExif: true };

      const entries = view.getUint16(ifdStart, littleEndian);
      const result: Partial<ExifMetadata> = { hasExif: true };

      const readAscii = (entryOffset: number, count: number): string => {
        let strStart = entryOffset + 8;
        if (count > 4) {
          const valueOffset = view.getUint32(entryOffset + 8, littleEndian);
          strStart = tiffStart + valueOffset;
        }
        if (strStart + count > view.byteLength) return '';
        let out = '';
        for (let i = 0; i < count; i++) {
          const code = view.getUint8(strStart + i);
          if (code === 0) break;
          if (code >= 32 && code <= 126) out += String.fromCharCode(code);
        }
        return out.trim();
      };

      for (let i = 0; i < entries; i++) {
        const entryOffset = ifdStart + 2 + i * 12;
        if (entryOffset + 12 > view.byteLength) break;
        const tag = view.getUint16(entryOffset, littleEndian);
        const type = view.getUint16(entryOffset + 2, littleEndian);
        const count = view.getUint32(entryOffset + 4, littleEndian);

        if (tag === 0x010f && type === 2) result.make = readAscii(entryOffset, count);
        if (tag === 0x0110 && type === 2) result.model = readAscii(entryOffset, count);
        if (tag === 0x0131 && type === 2) result.software = readAscii(entryOffset, count);
        if (tag === 0x0132 && type === 2) result.dateTime = readAscii(entryOffset, count);
        if (tag === 0x0112 && type === 3) {
          result.orientation = view.getUint16(entryOffset + 8, littleEndian);
        }
      }

      return result;
    } else if ((marker & 0xff00) !== 0xff00) {
      break;
    } else {
      const len = view.getUint16(offset, false);
      if (len < 2) break;
      offset += len;
    }
  }

  return { hasExif: false };
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('تعذر تحميل الصورة للفحص'));
    img.src = src;
  });
}

/**
 * Runs genuine client-side Error Level Analysis (ELA), Luminance/Sobel edge map,
 * and 256-bin RGB + Luminance histogram computation on an HTML5 Canvas.
 */
export async function runForensicAnalysis(
  imageSrc: string,
  elaAmplification = 12
): Promise<ForensicAnalysisResult> {
  const img = await loadImageElement(imageSrc);

  // Scale down very large uploads cleanly for responsive real-time analysis
  const maxDim = 900;
  let w = img.naturalWidth || img.width;
  let h = img.naturalHeight || img.height;
  if (w > maxDim || h > maxDim) {
    const ratio = Math.min(maxDim / w, maxDim / h);
    w = Math.max(1, Math.round(w * ratio));
    h = Math.max(1, Math.round(h * ratio));
  }

  const origCanvas = document.createElement('canvas');
  origCanvas.width = w;
  origCanvas.height = h;
  const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
  if (!origCtx) throw new Error('تعذر تهيئة سياق الرسم');

  origCtx.drawImage(img, 0, 0, w, h);
  let origImageData: ImageData;
  try {
    origImageData = origCtx.getImageData(0, 0, w, h);
  } catch {
    throw new Error(
      'يتطلب فحص ELA للعيّنات داخل تطبيق WebView المحلي رفع صورة من معرض جهازك عبر زر «ارفع صورة من جهازك».'
    );
  }
  const origPixels = origImageData.data;

  // Step 1: Re-compress image at JPEG quality 0.72 for authentic ELA comparison
  const recompressedUrl = origCanvas.toDataURL('image/jpeg', 0.72);
  const recompImg = await loadImageElement(recompressedUrl);

  const recompCanvas = document.createElement('canvas');
  recompCanvas.width = w;
  recompCanvas.height = h;
  const recompCtx = recompCanvas.getContext('2d', { willReadFrequently: true });
  if (!recompCtx) throw new Error('تعذر تهيئة سياق ELA');

  recompCtx.drawImage(recompImg, 0, 0, w, h);
  const recompPixels = recompCtx.getImageData(0, 0, w, h).data;

  // Step 2: Compute ELA image + Histogram in one pass
  const elaCanvas = document.createElement('canvas');
  elaCanvas.width = w;
  elaCanvas.height = h;
  const elaCtx = elaCanvas.getContext('2d');
  if (!elaCtx) throw new Error('تعذر توليد خريطة ELA');

  const elaData = elaCtx.createImageData(w, h);
  const elaOut = elaData.data;

  const rBins = new Array<number>(64).fill(0);
  const gBins = new Array<number>(64).fill(0);
  const bBins = new Array<number>(64).fill(0);
  const lumaBins = new Array<number>(64).fill(0);

  let totalDiff = 0;
  let maxDiff = 0;
  let sumBrightness = 0;
  let sumBrightnessSq = 0;
  let sumSaturation = 0;
  let clippedCount = 0;

  const pixelCount = w * h;
  const gray = new Float32Array(pixelCount);

  for (let i = 0, p = 0; i < origPixels.length; i += 4, p++) {
    const r = origPixels[i];
    const g = origPixels[i + 1];
    const b = origPixels[i + 2];

    const dr = Math.abs(r - recompPixels[i]);
    const dg = Math.abs(g - recompPixels[i + 1]);
    const db = Math.abs(b - recompPixels[i + 2]);
    const diffAvg = (dr + dg + db) / 3;

    totalDiff += diffAvg;
    if (diffAvg > maxDiff) maxDiff = diffAvg;

    // Amplify ELA delta with clear forensic thermal tinting
    const ampR = Math.min(255, Math.round(dr * elaAmplification));
    const ampG = Math.min(255, Math.round(dg * elaAmplification));
    const ampB = Math.min(255, Math.round(db * elaAmplification));

    elaOut[i] = ampR;
    elaOut[i + 1] = ampG;
    elaOut[i + 2] = ampB;
    elaOut[i + 3] = 255;

    // Histogram & color statistics
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[p] = lum;
    sumBrightness += lum;
    sumBrightnessSq += lum * lum;

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
    sumSaturation += sat;

    if (r >= 252 || g >= 252 || b >= 252) clippedCount++;

    rBins[Math.min(63, r >> 2)]++;
    gBins[Math.min(63, g >> 2)]++;
    bBins[Math.min(63, b >> 2)]++;
    lumaBins[Math.min(63, Math.floor(lum) >> 2)]++;
  }

  elaCtx.putImageData(elaData, 0, 0);

  // Step 3: Sobel Edge + Luminance Map to inspect lighting halos and splicing edges
  const edgeCanvas = document.createElement('canvas');
  edgeCanvas.width = w;
  edgeCanvas.height = h;
  const edgeCtx = edgeCanvas.getContext('2d');
  if (!edgeCtx) throw new Error('تعذر توليد خريطة الحواف');

  const edgeImg = edgeCtx.createImageData(w, h);
  const edgeOut = edgeImg.data;

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = y * w + x;
      const gx =
        -gray[idx - w - 1] +
        gray[idx - w + 1] -
        2 * gray[idx - 1] +
        2 * gray[idx + 1] -
        gray[idx + w - 1] +
        gray[idx + w + 1];
      const gy =
        -gray[idx - w - 1] -
        2 * gray[idx - w] -
        gray[idx - w + 1] +
        gray[idx + w - 1] +
        2 * gray[idx + w] +
        gray[idx + w + 1];

      const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 0.9);
      const outIdx = idx * 4;
      // Map edge magnitude onto dark slate canvas with cyan/amber intensity for lighting edge clarity
      edgeOut[outIdx] = Math.min(255, Math.round(15 + mag * 0.95));
      edgeOut[outIdx + 1] = Math.min(255, Math.round(23 + mag * 0.78));
      edgeOut[outIdx + 2] = Math.min(255, Math.round(42 + mag * 0.45));
      edgeOut[outIdx + 3] = 255;
    }
  }
  edgeCtx.putImageData(edgeImg, 0, 0);

  // Normalize histogram bins to 0..100
  const maxBin = Math.max(1, ...rBins, ...gBins, ...bBins, ...lumaBins);
  const norm = (arr: number[]) => arr.map((v) => Math.round((v / maxBin) * 100));

  const avgBrightness = sumBrightness / pixelCount;
  const variance = Math.max(0, sumBrightnessSq / pixelCount - avgBrightness * avgBrightness);
  const stdDev = Math.sqrt(variance);

  return {
    originalDataUrl: origCanvas.toDataURL('image/jpeg', 0.92),
    elaDataUrl: elaCanvas.toDataURL('image/png'),
    edgeDataUrl: edgeCanvas.toDataURL('image/png'),
    histogram: {
      r: norm(rBins),
      g: norm(gBins),
      b: norm(bBins),
      luma: norm(lumaBins),
      avgBrightness: Math.round((avgBrightness / 255) * 100),
      avgSaturation: Math.round((sumSaturation / pixelCount) * 100),
      contrastScore: Math.min(100, Math.round((stdDev / 95) * 100)),
      highClipPercent: Number(((clippedCount / pixelCount) * 100).toFixed(1)),
    },
    elaMeanDiff: Number((totalDiff / pixelCount).toFixed(2)),
    elaMaxDiff: Math.round(maxDiff),
    width: img.naturalWidth || w,
    height: img.naturalHeight || h,
  };
}
