import React, { useMemo, useState } from 'react';
import { QuizAttempt, QuizCase, VerdictType } from '../types';
import {
  IconAlertMark,
  IconArrowLeft,
  IconCheckMark,
  IconForensicLoupe,
  IconReset,
  IconZoomIn,
  IconZoomOut,
} from './Icons';
import { ResilientImage } from './ResilientImage';

interface QuizLabSectionProps {
  cases: QuizCase[];
  attempts: Record<string, QuizAttempt>;
  onSubmitAnswer: (caseItem: QuizCase, chosen: VerdictType) => void;
  onResetQuiz: () => void;
  onInspectInAnalyzer: (imageUrl: string, title: string) => void;
}

export const QuizLabSection: React.FC<QuizLabSectionProps> = ({
  cases,
  attempts,
  onSubmitAnswer,
  onResetQuiz,
  onInspectInAnalyzer,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedClueId, setSelectedClueId] = useState<string | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const safeIndex = Math.min(activeIndex, Math.max(0, cases.length - 1));
  const currentCase = cases[safeIndex];
  const currentAttempt = currentCase ? attempts[currentCase.id] : undefined;

  const stats = useMemo(() => {
    const answered = cases.filter((c) => Boolean(attempts[c.id]));
    const correct = answered.filter((c) => attempts[c.id]?.isCorrect);
    return {
      total: cases.length,
      answeredCount: answered.length,
      correctCount: correct.length,
      allDone: cases.length > 0 && answered.length === cases.length,
      accuracy:
        answered.length > 0
          ? Math.round((correct.length / answered.length) * 100)
          : 0,
    };
  }, [cases, attempts]);

  if (!currentCase) {
    return (
      <section className="border-t-2 border-b border-[#0F172A] py-12 max-w-2xl space-y-3">
        <div className="text-xs font-bold text-[#B91C1C]">الأرشيف فارغ مؤقتاً</div>
        <h1 className="font-editorial text-2xl font-bold text-[#0F172A]">
          جميع ملفات التحقق مخفية حالياً
        </h1>
        <p className="text-sm text-[#475569] leading-relaxed">
          لا توجد حالات نشطة للعرض في المختبر. أعد إظهار ملف واحد على الأقل أو أضف حالة جديدة من لوحة التحرير ليعود التحدي إلى العمل.
        </p>
      </section>
    );
  }

  const handleSelectCase = (index: number) => {
    setActiveIndex(index);
    setSelectedClueId(null);
    setIsZoomed(false);
  };

  const handleNext = () => {
    const nextIdx = (safeIndex + 1) % cases.length;
    handleSelectCase(nextIdx);
  };

  const handleAnswer = (chosen: VerdictType) => {
    if (currentAttempt) return;
    onSubmitAnswer(currentCase, chosen);
    if (currentCase.clues.length > 0) {
      setSelectedClueId(currentCase.clues[0].id);
    }
  };

  const isAuthenticCase = currentCase.verdict === 'authentic';
  const caseNumberLabel = String(safeIndex + 1).padStart(2, '0');

  return (
    <div className="space-y-8">
      {/* Editorial Section Masthead */}
      <div className="border-b-2 border-[#0F172A] pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs text-[#475569] flex items-center gap-2">
            <span className="font-bold text-[#0F172A]">ملفات غرفة التحقق</span>
            <span aria-hidden="true">/</span>
            <span className="tabular-nums">
              ملف رقم {caseNumberLabel} من {String(cases.length).padStart(2, '0')}
            </span>
          </div>
          <h1 className="font-editorial text-2xl sm:text-3xl font-extrabold text-[#0F172A]">
            تحدي «حقيقي أم تلاعب؟»
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="text-xs text-[#475569] tabular-nums">
            أُنجز {stats.answeredCount} من {stats.total}
            {stats.answeredCount > 0 && ` · الدقة ${stats.accuracy}%`}
          </div>
          {stats.answeredCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onResetQuiz();
                handleSelectCase(0);
              }}
              className="inline-flex items-center gap-2 min-h-[48px] px-4 border border-[#0F172A]/25 hover:border-[#0F172A] bg-[#FAF8F4] text-xs font-bold text-[#0F172A] press-tactile whitespace-nowrap cursor-pointer"
            >
              <IconReset className="w-4 h-4" />
              <span>إعادة الجولة</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Dossier Index Tabs */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#D6D0C4]"
        role="tablist"
        aria-label="فهرس ملفات الاختبار"
      >
        {cases.map((item, idx) => {
          const att = attempts[item.id];
          const active = idx === safeIndex;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleSelectCase(idx)}
              className={`inline-flex items-center gap-2.5 min-h-[48px] px-4 text-xs transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer border press-tactile ${
                active
                  ? 'bg-[#0F172A] text-[#FAF8F4] border-[#0F172A] font-bold'
                  : 'bg-[#FAF8F4] text-[#334155] border-[#D6D0C4] hover:border-[#0F172A] font-medium'
              }`}
            >
              <span className="tabular-nums opacity-75">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span className="max-w-[150px] truncate">{item.title}</span>
              {att &&
                (att.isCorrect ? (
                  <IconCheckMark
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#86EFAC]' : 'text-[#166534]'
                    }`}
                  />
                ) : (
                  <IconAlertMark
                    className={`w-3.5 h-3.5 shrink-0 ${
                      active ? 'text-[#FCA5A5]' : 'text-[#B91C1C]'
                    }`}
                  />
                ))}
            </button>
          );
        })}
      </div>

      {/* Completion Summary Notice */}
      {stats.allDone && (
        <div className="bg-[#F2EFE8] border-t-2 border-b border-[#0F172A] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 reveal-calm">
          <div className="space-y-1">
            <div className="text-xs font-bold text-[#166534]">اكتمل الفحص</div>
            <h2 className="font-editorial text-lg font-bold text-[#0F172A]">
              أنهيت مراجعة جميع ملفات هذا العدد
            </h2>
            <p className="text-sm text-[#334155]">
              أصبت في{' '}
              <strong className="tabular-nums text-[#0F172A]">{stats.correctCount}</strong>{' '}
              من أصل{' '}
              <strong className="tabular-nums text-[#0F172A]">{stats.total}</strong>{' '}
              ملفات بدقة{' '}
              <strong className="tabular-nums text-[#0F172A]">{stats.accuracy}%</strong>.
              راجع العلامات المثبّتة على كل صورة أو ابدأ جولة جديدة.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onResetQuiz();
              handleSelectCase(0);
            }}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-xs font-bold press-tactile whitespace-nowrap shrink-0 cursor-pointer"
          >
            <IconReset className="w-4 h-4" />
            <span>جولة جديدة</span>
          </button>
        </div>
      )}

      {/* Main Asymmetric Investigation Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Archival Photographic Plate (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="border border-[#0F172A]/20 bg-[#0F172A]">
            <div className="relative aspect-[4/3] w-full overflow-hidden">
              <ResilientImage
                src={currentCase.imageUrl}
                alt={currentCase.title}
                className={`w-full h-full object-cover transition-transform duration-200 editorial-ease ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
              />

              {/* Post-answer Forensic Pinpoint Markers */}
              {currentAttempt &&
                !isZoomed &&
                currentCase.clues.map((clue, idx) => {
                  const isSelected = selectedClueId === clue.id;
                  return (
                    <button
                      key={clue.id}
                      type="button"
                      onClick={() => setSelectedClueId(clue.id)}
                      style={{ left: `${clue.x}%`, top: `${clue.y}%` }}
                      aria-label={`دليل ${idx + 1}: ${clue.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center text-xs font-bold tabular-nums transition-transform duration-150 cursor-pointer border-2 border-[#FAF8F4] ${
                        isSelected ? 'scale-115 z-20' : 'scale-100 hover:scale-105 z-10'
                      } ${
                        isAuthenticCase
                          ? 'bg-[#166534] text-[#FAF8F4]'
                          : 'bg-[#B91C1C] text-[#FAF8F4]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
            </div>

            {/* Plate Caption Strip */}
            <div className="px-4 py-2 bg-[#0F172A] text-[#FAF8F4] flex items-center justify-between gap-3">
              <span className="text-xs text-[#CBD5E1] truncate">
                {currentAttempt
                  ? 'اضغط على الأرقام المعلّمة فوق الصورة لقراءة الدليل المرتبط بها'
                  : 'استخدم التكبير لفحص النصوص والظلال قبل إصدار حكمك'}
              </span>
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                className="inline-flex items-center gap-2 min-h-[48px] px-3 text-xs font-bold text-[#FAF8F4] hover:text-[#E2E8F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isZoomed ? (
                  <>
                    <IconZoomOut className="w-4 h-4" />
                    <span>تصغير</span>
                  </>
                ) : (
                  <>
                    <IconZoomIn className="w-4 h-4" />
                    <span>تكبير 1.5×</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Claim Citation Block (Frameless with Top/Bottom Hairlines) */}
          <div className="border-t border-b border-[#D6D0C4] py-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#57534E]">
              <span className="font-bold text-[#0F172A]">النص المتداول مع الصورة</span>
              <span aria-hidden="true">/</span>
              <span>{currentCase.sourceContext}</span>
              <span aria-hidden="true">/</span>
              <span>المستوى: {currentCase.difficulty}</span>
            </div>
            <blockquote className="font-editorial text-base sm:text-lg font-bold text-[#0F172A] leading-relaxed">
              {currentCase.claimText}
            </blockquote>
          </div>
        </div>

        {/* Verdict & Forensic Dossier Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {!currentAttempt ? (
            <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-6 space-y-6">
              <div className="space-y-2 border-b border-[#D6D0C4] pb-4">
                <div className="text-xs font-bold text-[#57534E] tabular-nums">
                  ملف {caseNumberLabel} · بانتظار الحكم
                </div>
                <h2 className="font-editorial text-xl font-bold text-[#0F172A]">
                  ما قرارك بعد فحص الصورة؟
                </h2>
                <p className="text-sm text-[#334155] leading-relaxed">
                  راجع اتجاه الضوء والظلال، اقرأ اللافتات إن وُجدت، وتأكّد هل المشهد يطابق الادعاء. الإجابة الدقيقة تضيف{' '}
                  <strong className="tabular-nums text-[#0F172A]">30 نقطة</strong> إلى مؤشر البصيرة.
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handleAnswer('authentic')}
                  className="w-full min-h-[60px] px-5 py-4 border border-[#0F172A]/30 bg-[#FAF8F4] hover:border-[#166534] hover:bg-[#F2F8F4] text-right flex items-center justify-between gap-4 press-tactile cursor-pointer focus-visible:outline-2 focus-visible:outline-[#166534]"
                >
                  <div className="flex items-center gap-3.5">
                    <IconCheckMark className="w-5 h-5 text-[#166534] shrink-0" />
                    <div>
                      <div className="font-editorial text-sm font-bold text-[#0F172A]">
                        صورة حقيقية موثّقة
                      </div>
                      <div className="text-xs text-[#475569] mt-0.5">
                        توثيق واقعي متسق في الضوء والمنظور
                      </div>
                    </div>
                  </div>
                  <IconArrowLeft className="w-4 h-4 text-[#0F172A] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => handleAnswer('manipulated')}
                  className="w-full min-h-[60px] px-5 py-4 border border-[#0F172A]/30 bg-[#FAF8F4] hover:border-[#B91C1C] hover:bg-[#FDF2F2] text-right flex items-center justify-between gap-4 press-tactile cursor-pointer focus-visible:outline-2 focus-visible:outline-[#B91C1C]"
                >
                  <div className="flex items-center gap-3.5">
                    <IconAlertMark className="w-5 h-5 text-[#B91C1C] shrink-0" />
                    <div>
                      <div className="font-editorial text-sm font-bold text-[#0F172A]">
                        تلاعب رقمي أو ذكاء اصطناعي
                      </div>
                      <div className="text-xs text-[#475569] mt-0.5">
                        مولّدة آلياً أو مركّبة بتلاعب ضوئي ولوني
                      </div>
                    </div>
                  </div>
                  <IconArrowLeft className="w-4 h-4 text-[#0F172A] shrink-0" />
                </button>
              </div>

              <div className="pt-4 border-t border-[#D6D0C4] flex items-center justify-between gap-3">
                <span className="text-xs text-[#57534E]">
                  تريد فحص خريطة ELA قبل الحكم؟
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onInspectInAnalyzer(currentCase.imageUrl, currentCase.title)
                  }
                  className="inline-flex items-center gap-1.5 min-h-[48px] px-2 text-xs font-bold text-[#0F172A] hover:text-[#B91C1C] underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  <IconForensicLoupe className="w-4 h-4" />
                  <span>افتحها في الفاحص</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6 reveal-calm">
              {/* Calm Confirmation Verdict Strip */}
              <div
                className={`p-5 border-t-2 border-b ${
                  currentAttempt.isCorrect
                    ? 'bg-[#F2F8F4] border-[#166534]'
                    : 'bg-[#FDF2F2] border-[#B91C1C]'
                }`}
              >
                <div className="flex items-start gap-3">
                  {currentAttempt.isCorrect ? (
                    <IconCheckMark className="w-5 h-5 text-[#166534] shrink-0 mt-0.5" />
                  ) : (
                    <IconAlertMark className="w-5 h-5 text-[#B91C1C] shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <div className="font-editorial text-sm font-bold text-[#0F172A]">
                      {currentAttempt.isCorrect
                        ? 'حكم مطابق لتقرير التحقق (+30 نقطة)'
                        : 'الحكم مختلف — راجع تقرير التحقق (+5 نقاط مراجعة)'}
                    </div>
                    <div className="text-xs text-[#334155]">
                      التصنيف الموثّق:{' '}
                      <strong
                        className={
                          isAuthenticCase ? 'text-[#166534]' : 'text-[#B91C1C]'
                        }
                      >
                        {currentCase.manipulationType}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Editorial Explanation */}
              <div className="space-y-2">
                <h3 className="font-editorial text-base font-bold text-[#0F172A]">
                  كيف حُسم هذا الملف؟
                </h3>
                <p className="text-sm text-[#334155] leading-7">
                  {currentCase.summaryExplanation}
                </p>
              </div>

              {/* Numbered Forensic Clues List */}
              {currentCase.clues.length > 0 && (
                <div className="space-y-2 border-t border-[#D6D0C4] pt-4">
                  <div className="text-xs font-bold text-[#57534E]">
                    الأدلة المرصودة فوق الصورة
                  </div>
                  <div className="divide-y divide-[#D6D0C4] border-b border-[#D6D0C4]">
                    {currentCase.clues.map((clue, idx) => {
                      const active = selectedClueId === clue.id;
                      return (
                        <button
                          key={clue.id}
                          type="button"
                          onClick={() => setSelectedClueId(clue.id)}
                          className={`w-full text-right py-3.5 px-3 transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'bg-[#0F172A] text-[#FAF8F4]'
                              : 'bg-transparent hover:bg-[#F2EFE8] text-[#0F172A]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 mb-1">
                            <span
                              className={`w-6 h-6 text-xs font-bold tabular-nums flex items-center justify-center shrink-0 ${
                                isAuthenticCase
                                  ? 'bg-[#166534] text-[#FAF8F4]'
                                  : 'bg-[#B91C1C] text-[#FAF8F4]'
                              }`}
                            >
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold">{clue.label}</span>
                          </div>
                          <p
                            className={`text-xs leading-relaxed pr-8 ${
                              active ? 'text-[#CBD5E1]' : 'text-[#475569]'
                            }`}
                          >
                            {clue.detail}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Archival Rule Takeaway */}
              <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-4 text-xs text-[#334155] leading-relaxed">
                <strong className="text-[#0F172A]">خلاصة التحقق: </strong>
                {currentCase.keyTakeaway}
              </div>

              {/* Next / Open in Analyzer Actions */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-sm font-bold press-tactile whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {safeIndex + 1 < cases.length ? 'الملف التالي' : 'العودة للملف الأول'}
                  </span>
                  <IconArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onInspectInAnalyzer(currentCase.imageUrl, currentCase.title)
                  }
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 border border-[#0F172A] hover:bg-[#F2EFE8] text-[#0F172A] text-xs font-bold press-tactile whitespace-nowrap cursor-pointer"
                >
                  <IconForensicLoupe className="w-4 h-4" />
                  <span>فحص ELA</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
