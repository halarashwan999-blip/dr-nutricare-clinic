import { CalendarDays } from 'lucide-react';
import { Badge, SectionCard } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import { weekDayCalories, type WeekDay } from '@/week';

// The week as a table: a row per day, a column per meal, with the alternatives under each.
export function WeekTable({
  week,
  target,
  onRegenerate,
  busy,
}: {
  week: WeekDay[];
  target: number;
  onRegenerate?: () => void;
  busy?: boolean;
}) {
  const average = week.length ? Math.round(week.reduce((total, day) => total + weekDayCalories(day), 0) / week.length) : 0;
  return (
    <SectionCard
      title={<span className="inline-flex items-center gap-2"><CalendarDays className="size-4 text-primary" /> الخطة الأسبوعية</span>}
      description="سبعة أيام، كل يوم فطار وسناك وغدا وعشا، وتحت كل وجبة بديلين. الكميات محسوبة على الهدف اليومي."
      action={<Badge tone="slate">{week.length} أيام · متوسط {average} من {Math.round(target)} سعرة</Badge>}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] border-separate border-spacing-y-2 text-start">
          <thead>
            <tr className="text-[11px] text-muted-foreground">
              <th className="w-20 text-start font-semibold">اليوم</th>
              {week[0]?.meals.map((meal) => (
                <th key={meal.slot} className="text-start font-semibold">{meal.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {week.map((day) => (
              <tr key={day.day} className="align-top">
                <td className="rounded-s-xl bg-muted/50 px-2 py-2 text-[12px] font-semibold">{day.day}</td>
                {day.meals.map((meal) => (
                  <td key={meal.slot} className="bg-muted/30 px-2 py-2">
                    <p className="text-[10px] text-muted-foreground">{meal.time} · {meal.calories} سعرة</p>
                    <ul className="mt-1 space-y-0.5">
                      {meal.items.map((item, index) => (
                        <li key={`${item.text}-${index}`} className="text-[11px] leading-5">{item.text}</li>
                      ))}
                    </ul>
                    {meal.alternatives.length > 0 && (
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
      {onRegenerate && (
        <div className="mt-3 flex justify-end">
          <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={onRegenerate} disabled={busy}>
            اقتراح أسبوع تاني
          </Button>
        </div>
      )}
    </SectionCard>
  );
}
