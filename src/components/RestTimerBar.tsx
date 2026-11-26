import { Minus, Plus, Timer, X } from 'lucide-react';

interface RestTimerBarProps {
  remainingSeconds: number;
  totalSeconds: number;
  exerciseName: string;
  justFinished: boolean;
  onAdjust: (delta: number) => void;
  onStop: () => void;
}

export function RestTimerBar({
  remainingSeconds,
  totalSeconds,
  exerciseName,
  justFinished,
  onAdjust,
  onStop,
}: RestTimerBarProps) {
  if (remainingSeconds <= 0 && !justFinished) return null;

  const mins = Math.floor(remainingSeconds / 60);
  const secs = remainingSeconds % 60;
  const formatted = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  const pct = totalSeconds > 0 ? Math.max(0, Math.min(100, (remainingSeconds / totalSeconds) * 100)) : 0;

  return (
    <div className="fixed bottom-18 left-3 right-3 z-40 mx-auto max-w-xl md:bottom-5">
      <div
        className={`overflow-hidden rounded-2xl border shadow-lg backdrop-blur-md transition-colors ${
          justFinished
            ? 'border-emerald-300 bg-emerald-600 text-white'
            : 'border-slate-700/80 bg-slate-900/95 text-white'
        }`}
      >
        <div className="flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                justFinished ? 'bg-white/20' : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              <Timer className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-xs text-slate-300">
                {justFinished ? '休息结束 · 准备下一组！' : `组间休息 · ${exerciseName}`}
              </div>
              <div className="font-mono text-xl font-bold tracking-tight tabular-nums">
                {justFinished ? '00:00 GO!' : formatted}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {!justFinished && (
              <>
                <button
                  type="button"
                  onClick={() => onAdjust(-15)}
                  className="flex h-8 items-center gap-0.5 rounded-lg bg-slate-800 px-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  title="减少15秒"
                >
                  <Minus className="h-3 w-3" />
                  15s
                </button>
                <button
                  type="button"
                  onClick={() => onAdjust(15)}
                  className="flex h-8 items-center gap-0.5 rounded-lg bg-slate-800 px-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
                  title="增加15秒"
                >
                  <Plus className="h-3 w-3" />
                  15s
                </button>
              </>
            )}
            <button
              type="button"
              onClick={onStop}
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
              aria-label="关闭计时器"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
        {!justFinished && (
          <div className="h-1 w-full bg-slate-800">
            <div
              className="h-full bg-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
