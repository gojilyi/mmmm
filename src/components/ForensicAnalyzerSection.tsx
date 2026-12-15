import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QuizCase } from '../types';
import {
  ExifMetadata,
  ForensicAnalysisResult,
  formatAspectRatio,
  formatFileSize,
  parseExifFromBuffer,
  runForensicAnalysis,
} from '../utils/forensics';
import {
  IconAlertMark,
  IconCheckMark,
  IconForensicLoupe,
  IconUpload,
} from './Icons';

interface ForensicAnalyzerSectionProps {
  sampleCases: QuizCase[];
  initialImageUrl?: string | null;
  initialImageLabel?: string | null;
  onImageInspected: () => void;
  onChecklistCompleted: () => void;
}

type ViewLayer = 'original' | 'ela' | 'edge';
type CheckState = 'unset' | 'ok' | 'suspect';

interface ChecklistItem {
  id: string;
  title: string;
  question: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'shadows',
    title: 'اتساق الظلال ومصدر الضوء',
    question: 'هل تتجه جميع الظلال في مسار واحد وتنسجم ألوانها مع إضاءة السماء أو المصابيح؟',
  },
  {
    id: 'details',
    title: 'النصوص والأيدي والخلفيات',
    question: 'هل اللافتات مقروءة والأصابع والخطوط المعمارية خالية من الذوبان والتشويه؟',
  },
  {
    id: 'ela',
    title: 'قراءة خريطة مستوى الخطأ (ELA)',
    question: 'هل يتوزع مستوى الضغط بتجانس دون بقعة شاذة عالية السطوع فوق سطح مستوٍ؟',
  },
  {
    id: 'context',
    title: 'القرائن الزمنية والمكانية',
    question: 'هل تتطابق الملابس واللافتات والطقس مع المدينة والتاريخ المذكورين في الخبر؟',
  },
  {
    id: 'framing',
    title: 'حدود الإطار والزاوية',
    question: 'هل يظهر محيط كافٍ لفهم الحدث أم أن الصورة مقصوصة بعناية لإثارة الانفعال؟',
  },
  {
    id: 'metadata',
    title: 'البيانات الوصفية (EXIF)',
    question: 'هل تخلو الترويسة من برامج تعديل وتنسجم مع ادعاء أنها لقطة أصلية مباشرة؟',
  },
];

