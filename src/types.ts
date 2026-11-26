export type PhaseId = 1 | 2 | 3;

export type DayId = 'tue' | 'thu' | 'fri' | 'sun' | 'rest';

export type TabId = 'workout' | 'roadmap' | 'tracker' | 'nutrition' | 'gym';

export interface GymPhoto {
  id: string;
  title: string;
  zone: string;
  image: string;
  machines: string[];
  usedOnDays: DayId[];
  notes: string;
}

export interface PhasePrescription {
  sets: string;
  reps: string;
  restSeconds: number;
  rir: string;
  note: string;
}

export interface Exercise {
  id: string;
  name: string;
  englishName: string;
  category: 'pullup' | 'upper' | 'core' | 'lower' | 'cardio';
  images: [string, string];
  gymPhotoId: string;
  gymLocationHint: string;
  targetMuscles: string[];
  isPullupFocus?: boolean;
  gluteSafeNote?: string;
  startingWeightGuide: string;
  progressionRule: string;
  defaultUnit: 'kg' | 'lb' | 'min' | 'sec';
  phasePrescriptions: Record<PhaseId, PhasePrescription>;
  steps: string[];
  commonMistakes: string[];
  alternatives: string[];
}

export interface WorkoutDay {
  id: DayId;
  shortLabel: string;
  weekdayName: string;
  title: string;
  subtitle: string;
  totalMinutes: number;
  phase1TotalMinutes?: number;
  timeBreakdown: {
    warmup: string;
    strength: string;
    core: string;
    cardio: string;
    cooldown: string;
  };
  phase1TimeBreakdown?: {
    warmup: string;
    strength: string;
    core: string;
    cardio: string;
    cooldown: string;
  };
  phase2UnlockIds?: string[];
  warmupSteps: string[];
  cooldownSteps: string[];
  recoveryNote?: string;
  exercises: Exercise[];
}

export interface BodyMetricEntry {
  id: string;
  date: string;
  weightKg: number;
  waistCm?: number;
  hipCm?: number;
  bodyFatPct?: number;
  assistedPullupKg?: number;
  unassistedPullups?: number;
  run1000mTime?: string;
  notes?: string;
}

export interface LoggedSet {
  setIndex: number;
  weight: string;
  unit: 'kg' | 'lb';
  reps: string;
  completed: boolean;
}

export interface ExerciseLog {
  sets: LoggedSet[];
  rirNote?: string;
  updatedAt: string;
}

export interface WorkoutSessionRecord {
  date: string;
  dayId: DayId;
  phase: PhaseId;
  week: number;
  exercises: Record<string, ExerciseLog>;
}

export interface NutritionMeal {
  id: string;
  mealName: string;
  timing: string;
  kcalRange: string;
  proteinTarget: string;
  canteenOptions: string[];
  tip: string;
}
