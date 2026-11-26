import type { BodyMetricEntry, DayId, PhaseId, WorkoutSessionRecord } from '../types';

const KEYS = {
  week: 'gym12w_current_week_v1',
  metrics: 'gym12w_body_metrics_v1',
  sessions: 'gym12w_workout_sessions_v1',
  milestones: 'gym12w_pullup_milestones_v1',
};

export const INITIAL_BODY_METRICS: BodyMetricEntry[] = [
  {
    id: 'baseline-2026-11-24',
    date: '2026-11-24',
    weightKg: 93.6,
    bodyFatPct: 28.3,
    assistedPullupKg: 45,
    unassistedPullups: 0,
    run1000mTime: "4'16\"",
    notes: '初始建档体测基线（身高175cm；11/26首次训练高位下拉66 lb×3组、坐姿划船55 lb×3组、椭圆机12min）',
  },
];

export function getPhaseFromWeek(week: number): PhaseId {
  if (week <= 4) return 1;
  if (week <= 8) return 2;
  return 3;
}

export function loadWeek(): number {
  try {
    const raw = localStorage.getItem(KEYS.week);
    const parsed = raw ? Number(raw) : 1;
    return parsed >= 1 && parsed <= 12 ? parsed : 1;
  } catch {
    return 1;
  }
}

export function saveWeek(week: number): void {
  try {
    localStorage.setItem(KEYS.week, String(week));
  } catch {
    // ignore storage errors
  }
}

export function loadBodyMetrics(): BodyMetricEntry[] {
  try {
    const raw = localStorage.getItem(KEYS.metrics);
    if (!raw) return INITIAL_BODY_METRICS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_BODY_METRICS;
  } catch {
    return INITIAL_BODY_METRICS;
  }
}

export function saveBodyMetrics(entries: BodyMetricEntry[]): void {
  try {
    localStorage.setItem(KEYS.metrics, JSON.stringify(entries));
  } catch {
    // ignore storage errors
  }
}

export function loadWorkoutSessions(): Record<string, WorkoutSessionRecord> {
  try {
    const raw = localStorage.getItem(KEYS.sessions);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveWorkoutSessions(sessions: Record<string, WorkoutSessionRecord>): void {
  try {
    localStorage.setItem(KEYS.sessions, JSON.stringify(sessions));
  } catch {
    // ignore storage errors
  }
}

export function loadPullupMilestones(): Record<number, boolean> {
  try {
    const raw = localStorage.getItem(KEYS.milestones);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function savePullupMilestones(state: Record<number, boolean>): void {
  try {
    localStorage.setItem(KEYS.milestones, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}

export function getTodayDateStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function makeSessionKey(date: string, dayId: DayId): string {
  return `${date}_${dayId}`;
}

export function exportAllDataJson(): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    week: loadWeek(),
    bodyMetrics: loadBodyMetrics(),
    workoutSessions: loadWorkoutSessions(),
    pullupMilestones: loadPullupMilestones(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importAllDataJson(jsonText: string): { ok: boolean; error?: string } {
  try {
    const data = JSON.parse(jsonText);
    if (typeof data.week === 'number') saveWeek(data.week);
    if (Array.isArray(data.bodyMetrics)) saveBodyMetrics(data.bodyMetrics);
    if (data.workoutSessions && typeof data.workoutSessions === 'object') {
      saveWorkoutSessions(data.workoutSessions);
    }
    if (data.pullupMilestones && typeof data.pullupMilestones === 'object') {
      savePullupMilestones(data.pullupMilestones);
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'JSON 解析失败' };
  }
}

export function playTimerBeep(): void {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [880, 1174.66];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.3);
    });
  } catch {
    // ignore audio block on mobile
  }
}
