import React, { useState } from 'react';
import { SIMULATOR_IMAGE_URL } from '../data/baseeraData';
import { AwarenessRankInfo, NavTab, UserProgress, VisualTip } from '../types';
import { getRankProgressPercent } from '../utils/storage';
import {
  AnimatedNumber,
  IconArrowLeft,
  IconChevronLeft,
  IconChevronRight,
  IconDossierVerify,
  IconForensicLoupe,
  IconObservatory,
} from './Icons';
import { ResilientImage } from './ResilientImage';

interface HomeSectionProps {
  progress: UserProgress;
  rank: AwarenessRankInfo;
  totalCases: number;
  totalModules: number;
  tips: VisualTip[];
  onNavigate: (tab: NavTab) => void;
  onJumpToSimulator: (mode: 'crop' | 'lighting' | 'angle') => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({
  progress,
  rank,
  totalCases,
  totalModules,
  tips,
  onNavigate,
  onJumpToSimulator,
}) => {
  const [tipIndex, setTipIndex] = useState(0);

  const safeTips = tips.length > 0 ? tips : [];
  const currentTip = safeTips[tipIndex % Math.max(1, safeTips.length)];

  const attemptedValues = Object.values(progress.quizAttempts);
  const completedCasesCount = attemptedValues.length;
  const correctCasesCount = attemptedValues.filter((a) => a.isCorrect).length;
  const accuracy =
    completedCasesCount > 0
      ? Math.round((correctCasesCount / completedCasesCount) * 100)
      : null;

  const progressPercent = getRankProgressPercent(progress.points);

  const handleNextTip = () => {
    if (safeTips.length <= 1) return;
    setTipIndex((prev) => (prev + 1) % safeTips.length);
  };

  const handlePrevTip = () => {
    if (safeTips.length <= 1) return;
    setTipIndex((prev) => (prev - 1 + safeTips.length) % safeTips.length);
  };

  return (
    <div className="space-y-12">
      {/* Asymmetric Editorial Lead: No Card Box, Pure Broadsheet Hierarchy */}
      <section aria-label="الافتتاحية ومؤشر البصيرة" className="space-y-8">
        <div className="border-b-2 border-[#0F172A] pb-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#475569]">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#0F172A]">دفتر التحقق البصري</span>
            <span aria-hidden="true">/</span>
            <span>قراءة الصورة وكشف التضليل الرقمي</span>
          </div>
          <span className="tabular-nums">
            {totalCases} ملفات تحقق نشطة · معالجة محلية على جهازك
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Primary Asymmetric Column (7 cols): Editorial Headline + Sharp Archival Specimen */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="font-editorial text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] leading-[1.3]">
              اقرأ الصورة كما يقرأها المحقّق، لا كما يمرّرها الخبر العاجل.
            </h1>

            <p className="text-base text-[#334155] leading-8 max-w-2xl">
              تُختبر مصداقية الصورة في تفاصيلها الصامتة: اتجاه الظلال، حروف اللافتات، وحدود الإطار المقتطع. اختر ملفاً للتحقق أو افحص صورتك مباشرة في المختبر.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center justify-center gap-3 min-h-[48px] px-6 py-3 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-sm font-bold press-tactile whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
              >
                <span>
                  {completedCasesCount > 0 && completedCasesCount < totalCases
                    ? 'متابعة ملفات التحقق'
                    : 'افتح تحدي حقيقي أم تلاعب'}
                </span>
                <IconArrowLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('analyzer')}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-5 py-3 border border-[#0F172A] bg-transparent hover:bg-[#F2EFE8] text-[#0F172A] text-sm font-semibold press-tactile whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F172A]"
              >
                <IconForensicLoupe className="w-4 h-4" />
                <span>فحص صورة من جهازك</span>
              </button>
            </div>
          </div>

          {/* Secondary Asymmetric Margin Ledger (5 cols): User Awareness Rank & Progress */}
          <aside
            aria-label="سجل مستوى البصيرة"
            className="lg:col-span-5 bg-[#F2EFE8] border border-[#D6D0C4] p-6 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#D6D0C4] pb-4">
              <div className="space-y-1">
                <div className="text-xs font-semibold text-[#57534E]">
                  مستوى البصيرة البصرية
                </div>
                <div className="font-editorial text-2xl font-bold text-[#0F172A]">
                  {rank.title}
                </div>
              </div>
              <div className="text-left">
                <AnimatedNumber
                  value={progress.points}
                  className="font-editorial text-4xl font-extrabold text-[#0F172A] leading-none block"
                />
                <span className="text-xs text-[#57534E]">نقطة بصيرة</span>
              </div>
            </div>

            <p className="text-sm text-[#334155] leading-relaxed">
              {rank.subtitle}
            </p>

            {/* Hairline Progress Rule to Next Rank */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>
                  {rank.nextRankTitle
                    ? `التقدم نحو رتبة ${rank.nextRankTitle}`
                    : 'بلغت أعلى رتبة في السجل'}
                </span>
                <span className="tabular-nums font-semibold text-[#0F172A]">
                  {progressPercent}%
                </span>
              </div>
              <div className="h-[3px] w-full bg-[#D6D0C4] overflow-hidden">
                <div
                  className="h-full bg-[#0F172A] transition-all duration-200 editorial-ease"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              {rank.nextRankPoints !== null && (
                <div className="text-xs text-[#57534E] tabular-nums">
                  المتبقي {Math.max(0, rank.nextRankPoints - progress.points)} نقطة للرتبة التالية
                </div>
              )}
            </div>

            {/* Clean Inline Unboxed Ledger Stats */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#D6D0C4]">
              <div>
                <div className="text-xs text-[#57534E]">ملفات التحقق</div>
                <div className="text-lg font-bold tabular-nums text-[#0F172A] mt-0.5">
                  {completedCasesCount}/{totalCases}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#57534E]">دقة الحكم</div>
                <div className="text-lg font-bold tabular-nums text-[#0F172A] mt-0.5">
                  {accuracy !== null ? `${accuracy}%` : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#57534E]">صور مفحوصة</div>
                <div className="text-lg font-bold tabular-nums text-[#0F172A] mt-0.5">
                  {progress.inspectedCount}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Switchable Daily Visual Tip: Frameless Editorial Pull-Note with Oversized Index */}
      {currentTip && (
        <section
          aria-label="ملاحظة بصرية يومية"
          className="border-t border-b border-[#0F172A]/20 py-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-3 flex md:flex-col items-baseline justify-between gap-2">
              <div className="font-editorial text-5xl font-extrabold tabular-nums text-[#0F172A]/20 leading-none select-none">
                {String(tipIndex + 1).padStart(2, '0')}
              </div>
              <div className="text-xs text-[#475569] space-y-1">
                <div className="font-bold text-[#B91C1C]">نصيحة بصرية يومية</div>
                <div>
                  {currentTip.category} ·{' '}
                  <span className="tabular-nums">
                    {tipIndex + 1} من {safeTips.length}
                  </span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 space-y-3">
              <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#0F172A] leading-snug">
                {currentTip.title}
              </h2>
              <p className="text-sm sm:text-base text-[#334155] leading-8">
                {currentTip.body}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <p className="text-xs text-[#57534E]">{currentTip.exampleNote}</p>
                {currentTip.simulatorMode && (
                  <button
                    type="button"
                    onClick={() => onJumpToSimulator(currentTip.simulatorMode!)}
                    className="inline-flex items-center gap-2 min-h-[48px] px-1 text-xs font-bold text-[#0F172A] hover:text-[#B91C1C] underline underline-offset-4 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>اختبرها في المحاكي</span>
                    <IconArrowLeft className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handlePrevTip}
                aria-label="النصيحة السابقة"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center border border-[#D6D0C4] bg-[#FAF8F4] hover:bg-[#F2EFE8] text-[#0F172A] press-tactile cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
              >
                <IconChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextTip}
                aria-label="النصيحة التالية"
                className="min-h-[48px] min-w-[48px] flex items-center justify-center border border-[#D6D0C4] bg-[#FAF8F4] hover:bg-[#F2EFE8] text-[#0F172A] press-tactile cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
              >
                <IconChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Asymmetric Three Core Tools: Editorial Index List + Sharp Archival Figure */}
      <section aria-label="أقسام ومختبرات المنصة" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 divide-y divide-[#D6D0C4] border-t border-b border-[#D6D0C4]">
          {/* Tool 01 */}
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="group w-full text-right py-6 flex items-start justify-between gap-6 hover:bg-[#F2EFE8]/60 px-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
          >
            <div className="flex items-start gap-4 min-w-0">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#0F172A]/35 pt-0.5 shrink-0">
                01
              </span>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <IconDossierVerify className="w-4 h-4 text-[#0F172A]" />
                  <span className="tabular-nums">
                    أُنجز {completedCasesCount} من {totalCases} ملفات
                  </span>
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#0F172A] group-hover:text-[#B91C1C] transition-colors">
                  مختبر «حقيقي أم تلاعب؟»
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  ست حالات ميدانية ورقمية تختبر قدرتك على التمييز بين التصوير التوثيقي والذكاء الاصطناعي والتركيب اللوني مع تعيين الأدلة مباشرة على الصورة.
                </p>
              </div>
            </div>
            <IconArrowLeft className="w-5 h-5 text-[#0F172A] shrink-0 mt-2 transition-transform duration-150 group-hover:-translate-x-1" />
          </button>

          {/* Tool 02 */}
          <button
            type="button"
            onClick={() => onNavigate('analyzer')}
            className="group w-full text-right py-6 flex items-start justify-between gap-6 hover:bg-[#F2EFE8]/60 px-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
          >
            <div className="flex items-start gap-4 min-w-0">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#0F172A]/35 pt-0.5 shrink-0">
                02
              </span>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <IconForensicLoupe className="w-4 h-4 text-[#0F172A]" />
                  <span className="tabular-nums">
                    {progress.inspectedCount} صور خضعت للفحص
                  </span>
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#0F172A] group-hover:text-[#B91C1C] transition-colors">
                  فاحص الصور الجنائي
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  معمل فحص محلي داخل متصفحك: تحليل مستوى الخطأ (ELA)، خريطة حواف Sobel، التوزيع اللوني RGB، قارئ EXIF، وقائمة تحقق سيميائي.
                </p>
              </div>
            </div>
            <IconArrowLeft className="w-5 h-5 text-[#0F172A] shrink-0 mt-2 transition-transform duration-150 group-hover:-translate-x-1" />
          </button>

          {/* Tool 03 */}
          <button
            type="button"
            onClick={() => onNavigate('observatory')}
            className="group w-full text-right py-6 flex items-start justify-between gap-6 hover:bg-[#F2EFE8]/60 px-2 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0F172A]"
          >
            <div className="flex items-start gap-4 min-w-0">
              <span className="font-editorial text-2xl font-bold tabular-nums text-[#0F172A]/35 pt-0.5 shrink-0">
                03
              </span>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-[#57534E]">
                  <IconObservatory className="w-4 h-4 text-[#0F172A]" />
                  <span className="tabular-nums">
                    أكملت {progress.completedModules.length} من {totalModules} ملفات منهجية
                  </span>
                </div>
                <h3 className="font-editorial text-xl font-bold text-[#0F172A] group-hover:text-[#B91C1C] transition-colors">
                  المرصد البصري والمحاكي
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  شاهد عملياً كيف يقلب القصّ الانتقائي أو تغيير الإضاءة وزاوية العدسة معنى لقطة حقيقية واحدة، وراجع منهجية SIFT للتحقق.
                </p>
              </div>
            </div>
            <IconArrowLeft className="w-5 h-5 text-[#0F172A] shrink-0 mt-2 transition-transform duration-150 group-hover:-translate-x-1" />
          </button>
        </div>

        {/* Sharp-edged Archival Figure Plate (5 cols) */}
        <figure className="lg:col-span-5 space-y-3">
          <div className="border border-[#0F172A]/20 bg-[#F2EFE8] p-2">
            <div className="aspect-[4/3] overflow-hidden">
              <ResilientImage
                src={SIMULATOR_IMAGE_URL}
                alt="لقطة أرشيفية لساحة عامة توضح أثر الإطار الكامل مقابل الاقتطاع"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <figcaption className="text-xs text-[#475569] leading-relaxed flex items-start justify-between gap-4">
            <span>
              <strong className="text-[#0F172A]">الشكل 01 —</strong> الإطار الكامل لساحة المدينة: نقاش جانبي على اليسار يقابله هدوء كامل في بقية الساحة. قصّ الصورة وحده يغيّر الخبر.
            </span>
          </figcaption>
          <button
            type="button"
            onClick={() => onJumpToSimulator('crop')}
            className="inline-flex items-center gap-2 min-h-[48px] text-xs font-bold text-[#B91C1C] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <span>جرّب قصّ هذه الصورة في المرصد</span>
            <IconArrowLeft className="w-3.5 h-3.5" />
          </button>
        </figure>
      </section>

      {/* Frameless Rank Ledger Strip */}
      <section aria-label="سلم رتب البصيرة" className="border-t border-[#D6D0C4] pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <h2 className="font-editorial text-lg font-bold text-[#0F172A]">
            سلّم التدرّج في مؤشر البصيرة
          </h2>
          <span className="text-xs text-[#57534E]">
            يُحفظ رصيدك تلقائياً في ذاكرة المتصفح
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              num: '01',
              title: 'مبتدئ',
              range: '0 – 99 نقطة',
              desc: 'التوقف أمام الصورة قبل مشاركتها وملاحظة العلامات الظاهرة.',
              active: rank.id === 'beginner',
            },
            {
              num: '02',
              title: 'فاحص بصري',
              range: '100 – 249 نقطة',
              desc: 'قراءة الظلال واللافتات والبيانات الوصفية والتمييز بين التوثيق والتلاعب.',
              active: rank.id === 'inspector',
            },
            {
              num: '03',
              title: 'خبير سيميائي',
              range: '250+ نقطة',
              desc: 'تفكيك التأطير والإضاءة وزاوية العدسة ودمج التحليل التقني بالسياق.',
              active: rank.id === 'semiotic_expert',
            },
          ].map((tier) => (
            <div
              key={tier.num}
              className={`pt-4 border-t-2 ${
                tier.active ? 'border-[#B91C1C]' : 'border-[#D6D0C4]'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2 mb-1.5">
                <span className="font-editorial text-base font-bold text-[#0F172A]">
                  {tier.num}. {tier.title}
                </span>
                <span className="text-xs tabular-nums text-[#57534E]">
                  {tier.range}
                </span>
              </div>
              <p className="text-xs text-[#475569] leading-relaxed">{tier.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
