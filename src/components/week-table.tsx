import { CalendarDays } from 'lucide-react';
import { Badge, SectionCard } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { weekDayCalories, type WeekDay } from '@/week';
import { seasonLabel, type Season } from '@/seasons';

// The week as a table: a row per day, a column per meal, with the alternatives under each.
// Shared by the dietitian's plan page and the patient's approved plan.
export function WeekGrid({ week, showAlternatives = true }: { week: WeekDay[]; showAlternatives?: boolean }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] border-separate border-spacing-y-2 text-start">
        <thead>
          <tr className="text-[11px] text-muted-foreground">
            <th className="w-20 text-start font-semibold">اليوم</th>
            {week[0]?.meals.map((meal, index) => (
              <th key={`${meal.name}-${index}`} className="text-start font-semibold">{meal.name}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {week.map((day) => (
            <tr key={day.day} className="align-top">
              <td className="rounded-s-xl bg-muted/50 px-2 py-2 text-[12px] font-semibold">{day.day}</td>
              {day.meals.map((meal, mealIndex) => (
                <td key={`${meal.name}-${mealIndex}`} className="bg-muted/30 px-2 py-2">
                  <p className="text-[10px] text-muted-foreground">{meal.time} · {meal.calories} سعرة</p>
                  <ul className="mt-1 space-y-0.5">
                    {meal.items.map((item, index) => (
                      <li key={`${item.text}-${index}`} className="text-[11px] leading-5">{item.text}</li>
                    ))}
                  </ul>
                  {showAlternatives && meal.alternatives.length > 0 && (
                    <div className="mt-1.5 border-t border-border/60 pt-1">
                      <p className="text-[9px] font-semibold text-muted-foreground">بدايل</p>
                      {meal.alternatives.map((alt, altIndex) => (
                        <p key={altIndex} className="text-[10px] leading-4 text-muted-foreground">
                          {alt.items.map((item) => item.text).join(' · ')}
                        </p>
                      ))}
                    </div>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function WeekTable({
  week,
  target,
  season,
  onRegenerate,
  onSave,
  busy,
  saved,
}: {
  week: WeekDay[];
  target: number;
  season?: Season;
  onRegenerate?: () => void;
  onSave?: () => void;
  busy?: boolean;
  saved?: boolean;
}) {
  const average = week.length ? Math.round(week.reduce((total, day) => total + weekDayCalories(day), 0) / week.length) : 0;
  return (
    <SectionCard
      title={<span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-primary" /> الخطة الأسبوعية</span>}
      description="سبعة أيام، كل يوم خمس وجبات، وتحت كل وجبة بديلين. الكميات محسوبة على الهدف اليومي."
      action={<Badge tone={saved ? 'green' : 'slate'}>{week.length} أيام · متوسط {average} من {Math.round(target)} سعرة{saved ? ' · محفوظة' : ''}{season ? ` · ${seasonLabel(season)}` : ''}</Badge>}
    >
      <WeekGrid week={week} />
      {(onRegenerate || onSave) && (
        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {onRegenerate && (
            <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={onRegenerate} disabled={busy}>
              اقتراح أسبوع تاني
            </Button>
          )}
          {onSave && (
            <Button type="button" size="sm" className="rounded-full" onClick={onSave} disabled={busy}>
              حفظ الأسبوع في الخطة
            </Button>
          )}
        </div>
      )}
    </SectionCard>
  );
}
