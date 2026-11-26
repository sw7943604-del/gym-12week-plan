import { BedDouble, CheckCircle2, Clock, Flame, Footprints, Lock, Sparkles } from 'lucide-react';
import { WORKOUT_DAYS } from '../data/workouts';
import type { DayId, Exercise, ExerciseLog, PhaseId, WorkoutSessionRecord } from '../types';
import { ExerciseCard } from './ExerciseCard';

interface WorkoutViewProps {
  selectedDay: DayId;
  todayDayId: DayId;
  currentPhase: PhaseId;
  currentWeek: number;
  todayDate: string;
  session?: WorkoutSessionRecord;
  onSelectDay: (dayId: DayId) => void;
  onUpdateExerciseLog: (dayId: DayId, exerciseId: string, log: ExerciseLog) => void;
  onStartTimer: (seconds: number, exerciseName: string) => void;
  onOpenExerciseModal: (exercise: Exercise, frameIndex?: number) => void;
  onOpenGymPhotoModal: (gymPhotoId: string, hint: string) => void;
}

export function WorkoutView({
  selectedDay,
  todayDayId,
  currentPhase,
  currentWeek,
  todayDate,
  session,
  onSelectDay,
  onUpdateExerciseLog,
  onStartTimer,
  onOpenExerciseModal,
  onOpenGymPhotoModal,
}: WorkoutViewProps) {
  const day = WORKOUT_DAYS.find((d) => d.id === selectedDay) ?? WORKOUT_DAYS[0];
  const deferredIds = currentPhase === 1 ? (day.phase2UnlockIds ?? []) : [];
  const activeExercises = day.exercises.filter((ex) => !deferredIds.includes(ex.id));
  const deferredExercises = day.exercises.filter((ex) => deferredIds.includes(ex.id));
  const displayMinutes =
    currentPhase === 1 && day.phase1TotalMinutes ? day.phase1TotalMinutes : day.totalMinutes;
  const displayBreakdown =
    currentPhase === 1 && day.phase1TimeBreakdown ? day.phase1TimeBreakdown : day.timeBreakdown;

  const totalExercises = activeExercises.length;
  const finishedExercises = activeExercises.filter((ex) => {
    const log = session?.exercises?.[ex.id];
    return log && log.sets.length > 0 && log.sets.every((s) => s.completed);
  }).length;

  return (
    <div className="space-y-4">
      {/* Day Selector Pills */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {WORKOUT_DAYS.map((d) => {
          const active = d.id === selectedDay;
          const isToday = d.id === todayDayId;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => onSelectDay(d.id)}
              className={`relative shrink-0 rounded-2xl border px-3.5 py-2 text-left transition ${
                active
                  ? 'border-slate-900 bg-slate-900 text-white shadow-sm'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-sm font-bold">{d.shortLabel}</span>
                {isToday && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                      active ? 'bg-emerald-500 text-white' : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    今天
                  </span>
                )}
              </div>
              <div className={`mt-0.5 text-[11px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                {d.id === 'tue' && '上肢A·引体'}
                {d.id === 'thu' && '上肢B·护腿'}
                {d.id === 'fri' && '1000m+下肢A'}
                {d.id === 'sun' && '下肢B+燃脂'}
                {d.id === 'rest' && '恢复日'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Day Summary Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
                第 {currentWeek} 周 · 第 {currentPhase} 阶段
              </span>
              <span className="text-xs font-medium text-slate-500">{day.weekdayName}</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">{day.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{day.subtitle}</p>
          </div>

          {totalExercises > 0 && (
            <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-200/80">
              <CheckCircle2
                className={`h-5 w-5 ${
                  finishedExercises === totalExercises ? 'text-emerald-600' : 'text-slate-400'
                }`}
              />
              <div>
                <div className="text-[11px] text-slate-500">{todayDate} 打卡</div>
                <div className="text-sm font-bold text-slate-900">
                  {finishedExercises} / {totalExercises} 项完成
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Time Allocation */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          {[
            { label: '总时长目标', val: `约 ${displayMinutes} 分钟`, tone: 'bg-slate-900 text-white' },
            { label: '热身激活', val: displayBreakdown.warmup, tone: 'bg-slate-50 text-slate-800' },
            { label: '主力量训练', val: displayBreakdown.strength, tone: 'bg-slate-50 text-slate-800' },
            { label: '腹部 + 有氧', val: `${displayBreakdown.core} + ${displayBreakdown.cardio}`, tone: 'bg-orange-50 text-orange-900' },
            { label: '拉伸放松', val: displayBreakdown.cooldown, tone: 'bg-emerald-50 text-emerald-900' },
          ].map((item) => (
            <div key={item.label} className={`rounded-xl px-3 py-2 text-xs ${item.tone}`}>
              <div className="opacity-75">{item.label}</div>
              <div className="mt-0.5 font-bold">{item.val}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Rest Day View */}
      {day.id === 'rest' ? (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <BedDouble className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">今天不进健身房，专注肌肉修复与日常消耗</h3>
              <p className="mt-1 text-sm text-slate-600">
                周二、周四、周五、周日一周四练的节奏已经非常科学。休息日不需要加练“补偿有氧”，好好休息才能让周四的背和周五的 1000 米发挥出最高水平。
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {day.cooldownSteps.map((step, i) => (
              <div key={i} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3.5 text-sm text-slate-700">
                <Footprints className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{step}</span>
              </div>
            ))}
          </div>

          {day.recoveryNote && (
            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4 text-xs leading-relaxed text-indigo-950">
              <Sparkles className="mr-1.5 inline h-4 w-4 text-indigo-600" />
              {day.recoveryNote}
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Warmup Card */}
          <section className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-900">
              <Flame className="h-4 w-4 text-amber-600" />
              训前热身（{displayBreakdown.warmup}）
            </div>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-amber-950">
              {day.warmupSteps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold">{idx + 1}.</span>
                  <span>{st}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Ordered Exercises */}
          <div className="space-y-4">
            {activeExercises.map((ex, idx) => (
              <ExerciseCard
                key={ex.id}
                index={idx}
                exercise={ex}
                phase={currentPhase}
                log={session?.exercises?.[ex.id]}
                onUpdateLog={(exId, nextLog) => onUpdateExerciseLog(day.id, exId, nextLog)}
                onStartTimer={onStartTimer}
                onOpenExerciseModal={onOpenExerciseModal}
                onOpenGymPhotoModal={onOpenGymPhotoModal}
              />
            ))}
          </div>

          {deferredExercises.length > 0 && (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/80 p-4 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 font-bold text-slate-800">
                <Lock className="h-4 w-4 text-slate-500" />
                第 5 周（进阶强化期）自动解锁的辅助动作
              </div>
              <p className="mt-1 leading-relaxed">
                前 4 周为新手适应期，已主动精简以下孤立辅助动作以防过度酸痛，控制单次约 50 分钟完成；在顶部将进度切换到第 5 周及以上时会自动显示：
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {deferredExercises.map((ex) => (
                  <span
                    key={ex.id}
                    className="rounded-lg bg-white px-2.5 py-1 font-semibold text-slate-700 ring-1 ring-slate-200"
                  >
                    {ex.name}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Cooldown Card */}
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
              <Clock className="h-4 w-4 text-emerald-600" />
              训后整理与拉伸（{displayBreakdown.cooldown}）
            </div>
            <ul className="mt-2 space-y-1 text-xs leading-relaxed text-emerald-950">
              {day.cooldownSteps.map((st, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold">{idx + 1}.</span>
                  <span>{st}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
