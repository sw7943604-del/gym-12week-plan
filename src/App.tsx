import { useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Dumbbell,
  LineChart,
  Map,
  MapPin,
  Utensils,
  X,
} from 'lucide-react';
import { GYM_PHOTOS } from './data/gymPhotos';
import { getDayByWeekdayIndex } from './data/workouts';
import { GymGalleryView } from './components/GymGalleryView';
import { NutritionView } from './components/NutritionView';
import { RestTimerBar } from './components/RestTimerBar';
import { RoadmapView } from './components/RoadmapView';
import { TrackerView } from './components/TrackerView';
import { WorkoutView } from './components/WorkoutView';
import type {
  BodyMetricEntry,
  DayId,
  Exercise,
  ExerciseLog,
  GymPhoto,
  TabId,
  WorkoutSessionRecord,
} from './types';
import {
  getPhaseFromWeek,
  getTodayDateStr,
  loadBodyMetrics,
  loadPullupMilestones,
  loadWeek,
  loadWorkoutSessions,
  makeSessionKey,
  playTimerBeep,
  saveBodyMetrics,
  savePullupMilestones,
  saveWeek,
  saveWorkoutSessions,
} from './utils/storage';

const TABS: { id: TabId; label: string; icon: typeof Dumbbell }[] = [
  { id: 'workout', label: '今日训练', icon: Dumbbell },
  { id: 'roadmap', label: '12周路线', icon: Map },
  { id: 'tracker', label: '围度记录', icon: LineChart },
  { id: 'nutrition', label: '食堂饮食', icon: Utensils },
  { id: 'gym', label: '健身房图鉴', icon: Camera },
];

