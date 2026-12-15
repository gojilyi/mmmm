import { useEffect, useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { ForensicAnalyzerSection } from './components/ForensicAnalyzerSection';
import { HiddenAdminModal } from './components/HiddenAdminModal';
import { HomeSection } from './components/HomeSection';
import { ObservatorySection, SimulatorMode } from './components/ObservatorySection';
import { QuizLabSection } from './components/QuizLabSection';
import { TopBar } from './components/TopBar';
import {
  DEFAULT_QUIZ_CASES,
  DEFAULT_VISUAL_TIPS,
  LITERACY_MODULES,
} from './data/baseeraData';
import {
  AdminConfig,
  LiteracyModule,
  NavTab,
  QuizCase,
  UserProgress,
  VerdictType,
} from './types';
import {
  DEFAULT_PROGRESS,
  getAwarenessRank,
  loadAdminConfig,
  loadUserProgress,
  saveAdminConfig,
  saveUserProgress,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [progress, setProgress] = useState<UserProgress>(() => loadUserProgress());
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() => loadAdminConfig());
  const [adminOpen, setAdminOpen] = useState(false);

  // Cross-section contextual handoffs
  const [analyzerTarget, setAnalyzerTarget] = useState<{
    url: string;
    label: string;
  } | null>(null);
  const [simulatorMode, setSimulatorMode] = useState<SimulatorMode>('crop');

  // Persist progress & admin config to LocalStorage
  useEffect(() => {
    saveUserProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveAdminConfig(adminConfig);
  }, [adminConfig]);

  // Discreet keyboard shortcut (Ctrl+Shift+A or Cmd+Shift+A) for hidden admin panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allCases = useMemo(
    () => [...adminConfig.customCases, ...DEFAULT_QUIZ_CASES],
    [adminConfig.customCases]
  );

  const visibleCases = useMemo(
    () => allCases.filter((c) => !adminConfig.hiddenCaseIds.includes(c.id)),
    [allCases, adminConfig.hiddenCaseIds]
  );

  const allTips = useMemo(
    () => [...adminConfig.customTips, ...DEFAULT_VISUAL_TIPS],
    [adminConfig.customTips]
  );

  const visibleTips = useMemo(
    () => allTips.filter((t) => !adminConfig.hiddenTipIds.includes(t.id)),
    [allTips, adminConfig.hiddenTipIds]
  );

  const rank = useMemo(() => getAwarenessRank(progress.points), [progress.points]);

  const handleSelectTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitQuizAnswer = (caseItem: QuizCase, chosen: VerdictType) => {
    setProgress((prev) => {
      if (prev.quizAttempts[caseItem.id]) return prev;
      const isCorrect = chosen === caseItem.verdict;
      return {
        ...prev,
        points: prev.points + (isCorrect ? 30 : 5),
        quizAttempts: {
          ...prev.quizAttempts,
          [caseItem.id]: {
            caseId: caseItem.id,
            chosen,
            isCorrect,
            answeredAt: Date.now(),
          },
        },
      };
    });
  };

  const handleResetQuiz = () => {
    setProgress((prev) => ({
      ...prev,
      quizAttempts: {},
    }));
  };

  const handleInspectInAnalyzer = (imageUrl: string, title: string) => {
    setAnalyzerTarget({ url: imageUrl, label: title });
    setProgress((prev) => ({
      ...prev,
      inspectedCount: prev.inspectedCount + 1,
    }));
    handleSelectTab('analyzer');
  };

  const handleImageInspected = () => {
    setProgress((prev) => ({
      ...prev,
      inspectedCount: prev.inspectedCount + 1,
    }));
  };

  const handleChecklistCompleted = () => {
    setProgress((prev) => ({
      ...prev,
      points: prev.points + 15,
      completedChecklists: prev.completedChecklists + 1,
    }));
  };

  const handleCompleteModule = (mod: LiteracyModule) => {
    setProgress((prev) => {
      if (prev.completedModules.includes(mod.id)) return prev;
      return {
        ...prev,
        points: prev.points + mod.pointsReward,
        completedModules: [...prev.completedModules, mod.id],
      };
    });
  };

  const handleJumpToSimulator = (mode: SimulatorMode) => {
    setSimulatorMode(mode);
    handleSelectTab('observatory');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F4] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        points={progress.points}
        rank={rank}
        onSecretAdminTrigger={() => setAdminOpen(true)}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-24 md:pb-16">
        {activeTab === 'home' && (
          <HomeSection
            progress={progress}
            rank={rank}
            totalCases={visibleCases.length}
            totalModules={LITERACY_MODULES.length}
            tips={visibleTips}
            onNavigate={handleSelectTab}
            onJumpToSimulator={handleJumpToSimulator}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizLabSection
            cases={visibleCases}
            attempts={progress.quizAttempts}
            onSubmitAnswer={handleSubmitQuizAnswer}
            onResetQuiz={handleResetQuiz}
            onInspectInAnalyzer={handleInspectInAnalyzer}
          />
        )}

        {activeTab === 'analyzer' && (
          <ForensicAnalyzerSection
            sampleCases={visibleCases}
            initialImageUrl={analyzerTarget?.url}
            initialImageLabel={analyzerTarget?.label}
            onImageInspected={handleImageInspected}
            onChecklistCompleted={handleChecklistCompleted}
          />
        )}

        {activeTab === 'observatory' && (
          <ObservatorySection
            modules={LITERACY_MODULES}
            completedModules={progress.completedModules}
            initialSimulatorMode={simulatorMode}
            onCompleteModule={handleCompleteModule}
          />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#D6D0C4] bg-[#FAF8F4]">
        <div className="max-w-6xl mx-auto px-6 py-6 flex items-center justify-between text-xs text-[#57534E]">
          <span>بصيرة — دفتر التربية البصرية والتحقق من الصور</span>
          <span>تُعالج الصور المرفوعة محلياً على جهازك دون إرسالها إلى أي خادم</span>
        </div>
      </footer>

      <BottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <HiddenAdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        allCases={allCases}
        allTips={allTips}
        adminConfig={adminConfig}
        progress={progress}
        onUpdateAdminConfig={setAdminConfig}
        onSetPoints={(points) =>
          setProgress((prev) => ({ ...prev, points }))
        }
        onResetProgress={() => setProgress({ ...DEFAULT_PROGRESS })}
      />
    </div>
  );
}
