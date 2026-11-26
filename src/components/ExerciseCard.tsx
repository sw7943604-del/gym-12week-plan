import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Info,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Timer,
  ZoomIn,
} from 'lucide-react';
import type { Exercise, ExerciseLog, LoggedSet, PhaseId } from '../types';

interface ExerciseCardProps {
  index: number;
  exercise: Exercise;
  phase: PhaseId;
  log?: ExerciseLog;
  onUpdateLog: (exerciseId: string, nextLog: ExerciseLog) => void;
  onStartTimer: (seconds: number, exerciseName: string) => void;
  onOpenExerciseModal: (exercise: Exercise, frameIndex?: number) => void;
  onOpenGymPhotoModal: (gymPhotoId: string, hint: string) => void;
}

function parseSetCount(setsLabel: string): number {
  const m = setsLabel.match(/(\d+)/);
  if (!m) return 3;
  const val = Number(m[1]);
  return Math.min(Math.max(val, 1), 6);
}

function parseUpperRepTarget(repsLabel: string): number | null {
  const rangeMatch = repsLabel.match(/(\d+)\s*[–-]\s*(\d+)\s*次/);
  if (rangeMatch) return Number(rangeMatch[2]);
  const singleMatch = repsLabel.match(/(\d+)\s*次/);
  return singleMatch ? Number(singleMatch[1]) : null;
}