export const ForensicAnalyzerSection: React.FC<ForensicAnalyzerSectionProps> = ({
  sampleCases,
  initialImageUrl,
  initialImageLabel,
  onImageInspected,
  onChecklistCompleted,
}) => {
  const defaultSample = sampleCases[1] || sampleCases[0];
  const [imageSrc, setImageSrc] = useState<string>(
    initialImageUrl || defaultSample?.imageUrl || ''
  );
  const [imageLabel, setImageLabel] = useState<string>(
    initialImageLabel || defaultSample?.title || 'عيّنة أرشيفية'
  );
  const [layer, setLayer] = useState<ViewLayer>('original');
  const [elaAmp, setElaAmp] = useState<number>(12);
  const [analysis, setAnalysis] = useState<ForensicAnalysisResult | null>(null);
  const [metadata, setMetadata] = useState<ExifMetadata | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Magnifier loupe state
  const [loupeEnabled, setLoupeEnabled] = useState<boolean>(true);
  const [loupePos, setLoupePos] = useState<{ x: number; y: number } | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Semiotic checklist state
  const [checklist, setChecklist] = useState<Record<string, CheckState>>({});
  const [auditSaved, setAuditSaved] = useState<boolean>(false);

  useEffect(() => {
    if (initialImageUrl) {
      setImageSrc(initialImageUrl);
      setImageLabel(initialImageLabel || 'ملف من مختبر التحقق');
      setLayer('ela');
      setChecklist({});
      setAuditSaved(false);
    }
  }, [initialImageUrl, initialImageLabel]);

  useEffect(() => {
    if (!imageSrc) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const processImage = async () => {
      try {
        const res = await runForensicAnalysis(imageSrc, elaAmp);
        if (cancelled) return;
        setAnalysis(res);

        try {
          let buf: ArrayBuffer;
          let fileType = 'image/jpeg';
          let fileSizeBytes = 0;

          if (imageSrc.startsWith('data:')) {
            const match = imageSrc.match(/^data:([^;]+);base64,(.*)$/);
            if (match) {
              fileType = match[1] || 'image/jpeg';
              const binStr = atob(match[2]);
              const bytes = new Uint8Array(binStr.length);
              for (let i = 0; i < binStr.length; i++) {
                bytes[i] = binStr.charCodeAt(i);
              }
              buf = bytes.buffer;
              fileSizeBytes = bytes.byteLength;
            } else {
              buf = new ArrayBuffer(0);
            }
          } else {
            const resp = await fetch(imageSrc);
            const blob = await resp.blob();
            fileType = blob.type || 'image/jpeg';
            fileSizeBytes = blob.size;
            buf = await blob.arrayBuffer();
          }

          const exif = parseExifFromBuffer(buf);
          if (!cancelled) {
            setMetadata({
              hasExif: Boolean(exif.hasExif),
              make: exif.make,
              model: exif.model,
              software: exif.software,
              dateTime: exif.dateTime,
              orientation: exif.orientation,
              fileType,
              fileSizeBytes,
              width: res.width,
              height: res.height,
              aspectRatio: formatAspectRatio(res.width, res.height),
            });
          }
        } catch {
          if (!cancelled) {
            setMetadata({
              hasExif: false,
              fileType: 'image/jpeg',
              fileSizeBytes: 0,
              width: res.width,
              height: res.height,
              aspectRatio: formatAspectRatio(res.width, res.height),
            });
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'لم نتمكن من قراءة هذا الملف. تأكد أنه صورة بصيغة JPG أو PNG أو WebP.'
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    processImage();
    return () => {
      cancelled = true;
    };
  }, [imageSrc, elaAmp]);

  const handleFileUpload = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('هذا الملف ليس صورة مدعومة. اختر ملفاً بصيغة JPG أو PNG أو WebP لبدء الفحص.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
        setImageLabel(file.name);
        setChecklist({});
        setAuditSaved(false);
        onImageInspected();
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!loupeEnabled || layer !== 'original' || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setLoupePos({ x, y });
  };

  const checklistSummary = useMemo(() => {
    const entries = Object.values(checklist);
    const answered = entries.filter((v) => v !== 'unset').length;
    const suspect = entries.filter((v) => v === 'suspect').length;
    return { answered, suspect, total: CHECKLIST_ITEMS.length };
  }, [checklist]);

  const activeLayerSrc = useMemo(() => {
    if (!analysis) return imageSrc;
    if (layer === 'ela') return analysis.elaDataUrl;
    if (layer === 'edge') return analysis.edgeDataUrl;
    return analysis.originalDataUrl;
  }, [analysis, imageSrc, layer]);

  const buildHistogramPath = (bins: number[]) => {
    if (!bins.length) return '';
    const stepX = 100 / (bins.length - 1);
    const points = bins.map((v, i) => `${(i * stepX).toFixed(2)},${(100 - v).toFixed(2)}`);
    return `M 0,100 L ${points.join(' L ')} L 100,100 Z`;
  };

  const handleSaveAudit = () => {
    if (auditSaved || checklistSummary.answered < 4) return;
    setAuditSaved(true);
    onChecklistCompleted();
  };

  return (
    <div className="space-y-8">
      {/* Masthead & Local File Upload */}
      <div className="border-b-2 border-[#0F172A] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[#475569] flex items-center gap-2">
            <span className="font-bold text-[#0F172A]">معمل الفحص الرقمي</span>
            <span aria-hidden="true">/</span>
            <span>التحليل يجري محلياً دون مغادرة الصورة لجهازك</span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            فاحص الصور الجنائي
          </h1>
        </div>

        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFileUpload(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-sm font-bold press-tactile whitespace-nowrap cursor-pointer"
          >
            <IconUpload className="w-4 h-4" />
            <span>ارفع صورة من جهازك</span>
          </button>
        </div>
      </div>

      {/* Archival Sample Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#D6D0C4]">
        <span className="text-xs font-bold text-[#57534E] whitespace-nowrap shrink-0 pl-2">
          عيّنات من الأرشيف:
        </span>
        {sampleCases.slice(0, 6).map((sample) => {
          const active = imageSrc === sample.imageUrl;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => {
                setImageSrc(sample.imageUrl);
                setImageLabel(sample.title);
                setChecklist({});
                setAuditSaved(false);
                onImageInspected();
              }}
              className={`min-h-[48px] px-3.5 text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border press-tactile ${
                active
                  ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A] font-bold'
                  : 'bg-[#FAF8F4] text-[#334155] border-[#D6D0C4] hover:border-[#0F172A] font-medium'
              }`}
            >
              {sample.title}
            </button>
          );
        })}
      </div>

      {error && (
        <div
          role="alert"
          className="bg-[#FDF2F2] border-t-2 border-b border-[#B91C1C] p-4 flex items-center gap-3 text-sm text-[#0F172A]"
        >
          <IconAlertMark className="w-5 h-5 shrink-0 text-[#B91C1C]" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Two-Zone Forensic Bench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Stage Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Layer Tabs + Loupe Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              className="inline-flex items-center border border-[#D6D0C4] bg-[#F2EFE8]"
              role="tablist"
              aria-label="طبقات الفحص"
            >
              {[
                { id: 'original' as ViewLayer, label: 'الأصل والعدسة' },
                { id: 'ela' as ViewLayer, label: 'خريطة ELA' },
                { id: 'edge' as ViewLayer, label: 'خريطة الحواف' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={layer === tab.id}
                  onClick={() => setLayer(tab.id)}
                  className={`min-h-[48px] px-4 text-xs font-bold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    layer === tab.id
                      ? 'bg-[#0F172A] text-[#FAF8F4]'
                      : 'text-[#334155] hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {layer === 'original' && (
              <button
                type="button"
                onClick={() => setLoupeEnabled((v) => !v)}
                className={`inline-flex items-center gap-2 min-h-[48px] px-4 text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer press-tactile ${
                  loupeEnabled
                    ? 'bg-[#F2EFE8] border-[#0F172A] text-[#0F172A]'
                    : 'bg-[#FAF8F4] border-[#D6D0C4] text-[#57534E]'
                }`}
              >
                <IconForensicLoupe className="w-4 h-4" />
                <span>{loupeEnabled ? 'عدسة التكبير مفعّلة' : 'تشغيل العدسة'}</span>
              </button>
            )}
          </div>

          {/* Sharp-edged Inspection Viewport */}
          <div
            ref={stageRef}
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setLoupePos(null)}
            className="relative overflow-hidden border border-[#0F172A]/25 bg-[#0F172A] select-none touch-none"
          >
            <div className="relative aspect-[4/3] w-full flex items-center justify-center">
              {activeLayerSrc ? (
                <img
                  src={activeLayerSrc}
                  alt={imageLabel}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="text-[#CBD5E1] text-sm px-6 text-center">
                  ارفع صورة أو اختر عيّنة من الشريط أعلاه لبدء القراءة الجنائية.
                </div>
              )}

              {loading && (
                <div className="absolute inset-0 bg-[#0F172A]/80 flex items-center justify-center">
                  <span className="text-xs font-bold text-[#FAF8F4] px-4 py-2 border border-[#FAF8F4]/30 bg-[#0F172A]">
                    جاري احتساب فروقات الضغط والحواف...
                  </span>
                </div>
              )}

              {/* Crisp Square-Crosshair Archival Loupe */}
              {layer === 'original' && loupeEnabled && loupePos && activeLayerSrc && (
                <div
                  className="pointer-events-none absolute w-36 h-36 rounded-full border-2 border-[#FAF8F4] overflow-hidden z-20"
                  style={{
                    left: `${loupePos.x}%`,
                    top: `${loupePos.y}%`,
                    transform: 'translate(-50%, -50%)',
                    backgroundImage: `url(${activeLayerSrc})`,
                    backgroundRepeat: 'no-repeat',
                    backgroundSize: '260%',
                    backgroundPosition: `${loupePos.x}% ${loupePos.y}%`,
                  }}
                >
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-4 h-[1px] bg-[#B91C1C]" />
                    <div className="h-4 w-[1px] bg-[#B91C1C] absolute" />
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 py-3 bg-[#0F172A] text-[#FAF8F4] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="font-semibold truncate">{imageLabel}</span>
              {analysis && (
                <div className="flex items-center gap-3 tabular-nums text-[#CBD5E1]">
                  <span>
                    {analysis.width} × {analysis.height} بكسل
                  </span>
                  <span aria-hidden="true">/</span>
                  <span>متوسط ELA: {analysis.elaMeanDiff}</span>
                </div>
              )}
            </div>
          </div>

          {/* ELA Gain Control */}
          {layer === 'ela' && (
            <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-5 space-y-3 reveal-calm">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="ela-amp-slider"
                  className="text-xs font-bold text-[#0F172A]"
                >
                  معامل تضخيم الفروقات (ELA)
                </label>
                <span className="text-sm tabular-nums font-bold text-[#0F172A]">
                  {elaAmp}×
                </span>
              </div>
              <input
                id="ela-amp-slider"
                type="range"
                min={4}
                max={24}
                step={2}
                value={elaAmp}
                onChange={(e) => setElaAmp(Number(e.target.value))}
                className="w-full archival-slider"
              />
              <p className="text-xs text-[#475569] leading-relaxed">
                يُعيد المتصفح حفظ الصورة بضغط 72% ويطرح الناتج من الأصل. المساحات المتجانسة داكنة تعكس ضغطاً واحداً، بينما تثير البقع الساطعة الشاذة فوق سطح مسطّح شبهة قصّ أو إضافة رقمية.
              </p>
            </div>
          )}

          {layer === 'edge' && (
            <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-4 text-xs text-[#334155] leading-relaxed reveal-calm">
              تُظهر خريطة حواف Sobel شدة التباين عند أطراف الأجسام. راقب إن كان أحد الأشخاص محاطاً بحدّ حادّ غير منسجم مع نعومة الخلفية المجاورة له.
            </div>
          )}

          {/* Frameless RGB Histogram Ledger */}
          {analysis && (
            <div className="border-t border-[#D6D0C4] pt-6 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-editorial text-base font-bold text-[#0F172A]">
                  التوزيع اللوني والسطوع (RGB Histogram)
                </h2>
                <span className="text-xs text-[#57534E] tabular-nums">
                  السطوع {analysis.histogram.avgBrightness}% · التشبع {analysis.histogram.avgSaturation}%
                </span>
              </div>

              <div className="h-32 w-full bg-[#0F172A] p-3 border border-[#0F172A]/20">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="w-full h-full"
                  role="img"
                  aria-label="مخطط توزيع الألوان والسطوع"
                >
                  <path
                    d={buildHistogramPath(analysis.histogram.luma)}
                    fill="rgba(250,248,244,0.16)"
                    stroke="rgba(250,248,244,0.5)"
                    strokeWidth="0.6"
                  />
                  <path
                    d={buildHistogramPath(analysis.histogram.r)}
                    fill="rgba(185,28,28,0.28)"
                    stroke="rgba(239,68,68,0.85)"
                    strokeWidth="0.7"
                  />
                  <path
                    d={buildHistogramPath(analysis.histogram.g)}
                    fill="rgba(22,101,52,0.24)"
                    stroke="rgba(74,222,128,0.75)"
                    strokeWidth="0.7"
                  />
                  <path
                    d={buildHistogramPath(analysis.histogram.b)}
                    fill="rgba(51,65,85,0.28)"
                    stroke="rgba(148,163,184,0.8)"
                    strokeWidth="0.7"
                  />
                </svg>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#D6D0C4] pb-4">
                <div>
                  <div className="text-xs text-[#57534E]">السطوع العام</div>
                  <div className="text-xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                    {analysis.histogram.avgBrightness}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#57534E]">تشبع الألوان</div>
                  <div className="text-xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                    {analysis.histogram.avgSaturation}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#57534E]">حدة التباين</div>
                  <div className="text-xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                    {analysis.histogram.contrastScore}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#57534E]">اقتطاع السطوع</div>
                  <div
                    className={`text-xl font-bold tabular-nums mt-0.5 ${
                      analysis.histogram.highClipPercent > 8
                        ? 'text-[#B91C1C]'
                        : 'text-[#0F172A]'
                    }`}
                  >
                    {analysis.histogram.highClipPercent}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Side Metadata & Checklist Column (5 cols) */}
        <div className="lg:col-span-5 space-y-8">
          {/* EXIF Archival Table */}
          <section className="space-y-3">
            <div className="flex items-baseline justify-between gap-2 border-b-2 border-[#0F172A] pb-2">
              <h2 className="font-editorial text-base font-bold text-[#0F172A]">
                بطاقة البيانات الوصفية (EXIF)
              </h2>
              <span
                className={`text-xs font-bold ${
                  metadata?.hasExif ? 'text-[#166534]' : 'text-[#B91C1C]'
                }`}
              >
                {metadata?.hasExif ? 'ترويسة EXIF متوفرة' : 'بلا ترويسة EXIF'}
              </span>
            </div>

            {metadata && (
              <dl className="divide-y divide-[#D6D0C4] text-xs">
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E]">الأبعاد والنسبة</dt>
                  <dd className="tabular-nums font-bold text-[#0F172A]">
                    {metadata.width} × {metadata.height} ({metadata.aspectRatio})
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E]">الصيغة والحجم</dt>
                  <dd className="tabular-nums font-semibold text-[#0F172A]">
                    {metadata.fileType.replace('image/', '').toUpperCase()} ·{' '}
                    {formatFileSize(metadata.fileSizeBytes)}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E]">الكاميرا</dt>
                  <dd className="text-[#0F172A] font-medium truncate max-w-[190px]">
                    {metadata.make || metadata.model
                      ? `${metadata.make ?? ''} ${metadata.model ?? ''}`.trim()
                      : 'غير مسجّلة في الملف'}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E]">برنامج التعديل</dt>
                  <dd
                    className={`truncate max-w-[190px] ${
                      metadata.software
                        ? 'text-[#B91C1C] font-bold'
                        : 'text-[#57534E]'
                    }`}
                  >
                    {metadata.software || 'لا يوجد أثر مسجّل'}
                  </dd>
                </div>
                <div className="py-3 flex items-center justify-between gap-4">
                  <dt className="text-[#57534E]">تاريخ الالتقاط</dt>
                  <dd className="tabular-nums text-[#0F172A]">
                    {metadata.dateTime || 'غير مسجّل'}
                  </dd>
                </div>
              </dl>
            )}

            <p className="text-xs text-[#475569] leading-relaxed bg-[#F2EFE8] p-3.5 border border-[#D6D0C4]">
              {metadata?.hasExif
                ? 'قرأ المتصفح بيانات الكاميرا من ترويسة الملف مباشرة. طابق التاريخ مع توقيت الخبر المعلن.'
                : 'لا يحتوي الملف على ترويسة EXIF؛ هذا شائع في الصور المولّدة آلياً وكذلك الصور المعاد إرسالها عبر تطبيقات المراسلة.'}
            </p>
          </section>

          {/* Semiotic Manual Checklist */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-2 border-b-2 border-[#0F172A] pb-2">
              <div>
                <h2 className="font-editorial text-base font-bold text-[#0F172A]">
                  قائمة الفحص السيميائي
                </h2>
                <p className="text-xs text-[#57534E] mt-0.5">
                  قيّم 4 معايير على الأقل لتسجيل تقرير الفحص (+15 نقطة)
                </p>
              </div>
              <span className="text-sm font-bold tabular-nums text-[#0F172A]">
                {checklistSummary.answered}/{checklistSummary.total}
              </span>
            </div>

            <div className="divide-y divide-[#D6D0C4]">
              {CHECKLIST_ITEMS.map((item) => {
                const state = checklist[item.id] || 'unset';
                return (
                  <div key={item.id} className="py-4 space-y-2.5">
                    <div>
                      <div className="text-xs font-bold text-[#0F172A]">
                        {item.title}
                      </div>
                      <p className="text-xs text-[#475569] leading-relaxed mt-0.5">
                        {item.question}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((prev) => ({
                            ...prev,
                            [item.id]: state === 'ok' ? 'unset' : 'ok',
                          }))
                        }
                        className={`min-h-[48px] text-xs font-bold flex items-center justify-center gap-2 border press-tactile cursor-pointer ${
                          state === 'ok'
                            ? 'bg-[#166534] text-[#FAF8F4] border-[#166534]'
                            : 'bg-[#FAF8F4] text-[#334155] border-[#D6D0C4] hover:border-[#0F172A]'
                        }`}
                      >
                        <IconCheckMark className="w-4 h-4" />
                        <span>متسق</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setChecklist((prev) => ({
                            ...prev,
                            [item.id]: state === 'suspect' ? 'unset' : 'suspect',
                          }))
                        }
                        className={`min-h-[48px] text-xs font-bold flex items-center justify-center gap-2 border press-tactile cursor-pointer ${
                          state === 'suspect'
                            ? 'bg-[#B91C1C] text-[#FAF8F4] border-[#B91C1C]'
                            : 'bg-[#FAF8F4] text-[#334155] border-[#D6D0C4] hover:border-[#0F172A]'
                        }`}
                      >
                        <IconAlertMark className="w-4 h-4" />
                        <span>موضع شك</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {checklistSummary.answered >= 4 && (
              <div
                className={`p-4 border-t-2 border-b space-y-3 reveal-calm ${
                  checklistSummary.suspect >= 2
                    ? 'bg-[#FDF2F2] border-[#B91C1C]'
                    : checklistSummary.suspect === 1
                    ? 'bg-[#F2EFE8] border-[#0F172A]'
                    : 'bg-[#F2F8F4] border-[#166534]'
                }`}
              >
                <div className="text-xs font-bold text-[#0F172A] leading-relaxed">
                  {checklistSummary.suspect >= 2
                    ? 'نتيجة الفحص: قرائن تلاعب متعددة — لا تعتمد هذه الصورة دون مصدر مستقل.'
                    : checklistSummary.suspect === 1
                    ? 'نتيجة الفحص: توجد نقطة واحدة تستدعي بحثاً عكسياً قبل النشر.'
                    : 'نتيجة الفحص: العناصر البصرية والتقنية متسقة مبدئياً.'}
                </div>
                <button
                  type="button"
                  disabled={auditSaved}
                  onClick={handleSaveAudit}
                  className={`w-full min-h-[48px] text-xs font-bold press-tactile ${
                    auditSaved
                      ? 'bg-[#166534] text-[#FAF8F4] cursor-default'
                      : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] cursor-pointer'
                  }`}
                >
                  {auditSaved
                    ? 'تم حفظ تقرير الفحص (+15 نقطة بصيرة)'
                    : 'اعتماد تقرير الفحص (+15 نقطة بصيرة)'}
                </button>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
