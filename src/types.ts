export type NavTab = 'home' | 'quiz' | 'analyzer' | 'observatory';

export type AwarenessRankId = 'beginner' | 'inspector' | 'semiotic_expert';

export interface AwarenessRankInfo {
  id: AwarenessRankId;
  title: string;
  subtitle: string;
  minPoints: number;
  nextRankPoints: number | null;
  nextRankTitle: string | null;
}

export interface ForensicClue {
  id: string;
  x: number; // percentage 0-100 from left
  y: number; // percentage 0-100 from top
  label: string;
  detail: string;
}

export type VerdictType = 'authentic' | 'manipulated';

export interface QuizCase {
  id: string;
  title: string;
  imageUrl: string;
  claimText: string;
  sourceContext: string;
  verdict: VerdictType;
  manipulationType: string;
  difficulty: 'أساسي' | 'متوسط' | 'متقدم';
  summaryExplanation: string;
  keyTakeaway: string;
  clues: ForensicClue[];
  isCustom?: boolean;
}

export interface VisualTip {
  id: string;
  category: string;
  title: string;
  body: string;
  exampleNote: string;
  simulatorMode?: 'crop' | 'lighting' | 'angle';
  isCustom?: boolean;
}

export interface LiteracyModule {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  readMinutes: number;
  pointsReward: number;
  summary: string;
  redFlags: string[];
  verificationSteps: string[];
}

export interface QuizAttempt {
  caseId: string;
  chosen: VerdictType;
  isCorrect: boolean;
  answeredAt: number;
}

export interface UserProgress {
  points: number;
  quizAttempts: Record<string, QuizAttempt>;
  inspectedCount: number;
  completedModules: string[];
  completedChecklists: number;
}

export interface AdminConfig {
  customCases: QuizCase[];
  hiddenCaseIds: string[];
  customTips: VisualTip[];
  hiddenTipIds: string[];
}
