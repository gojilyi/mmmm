import React, { useEffect, useState } from 'react';
import { AdminConfig, QuizCase, UserProgress, VerdictType, VisualTip } from '../types';
import {
  IconClose,
  IconDownload,
  IconEyeOff,
  IconLock,
  IconObservatory,
  IconPlus,
  IconReset,
  IconTrash,
  IconUpload,
} from './Icons';

interface HiddenAdminModalProps {
  isOpen: boolean;
  onClose: () => void;
  allCases: QuizCase[];
  allTips: VisualTip[];
  adminConfig: AdminConfig;
  progress: UserProgress;
  onUpdateAdminConfig: (next: AdminConfig) => void;
  onSetPoints: (points: number) => void;
  onResetProgress: () => void;
}

type AdminTab = 'cases' | 'tips' | 'system';

function verifyPasscode(input: string): boolean {
  const expected = String.fromCharCode(50, 51, 50, 51);
  return input.trim() === expected;
}

export const HiddenAdminModal: React.FC<HiddenAdminModalProps> = ({
  isOpen,
  onClose,
  allCases,
  allTips,
  adminConfig,
  progress,
  onUpdateAdminConfig,
  onSetPoints,
  onResetProgress,
}) => {
  const [unlocked, setUnlocked] = useState(false);
  const [passInput, setPassInput] = useState('');
  const [authError, setAuthError] = useState(false);
  const [tab, setTab] = useState<AdminTab>('cases');

  // New Case Form
  const [caseTitle, setCaseTitle] = useState('');
  const [caseImage, setCaseImage] = useState('');
  const [caseClaim, setCaseClaim] = useState('');
  const [caseVerdict, setCaseVerdict] = useState<VerdictType>('manipulated');
  const [caseType, setCaseType] = useState('تلاعب رقمي أو ذكاء اصطناعي');
  const [caseExplanation, setCaseExplanation] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // New Tip Form
  const [tipCategory, setTipCategory] = useState('التأطير والقص');
  const [tipTitle, setTipTitle] = useState('');
  const [tipBody, setTipBody] = useState('');

  // Points Input & download state
  const [pointsInput, setPointsInput] = useState(String(progress.points));
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null);
  const [zipError, setZipError] = useState<string | null>(null);

  useEffect(() => {
    setPointsInput(String(progress.points));
  }, [progress.points]);

  useEffect(() => {
    if (!isOpen) {
      setPassInput('');
      setAuthError(false);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleDownloadAsset = async (
    url: string,
    filename: string,
    key: string
  ) => {
    if (downloadingKey) return;
    setDownloadingKey(key);
    setZipError(null);
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error('تعذّر العثور على الملف المطلوب حالياً.');
      }
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1500);
      showToast(`بدأ تنزيل ${filename}`);
    } catch (err) {
      setZipError(
        err instanceof Error
          ? err.message
          : 'حدث خطأ أثناء تحضير الملف للتحميل.'
      );
    } finally {
      setDownloadingKey(null);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyPasscode(passInput)) {
      setUnlocked(true);
      setAuthError(false);
      setPassInput('');
    } else {
      setAuthError(true);
      setPassInput('');
    }
  };

  const handleLockAndClose = () => {
    setUnlocked(false);
    setPassInput('');
    setAuthError(false);
    onClose();
  };

  const handleToggleCaseVisibility = (caseId: string) => {
    const exists = adminConfig.hiddenCaseIds.includes(caseId);
    const hiddenCaseIds = exists
      ? adminConfig.hiddenCaseIds.filter((id) => id !== caseId)
      : [...adminConfig.hiddenCaseIds, caseId];
    onUpdateAdminConfig({ ...adminConfig, hiddenCaseIds });
  };

  const handleDeleteCustomCase = (caseId: string) => {
    onUpdateAdminConfig({
      ...adminConfig,
      customCases: adminConfig.customCases.filter((c) => c.id !== caseId),
      hiddenCaseIds: adminConfig.hiddenCaseIds.filter((id) => id !== caseId),
    });
    showToast('تم حذف الملف المخصص من الأرشيف.');
  };

  const handleCaseImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCaseImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle.trim() || !caseImage.trim() || !caseClaim.trim()) return;

    const newCase: QuizCase = {
      id: `custom-case-${Date.now()}`,
      title: caseTitle.trim(),
      imageUrl: caseImage.trim(),
      claimText: caseClaim.trim(),
      sourceContext: 'ملف مضاف عبر مكتب التحرير',
      verdict: caseVerdict,
      manipulationType:
        caseType.trim() ||
        (caseVerdict === 'authentic' ? 'توثيق أصيل' : 'تلاعب رقمي'),
      difficulty: 'متوسط',
      summaryExplanation:
        caseExplanation.trim() ||
        'ملف تدريبي أضيف لتوسيع حالات الفحص البصري داخل مختبر بصيرة.',
      keyTakeaway: 'تحقق دائماً من السياق والضوء والتفاصيل الدقيقة قبل تصديق الصورة.',
      clues: [],
      isCustom: true,
    };

    onUpdateAdminConfig({
      ...adminConfig,
      customCases: [newCase, ...adminConfig.customCases],
    });
    setCaseTitle('');
    setCaseImage('');
    setCaseClaim('');
    setCaseExplanation('');
    showToast('نُشر الملف الجديد في مختبر التحقق.');
  };

  const handleAddTip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipTitle.trim() || !tipBody.trim()) return;
    const newTip: VisualTip = {
      id: `custom-tip-${Date.now()}`,
      category: tipCategory.trim() || 'الوعي البصري',
      title: tipTitle.trim(),
      body: tipBody.trim(),
      exampleNote: 'ملاحظة مضافة من مكتب التحرير.',
      isCustom: true,
    };
    onUpdateAdminConfig({
      ...adminConfig,
      customTips: [newTip, ...adminConfig.customTips],
    });
    setTipTitle('');
    setTipBody('');
    showToast('أُضيفت النصيحة إلى الصفحة الرئيسية.');
  };

  const handleToggleTipVisibility = (tipId: string) => {
    const exists = adminConfig.hiddenTipIds.includes(tipId);
    const hiddenTipIds = exists
      ? adminConfig.hiddenTipIds.filter((id) => id !== tipId)
      : [...adminConfig.hiddenTipIds, tipId];
    onUpdateAdminConfig({ ...adminConfig, hiddenTipIds });
  };

  const handleDeleteCustomTip = (tipId: string) => {
    onUpdateAdminConfig({
      ...adminConfig,
      customTips: adminConfig.customTips.filter((t) => t.id !== tipId),
      hiddenTipIds: adminConfig.hiddenTipIds.filter((id) => id !== tipId),
    });
    showToast('تم حذف النصيحة المخصصة.');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F172A]/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="لوحة الإدارة"
    >
      {!unlocked ? (
        <div className="w-full max-w-sm bg-[#FAF8F4] border-2 border-[#0F172A] p-6 space-y-5 reveal-calm">
          <div className="flex items-center justify-between border-b border-[#D6D0C4] pb-3">
            <div className="flex items-center gap-2.5">
              <IconLock className="w-5 h-5 text-[#0F172A]" />
              <h2 className="font-editorial text-base font-bold text-[#0F172A]">
                مكتب الإدارة
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="min-h-[48px] min-w-[48px] hover:bg-[#F2EFE8] flex items-center justify-center text-[#0F172A] cursor-pointer"
            >
              <IconClose className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="admin-passcode-input"
                className="block text-xs font-bold text-[#0F172A]"
              >
                كلمة السر
              </label>
              <input
                id="admin-passcode-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                value={passInput}
                onChange={(e) => {
                  setPassInput(e.target.value);
                  if (authError) setAuthError(false);
                }}
                placeholder="••••"
                className="w-full min-h-[48px] px-4 border border-[#0F172A]/40 bg-white focus:border-[#0F172A] focus:outline-none text-base tracking-[0.4em] text-center"
              />
              {authError && (
                <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                  كلمة السر غير صحيحة، حاول مجدداً.
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-sm font-bold press-tactile cursor-pointer"
            >
              دخول
            </button>
          </form>
        </div>
      ) : (
        <div className="w-full max-w-3xl max-h-[88vh] bg-[#FAF8F4] border-2 border-[#0F172A] flex flex-col overflow-hidden reveal-calm">
          {/* Header */}
          <div className="px-6 py-4 bg-[#0F172A] text-[#FAF8F4] flex items-center justify-between gap-3 shrink-0">
            <h2 className="font-editorial text-base font-bold text-[#FAF8F4]">
              لوحة إدارة «بصيرة»
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={Boolean(downloadingKey)}
                onClick={() =>
                  handleDownloadAsset(
                    '/baseera-webtoapp.zip',
                    'baseera-webtoapp.zip',
                    'webtoapp-zip'
                  )
                }
                className="inline-flex items-center gap-2 min-h-[48px] px-3.5 border border-[#FAF8F4]/30 hover:border-[#FAF8F4] text-xs font-bold text-[#FAF8F4] press-tactile whitespace-nowrap cursor-pointer"
              >
                <IconDownload className="w-4 h-4" />
                <span>
                  {downloadingKey === 'webtoapp-zip'
                    ? 'جاري التحضير...'
                    : 'تحميل ZIP لـ WebToApp'}
                </span>
              </button>
              <button
                type="button"
                onClick={handleLockAndClose}
                className="inline-flex items-center gap-2 min-h-[48px] px-3 text-xs font-bold text-[#FAF8F4] hover:text-[#CBD5E1] whitespace-nowrap cursor-pointer"
              >
                <IconClose className="w-4 h-4" />
                <span>إغلاق</span>
              </button>
            </div>
          </div>

          {/* Admin Tabs */}
          <div className="px-6 border-b border-[#D6D0C4] bg-[#F2EFE8] flex items-center gap-1 overflow-x-auto shrink-0">
            {[
              { id: 'cases' as AdminTab, label: `ملفات الاختبار (${allCases.length})` },
              { id: 'tips' as AdminTab, label: `النصائح اليومية (${allTips.length})` },
              { id: 'system' as AdminTab, label: 'النقاط والسجل' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`min-h-[48px] px-4 text-xs font-bold whitespace-nowrap cursor-pointer border-b-2 transition-colors ${
                  tab === t.id
                    ? 'border-[#B91C1C] text-[#0F172A]'
                    : 'border-transparent text-[#57534E] hover:text-[#0F172A]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {statusMessage && (
            <div className="px-6 py-2.5 bg-[#F2F8F4] border-b border-[#166534] text-xs font-bold text-[#166534]">
              {statusMessage}
            </div>
          )}

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1">
            {tab === 'cases' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddCase}
                  className="bg-[#F2EFE8] border border-[#D6D0C4] p-5 space-y-3"
                >
                  <div className="font-editorial text-xs font-bold text-[#0F172A]">
                    إضافة ملف تحقق جديد
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={caseTitle}
                      onChange={(e) => setCaseTitle(e.target.value)}
                      placeholder="عنوان الملف"
                      className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                    />
                    <select
                      value={caseVerdict}
                      onChange={(e) => setCaseVerdict(e.target.value as VerdictType)}
                      className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                    >
                      <option value="manipulated">الحكم: تلاعب رقمي أو ذكاء اصطناعي</option>
                      <option value="authentic">الحكم: صورة حقيقية موثّقة</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={caseClaim}
                    onChange={(e) => setCaseClaim(e.target.value)}
                    placeholder="النص المتداول مع الصورة"
                    className="w-full min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={caseType}
                      onChange={(e) => setCaseType(e.target.value)}
                      placeholder="نوع التلاعب أو التوثيق"
                      className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                    />
                    <label className="min-h-[48px] px-3.5 border border-dashed border-[#0F172A]/40 bg-[#FAF8F4] flex items-center justify-center gap-2 text-xs font-bold text-[#0F172A] cursor-pointer hover:bg-white">
                      <IconUpload className="w-4 h-4" />
                      <span>{caseImage ? 'تم تحميل الصورة' : 'ارفع صورة الملف'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleCaseImageUpload(f);
                        }}
                      />
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={caseExplanation}
                    onChange={(e) => setCaseExplanation(e.target.value)}
                    placeholder="كيف حُسم التحقق في هذه الحالة؟"
                    className="w-full p-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-xs font-bold press-tactile cursor-pointer"
                  >
                    <IconPlus className="w-4 h-4" />
                    <span>نشر الملف</span>
                  </button>
                </form>

                <div className="divide-y divide-[#D6D0C4] border-t border-b border-[#D6D0C4]">
                  {allCases.map((item) => {
                    const isHidden = adminConfig.hiddenCaseIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0F172A] truncate">
                            {item.title}
                          </div>
                          <div className="text-xs text-[#57534E]">
                            {item.verdict === 'authentic' ? 'حقيقية' : 'تلاعب'} ·{' '}
                            {isHidden ? 'مخفي' : 'ظاهر'}
                            {item.isCustom ? ' · مخصص' : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleCaseVisibility(item.id)}
                            className="min-h-[48px] min-w-[48px] border border-[#D6D0C4] hover:border-[#0F172A] flex items-center justify-center text-[#0F172A] cursor-pointer"
                            aria-label={isHidden ? 'إظهار الملف' : 'إخفاء الملف'}
                          >
                            {isHidden ? (
                              <IconEyeOff className="w-4 h-4 text-[#B91C1C]" />
                            ) : (
                              <IconObservatory className="w-4 h-4" />
                            )}
                          </button>
                          {item.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomCase(item.id)}
                              className="min-h-[48px] min-w-[48px] border border-[#B91C1C]/40 hover:bg-[#FDF2F2] flex items-center justify-center text-[#B91C1C] cursor-pointer"
                              aria-label="حذف الملف"
                            >
                              <IconTrash className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'tips' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddTip}
                  className="bg-[#F2EFE8] border border-[#D6D0C4] p-5 space-y-3"
                >
                  <div className="font-editorial text-xs font-bold text-[#0F172A]">
                    إضافة نصيحة بصرية يومية
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={tipTitle}
                      onChange={(e) => setTipTitle(e.target.value)}
                      placeholder="عنوان النصيحة"
                      className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                    />
                    <input
                      type="text"
                      value={tipCategory}
                      onChange={(e) => setTipCategory(e.target.value)}
                      placeholder="الباب (مثلاً: زاوية العدسة)"
                      className="min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    value={tipBody}
                    onChange={(e) => setTipBody(e.target.value)}
                    placeholder="محتوى النصيحة..."
                    className="w-full p-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-xs font-bold press-tactile cursor-pointer"
                  >
                    <IconPlus className="w-4 h-4" />
                    <span>إضافة النصيحة</span>
                  </button>
                </form>

                <div className="divide-y divide-[#D6D0C4] border-t border-b border-[#D6D0C4]">
                  {allTips.map((tip) => {
                    const isHidden = adminConfig.hiddenTipIds.includes(tip.id);
                    return (
                      <div
                        key={tip.id}
                        className="py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-[#0F172A] truncate">
                            {tip.title}
                          </div>
                          <div className="text-xs text-[#57534E]">
                            {tip.category} · {isHidden ? 'مخفية' : 'ظاهرة'}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleToggleTipVisibility(tip.id)}
                            className="min-h-[48px] min-w-[48px] border border-[#D6D0C4] hover:border-[#0F172A] flex items-center justify-center text-[#0F172A] cursor-pointer"
                            aria-label={isHidden ? 'إظهار النصيحة' : 'إخفاء النصيحة'}
                          >
                            {isHidden ? (
                              <IconEyeOff className="w-4 h-4 text-[#B91C1C]" />
                            ) : (
                              <IconObservatory className="w-4 h-4" />
                            )}
                          </button>
                          {tip.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomTip(tip.id)}
                              className="min-h-[48px] min-w-[48px] border border-[#B91C1C]/40 hover:bg-[#FDF2F2] flex items-center justify-center text-[#B91C1C] cursor-pointer"
                              aria-label="حذف النصيحة"
                            >
                              <IconTrash className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'system' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#D6D0C4] pb-5">
                  <div>
                    <div className="text-xs text-[#57534E]">نقاط البصيرة</div>
                    <div className="text-2xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {progress.points}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#57534E]">ملفات مجابة</div>
                    <div className="text-2xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {Object.keys(progress.quizAttempts).length}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#57534E]">صور مفحوصة</div>
                    <div className="text-2xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {progress.inspectedCount}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-[#57534E]">وحدات الدليل</div>
                    <div className="text-2xl font-bold tabular-nums text-[#0F172A] mt-0.5">
                      {progress.completedModules.length}
                    </div>
                  </div>
                </div>

                <div className="bg-[#F2EFE8] border border-[#D6D0C4] p-5 space-y-3">
                  <label
                    htmlFor="admin-points-input"
                    className="block text-xs font-bold text-[#0F172A]"
                  >
                    تعديل رصيد نقاط البصيرة
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="admin-points-input"
                      type="number"
                      min={0}
                      max={9999}
                      value={pointsInput}
                      onChange={(e) => setPointsInput(e.target.value)}
                      className="flex-1 min-h-[48px] px-3.5 border border-[#D6D0C4] bg-[#FAF8F4] text-sm tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const parsed = Math.max(0, Number(pointsInput) || 0);
                        onSetPoints(parsed);
                        showToast('تم تحديث رصيد النقاط.');
                      }}
                      className="min-h-[48px] px-5 bg-[#0F172A] hover:bg-[#1E293B] text-[#FAF8F4] text-xs font-bold press-tactile cursor-pointer"
                    >
                      تحديث
                    </button>
                  </div>
                </div>

                {/* WebToApp Ready Downloads */}
                <div className="bg-[#FAF8F4] border-2 border-[#0F172A] p-5 space-y-4">
                  <div className="space-y-1">
                    <div className="font-editorial text-sm font-bold text-[#0F172A]">
                      حزمة WebToApp الجاهزة (ZIP)
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      ملف ZIP خفيف ومنظّم بالصيغة التي يتطلبها WebToApp مباشرة: ملف index.html بحجم صغير مع style.css وapp.js ومجلد images بالمسارات النسبية.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={Boolean(downloadingKey)}
                      onClick={() =>
                        handleDownloadAsset(
                          '/baseera-webtoapp.zip',
                          'baseera-webtoapp.zip',
                          'webtoapp-zip'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 bg-[#0F172A] hover:bg-[#1E293B] disabled:opacity-60 text-[#FAF8F4] text-xs font-bold press-tactile cursor-pointer"
                    >
                      <IconDownload className="w-4 h-4" />
                      <span>
                        {downloadingKey === 'webtoapp-zip'
                          ? 'جاري التحضير...'
                          : 'تحميل حزمة WebToApp (ZIP)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      disabled={Boolean(downloadingKey)}
                      onClick={() =>
                        handleDownloadAsset(
                          '/baseera-source.zip',
                          'baseera-source.zip',
                          'source-zip'
                        )
                      }
                      className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 border border-[#0F172A] bg-[#FAF8F4] hover:bg-[#F2EFE8] disabled:opacity-60 text-[#0F172A] text-xs font-bold press-tactile cursor-pointer"
                    >
                      <IconDownload className="w-4 h-4" />
                      <span>
                        {downloadingKey === 'source-zip'
                          ? 'جاري التحضير...'
                          : 'تحميل الكود المصدري (ZIP)'}
                      </span>
                    </button>
                  </div>

                  <p className="pt-3 border-t border-[#D6D0C4] text-xs text-[#57534E] leading-relaxed">
                    في WebToApp اختر تبويب «استيراد ZIP» ← «اختيار ملف ZIP» واختر baseera-webtoapp.zip، ثم أبقِ «تفعيل JavaScript» مفعّلاً واضغط «إنشاء تطبيق».
                  </p>

                  {zipError && (
                    <p role="alert" className="text-xs font-bold text-[#B91C1C]">
                      {zipError}
                    </p>
                  )}
                </div>

                <div className="bg-[#FDF2F2] border-t-2 border-b border-[#B91C1C] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#B91C1C]">
                      تصفير سجل المستخدم المحلي
                    </div>
                    <p className="text-xs text-[#334155]">
                      يعيد النقاط وإجابات التحدي والوحدات المكتملة إلى حالتها الأولى.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      showToast('تم تصفير السجل المحلي.');
                    }}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-4 bg-[#B91C1C] hover:bg-[#991B1B] text-[#FAF8F4] text-xs font-bold press-tactile whitespace-nowrap cursor-pointer"
                  >
                    <IconReset className="w-4 h-4" />
                    <span>تصفير السجل</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
