import { AdminConfig, AwarenessRankInfo, UserProgress } from '../types';

const PROGRESS_KEY = 'baseera_user_progress_v1';
const ADMIN_KEY = 'baseera_admin_config_v1';

export const DEFAULT_PROGRESS: UserProgress = {
  points: 20,
  quizAttempts: {},
  inspectedCount: 0,
  completedModules: [],
  completedChecklists: 0,
};

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  customCases: [],
  hiddenCaseIds: [],
  customTips: [],
  hiddenTipIds: [],
};

export function loadUserProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      points: typeof parsed.points === 'number' && !Number.isNaN(parsed.points) ? Math.max(0, parsed.points) : DEFAULT_PROGRESS.points,
      quizAttempts: parsed.quizAttempts && typeof parsed.quizAttempts === 'object' ? parsed.quizAttempts : {},
      inspectedCount: typeof parsed.inspectedCount === 'number' ? parsed.inspectedCount : 0,
      completedModules: Array.isArray(parsed.completedModules) ? parsed.completedModules : [],
      completedChecklists: typeof parsed.completedChecklists === 'number' ? parsed.completedChecklists : 0,
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveUserProgress(progress: UserProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadAdminConfig(): AdminConfig {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    if (!raw) return { ...DEFAULT_ADMIN_CONFIG };
    const parsed = JSON.parse(raw) as Partial<AdminConfig>;
    return {
      customCases: Array.isArray(parsed.customCases) ? parsed.customCases : [],
      hiddenCaseIds: Array.isArray(parsed.hiddenCaseIds) ? parsed.hiddenCaseIds : [],
      customTips: Array.isArray(parsed.customTips) ? parsed.customTips : [],
      hiddenTipIds: Array.isArray(parsed.hiddenTipIds) ? parsed.hiddenTipIds : [],
    };
  } catch {
    return { ...DEFAULT_ADMIN_CONFIG };
  }
}

export function saveAdminConfig(config: AdminConfig): void {
  try {
    localStorage.setItem(ADMIN_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getAwarenessRank(points: number): AwarenessRankInfo {
  if (points >= 250) {
    return {
      id: 'semiotic_expert',
      title: 'خبير سيميائي',
      subtitle: 'تقرأ الصورة بعين غرفة التحقق: تميّز السياق والزاوية والتعديل الرقمي بدقة.',
      minPoints: 250,
      nextRankPoints: null,
      nextRankTitle: null,
    };
  }
  if (points >= 100) {
    return {
      id: 'inspector',
      title: 'فاحص بصري',
      subtitle: 'ترصد تناقضات الإضاءة والظلال والنصوص قبل تصديق العنوان المرفق بالصورة.',
      minPoints: 100,
      nextRankPoints: 250,
      nextRankTitle: 'خبير سيميائي',
    };
  }
  return {
    id: 'beginner',
    title: 'مبتدئ',
    subtitle: 'تتدرّب على التوقف أمام الصورة العاجلة وقراءة تفاصيلها قبل إعادة نشرها.',
    minPoints: 0,
    nextRankPoints: 100,
    nextRankTitle: 'فاحص بصري',
  };
}

export function getRankProgressPercent(points: number): number {
  const rank = getAwarenessRank(points);
  if (rank.nextRankPoints === null) return 100;
  const span = rank.nextRankPoints - rank.minPoints;
  if (span <= 0) return 100;
  return Math.min(100, Math.max(0, Math.round(((points - rank.minPoints) / span) * 100)));
}
