import { CheckCircle2, Flame, Scale, Utensils, XCircle } from 'lucide-react';
import {
  CANTEEN_MEALS,
  CANTEEN_RED_GREEN,
  NUTRITION_TARGETS,
  WEIGHT_ADJUSTMENT_RULES,
} from '../data/nutrition';

export function NutritionView() {
  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
              <Utensils className="h-3.5 w-3.5" />
              大学食堂可持续减脂饮食
            </span>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              不挨饿、不断碳、稳步减向 88–90 kg
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              针对体重 93.6 kg、校食堂就餐且食量较大的特点设计：吃足蛋白质与蔬菜体积，控制明油主食，把热量缺口控制在每天 400–500 kcal 的舒适区间。
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="text-xs text-slate-500">每日目标热量</div>
            <div className="mt-1 text-sm font-bold text-slate-900">{NUTRITION_TARGETS.dailyCalories}</div>
          </div>
          <div className="rounded-xl bg-emerald-50/70 p-3 ring-1 ring-emerald-200">
            <div className="text-xs text-emerald-700">蛋白质（核心）</div>
            <div className="mt-1 text-sm font-bold text-emerald-900">{NUTRITION_TARGETS.protein}</div>
          </div>
          <div className="rounded-xl bg-orange-50/70 p-3 ring-1 ring-orange-200">
            <div className="text-xs text-orange-700">碳水化合物</div>
            <div className="mt-1 text-sm font-bold text-orange-900">{NUTRITION_TARGETS.carbs}</div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200/70">
            <div className="text-xs text-slate-500">脂肪控制</div>
            <div className="mt-1 text-sm font-bold text-slate-900">{NUTRITION_TARGETS.fats}</div>
          </div>
          <div className="col-span-2 rounded-xl bg-sky-50/70 p-3 ring-1 ring-sky-200 sm:col-span-1">
            <div className="text-xs text-sky-700">每日饮水</div>
            <div className="mt-1 text-sm font-bold text-sky-900">{NUTRITION_TARGETS.water}</div>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          说明：{NUTRITION_TARGETS.proteinNote}。{NUTRITION_TARGETS.carbsNote}。
        </p>
      </section>

      {/* Meal Templates */}
      <section className="grid gap-4 md:grid-cols-2">
        {CANTEEN_MEALS.map((meal) => (
          <div key={meal.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-slate-900">{meal.mealName}</h3>
                  <div className="mt-0.5 text-xs text-slate-500">建议时间：{meal.timing}</div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded-lg bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {meal.kcalRange}
                  </span>
                  <div className="mt-1 text-[11px] font-semibold text-emerald-700">{meal.proteinTarget}</div>
                </div>
              </div>

              <ul className="mt-3 space-y-2 text-sm text-slate-700">
                {meal.canteenOptions.map((opt, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                    <span>{opt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 rounded-xl bg-amber-50/80 px-3 py-2 text-xs leading-relaxed text-amber-900 ring-1 ring-amber-200/70">
              <Flame className="mr-1 inline h-3.5 w-3.5 text-amber-600" />
              {meal.tip}
            </div>
          </div>
        ))}
      </section>

      {/* Green vs Red List */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            食堂绿灯优选清单（多打多选）
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {CANTEEN_RED_GREEN.green.map((item, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg bg-emerald-50/50 px-3 py-1.5">
                <span className="text-emerald-600">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-bold text-rose-900">
            <XCircle className="h-5 w-5 text-rose-500" />
            食堂红灯隐形热量炸弹（尽量避开）
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-700">
            {CANTEEN_RED_GREEN.red.map((item, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg bg-rose-50/50 px-3 py-1.5">
                <span className="text-rose-500">✕</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Weekly Weight Adjustment */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
          <Scale className="h-5 w-5 text-indigo-600" />
          每周平均体重动态调整法则（不盲目死卡热量）
        </h3>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {WEIGHT_ADJUSTMENT_RULES.map((rule, i) => {
            const toneStyles =
              rule.tone === 'emerald'
                ? 'border-emerald-200 bg-emerald-50/50 text-emerald-900'
                : rule.tone === 'amber'
                ? 'border-amber-200 bg-amber-50/50 text-amber-900'
                : 'border-rose-200 bg-rose-50/50 text-rose-900';
            return (
              <div key={i} className={`rounded-xl border p-3.5 ${toneStyles}`}>
                <span className="inline-block rounded-md bg-white/80 px-2 py-0.5 text-xs font-bold shadow-2xs">
                  {rule.badge}
                </span>
                <div className="mt-2 text-sm font-semibold">{rule.condition}</div>
                <p className="mt-1.5 text-xs leading-relaxed opacity-90">{rule.action}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
