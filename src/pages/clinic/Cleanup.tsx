import { TestDataCleanup } from '@/components/test-data-cleanup';

export function ClinicCleanup() {
  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs text-muted-foreground">أدوات الصيانة</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">تنظيف بيانات الاختبار</h1>
        <p className="mt-1 text-xs text-muted-foreground sm:text-sm">حذف كل ما أُنشئ أثناء التجربة قبل بدء الاستخدام الحقيقي.</p>
      </header>
      <TestDataCleanup standalone />
    </div>
  );
}
