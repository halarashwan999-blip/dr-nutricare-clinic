// Tiny line drawings that show where a tape measure goes. They are drawn inline so
// they stay sharp on a phone and cost no extra request.

type SketchKind = 'waist' | 'neck' | 'arm' | 'hip';

const BODY = 'M11 14h12l3 12-2 15H10L8 26z';
const HEAD = { cx: 17, cy: 7, r: 5 };

export function MeasureSketch({ kind, className }: { kind: SketchKind; className?: string }) {
  const stroke = '#8a8577';
  const band = '#2f5d3a';
  return (
    <svg viewBox="0 0 34 46" width="30" height="40" className={className} aria-hidden="true">
      <circle cx={HEAD.cx} cy={HEAD.cy} r={HEAD.r} fill="none" stroke={stroke} strokeWidth="1.4" />
      <path d={BODY} fill="none" stroke={stroke} strokeWidth="1.4" />
      {kind === 'neck' && <path d="M11.6 15.6h10.8" stroke={band} strokeWidth="2.2" />}
      {kind === 'waist' && <path d="M8 27h18" stroke={band} strokeWidth="2.2" />}
      {kind === 'hip' && <path d="M7.6 36h18.8" stroke={band} strokeWidth="2.2" />}
      {kind === 'arm' && (
        <>
          <path d="M25.5 20.5 30 30l-1.5 7" fill="none" stroke={stroke} strokeWidth="1.4" />
          <path d="M26.6 23.6 28.8 24" stroke={band} strokeWidth="2.2" />
        </>
      )}
    </svg>
  );
}

export function MeasureHint({ kind }: { kind: SketchKind }) {
  const text = kind === 'waist'
    ? 'الخصر: نص المسافة بين آخر ضلع وأعلى عظمة الحوض، والشريط مشدود ومش داخل على البطن.'
    : kind === 'neck'
      ? 'الرقبة: تحت تفاحة آدم مباشرة، والشريط أفقي من غير ما تشدي.'
      : kind === 'hip'
        ? 'الأرداف: عند أعرض نقطة، والرجلين مضمومين.'
        : 'الذراع: في نص العضلة بين الكتف والكوع، والذراع مرتخية جنب الجسم.';
  return (
    <div className="flex items-start gap-2 rounded-xl bg-muted/60 px-3 py-2">
      <MeasureSketch kind={kind} />
      <p className="text-[11px] leading-5 text-muted-foreground">{text}</p>
    </div>
  );
}
