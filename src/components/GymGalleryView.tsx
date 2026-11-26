import { Camera, Dumbbell, ExternalLink, MapPin } from 'lucide-react';
import { GYM_PHOTOS } from '../data/gymPhotos';
import type { DayId, GymPhoto } from '../types';

const DAY_LABELS: Record<DayId, string> = {
  tue: '周二 上肢A',
  thu: '周四 上肢B',
  fri: '周五 1000m+下肢A',
  sun: '周日 下肢B+有氧',
  rest: '休息日',
};

interface GymGalleryViewProps {
  onSelectDay: (dayId: DayId) => void;
  onZoomPhoto: (photo: GymPhoto) => void;
}

export function GymGalleryView({ onSelectDay, onZoomPhoto }: GymGalleryViewProps) {
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Camera className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">学校健身房实景器材分布图鉴</h2>
            <p className="mt-1 text-sm text-slate-600">
              本计划所有动作均已 100% 匹配你实拍的 5 张健身房照片器材。点击照片可放大查看，点击日期标签可直接跳回对应训练日课表。
            </p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {GYM_PHOTOS.map((photo) => (
          <article
            key={photo.id}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-300"
          >
            <button
              type="button"
              onClick={() => onZoomPhoto(photo)}
              className="group relative block aspect-video w-full overflow-hidden bg-slate-100 text-left"
            >
              <img
                src={photo.image}
                alt={photo.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
                loading="lazy"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/30 to-transparent p-3 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/90 px-2.5 py-0.5 text-[11px] font-semibold">
                    <MapPin className="h-3 w-3" />
                    {photo.zone}
                  </span>
                  <span className="rounded-md bg-black/50 px-2 py-0.5 text-[11px] text-slate-200">
                    点击放大实景
                  </span>
                </div>
              </div>
            </button>

            <div className="p-4">
              <h3 className="font-bold text-slate-900">{photo.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{photo.notes}</p>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Dumbbell className="h-3.5 w-3.5 text-emerald-600" />
                  包含可用器材：
                </div>
                <ul className="space-y-1 text-xs text-slate-600">
                  {photo.machines.map((m, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                      <span>{m}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
                <span className="text-[11px] font-medium text-slate-400">关联训练日：</span>
                {photo.usedOnDays.map((dayId) => (
                  <button
                    key={dayId}
                    type="button"
                    onClick={() => onSelectDay(dayId)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {DAY_LABELS[dayId]}
                    <ExternalLink className="h-3 w-3" />
                  </button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
