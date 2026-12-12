import { useMemo, useState } from 'react';
import { Calculator, ChefHat, Minus, Plus, RefreshCw, Trash2, UtensilsCrossed } from 'lucide-react';
import { Alert, Badge, SectionCard } from '@/components/ui-kit';
import { Button } from '@/components/ui/button';
import type { ConditionId, MealType } from '@/types';
import {
  DIET_PATTERNS, type DietPattern, type Macros, addMacros,
} from '@/nutrition';
import { DISHES } from '@/data/dishes';
import { FOOD_BY_ID } from '@/data/foods';
import {
  allowedDishes, dishGrams, dishMacros, dishOilGrams, fitSlot, itemLines, itemMacros, oilAllowanceGrams,
  pieceLabel, planLines, slotTargets, suggestDay, suggestSlot, withLineAmount,
  type Candidate, type DayTargets, type SuggestContext, type SuggestionItem,
} from '@/suggest';
import { CONDITION_LABELS, MEAL_LABELS, MEAL_TIMES, MEAL_ORDER } from '@/utils';
import { SEASON_LABELS, type Season } from '@/seasons';

export interface SuggestedMeal {
  name: string;
  time: string;
  calories: number;
  items: { text: string; grams: number }[];
  macros: Macros;
}

interface Props {
  targets: DayTargets | null;
  pattern: DietPattern;
  onPatternChange: (pattern: DietPattern) => void;
  season: Season;
  onSeasonChange: (season: Season) => void;
  conditions: ConditionId[];
  onApply: (meals: SuggestedMeal[]) => void;
  busy?: boolean;
}

type DayState = Record<string, SuggestionItem[]>;

const dishName = (id: string) => DISHES.find((dish) => dish.id === id)?.name ?? id;
const dishById = (id: string) => DISHES.find((dish) => dish.id === id);

function itemsMacros(items: SuggestionItem[]): Macros {
  return addMacros(items.map(itemMacros));
}