export function ExerciseCard({
  index,
  exercise,
  phase,
  log,
  onUpdateLog,
  onStartTimer,
  onOpenExerciseModal,
  onOpenGymPhotoModal,
}: ExerciseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const rx = exercise.phasePrescriptions[phase];
  const isCardio = exercise.category === 'cardio';
  const defaultUnit: 'kg' | 'lb' = exercise.defaultUnit === 'lb' ? 'lb' : 'kg';
  const targetSets = isCardio ? 1 : parseSetCount(rx.sets);
  const upperRep = parseUpperRepTarget(rx.reps);

  const sets: LoggedSet[] = Array.from({ length: targetSets }, (_, i) => {
    const existing = log?.sets?.[i];
    return (
      existing ?? {
        setIndex: i + 1,
        weight: '',
        unit: defaultUnit,
        reps: '',
        completed: false,
      }
    );
  });

  const completedSets = sets.filter((s) => s.completed).length;
  const allCompleted = completedSets === sets.length && sets.length > 0;

  const readyToProgress =
    !isCardio &&
    allCompleted &&
    upperRep !== null &&
    sets.every((s) => {
      const r = Number(s.reps);
      return !Number.isNaN(r) && r >= upperRep;
    });

  const commitSets = (nextSets: LoggedSet[], rirNote = log?.rirNote) => {
    onUpdateLog(exercise.id, {
      sets: nextSets,
      rirNote,
      updatedAt: new Date().toISOString(),
    });
  };

  const toggleSetDone = (idx: number) => {
    const next = sets.map((s, i) => (i === idx ? { ...s, completed: !s.completed } : s));
    const becameDone = next[idx].completed;
    commitSets(next);
    if (becameDone && rx.restSeconds > 0 && idx < next.length - 1) {
      onStartTimer(rx.restSeconds, exercise.name);
    }
  };

  const updateSetField = (idx: number, field: 'weight' | 'reps', value: string) => {
    const next = sets.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
    commitSets(next);
  };

  const toggleUnit = () => {
    const current = sets[0]?.unit ?? defaultUnit;
    const nextUnit: 'kg' | 'lb' = current === 'lb' ? 'kg' : 'lb';
    const next = sets.map((s) => ({ ...s, unit: nextUnit }));
    commitSets(next);
  };

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition ${
        allCompleted ? 'border-emerald-300 ring-1 ring-emerald-200/80' : 'border-slate-200'
      }`}
    >
      {/* Card Header */}
      <div className="border-b border-slate-100 px-4 py-3.5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                {index + 1}
              </span>
              <h3 className="text-base font-bold text-slate-900">{exercise.name}</h3>
              {exercise.isPullupFocus && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                  <Award className="h-3 w-3" />
                  引体突破核心
                </span>
              )}
              {exercise.gluteSafeNote && (
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70">
                  <ShieldCheck className="h-3 w-3" />
                  不增大臀围模式
                </span>
              )}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>{exercise.englishName}</span>
              <span>·</span>
              <span className="text-slate-700 font-medium">{exercise.targetMuscles.join(' / ')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenGymPhotoModal(exercise.gymPhotoId, exercise.gymLocationHint)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
          >
            <MapPin className="h-3.5 w-3.5" />
            器材在哪
          </button>
        </div>

        {/* Prescription Badges */}
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-slate-900 px-2.5 py-1 font-bold text-white">
            {rx.sets} × {rx.reps}
          </span>
          {rx.restSeconds > 0 && (
            <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5 text-slate-500" />
              休 {rx.restSeconds} 秒
            </span>
          )}
          <span className="rounded-lg bg-orange-50 px-2.5 py-1 font-semibold text-orange-700 ring-1 ring-orange-200/70">
            强度：{rx.rir}
          </span>
          {allCompleted && (
            <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-bold text-emerald-800">
              ✓ 今日已完成
            </span>
          )}
        </div>
        <p className="mt-2 text-xs text-slate-600">{rx.note}</p>
      </div>

      {/* Dual-Frame Demonstration Photos */}
      <div className="bg-slate-50/70 px-4 py-3">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { src: exercise.images[0], label: '1. 起始姿态' },
            { src: exercise.images[1], label: '2. 发力顶峰' },
          ].map((frame, frameIdx) => (
            <button
              key={frame.label}
              type="button"
              onClick={() => onOpenExerciseModal(exercise, frameIdx)}
              className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-2xs transition hover:border-emerald-400"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={frame.src}
                  alt={`${exercise.name} ${frame.label}`}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              </div>
              <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold text-slate-700">
                <span>{frame.label}</span>
                <ZoomIn className="h-3.5 w-3.5 text-slate-400 group-hover:text-emerald-600" />
              </div>
            </button>
          ))}
        </div>

        {/* Starting weight + glute-safe callouts */}
        <div className="mt-3 space-y-2">
          <div className="rounded-xl border border-slate-200/80 bg-white p-2.5 text-xs leading-relaxed text-slate-700">
            <span className="font-bold text-slate-900">起始重量参考：</span>
            {exercise.startingWeightGuide}
          </div>
          {exercise.gluteSafeNote && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5 text-xs leading-relaxed text-indigo-950">
              {exercise.gluteSafeNote}
            </div>
          )}
        </div>

        {/* Interactive Set Logger */}
        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">
                {isCardio ? '今日有氧打卡记录' : `训练打卡 (${completedSets}/${sets.length} 组)`}
              </span>
              {!isCardio && (
                <button
                  type="button"
                  onClick={toggleUnit}
                  className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
                  title="点击切换重量单位"
                >
                  单位: {sets[0]?.unit ?? defaultUnit}
                </button>
              )}
            </div>
            {rx.restSeconds > 0 && (
              <button
                type="button"
                onClick={() => onStartTimer(rx.restSeconds, exercise.name)}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
              >
                <Timer className="h-3 w-3 text-emerald-400" />
                倒计时 {rx.restSeconds}s
              </button>
            )}
          </div>

          <div className="space-y-2">
            {sets.map((s, idx) => (
              <div
                key={s.setIndex}
                className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 transition ${
                  s.completed
                    ? 'border-emerald-300 bg-emerald-50/60'
                    : 'border-slate-200 bg-slate-50/40'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSetDone(idx)}
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                    s.completed
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-500 hover:border-emerald-500'
                  }`}
                  aria-label={`标记第 ${s.setIndex} 组完成`}
                >
                  {s.completed ? <Check className="h-4 w-4" /> : s.setIndex}
                </button>

                {!isCardio ? (
                  <>
                    <div className="flex flex-1 items-center gap-1">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={s.weight}
                        onChange={(e) => updateSetField(idx, 'weight', e.target.value)}
                        placeholder={exercise.defaultUnit === 'sec' ? '自重' : '重量'}
                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="shrink-0 text-[11px] text-slate-500">
                        {exercise.defaultUnit === 'sec' ? 'kg' : s.unit}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">×</span>
                    <div className="flex flex-1 items-center gap-1">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={s.reps}
                        onChange={(e) => updateSetField(idx, 'reps', e.target.value)}
                        placeholder={exercise.defaultUnit === 'sec' ? '秒数' : '次数'}
                        className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2 py-1 text-center text-xs font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="shrink-0 text-[11px] text-slate-500">
                        {exercise.defaultUnit === 'sec' ? '秒' : '次'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-1 items-center gap-2">
                    <input
                      type="text"
                      value={s.reps}
                      onChange={(e) => updateSetField(idx, 'reps', e.target.value)}
                      placeholder="实测时长/配速（如 15min 13.8km/h）"
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>

          {readyToProgress && (
            <div className="mt-2.5 flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white">
              <Sparkles className="h-4 w-4 shrink-0" />
              全组已达次数上限（≥{upperRep}次），动作标准即可在下次训练微增重量！
            </div>
          )}
        </div>

        {/* Expandable Technique Guide */}
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <span className="flex items-center gap-1.5">
            <Info className="h-4 w-4 text-emerald-600" />
            查看动作步骤、常见避坑、进阶规则与替代器械
          </span>
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {expanded && (
          <div className="mt-2 space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            <div>
              <div className="font-bold text-slate-900">标准执行步骤：</div>
              <ol className="mt-1 list-inside list-decimal space-y-1">
                {exercise.steps.map((st, idx) => (
                  <li key={idx}>{st}</li>
                ))}
              </ol>
            </div>

            <div className="rounded-lg bg-rose-50/70 p-2.5 text-rose-950 ring-1 ring-rose-200/70">
              <div className="flex items-center gap-1 font-bold">
                <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
                新手常见错误避坑：
              </div>
              <ul className="mt-1 list-inside list-disc space-y-0.5">
                {exercise.commonMistakes.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-bold text-slate-900">进阶规则：</div>
              <p className="mt-0.5 text-slate-600">{exercise.progressionRule}</p>
            </div>

            <div>
              <div className="flex items-center gap-1 font-bold text-slate-900">
                <RefreshCw className="h-3.5 w-3.5 text-indigo-600" />
                器械被占用时替代动作：
              </div>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {exercise.alternatives.map((alt, idx) => (
                  <span key={idx} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                    {alt}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
