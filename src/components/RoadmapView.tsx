import { Award, CheckSquare, Flame, ShieldAlert, Square, Timer, TrendingUp, User } from 'lucide-react';
import { PHASES, PULLUP_MILESTONES, RUN_1000M_PACING, USER_PROFILE } from '../data/profile';
import type { PhaseId } from '../types';

interface RoadmapViewProps {
  currentPhase: PhaseId;
  currentWeek: number;
  milestones: Record<number, boolean>;
  onToggleMilestone: (step: number) => void;
  onSelectWeek: (week: number) => void;
}

export function RoadmapView({
  currentPhase,
  currentWeek,
  milestones,
  onToggleMilestone,
  onSelectWeek,
}: RoadmapViewProps) {
  const completedCount = PULLUP_MILESTONES.filter((m) => milestones[m.step]).length;

  return (
    <div className="space-y-5">
      {/* Profile & Baseline Snapshot */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">个人身体档案与 12 周总目标</h2>
              <p className="text-xs text-slate-500">
                {USER_PROFILE.basic.sex} · {USER_PROFILE.basic.age} · 身高 {USER_PROFILE.basic.heightCm} cm（{USER_PROFILE.basic.measuredHeightNote}）
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200">
            目标体重：{USER_PROFILE.basic.targetWeightRange}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="text-xs text-slate-500">初始体重（11/24）</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">{USER_PROFILE.basic.weightKg} kg</div>
            <div className="text-[11px] text-slate-500">BMI 约 {USER_PROFILE.basic.bmi}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="text-xs text-slate-500">体脂秤估算体脂</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">{USER_PROFILE.basic.bodyFatPct}%</div>
            <div className="text-[11px] text-slate-500">去脂体重 {USER_PROFILE.basic.fatFreeMassKg} kg</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="text-xs text-slate-500">1000米 / 50米体测</div>
            <div className="mt-0.5 text-lg font-bold text-slate-900">4&apos;16&quot; / 7.1s</div>
            <div className="text-[11px] text-slate-500">肺活量 4270 mL</div>
          </div>
          <div className="rounded-xl bg-emerald-50/70 p-3 ring-1 ring-emerald-200">
            <div className="text-xs text-emerald-700">引体向上突破</div>
            <div className="mt-0.5 text-lg font-bold text-emerald-900">0 → ≥ 1 个</div>
            <div className="text-[11px] text-emerald-700">助力+离心+下拉</div>
          </div>
        </div>

        {/* 6 Priority Goals */}
        <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {USER_PROFILE.goals.map((g) => (
            <div key={g.id} className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-slate-900">{g.title}</span>
                <span className="text-[11px] text-amber-500">{'★'.repeat(g.priority)}</span>
              </div>
              <p className="mt-1 text-xs text-slate-600">{g.desc}</p>
            </div>
          ))}
        </div>

        {/* First Gym Log Baseline */}
        <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
          <div className="text-xs font-bold text-indigo-900">
            11月26日（周四）首次健身房实测基线：
          </div>
          <div className="mt-1.5 flex flex-wrap gap-2 text-xs text-indigo-800">
            {USER_PROFILE.firstSessionBaseline.items.map((it) => (
              <span key={it.name} className="rounded-lg bg-white px-2.5 py-1 font-medium shadow-2xs ring-1 ring-indigo-100">
                {it.name}：{it.weight !== '—' ? `${it.weight} × ${it.sets}` : it.reps}
              </span>
            ))}
          </div>
          <p className="mt-2 text-xs text-indigo-700">{USER_PROFILE.firstSessionBaseline.reminder}</p>
        </div>
      </section>

      {/* 3 Phases */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <TrendingUp className="h-5 w-5 text-emerald-600" />
            12 周三阶段周期进阶路线（当前：第 {currentWeek} 周）
          </h3>
        </div>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {PHASES.map((phase) => {
            const isActive = phase.id === currentPhase;
            const targetStartWeek = phase.id === 1 ? 1 : phase.id === 2 ? 5 : 9;
            return (
              <div
                key={phase.id}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                  isActive
                    ? 'border-emerald-400 bg-emerald-50/50 ring-2 ring-emerald-500/20'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {phase.weeks}
                    </span>
                    {isActive && (
                      <span className="text-xs font-bold text-emerald-700">进行中</span>
                    )}
                  </div>
                  <h4 className="mt-2 font-bold text-slate-900">{phase.title}</h4>
                  <div className="mt-1 text-xs font-semibold text-orange-600">{phase.rirTarget}</div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{phase.focus}</p>
                  <div className="mt-2.5 space-y-1.5 border-t border-slate-200/70 pt-2.5 text-xs text-slate-600">
                    <div>
                      <span className="font-semibold text-slate-800">有氧重点：</span>
                      {phase.cardioFocus}
                    </div>
                    <div>
                      <span className="font-semibold text-emerald-700">引体重点：</span>
                      {phase.pullupGoal}
                    </div>
                  </div>
                </div>

                {!isActive && (
                  <button
                    type="button"
                    onClick={() => onSelectWeek(targetStartWeek)}
                    className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    切换到第 {targetStartWeek} 周预览
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Pullup 0 -> 1 Ladder */}
      <section className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Award className="h-5 w-5 text-emerald-600" />
            引体向上 0 → 1 阶梯解锁清单
          </h3>
          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            已解锁 {completedCount} / {PULLUP_MILESTONES.length}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          体重从 93.6 kg 降到 88–90 kg 本身就能直接减轻约 4–5 kg 的自重负荷，再配合周二助力引体 + 周四高位下拉与 5 秒离心控制，达成首个标准引体水到渠成。
        </p>

        <div className="mt-3 space-y-2.5">
          {PULLUP_MILESTONES.map((m) => {
            const done = !!milestones[m.step];
            return (
              <button
                key={m.step}
                type="button"
                onClick={() => onToggleMilestone(m.step)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${
                  done
                    ? 'border-emerald-300 bg-emerald-50/60'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                {done ? (
                  <CheckSquare className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                ) : (
                  <Square className="mt-0.5 h-5 w-5 shrink-0 text-slate-400" />
                )}
                <div>
                  <div className={`text-sm font-bold ${done ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>
                    {m.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{m.detail}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 1000m Pacing + Glute-Safe Rules */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Timer className="h-5 w-5 text-orange-500" />
            1000 米 4分16秒 周五专项配速表
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            周四已刻意避开练腿和大阻力有氧，把最优的双腿状态留给每周五。
          </p>
          <div className="mt-3 space-y-2.5">
            {RUN_1000M_PACING.map((row, idx) => (
              <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-orange-700">{row.phase}</span>
                  <span className="text-[11px] font-medium text-slate-500">{row.goal}</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-700">{row.session}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ShieldAlert className="h-5 w-5 text-indigo-600" />
              缩小臀围与双进阶执行原则
            </h3>
            <div className="mt-2.5 space-y-2.5 text-xs leading-relaxed text-slate-600">
              <div className="rounded-xl bg-indigo-50/60 p-3 text-indigo-950 ring-1 ring-indigo-100">
                <div className="font-bold">1. 为什么这套计划能缩小臀围？</div>
                <p className="mt-1">
                  减脂是全身性的，不存在局部瘦臀，但也不安排臀推、臀桥、超深幅度宽距倒蹬等臀肌肥大动作；用“全身减脂 + 坐姿腿屈伸/俯卧腿弯举/偏下脚位倒蹬”维持膝踝保护与跑步力量，实现整体瘦下来且不增臀肌围度。
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50/60 p-3 text-emerald-950 ring-1 ring-emerald-100">
                <div className="font-bold">2. 什么时候加重？（双进阶法则）</div>
                <p className="mt-1">
                  例如某动作要求 <strong>3 组 × 8–12 次</strong>：第 1 周你选的重量每组只能标准做 8–9 次（留 3 次余力），那就保持重量慢慢练到连续每次都能标准做满 <strong>3 组 × 12 次</strong>，下一次再加 2.5–5 kg（或 5–10 lb），次数自然回落到 8–9 次，如此循环！
                </p>
              </div>
              <div className="rounded-xl bg-orange-50/60 p-3 text-orange-950 ring-1 ring-orange-100">
                <div className="font-bold">3. 护膝护跟腱提示</div>
                <p className="mt-1">
                  <Flame className="mr-1 inline h-3.5 w-3.5 text-orange-600" />
                  当前体重 93.6 kg，每周仅周五安排1次专项跑步，其余三天全部采用椭圆机、动感单车或爬坡快走，既燃脂又防止胫骨/跟腱劳损。
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
