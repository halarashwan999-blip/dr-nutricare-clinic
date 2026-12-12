import { HeartPulse, Scale, Droplets, Activity, TrendingUp, Gauge } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ConditionId } from '@/types';

// The mark is a 40% rounded square, the same shape and size as the mark on the
// article pages, and it carries the
// same heart as the installed app icon: solid cream heart with the green pulse
// line cut through it, drawn at the size the mark always used.
export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-[40%] bg-primary shadow-sm', className)}>
      <svg viewBox="0 0 512 512" className="size-full" aria-hidden="true">
        <g transform="translate(96 96) scale(5)">
          <path d="M32 47c-8.5-4.4-13-10.4-13-17.2 0-5 3.6-8.8 8.2-8.8 2.3 0 4.2 1 4.8 2.6.6-1.6 2.5-2.6 4.8-2.6 4.6 0 8.2 3.8 8.2 8.8 0 6.8-4.5 12.8-13 17.2Z" fill="#f7f4ec" />
          <path d="M20 31h5.2l2-4.4 3.1 9 2.2-6.2 1.9 1.6H44" fill="none" stroke="#175c3a" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </span>
  );
}

export function Logo({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <a href="#/" className={cn('inline-flex items-center gap-2', className)} aria-label="NutriCare — الصفحة الرئيسية">
      <BrandMark />
      {!compact && (
        <span className="flex flex-col items-start gap-0.5 leading-tight">
          <span dir="ltr" className="brand-name whitespace-nowrap text-[17px] font-bold tracking-tight text-foreground">NutriCare</span>
          <span className="whitespace-nowrap text-[10px] font-medium text-muted-foreground">تغذية علاجية ومتابعة أونلاين</span>
        </span>
      )}
    </a>
  );
}

export const CONDITION_ICONS: Record<ConditionId, typeof HeartPulse> = {
  obesity: Scale,
  underweight: TrendingUp,
  heart: HeartPulse,
  hypertension: Activity,
  diabetes: Droplets,
  thyroid: Gauge,
  insulin_resistance: Activity,
  pregnant: HeartPulse,
  lactating: Droplets,
  arthritis: Activity,
};
