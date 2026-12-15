import React, { useEffect, useState } from 'react';
import { SIMULATOR_IMAGE_URL } from '../data/baseeraData';
import { LiteracyModule } from '../types';
import {
  IconAlertMark,
  IconCameraAngle,
  IconCheckMark,
  IconChevronDown,
  IconCrop,
  IconReset,
  IconSunLight,
} from './Icons';
import { ResilientImage } from './ResilientImage';

export type SimulatorMode = 'crop' | 'lighting' | 'angle';
type CropPreset = 'full' | 'alarmist' | 'promotional';

interface ObservatorySectionProps {
  modules: LiteracyModule[];
  completedModules: string[];
  initialSimulatorMode?: SimulatorMode;
  onCompleteModule: (mod: LiteracyModule) => void;
}

const CROP_PRESETS: Record<
  CropPreset,
  {
    label: string;
    headline: string;
    toneLabel: string;
    toneClass: string;
    analysis: string;
    transform: string;
    origin: string;
  }
> = {
  full: {
    label: 'الإطار الكامل (المشهد الحقيقي)',
    headline: '«نقاش جانبي بين شخصين بجوار لافتة، بينما تستمر الحياة الهادئة في الساحة»',
    toneLabel: 'سياق مكتمل ومتوازن',
    toneClass: 'bg-[#F2F8F4] border-[#166534] text-[#0F172A]',
    analysis:
      'رؤية الإطار كاملاً تضع الحدث في حجمه الحقيقي: جدال محدود على يسار الساحة مقابل عشرات الروّاد الجالسين باطمئنان حول طاولات المقهى.',
    transform: 'scale(1)',
    origin: '50% 50%',
  },
  alarmist: {
    label: 'قصّ مثير للهلع (الطرف الأيسر فقط)',
    headline: '«عاجل: احتجاجات غاضبة ومشادات حادة تشتعل في قلب الساحة العامة!»',
    toneLabel: 'تضليل بالاقتطاع وتضخيم التوتر',
    toneClass: 'bg-[#FDF2F2] border-[#B91C1C] text-[#0F172A]',
    analysis:
      'لم يُعدَّل بكسل واحد في الصورة، لكن استبعاد النصف الأيمن أوهم المشاهد بأن الساحة بأكملها تشهد اضطراباً واسعاً.',
    transform: 'scale(2.15)',
    origin: '18% 64%',
  },
  promotional: {
    label: 'قصّ دعائي انتقائي (الطرف الأيمن فقط)',
    headline: '«أجواء مثالية وهدوء تام يعمّ الساحة دون أي مظاهر اعتراض»',
    toneLabel: 'تضليل بالاقتطاع وإخفاء الاعتراض',
    toneClass: 'bg-[#F2EFE8] border-[#0F172A] text-[#0F172A]',
    analysis:
      'الاقتطاع نحو اليمين محا وجود اللافتة والنقاش الحاد بالكامل، مقدّماً رواية انتقائية تخفي جزءاً فعلياً من الواقع.',
    transform: 'scale(1.95)',
    origin: '85% 68%',
  },
};