// A quantity box that keeps what she is typing while the numbers behind it recalculate.
function LineInput({ value, onCommit }: { value: number; onCommit: (amount: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number"
      step="0.25"
      min="0"
      inputMode="decimal"
      className="input-base h-7 shrink-0 px-1.5 text-[11px]"
      style={{ width: '4.5rem' }}
      value={draft ?? String(Math.round(value * 100) / 100)}
      onChange={(event) => {
        setDraft(event.target.value);
        const amount = Number(event.target.value);
        if (Number.isFinite(amount) && amount >= 0) onCommit(amount);
      }}
      onBlur={() => setDraft(null)}
    />
  );
}

function MacroBar({ label, actual, target, unit }: { label: string; actual: number; target: number; unit: string }) {
  const percent = target > 0 ? Math.min(140, (actual / target) * 100) : 0;
  const diff = actual - target;
  const tone = Math.abs(diff) <= target * 0.1 ? 'bg-emerald-500' : Math.abs(diff) <= target * 0.2 ? 'bg-amber-500' : 'bg-red-500';
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between text-[11px]">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold">
          {Math.round(actual)} / {Math.round(target)} {unit}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, percent)}%` }} />
      </div>
    </div>
  );
}

export function MealSuggestions({ targets, pattern, onPatternChange, season, onSeasonChange, conditions, onApply, busy }: Props) {
  const [day, setDay] = useState<DayState | null>(null);
  const [variants, setVariants] = useState<Record<string, Candidate[]>>({});
  const [swapIndex, setSwapIndex] = useState<Record<string, number>>({});
  const [oil, setOil] = useState<{ allowance: number; used: number }>({ allowance: 0, used: 0 });
  const [addSlot, setAddSlot] = useState<MealType | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const ctx: SuggestContext = useMemo(() => ({ pattern, conditions, season }), [pattern, conditions, season]);

  function generate() {
    if (!targets) return;
    // The day is built in order so the oil allowance is spent meal by meal.
    const plan = suggestDay(targets, ctx, oilAllowanceGrams(targets.fat));
    const nextDay: DayState = {};
    const nextVariants: Record<string, Candidate[]> = {};
    const nextSwap: Record<string, number> = {};
    for (const entry of plan.slots) {
      const options = suggestSlot(entry.slot, targets, ctx, 20);
      nextVariants[entry.slot] = options;
      nextSwap[entry.slot] = 0;
      nextDay[entry.slot] = entry.items;
    }
    setDay(nextDay);
    setVariants(nextVariants);
    setSwapIndex(nextSwap);
    setOil({ allowance: plan.oilAllowance, used: plan.oilUsed });
    setNotice(null);
  }

  function update(slot: MealType, items: SuggestionItem[]) {
    setDay((current) => (current ? { ...current, [slot]: items } : current));
  }

  function swap(slot: MealType) {
    const options = variants[slot] ?? [];
    if (options.length < 2) return;
    const next = ((swapIndex[slot] ?? 0) + 1) % options.length;
    setSwapIndex((current) => ({ ...current, [slot]: next }));
    update(slot, options[next].items);
  }

  // Her edit wins: only the line she changed moves, the rest of the dish stays put.
  function editLine(slot: MealType, index: number, foodId: string, amount: number) {
    if (!day) return;
    update(slot, day[slot].map((item, position) => position === index ? withLineAmount(item, foodId, amount) : item));
  }

  // Rebuild the meal's portions from scratch so the amounts land on its targets.
  function refit(slot: MealType) {
    if (!day || !targets) return;
    const base = day[slot].map((item) => ({ dishId: item.dishId, multiplier: 1, noOil: item.noOil }));
    update(slot, fitSlot(base, slotTargets(targets, slot)));
  }

  function remove(slot: MealType, index: number) {
    if (!day) return;
    const rest = day[slot].filter((_, position) => position !== index);
    if (rest.length === 0 || !targets) { update(slot, rest); return; }
    // Fewer dishes, same targets: the remaining portions grow to cover the meal.
    update(slot, fitSlot(rest.map((item) => ({ dishId: item.dishId, multiplier: 1, noOil: item.noOil })), slotTargets(targets, slot)));
  }

  function add(slot: MealType, dishId: string) {
    if (!day || !targets) return;
    const base = [...day[slot], { dishId, multiplier: 1 }].map((item) => ({ dishId: item.dishId, multiplier: 1, noOil: item.noOil }));
    update(slot, fitSlot(base, slotTargets(targets, slot)));
    setAddSlot(null);
  }

  const totals = day
    ? addMacros(MEAL_ORDER.map((slot) => itemsMacros(day[slot] ?? [])))
    : null;

  const excluded = useMemo(() => {
    const excludedIds = new Set<string>();
    for (const slot of MEAL_ORDER) {
      const allowed = new Set(allowedDishes(slot, ctx).map((dish) => dish.id));
      for (const dish of DISHES) if (!allowed.has(dish.id)) excludedIds.add(dish.id);
    }
    return excludedIds.size;
  }, [ctx]);

  return (
    <SectionCard
      title={<span className="inline-flex items-center gap-2"><ChefHat className="size-4 text-primary" /> اقتراح وجبات على مقاس الماكروز</span>}
      description="اقتراح مبدئي من أكل البيت المصري بكميات محسوبة على الماكروز. كل كمية في خانة، عدّليها زي ما تحبي."
      action={day ? <Badge tone="green">{MEAL_ORDER.filter((slot) => (day[slot] ?? []).length > 0).length} وجبات مقترحة</Badge> : undefined}
    >
      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-muted-foreground">النظام:</span>
        {DIET_PATTERNS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => { onPatternChange(option.id); setDay(null); }}
            className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${pattern === option.id ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-foreground hover:bg-muted'}`}
            title={option.hint}
          >
            {option.label}
          </button>
        ))}
        <span className="ms-auto flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold text-muted-foreground">الموسم:</span>
          {(['winter', 'summer'] as Season[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => { onSeasonChange(option); setDay(null); }}
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition ${season === option ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-border bg-card text-foreground hover:bg-muted'}`}
            >
              {SEASON_LABELS[option]}
            </button>
          ))}
        </span>
        {conditions.length > 0 && (
          <span className="flex flex-wrap gap-1">
            {conditions.map((condition) => (
              <Badge key={condition} tone="blue">{CONDITION_LABELS[condition]}</Badge>
            ))}
          </span>
        )}
      </div>

      {(() => {
        const active = DIET_PATTERNS.find((item) => item.id === pattern);
        if (!active || pattern === 'normal') return null;
        return (
          <div className="mb-3 rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-[11px] leading-5">
            <span className="font-semibold">{active.label}:</span> {active.note}
            <span className={`ms-2 rounded-full px-1.5 py-0.5 text-[9px] ${active.evidence === 'دليل ضعيف' ? 'bg-amber-100 text-amber-900' : active.evidence === 'دليل متوسط' ? 'bg-blue-50 text-blue-800' : 'bg-emerald-50 text-emerald-800'}`}>
              {active.evidence}
            </span>
          </div>
        );
      })()}

      {!targets && (
        <Alert tone="amber">احسبي السعرات والماكروز من الحاسبة فوق الأول، وبعدين اضغطي «اقترحي يوم».</Alert>
      )}

      {targets && !day && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-3">
          <p className="text-xs leading-5 text-muted-foreground">
            الهدف: {Math.round(targets.kcal)} سعرة · بروتين {Math.round(targets.protein)} جم · كارب {Math.round(targets.carbs)} جم · دهون {Math.round(targets.fat)} جم.
            {' '}اتشالوا {excluded} وجبة عشان مش مناسبة للنظام أو للحالة.
          </p>
          <Button type="button" size="sm" onClick={generate} className="rounded-full">
            <UtensilsCrossed className="size-3.5" /> اقترحي يوم
          </Button>
        </div>
      )}

      {day && targets && (
        <div className="space-y-3">
          <div className="mb-1 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-[11px]">
            <span>
              <b>الزيت اليومي:</b> {Math.round(oil.allowance)} جم ({oil.allowance / 10} ملعقة كبيرة)
              · المستخدم {Math.round(oil.used)} جم · الفاضل {Math.round(Math.max(0, oil.allowance - oil.used))} جم
            </span>
            <span className="text-muted-foreground">لما الزيت يخلص، الوجبات اللي بعده بتتطلع بدون زيت.</span>
          </div>
          <div className="grid gap-2 rounded-xl border border-border/70 bg-card p-3 sm:grid-cols-4">
            <MacroBar label="السعرات" actual={totals?.kcal ?? 0} target={targets.kcal} unit="سعرة" />
            <MacroBar label="البروتين" actual={totals?.protein ?? 0} target={targets.protein} unit="جم" />
            <MacroBar label="الكارب" actual={totals?.carbs ?? 0} target={targets.carbs} unit="جم" />
            <MacroBar label="الدهون" actual={totals?.fat ?? 0} target={targets.fat} unit="جم" />
          </div>

          {MEAL_ORDER.map((slot) => {
            const items = day[slot] ?? [];
            const slotTarget = slotTargets(targets, slot);
            const slotMacros = itemsMacros(items);
            return (
              <div key={slot} className="rounded-2xl border border-border/80 bg-card p-3">
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold">
                    {MEAL_LABELS[slot]}
                    <span className="ms-2 text-[11px] font-normal text-muted-foreground">
                      {Math.round(slotMacros.kcal)} / {Math.round(slotTarget.kcal)} سعرة · بروتين {Math.round(slotMacros.protein)} / {Math.round(slotTarget.protein)} جم
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <Button type="button" size="xs" variant="outline" onClick={() => swap(slot)} disabled={(variants[slot]?.length ?? 0) < 2} className="rounded-full">
                      <RefreshCw className="size-3" /> بدّلي
                    </Button>
                    <Button type="button" size="xs" variant="outline" onClick={() => refit(slot)} disabled={items.length === 0} className="rounded-full">
                      <Calculator className="size-3" /> احسبي الكميات
                    </Button>
                    <Button type="button" size="xs" variant="outline" onClick={() => setAddSlot(addSlot === slot ? null : slot)} className="rounded-full">
                      <Plus className="size-3" /> أضيفي صنف
                    </Button>
                  </div>
                </div>

                {items.length === 0 && (
                  <p className="text-[11px] text-muted-foreground">مفيش حاجة في الوجبة دي. اضغطي «أضيفي صنف» أو سبيها فاضية.</p>
                )}

                <ul className="space-y-1.5">
                  {items.map((item, index) => {
                    const dish = dishById(item.dishId);
                    if (!dish) return null;
                    const macros = itemMacros(item);
                    const pieces = pieceLabel(dish, item.multiplier);
                    return (
                      <li key={`${item.dishId}-${index}`} className="rounded-xl bg-muted/50 px-2.5 py-2">
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-[12px] font-semibold">
                            {dish.name}
                            <span className="ms-1.5 font-normal text-muted-foreground">{dishGrams(dish, item.multiplier, item.noOil, item.overrides)} جم</span>
                          </p>
                          <p className="text-[11px] text-muted-foreground">
                            {Math.round(macros.kcal)} سعرة · ب {Math.round(macros.protein)} · ك {Math.round(macros.carbs)} · د {Math.round(macros.fat)}
                            {item.noOil ? <span className="ms-1 rounded-full bg-amber-100 px-1.5 py-0.5 text-[9px] text-amber-900">بدون زيت</span> : null}
                          </p>
                        </div>
                        {pieces ? (
                          <p className="mt-1 text-[11px] text-muted-foreground">الكمية: {pieces}</p>
                        ) : (
                          <ul className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
                            {itemLines(item).map((line) => (
                              <li key={line.foodId} className="rounded-lg border border-border/60 bg-card px-2 py-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate text-[11px] font-medium">{line.name}</span>
                                  <span className="shrink-0 text-[10px] text-muted-foreground">{Math.round(line.grams)} جم</span>
                                </div>
                                <div className="mt-0.5 flex items-center gap-1.5">
                                  <LineInput value={line.amount} onCommit={(amount) => editLine(slot, index, line.foodId, amount)} />
                                  <span className="text-[10px] text-muted-foreground">{line.unit}</span>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="mt-1 flex flex-wrap items-center gap-1">
                          <button type="button" onClick={() => remove(slot, index)} className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] text-red-600 hover:bg-red-50">
                            <Trash2 className="size-3" /> امسحي الصنف
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {addSlot === slot && (
                  <div className="mt-2 rounded-xl border border-border bg-card p-2">
                    <p className="mb-1 text-[10px] text-muted-foreground">اختاري صنف يناسب الوجبة دي والنظام المختار:</p>
                    <div className="flex max-h-40 flex-wrap gap-1 overflow-y-auto">
                      {allowedDishes(slot, ctx).map((dish) => (
                        <button
                          key={dish.id}
                          type="button"
                          onClick={() => add(slot, dish.id)}
                          className="rounded-full border border-border bg-muted/60 px-2 py-0.5 text-[10px] hover:bg-muted"
                        >
                          {dish.name} · {Math.round(dishMacros(dish).kcal)} سعرة
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3">
            <p className="text-[10px] leading-4 text-muted-foreground">
              الاقتراح مسودة بس. بيتحول لسطور في الخطة، والخطة ما بتوصلش للمريضة غير لما تعتمديها بنفسك من زرار «اعتماد وإرسال للمريضة».
            </p>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="outline" onClick={generate} className="rounded-full">
                <RefreshCw className="size-3.5" /> اقتراح تاني
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={busy}
                onClick={() => {
                  const meals: SuggestedMeal[] = MEAL_ORDER
                    .filter((slot) => (day[slot] ?? []).length > 0)
                    .map((slot) => {
                      const macros = itemsMacros(day[slot]);
                      return {
                        name: MEAL_LABELS[slot],
                        time: MEAL_TIMES[slot],
                        calories: Math.round(macros.kcal),
                        items: planLines(day[slot], { salt: conditions.includes('hypertension') }),
                        macros,
                      };
                    });
                  if (meals.length === 0) { setNotice('مفيش وجبات تتطبق.'); return; }
                  onApply(meals);
                  setNotice('تم تحويل الاقتراحات لسطور في الخطة. عدّليها زي ما تحبي وبعدين احفظي.');
                }}
                className="rounded-full"
              >
                <Minus className="hidden" /> حوّليها لمسودة الخطة
              </Button>
            </div>
          </div>
          {notice && <Alert tone="green">{notice}</Alert>}
        </div>
      )}
    </SectionCard>
  );
}
