import { useMemo, useRef, useState } from 'react';
import {
  Activity,
  Download,
  Plus,
  Ruler,
  Trash2,
  Upload,
} from 'lucide-react';
import type { BodyMetricEntry, WorkoutSessionRecord } from '../types';
import { exportAllDataJson, getTodayDateStr, importAllDataJson } from '../utils/storage';

interface TrackerViewProps {
  metrics: BodyMetricEntry[];
  sessions: Record<string, WorkoutSessionRecord>;
  onAddMetric: (entry: BodyMetricEntry) => void;
  onDeleteMetric: (id: string) => void;
  onReloadAll: () => void;
}

interface LineSeries {
  label: string;
  color: string;
  points: { date: string; value: number }[];
}

function SimpleTrendChart({
  title,
  unit,
  series,
  targetBand,
}: {
  title: string;
  unit: string;
  series: LineSeries[];
  targetBand?: { min: number; max: number; label: string };
}) {
  const allPoints = series.flatMap((s) => s.points);
  if (allPoints.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs text-slate-500">
        暂无「{title}」数据，请在上方录入首次测量记录（建议先量一次肚脐腰围和臀部最宽处臀围）。
      </div>
    );
  }

  const values = allPoints.map((p) => p.value);
  if (targetBand) {
    values.push(targetBand.min, targetBand.max);
  }
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const pad = Math.max(1.5, (rawMax - rawMin) * 0.25);
  const minY = Math.floor(rawMin - pad);
  const maxY = Math.ceil(rawMax + pad);
  const spanY = Math.max(1, maxY - minY);

  const uniqueDates = Array.from(new Set(allPoints.map((p) => p.date))).sort();
  const w = 520;
  const h = 190;
  const left = 44;
  const right = 20;
  const top = 16;
  const bottom = 32;
  const plotW = w - left - right;
  const plotH = h - top - bottom;

  const getX = (date: string) => {
    if (uniqueDates.length <= 1) return left + plotW / 2;
    const idx = uniqueDates.indexOf(date);
    return left + (idx / (uniqueDates.length - 1)) * plotW;
  };

  const getY = (val: number) => top + ((maxY - val) / spanY) * plotH;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-slate-900">{title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {series.map((s) => (
            <span key={s.label} className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-2 w-full overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} className="h-44 w-full min-w-[320px]">
          {/* Horizontal grid lines */}
          {[0, 0.5, 1].map((t) => {
            const val = minY + spanY * t;
            const y = getY(val);
            return (
              <g key={t}>
                <line x1={left} y1={y} x2={w - right} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                <text x={left - 6} y={y + 3} textAnchor="end" fontSize="10" fill="#64748B">
                  {val.toFixed(1)}
                </text>
              </g>
            );
          })}

          {/* Optional target weight band */}
          {targetBand && (
            <g>
              <rect
                x={left}
                y={getY(targetBand.max)}
                width={plotW}
                height={Math.max(2, getY(targetBand.min) - getY(targetBand.max))}
                fill="#10B981"
                fillOpacity="0.13"
              />
              <text
                x={w - right - 4}
                y={getY(targetBand.max) + 11}
                textAnchor="end"
                fontSize="10"
                fontWeight="600"
                fill="#047857"
              >
                {targetBand.label}
              </text>
            </g>
          )}

          {/* Series lines & dots */}
          {series.map((s) => {
            if (s.points.length === 0) return null;
            const sorted = [...s.points].sort((a, b) => a.date.localeCompare(b.date));
            const pathD = sorted
              .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${getX(pt.date)} ${getY(pt.value)}`)
              .join(' ');
            return (
              <g key={s.label}>
                {sorted.length > 1 && (
                  <path d={pathD} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" />
                )}
                {sorted.map((pt) => (
                  <g key={`${s.label}-${pt.date}`}>
                    <circle
                      cx={getX(pt.date)}
                      cy={getY(pt.value)}
                      r="4.5"
                      fill="#FFFFFF"
                      stroke={s.color}
                      strokeWidth="2.5"
                    />
                    <text
                      x={getX(pt.date)}
                      y={getY(pt.value) - 9}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#0F172A"
                    >
                      {pt.value}
                      {unit}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}

          {/* X-axis dates */}
          {uniqueDates.map((d) => (
            <text
              key={d}
              x={getX(d)}
              y={h - 8}
              textAnchor="middle"
              fontSize="10"
              fill="#64748B"
            >
              {d.slice(5)}
            </text>
          ))}
        </svg>
      </div>
    </div>
  );
}

export function TrackerView({
  metrics,
  sessions,
  onAddMetric,
  onDeleteMetric,
  onReloadAll,
}: TrackerViewProps) {
  const [date, setDate] = useState(getTodayDateStr());
  const [weightKg, setWeightKg] = useState('');
  const [waistCm, setWaistCm] = useState('');
  const [hipCm, setHipCm] = useState('');
  const [assistedKg, setAssistedKg] = useState('');
  const [unassistedPullups, setUnassistedPullups] = useState('');
  const [run1000mTime, setRun1000mTime] = useState('');
  const [notes, setNotes] = useState('');
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sortedMetrics = useMemo(
    () => [...metrics].sort((a, b) => a.date.localeCompare(b.date)),
    [metrics]
  );

  const latest = sortedMetrics[sortedMetrics.length - 1];
  const baseline = sortedMetrics[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const wVal = Number(weightKg);
    if (!weightKg || Number.isNaN(wVal) || wVal <= 0) return;

    onAddMetric({
      id: `${date}-${Date.now()}`,
      date,
      weightKg: wVal,
      waistCm: waistCm ? Number(waistCm) : undefined,
      hipCm: hipCm ? Number(hipCm) : undefined,
      assistedPullupKg: assistedKg ? Number(assistedKg) : undefined,
      unassistedPullups: unassistedPullups ? Number(unassistedPullups) : undefined,
      run1000mTime: run1000mTime.trim() || undefined,
      notes: notes.trim() || undefined,
    });

    setWeightKg('');
    setWaistCm('');
    setHipCm('');
    setAssistedKg('');
    setUnassistedPullups('');
    setRun1000mTime('');
    setNotes('');
  };

  const handleExport = () => {
    const json = exportAllDataJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gym-12week-backup-${getTodayDateStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importAllDataJson(text);
    if (res.ok) {
      onReloadAll();
      setImportMsg('备份已成功导入！');
    } else {
      setImportMsg(`导入失败：${res.error}`);
    }
    e.target.value = '';
  };

  const recentSessions = useMemo(
    () =>
      Object.entries(sessions)
        .map(([key, val]) => ({ key, ...val }))
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 8),
    [sessions]
  );

  const weightDelta =
    latest && baseline ? (latest.weightKg - baseline.weightKg).toFixed(1) : '0.0';

  return (
    <div className="space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs text-slate-500">当前体重 / 变化</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {latest ? `${latest.weightKg} kg` : '—'}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-emerald-700">
            较初始 {Number(weightDelta) > 0 ? `+${weightDelta}` : weightDelta} kg（目标 88–90）
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs text-slate-500">最新腰围 / 臀围</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {latest?.waistCm ?? '—'} / {latest?.hipCm ?? '—'} cm
          </div>
          <div className="mt-0.5 text-xs text-slate-500">建议每 2 周软尺测量</div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs text-slate-500">最新引体突破</div>
          <div className="mt-1 text-xl font-bold text-emerald-700">
            {latest?.unassistedPullups ?? 0} 个标准
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {latest?.assistedPullupKg !== undefined ? `助力配重 ${latest.assistedPullupKg} kg` : '记录助力配重'}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <div className="text-xs text-slate-500">1000米体测成绩</div>
          <div className="mt-1 text-xl font-bold text-orange-600">
            {latest?.run1000mTime ?? "4'16\""}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">目标：稳保并小幅突破</div>
        </div>
      </div>

      {/* Add Entry Form */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Ruler className="h-5 w-5 text-emerald-600" />
          新增身体围度与表现记录
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          家用体脂秤波动较大，重点追踪体重周均值、肚脐腰围、臀部最宽处臀围、助力引体重量和 1000 米用时。所有记录保存在浏览器本地。
        </p>

        <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className="text-xs font-semibold text-slate-700">
            测量日期
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            晨起空腹体重 (kg) *
            <input
              type="number"
              step="0.1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder="如 92.8"
              required
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            腰围 (cm)
            <input
              type="number"
              step="0.5"
              value={waistCm}
              onChange={(e) => setWaistCm(e.target.value)}
              placeholder="肚脐水平一圈"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            臀围 (cm)
            <input
              type="number"
              step="0.5"
              value={hipCm}
              onChange={(e) => setHipCm(e.target.value)}
              placeholder="臀部最宽处"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            助力引体配重 (kg)
            <input
              type="number"
              step="0.5"
              value={assistedKg}
              onChange={(e) => setAssistedKg(e.target.value)}
              placeholder="越低越接近成功"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            无助力引体 (个)
            <input
              type="number"
              min="0"
              value={unassistedPullups}
              onChange={(e) => setUnassistedPullups(e.target.value)}
              placeholder="0 / 1 / 2"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            1000米用时
            <input
              type="text"
              value={run1000mTime}
              onChange={(e) => setRun1000mTime(e.target.value)}
              placeholder={`如 4'14"`}
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>
          <label className="text-xs font-semibold text-slate-700">
            备注
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="如：饥饿感/精力状态"
              className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </label>

          <div className="col-span-2 flex justify-end sm:col-span-4">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              保存本次记录
            </button>
          </div>
        </form>
      </section>

      {/* Charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <SimpleTrendChart
          title="体重变化趋势（12周目标 88–90 kg）"
          unit="kg"
          targetBand={{ min: 88, max: 90, label: '目标区间 88–90 kg' }}
          series={[
            {
              label: '体重 (kg)',
              color: '#10B981',
              points: sortedMetrics.map((m) => ({ date: m.date, value: m.weightKg })),
            },
          ]}
        />

        <SimpleTrendChart
          title="腰围与臀围变化趋势（缩小臀围 & 收腰关键指标）"
          unit="cm"
          series={[
            {
              label: '腰围 (cm)',
              color: '#F97316',
              points: sortedMetrics
                .filter((m) => m.waistCm !== undefined)
                .map((m) => ({ date: m.date, value: m.waistCm as number })),
            },
            {
              label: '臀围 (cm)',
              color: '#4F46E5',
              points: sortedMetrics
                .filter((m) => m.hipCm !== undefined)
                .map((m) => ({ date: m.date, value: m.hipCm as number })),
            },
          ]}
        />
      </div>

      {/* History Table */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-slate-900">历史身体档案明细</h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Download className="h-3.5 w-3.5" />
              导出 JSON 备份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Upload className="h-3.5 w-3.5" />
              导入备份
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>
        {importMsg && <div className="mt-2 text-xs font-semibold text-emerald-700">{importMsg}</div>}

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-3">日期</th>
                <th className="py-2 pr-3">体重</th>
                <th className="py-2 pr-3">腰围 / 臀围</th>
                <th className="py-2 pr-3">助力 / 标准引体</th>
                <th className="py-2 pr-3">1000米</th>
                <th className="py-2 pr-3">备注</th>
                <th className="py-2 text-right">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[...sortedMetrics].reverse().map((m) => (
                <tr key={m.id} className="text-slate-700">
                  <td className="py-2.5 pr-3 font-medium">{m.date}</td>
                  <td className="py-2.5 pr-3 font-bold text-slate-900">{m.weightKg} kg</td>
                  <td className="py-2.5 pr-3">
                    {m.waistCm ?? '—'} / {m.hipCm ?? '—'} cm
                  </td>
                  <td className="py-2.5 pr-3">
                    {m.assistedPullupKg ?? '—'} kg / {m.unassistedPullups ?? '—'} 个
                  </td>
                  <td className="py-2.5 pr-3">{m.run1000mTime ?? '—'}</td>
                  <td className="py-2.5 pr-3 text-slate-500">{m.notes ?? '—'}</td>
                  <td className="py-2.5 text-right">
                    {sortedMetrics.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteMetric(m.id)}
                        className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="删除此记录"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Gym Sessions */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Activity className="h-4 w-4 text-indigo-600" />
          最近健身房打卡记录
        </h3>
        {recentSessions.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500">
            在「今日训练」页勾选任意动作组数后，你的训练重量与次数会自动同步记录在这里。
          </p>
        ) : (
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {recentSessions.map((sess) => {
              const exEntries = Object.entries(sess.exercises);
              const doneSets = exEntries.reduce(
                (acc, [, exLog]) => acc + exLog.sets.filter((s) => s.completed).length,
                0
              );
              return (
                <div key={sess.key} className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-xs">
                  <div className="flex items-center justify-between font-bold text-slate-900">
                    <span>
                      {sess.date} · {sess.dayId.toUpperCase()}（第{sess.week}周）
                    </span>
                    <span className="text-emerald-700">已完成 {doneSets} 组</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