export function App() {
  const todayDayId = useMemo(() => getDayByWeekdayIndex(new Date().getDay()), []);
  const todayDate = useMemo(() => getTodayDateStr(), []);

  const [activeTab, setActiveTab] = useState<TabId>('workout');
  const [selectedDay, setSelectedDay] = useState<DayId>(todayDayId);
  const [currentWeek, setCurrentWeek] = useState<number>(() => loadWeek());
  const [metrics, setMetrics] = useState<BodyMetricEntry[]>(() => loadBodyMetrics());
  const [sessions, setSessions] = useState<Record<string, WorkoutSessionRecord>>(() =>
    loadWorkoutSessions()
  );
  const [milestones, setMilestones] = useState<Record<number, boolean>>(() =>
    loadPullupMilestones()
  );

  // Rest timer state
  const [timerRemaining, setTimerRemaining] = useState(0);
  const [timerTotal, setTimerTotal] = useState(0);
  const [timerExerciseName, setTimerExerciseName] = useState('');
  const [timerFinished, setTimerFinished] = useState(false);

  // Modals
  const [exerciseModal, setExerciseModal] = useState<{
    exercise: Exercise;
    frameIndex: number;
  } | null>(null);
  const [gymModal, setGymModal] = useState<{ photo: GymPhoto; hint?: string } | null>(null);

  const currentPhase = getPhaseFromWeek(currentWeek);

  // Countdown tick
  useEffect(() => {
    if (timerRemaining <= 0) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        if (prev <= 1) {
          setTimerFinished(true);
          playTimerBeep();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRemaining]);

  const handleSelectWeek = (week: number) => {
    setCurrentWeek(week);
    saveWeek(week);
  };

  const handleUpdateExerciseLog = (dayId: DayId, exerciseId: string, log: ExerciseLog) => {
    const key = makeSessionKey(todayDate, dayId);
    setSessions((prev) => {
      const existing: WorkoutSessionRecord = prev[key] ?? {
        date: todayDate,
        dayId,
        phase: currentPhase,
        week: currentWeek,
        exercises: {},
      };
      const next = {
        ...prev,
        [key]: {
          ...existing,
          phase: currentPhase,
          week: currentWeek,
          exercises: {
            ...existing.exercises,
            [exerciseId]: log,
          },
        },
      };
      saveWorkoutSessions(next);
      return next;
    });
  };

  const handleStartTimer = (seconds: number, exerciseName: string) => {
    setTimerFinished(false);
    setTimerTotal(seconds);
    setTimerRemaining(seconds);
    setTimerExerciseName(exerciseName);
  };

  const handleAdjustTimer = (delta: number) => {
    setTimerRemaining((prev) => {
      const next = Math.max(0, prev + delta);
      if (next > timerTotal) setTimerTotal(next);
      return next;
    });
  };

  const handleStopTimer = () => {
    setTimerRemaining(0);
    setTimerTotal(0);
    setTimerFinished(false);
  };

  const handleAddMetric = (entry: BodyMetricEntry) => {
    setMetrics((prev) => {
      const next = [...prev, entry];
      saveBodyMetrics(next);
      return next;
    });
  };

  const handleDeleteMetric = (id: string) => {
    setMetrics((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveBodyMetrics(next);
      return next;
    });
  };

  const handleToggleMilestone = (step: number) => {
    setMilestones((prev) => {
      const next = { ...prev, [step]: !prev[step] };
      savePullupMilestones(next);
      return next;
    });
  };

  const handleReloadAll = () => {
    setCurrentWeek(loadWeek());
    setMetrics(loadBodyMetrics());
    setSessions(loadWorkoutSessions());
    setMilestones(loadPullupMilestones());
  };

  const handleOpenGymPhotoModal = (gymPhotoId: string, hint: string) => {
    const photo = GYM_PHOTOS.find((p) => p.id === gymPhotoId) ?? GYM_PHOTOS[0];
    setGymModal({ photo, hint });
  };

  const activeSession = sessions[makeSessionKey(todayDate, selectedDay)];

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-12">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                <Dumbbell className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold text-slate-900 sm:text-base">
                  12周健身房定制训练手册
                </h1>
                <p className="truncate text-[11px] text-slate-500">
                  周二·周四·周五·周日 | 减脂 · 引体0→1 · 1000米4&apos;16&quot;
                </p>
              </div>
            </div>
          </div>

          {/* Week Selector */}
          <div className="flex shrink-0 items-center gap-2">
            <label className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700">
              <span className="hidden sm:inline">当前进度</span>
              <select
                value={currentWeek}
                onChange={(e) => handleSelectWeek(Number(e.target.value))}
                className="bg-transparent font-bold text-emerald-700 focus:outline-none"
                aria-label="选择当前训练周数"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map((w) => (
                  <option key={w} value={w}>
                    第 {w} 周 (P{getPhaseFromWeek(w)})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Desktop Nav Pills */}
        <nav className="mx-auto hidden max-w-5xl gap-1 px-4 pb-2.5 md:flex">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                  active
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-5xl px-3.5 py-4 sm:px-4 sm:py-6">
        {activeTab === 'workout' && (
          <WorkoutView
            selectedDay={selectedDay}
            todayDayId={todayDayId}
            currentPhase={currentPhase}
            currentWeek={currentWeek}
            todayDate={todayDate}
            session={activeSession}
            onSelectDay={setSelectedDay}
            onUpdateExerciseLog={handleUpdateExerciseLog}
            onStartTimer={handleStartTimer}
            onOpenExerciseModal={(ex, frameIndex = 0) => setExerciseModal({ exercise: ex, frameIndex })}
            onOpenGymPhotoModal={handleOpenGymPhotoModal}
          />
        )}

        {activeTab === 'roadmap' && (
          <RoadmapView
            currentPhase={currentPhase}
            currentWeek={currentWeek}
            milestones={milestones}
            onToggleMilestone={handleToggleMilestone}
            onSelectWeek={(w) => {
              handleSelectWeek(w);
              setActiveTab('workout');
            }}
          />
        )}

        {activeTab === 'tracker' && (
          <TrackerView
            metrics={metrics}
            sessions={sessions}
            onAddMetric={handleAddMetric}
            onDeleteMetric={handleDeleteMetric}
            onReloadAll={handleReloadAll}
          />
        )}

        {activeTab === 'nutrition' && <NutritionView />}

        {activeTab === 'gym' && (
          <GymGalleryView
            onSelectDay={(dayId) => {
              setSelectedDay(dayId);
              setActiveTab('workout');
            }}
            onZoomPhoto={(photo) => setGymModal({ photo })}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden">
        <div className="grid grid-cols-5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
                  active ? 'text-emerald-600' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Floating Rest Timer */}
      <RestTimerBar
        remainingSeconds={timerRemaining}
        totalSeconds={timerTotal}
        exerciseName={timerExerciseName}
        justFinished={timerFinished}
        onAdjust={handleAdjustTimer}
        onStop={handleStopTimer}
      />

      {/* Exercise Photo + Form Guide Modal */}
      {exerciseModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs"
          onClick={() => setExerciseModal(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{exerciseModal.exercise.name}</h3>
                <p className="text-xs text-slate-500">
                  {exerciseModal.exercise.englishName} · {exerciseModal.exercise.targetMuscles.join(' / ')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExerciseModal(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                aria-label="关闭动作图解弹窗"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {exerciseModal.exercise.images.map((src, idx) => (
                <div
                  key={src}
                  className={`overflow-hidden rounded-xl border ${
                    exerciseModal.frameIndex === idx
                      ? 'border-emerald-500 ring-2 ring-emerald-500/20'
                      : 'border-slate-200'
                  }`}
                >
                  <img
                    src={src}
                    alt={`${exerciseModal.exercise.name} 图 ${idx + 1}`}
                    className="aspect-[4/3] w-full object-cover"
                  />
                  <div className="bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                    {idx === 0 ? '1. 起始姿态' : '2. 发力顶峰'}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
              <div>
                <div className="font-bold text-slate-900">标准动作要领：</div>
                <ol className="mt-1 list-inside list-decimal space-y-1">
                  {exerciseModal.exercise.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="rounded-xl bg-rose-50 p-3 text-rose-950">
                <div className="font-bold">避免错误：</div>
                <ul className="mt-1 list-inside list-disc space-y-0.5">
                  {exerciseModal.exercise.commonMistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Real Gym Equipment Location Modal */}
      {gymModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-xs"
          onClick={() => setGymModal(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                  <MapPin className="h-3.5 w-3.5" />
                  {gymModal.photo.zone}
                </span>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">{gymModal.photo.title}</h3>
                {gymModal.hint && (
                  <p className="mt-1 text-xs font-semibold text-emerald-700">
                    本动作位置：{gymModal.hint}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setGymModal(null)}
                className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                aria-label="关闭实景照片弹窗"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <img
                src={gymModal.photo.image}
                alt={gymModal.photo.title}
                className="w-full object-contain"
              />
            </div>

            <div className="mt-3 text-xs text-slate-600">
              <div className="font-bold text-slate-900">该区域器械：</div>
              <ul className="mt-1 list-inside list-disc space-y-0.5">
                {gymModal.photo.machines.map((m, i) => (
                  <li key={i}>{m}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