export const ObservatorySection: React.FC<ObservatorySectionProps> = ({
  modules,
  completedModules,
  initialSimulatorMode = 'crop',
  onCompleteModule,
}) => {
  const [simMode, setSimMode] = useState<SimulatorMode>(initialSimulatorMode);
  const [cropPreset, setCropPreset] = useState<CropPreset>('full');

  // Lighting simulator controls
  const [warmth, setWarmth] = useState<number>(0);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [vignette, setVignette] = useState<number>(0);

  // Camera angle simulator controls (-35 low to +35 high)
  const [cameraAngle, setCameraAngle] = useState<number>(0);

  // Expanded literacy module
  const [openModuleId, setOpenModuleId] = useState<string>(modules[0]?.id || '');

  useEffect(() => {
    setSimMode(initialSimulatorMode);
  }, [initialSimulatorMode]);

  const activeCrop = CROP_PRESETS[cropPreset];

  const lightingAnalysis = (() => {
    if (contrast >= 130 && (saturation <= 65 || warmth <= -15)) {
      return {
        label: 'إيحاء بالأزمة والخطر',
        colorClass: 'bg-[#FDF2F2] border-[#B91C1C]',
        text: 'رفع التباين مع الألوان الباردة أو الباهتة يخلق توتراً بصرياً يدفع المشاهد لتفسير مشهد عادي كحدث قاتم أو أزمة.',
      };
    }
    if (warmth >= 15 && saturation >= 115) {
      return {
        label: 'تجميل دعائي دافئ',
        colorClass: 'bg-[#F2EFE8] border-[#0F172A]',
        text: 'رفع الدفء اللوني والتشبع يمنح المشهد جاذبية مصطنعة تُستخدم في الحملات الترويجية لإثارة الارتياح السريع.',
      };
    }
    return {
      label: 'إضاءة توثيقية متوازنة',
      colorClass: 'bg-[#F2F8F4] border-[#166534]',
      text: 'الإضاءة المحايدة قريبة من الرؤية البشرية الطبيعية وتسمح بقراءة التفاصيل دون توجيه عاطفي قسري.',
    };
  })();

  const angleInfo = (() => {
    if (cameraAngle <= -12) {
      return {
        label: 'زاوية منخفضة (Low Angle)',
        effect: 'تضخيم الحضور والسلطة',
        toneClass: 'bg-[#F2EFE8] border-[#0F172A]',
        detail:
          'وضع العدسة أسفل مستوى العين يجعل الهدف يعلو فوق المشاهد نفسياً؛ تُستخدم في الصور السياسية والدعائية لتعظيم القوة أو التهديد.',
      };
    }
    if (cameraAngle >= 12) {
      return {
        label: 'زاوية مرتفعة (High Angle)',
        effect: 'التقزيم أو المراقبة الفوقية',
        toneClass: 'bg-[#FDF2F2] border-[#B91C1C]',
        detail:
          'التصوير من الأعلى نحو الأسفل يقلل من الثقل البصري للهدف ويجعله يبدو محاصراً أو ضعيفاً أمام نظرة المراقب.',
      };
    }
    return {
      label: 'مستوى العين (Eye Level)',
      effect: 'الحياد والندية الصحفية',
      toneClass: 'bg-[#F2F8F4] border-[#166534]',
      detail:
        'الزاوية الأكثر موضوعية؛ تضع المشاهد على مستوى واحد مع الشخص داخل الإطار دون تضخيم أو انتقاص.',
    };
  })();

  const rad = (cameraAngle * Math.PI) / 180;
  const arcRadius = 115;
  const subjectX = 245;
  const subjectY = 128;
  const camX = subjectX - Math.cos(rad) * arcRadius;
  const camY = subjectY - Math.sin(rad) * arcRadius;

  const applyLightingPreset = (preset: 'neutral' | 'crisis' | 'warm') => {
    if (preset === 'neutral') {
      setWarmth(0);
      setContrast(100);
      setSaturation(100);
      setVignette(0);
    } else if (preset === 'crisis') {
      setWarmth(-28);
      setContrast(145);
      setSaturation(48);
      setVignette(55);
    } else {
      setWarmth(26);
      setContrast(108);
      setSaturation(130);
      setVignette(12);
    }
  };

  return (
    <div className="space-y-12">
      {/* Masthead */}
      <div className="border-b-2 border-[#0F172A] pb-4 space-y-1">
        <div className="text-xs text-[#475569] flex items-center gap-2">
          <span className="font-bold text-[#0F172A]">المرصد البصري</span>
          <span aria-hidden="true">/</span>
          <span>محاكاة عملية لقواعد السيميائيات ودليل التحقق</span>
        </div>
        <h1 className="font-editorial text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
          كيف تصنع الكاميرا معنى الصورة؟
        </h1>
      </div>

      {/* Part 1: Frameless Interactive Manipulation Simulator */}
      <section aria-label="محاكي صناعة المعنى البصري" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#D6D0C4] pb-4">
          <p className="text-sm text-[#334155]">
            بدّل بين أدوات القصّ والإضاءة والزاوية لملاحظة أثر كل قرار تحريري على قراءة المشهد.
          </p>

          <div
            className="inline-flex items-center border border-[#D6D0C4] bg-[#F2EFE8] self-start"
            role="tablist"
            aria-label="أنماط المحاكي"
          >
            {[
              { id: 'crop' as SimulatorMode, label: 'القصّ الانتقائي', Icon: IconCrop },
              { id: 'lighting' as SimulatorMode, label: 'الإضاءة واللون', Icon: IconSunLight },
              { id: 'angle' as SimulatorMode, label: 'زاوية العدسة', Icon: IconCameraAngle },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={simMode === id}
                onClick={() => setSimMode(id)}
                className={`inline-flex items-center gap-2 min-h-[48px] px-4 text-xs font-bold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  simMode === id
                    ? 'bg-[#0F172A] text-[#FAF8F4]'
                    : 'text-[#334155] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Mode 1: Selective Cropping */}
        {simMode === 'crop' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start reveal-calm">
            <div className="lg:col-span-7 space-y-3">
              <div className="relative overflow-hidden border border-[#0F172A]/25 bg-[#0F172A] aspect-[4/3]">
                <ResilientImage
                  src={SIMULATOR_IMAGE_URL}
                  alt="تجربة القص الانتقائي لساحة المدينة"
                  className="w-full h-full object-cover transition-transform duration-250 editorial-ease"
                  style={{
                    transform: activeCrop.transform,
                    transformOrigin: activeCrop.origin,
                  }}
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0F172A]/95 via-[#0F172A]/70 to-transparent p-5 text-[#FAF8F4]">
                  <div className="text-xs text-[#CBD5E1] mb-1">
                    العنوان الذي يصنعه هذا الإطار:
                  </div>
                  <p className="font-editorial text-sm sm:text-base font-bold leading-snug">
                    {activeCrop.headline}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="space-y-2">
                <div className="text-xs font-bold text-[#57534E]">
                  اختر طريقة الاقتطاع لنفس الصورة الأصلية:
                </div>
                {(Object.keys(CROP_PRESETS) as CropPreset[]).map((key) => {
                  const preset = CROP_PRESETS[key];
                  const active = cropPreset === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setCropPreset(key)}
                      className={`w-full text-right min-h-[48px] px-4 py-3 border text-xs font-bold transition-colors press-tactile cursor-pointer ${
                        active
                          ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A]'
                          : 'bg-[#FAF8F4] text-[#0F172A] border-[#D6D0C4] hover:border-[#0F172A]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>

              <div className={`border-t-2 border-b p-4 space-y-1.5 ${activeCrop.toneClass}`}>
                <div className="font-editorial text-xs font-bold">{activeCrop.toneLabel}</div>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {activeCrop.analysis}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mode 2: Lighting & Color Grading */}
        {simMode === 'lighting' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start reveal-calm">
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden border border-[#0F172A]/25 bg-[#0F172A] aspect-[4/3]">
                <ResilientImage
                  src={SIMULATOR_IMAGE_URL}
                  alt="محاكاة التلاعب بالإضاءة واللون"
                  className="w-full h-full object-cover transition-all duration-150"
                  style={{
                    filter: `contrast(${contrast}%) saturate(${saturation}%) sepia(${
                      warmth > 0 ? warmth : 0
                    }%) hue-rotate(${warmth < 0 ? warmth * 0.8 : 0}deg)`,
                  }}
                />
                {warmth < 0 && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundColor: `rgba(15, 23, 42, ${Math.abs(warmth) / 115})`,
                      mixBlendMode: 'multiply',
                    }}
                  />
                )}
                {vignette > 0 && (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(circle, transparent 42%, rgba(15,23,42,${
                        vignette / 100
                      }) 100%)`,
                    }}
                  />
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => applyLightingPreset('neutral')}
                  className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] hover:border-[#0F172A] text-xs font-bold text-[#0F172A] press-tactile cursor-pointer"
                >
                  توثيق محايد
                </button>
                <button
                  type="button"
                  onClick={() => applyLightingPreset('crisis')}
                  className="min-h-[48px] px-3.5 border border-[#B91C1C]/40 bg-[#FDF2F2] hover:border-[#B91C1C] text-xs font-bold text-[#B91C1C] press-tactile cursor-pointer"
                >
                  طابع الأزمة
                </button>
                <button
                  type="button"
                  onClick={() => applyLightingPreset('warm')}
                  className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#F2EFE8] hover:border-[#0F172A] text-xs font-bold text-[#0F172A] press-tactile cursor-pointer"
                >
                  تجميل دعائي
                </button>
              </div>

              <div className="space-y-4 bg-[#F2EFE8] border border-[#D6D0C4] p-5">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="warmth-slider" className="font-bold text-[#0F172A]">
                      حرارة اللون (بارد ↔ دافئ)
                    </label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {warmth > 0 ? `+${warmth}` : warmth}
                    </span>
                  </div>
                  <input
                    id="warmth-slider"
                    type="range"
                    min={-40}
                    max={40}
                    value={warmth}
                    onChange={(e) => setWarmth(Number(e.target.value))}
                    className="w-full archival-slider"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="contrast-slider" className="font-bold text-[#0F172A]">
                      التباين الدرامي
                    </label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {contrast}%
                    </span>
                  </div>
                  <input
                    id="contrast-slider"
                    type="range"
                    min={75}
                    max={165}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full archival-slider"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="sat-slider" className="font-bold text-[#0F172A]">
                      التشبع اللوني
                    </label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {saturation}%
                    </span>
                  </div>
                  <input
                    id="sat-slider"
                    type="range"
                    min={20}
                    max={160}
                    value={saturation}
                    onChange={(e) => setSaturation(Number(e.target.value))}
                    className="w-full archival-slider"
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <label htmlFor="vig-slider" className="font-bold text-[#0F172A]">
                      التظليل المحيطي (Vignette)
                    </label>
                    <span className="tabular-nums font-bold text-[#0F172A]">
                      {vignette}%
                    </span>
                  </div>
                  <input
                    id="vig-slider"
                    type="range"
                    min={0}
                    max={75}
                    value={vignette}
                    onChange={(e) => setVignette(Number(e.target.value))}
                    className="w-full archival-slider"
                  />
                </div>
              </div>

              <div className={`border-t-2 border-b p-4 space-y-1 ${lightingAnalysis.colorClass}`}>
                <div className="font-editorial text-xs font-bold text-[#0F172A]">
                  {lightingAnalysis.label}
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {lightingAnalysis.text}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mode 3: Camera Angle Semiotics */}
        {simMode === 'angle' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start reveal-calm">
            <div className="lg:col-span-7 bg-[#0F172A] p-6 text-[#FAF8F4] border border-[#0F172A] space-y-4">
              <div className="flex items-center justify-between text-xs text-[#CBD5E1]">
                <span>مخطط ارتفاع العدسة مقابل الهدف</span>
                <span className="tabular-nums font-bold text-[#FAF8F4]">
                  {cameraAngle > 0 ? `+${cameraAngle}°` : `${cameraAngle}°`}
                </span>
              </div>

              <svg
                viewBox="0 0 360 220"
                className="w-full h-56 sm:h-64"
                role="img"
                aria-label="مخطط تفاعلي لزاوية الكاميرا"
              >
                <line
                  x1="24"
                  y1="194"
                  x2="336"
                  y2="194"
                  stroke="rgba(250,248,244,0.3)"
                  strokeWidth="1.5"
                />
                <line
                  x1="60"
                  y1={subjectY}
                  x2={subjectX}
                  y2={subjectY}
                  stroke="rgba(250,248,244,0.28)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <path
                  d={`M ${subjectX - Math.cos(-0.61) * arcRadius} ${
                    subjectY - Math.sin(-0.61) * arcRadius
                  } A ${arcRadius} ${arcRadius} 0 0 1 ${
                    subjectX - Math.cos(0.61) * arcRadius
                  } ${subjectY - Math.sin(0.61) * arcRadius}`}
                  fill="none"
                  stroke="rgba(250,248,244,0.2)"
                  strokeWidth="1.5"
                  strokeDasharray="3 5"
                />
                <polygon
                  points={`${camX},${camY} ${subjectX - 8},${subjectY - 38} ${
                    subjectX - 8
                  },${subjectY + 52}`}
                  fill={
                    cameraAngle >= 12 || cameraAngle <= -12
                      ? 'rgba(185,28,28,0.22)'
                      : 'rgba(250,248,244,0.12)'
                  }
                />
                <line
                  x1={camX}
                  y1={camY}
                  x2={subjectX}
                  y2={subjectY}
                  stroke={
                    cameraAngle >= 12 || cameraAngle <= -12 ? '#EF4444' : '#FAF8F4'
                  }
                  strokeWidth="1.5"
                />
                <g
                  transform={`translate(${subjectX}, 194) scale(${
                    1 - cameraAngle * 0.0065
                  })`}
                >
                  <rect
                    x="-13"
                    y="-76"
                    width="26"
                    height="76"
                    fill="#E8E2D5"
                  />
                  <circle cx="0" cy="-94" r="14" fill="#FAF8F4" />
                </g>
                <g transform={`translate(${camX}, ${camY})`}>
                  <rect
                    x="-12"
                    y="-9"
                    width="24"
                    height="18"
                    fill="#0F172A"
                    stroke="#FAF8F4"
                    strokeWidth="1.5"
                  />
                  <circle r="3.5" fill="#B91C1C" />
                </g>
              </svg>

              <div className="flex items-center justify-between text-xs text-[#94A3B8]">
                <span>موضع العدسة</span>
                <span>الحجم المُدرَك للهدف يتبدّل مع ميلان الزاوية</span>
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setCameraAngle(-28)}
                  className={`min-h-[48px] px-3.5 border text-xs font-bold press-tactile cursor-pointer ${
                    cameraAngle <= -12
                      ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A]'
                      : 'bg-[#FAF8F4] text-[#0F172A] border-[#D6D0C4]'
                  }`}
                >
                  زاوية منخفضة
                </button>
                <button
                  type="button"
                  onClick={() => setCameraAngle(0)}
                  className={`min-h-[48px] px-3.5 border text-xs font-bold press-tactile cursor-pointer ${
                    cameraAngle > -12 && cameraAngle < 12
                      ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A]'
                      : 'bg-[#FAF8F4] text-[#0F172A] border-[#D6D0C4]'
                  }`}
                >
                  مستوى العين
                </button>
                <button
                  type="button"
                  onClick={() => setCameraAngle(28)}
                  className={`min-h-[48px] px-3.5 border text-xs font-bold press-tactile cursor-pointer ${
                    cameraAngle >= 12
                      ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A]'
                      : 'bg-[#FAF8F4] text-[#0F172A] border-[#D6D0C4]'
                  }`}
                >
                  زاوية مرتفعة
                </button>
              </div>

              <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-5 space-y-2">
                <div className="flex justify-between text-xs">
                  <label htmlFor="angle-slider" className="font-bold text-[#0F172A]">
                    زاوية ميل العدسة
                  </label>
                  <span className="tabular-nums font-bold text-[#0F172A]">
                    {cameraAngle}°
                  </span>
                </div>
                <input
                  id="angle-slider"
                  type="range"
                  min={-35}
                  max={35}
                  value={cameraAngle}
                  onChange={(e) => setCameraAngle(Number(e.target.value))}
                  className="w-full archival-slider"
                />
                <div className="flex justify-between text-xs text-[#57534E]">
                  <span>منخفضة (-35°)</span>
                  <span>محايدة (0°)</span>
                  <span>مرتفعة (+35°)</span>
                </div>
              </div>

              <div className={`border-t-2 border-b p-4 space-y-1.5 ${angleInfo.toneClass}`}>
                <div className="font-editorial text-xs font-bold text-[#0F172A]">
                  {angleInfo.label}
                </div>
                <div className="text-xs font-semibold text-[#0F172A]">
                  الأثر البصري: {angleInfo.effect}
                </div>
                <p className="text-xs text-[#334155] leading-relaxed">{angleInfo.detail}</p>
              </div>

              {cameraAngle !== 0 && (
                <button
                  type="button"
                  onClick={() => setCameraAngle(0)}
                  className="inline-flex items-center gap-2 min-h-[48px] text-xs font-bold text-[#0F172A] hover:text-[#B91C1C] cursor-pointer"
                >
                  <IconReset className="w-4 h-4" />
                  <span>العودة إلى مستوى العين</span>
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Part 2: Archival Field Guide (Frameless Hairline Accordion) */}
      <section aria-label="دليل غرفة التحقق" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#0F172A] pb-3">
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#0F172A]">
              دليل غرفة التحقق البصري
            </h2>
            <p className="text-xs text-[#57534E] mt-1">
              خمسة ملفات منهجية مختصرة — إتمام كل ملف يضيف نقاطاً إلى سجل البصيرة
            </p>
          </div>
          <span className="text-xs tabular-nums font-bold text-[#0F172A]">
            مكتمل {completedModules.length} من {modules.length}
          </span>
        </div>

        <div className="divide-y divide-[#D6D0C4] border-b border-[#D6D0C4]">
          {modules.map((mod) => {
            const isOpen = openModuleId === mod.id;
            const isCompleted = completedModules.includes(mod.id);
            return (
              <div key={mod.id}>
                <button
                  type="button"
                  onClick={() => setOpenModuleId(isOpen ? '' : mod.id)}
                  aria-expanded={isOpen}
                  className="w-full text-right py-5 px-2 flex items-center justify-between gap-4 hover:bg-[#F2EFE8]/60 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <span className="font-editorial text-2xl font-extrabold tabular-nums text-[#0F172A]/25 leading-none pt-1 shrink-0">
                      {mod.index}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
                        <span>قراءة {mod.readMinutes} دقائق</span>
                        <span aria-hidden="true">/</span>
                        <span
                          className={
                            isCompleted
                              ? 'text-[#166534] font-bold'
                              : 'tabular-nums font-semibold text-[#0F172A]'
                          }
                        >
                          {isCompleted ? 'مكتمل' : `+${mod.pointsReward} نقطة`}
                        </span>
                      </div>
                      <h3 className="font-editorial text-base sm:text-lg font-bold text-[#0F172A]">
                        {mod.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#475569]">{mod.subtitle}</p>
                    </div>
                  </div>

                  <span className="min-w-[48px] min-h-[48px] flex items-center justify-center shrink-0 text-[#0F172A]">
                    <IconChevronDown
                      className={`w-5 h-5 transition-transform duration-150 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </span>
                </button>

                {isOpen && (
                  <div className="pb-6 pt-2 px-2 sm:pr-12 space-y-6 reveal-calm">
                    <p className="text-sm text-[#334155] leading-8 max-w-3xl">
                      {mod.summary}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-[#FDF2F2] border-t-2 border-[#B91C1C] p-5 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#B91C1C]">
                          <IconAlertMark className="w-4 h-4" />
                          <span>قرائن التضليل</span>
                        </div>
                        <ul className="space-y-2 text-xs text-[#334155] leading-relaxed list-disc pr-4">
                          {mod.redFlags.map((flag, i) => (
                            <li key={i}>{flag}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="bg-[#F2F8F4] border-t-2 border-[#166534] p-5 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#166534]">
                          <IconCheckMark className="w-4 h-4" />
                          <span>خطوات التحقق العملية</span>
                        </div>
                        <ul className="space-y-2 text-xs text-[#334155] leading-relaxed list-disc pr-4">
                          {mod.verificationSteps.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <button
                        type="button"
                        disabled={isCompleted}
                        onClick={() => onCompleteModule(mod)}
                        className={`inline-flex items-center gap-2 min-h-[48px] px-5 text-xs font-bold press-tactile ${
                          isCompleted
                            ? 'bg-[#F2F8F4] border border-[#166534] text-[#166534] cursor-default'
                            : 'bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] cursor-pointer'
                        }`}
                      >
                        <IconCheckMark className="w-4 h-4" />
                        <span>
                          {isCompleted
                            ? 'أتممت قراءة هذا الملف'
                            : `تسجيل إتمام الملف (+${mod.pointsReward} نقطة)`}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
