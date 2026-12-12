export const CONDITIONS = [
  { id: 'obesity', label: 'السمنة وزيادة الوزن', short: 'خسارة وزن صحية بدون حرمان', description: 'خطة تدريجية لخفض الوزن مع الحفاظ على الكتلة العضلية وتعديل العادات اليومية.' },
  { id: 'underweight', label: 'النحافة وقلة الوزن', short: 'زيادة وزن آمنة ومتوازنة', description: 'رفع السعرات بجودة غذائية عالية لبناء وزن صحي دون دهون ضارة.' },
  { id: 'heart', label: 'أمراض القلب', short: 'تغذية صديقة للقلب', description: 'تقليل الدهون المشبعة والصوديوم مع التركيز على الألياف والدهون الصحية.' },
  { id: 'hypertension', label: 'ارتفاع ضغط الدم', short: 'نظام DASH عملي', description: 'ضبط الصوديوم وزيادة البوتاسيوم والمغنيسيوم ضمن وجبات مصرية عملية.' },
  { id: 'diabetes', label: 'السكري', short: 'تحكم في سكر الدم', description: 'توزيع الكربوهيدرات واختيار أطعمة منخفضة المؤشر الجلايسيمي مع متابعة مستمرة.' },
  { id: 'thyroid', label: 'الغدة الدرقية', short: 'تغذية داعمة للغدة', description: 'تنظيم اليود والسيلينيوم والألياف مع مراعاة مواعيد دواء الغدة.' },
];

// Tags a patient can carry that have no plan template of their own. They are stored and
// shown to the dietitian, and the ones with rules add their own exclusions.
export const PATIENT_TAGS = [
  { id: 'insulin_resistance', label: 'مقاومة الأنسولين' },
  { id: 'pregnant', label: 'حامل' },
  { id: 'lactating', label: 'مرضع' },
  { id: 'arthritis', label: 'التهاب المفاصل' },
];

export const CONDITION_IDS = [...CONDITIONS.map((item) => item.id), ...PATIENT_TAGS.map((item) => item.id)];

export const GENDERS = ['male', 'female'];

export const PRICING = {
  consultation: { amount: 150, label: 'استشارة أولى', note: 'جلسة تقييم واحدة أونلاين', days: 0 },
  monthly: { amount: 500, label: 'متابعة شهرية', note: 'متابعة كاملة لمدة 30 يومًا', days: 30 },
  quarter: { amount: 1250, label: 'خطة 3 شهور', note: 'خصم 250 جنيهًا عن الدفع الشهري', days: 90 },
};

export const PAYMENT_KINDS = Object.keys(PRICING);

export const PLAN_TEMPLATES = [
  {
    condition: 'obesity',
    title: 'خطة خسارة الوزن المتوازنة',
    target_calories: 1600,
    summary: 'عجز سعرات معتدل مع بروتين كافٍ وألياف لتقليل الجوع.',
    meals: [
      { name: 'الإفطار', items: ['شوفان بالحليب قليل الدسم', 'بيضة مسلوقة', 'خيار وطماطم'], calories: 350 },
      { name: 'سناك صباحي', items: ['تفاحة', '10 حبات لوز'], calories: 150 },
      { name: 'الغداء', items: ['صدر دجاج مشوي 150 جم', '5 ملاعق أرز بني', 'سلطة خضراء كبيرة'], calories: 650 },
      { name: 'سناك عصر', items: ['زبادي يوناني', 'حفنة توت'], calories: 120 },
      { name: 'العشاء', items: ['سمك مشوي', 'خضار على البخار'], calories: 330 },
    ],
    guidelines: ['اشرب 2.5–3 لتر ماء يوميًا', 'مشي 30 دقيقة خمسة أيام أسبوعيًا', 'نم 7 ساعات على الأقل', 'قس وزنك مرة أسبوعيًا صباحًا'],
    avoid: ['المشروبات الغازية والعصائر المحلاة', 'المقليات والوجبات السريعة', 'السهر وتخطي الإفطار'],
  },
  {
    condition: 'underweight',
    title: 'خطة زيادة الوزن الصحية',
    target_calories: 2400,
    summary: 'سعرات أعلى من احتياجك مع وجبات صغيرة متكررة عالية القيمة الغذائية.',
    meals: [
      { name: 'الإفطار', items: ['عسل نحل مع طحينة', 'خبز بلدي', 'بيضتان', 'كوب حليب كامل الدسم'], calories: 600 },
      { name: 'سناك', items: ['موزة', 'حفنة مكسرات غير مملحة', 'تمر'], calories: 350 },
      { name: 'الغداء', items: ['لحم أو دجاج 180 جم', 'كوب أرز', 'خضار مطهوة بزيت زيتون'], calories: 800 },
      { name: 'سناك', items: ['أفوكادو', 'زبادي بالعسل'], calories: 300 },
      { name: 'العشاء', items: ['توست حبوب كاملة', 'جبنة قريش بالزيتون', 'عصير برتقال طبيعي'], calories: 350 },
    ],
    guidelines: ['6 وجبات صغيرة بدل 3 كبيرة', 'أضف زيت زيتون أو طحينة للوجبات', 'تمرين مقاومة خفيف مرتين أسبوعيًا', 'لا تشرب الماء قبل الوجبة مباشرة'],
    avoid: ['الوجبات السريعة قليلة القيمة الغذائية', 'التدخين والكافيين الزائد', 'إهمال وجبة الإفطار'],
  },
  {
    condition: 'heart',
    title: 'خطة قلب صحي',
    target_calories: 1800,
    summary: 'دهون صحية وأوميجا 3 وألياف مع تقليل الدهون المشبعة والملح.',
    meals: [
      { name: 'الإفطار', items: ['شوفان بالحليب', 'موز', 'بذور كتان'], calories: 380 },
      { name: 'سناك', items: ['جزر وخيار', 'حمص بالطحينة'], calories: 180 },
      { name: 'الغداء', items: ['سمك سلمون أو بلطي مشوي', 'كوب برغل', 'سلطة بزيت زيتون'], calories: 600 },
      { name: 'سناك', items: ['تفاحة', 'شاي أخضر بدون سكر'], calories: 100 },
      { name: 'العشاء', items: ['عدس', 'خبز أسمر', 'خضار سوتيه بالقليل من الزيت'], calories: 420 },
    ],
    guidelines: ['سمك مرتين أسبوعيًا على الأقل', 'استبدل السمن بالزيوت النباتية', 'اقرأ ملصقات المنتجات وقلل الملح', 'مشي منتظم حسب توصية طبيب القلب'],
    avoid: ['اللحوم المصنعة', 'الزبدة والسمن', 'المقليات', 'الملح الزائد على المائدة'],
  },
  {
    condition: 'hypertension',
    title: 'خطة DASH لضغط الدم',
    target_calories: 1700,
    summary: 'صوديوم أقل من 5 جم يوميًا مع بوتاسيوم ومغنيسيوم من الخضار والفواكه.',
    meals: [
      { name: 'الإفطار', items: ['شوفان بدون ملح', 'حليب قليل الدسم', 'موزة'], calories: 340 },
      { name: 'سناك', items: ['زبادي قليل الدسم', 'لوز غير مملح'], calories: 180 },
      { name: 'الغداء', items: ['دجاج مشوي بدون ملح', 'أرز أو برغل', 'خضار بالبخار'], calories: 600 },
      { name: 'سناك', items: ['برتقال', 'بطيخ'], calories: 150 },
      { name: 'العشاء', items: ['فول بزيت زيتون وليمون', 'خبز أسمر', 'سلطة'], calories: 400 },
    ],
    guidelines: ['لا تضع ملحًا على المائدة', 'تجنب المخللات والمعلبات المملحة', 'وزن نفسك يوميًا', 'سجّل الضغط صباحًا ومساءً'],
    avoid: ['المخللات والمكسرات المملحة', 'اللحوم المصنعة', 'القهوة الزائدة', 'صلصات المحلات'],
  },
  {
    condition: 'diabetes',
    title: 'خطة انتظام سكر الدم',
    target_calories: 1800,
    summary: 'كربوهيدرات موزعة بذكاء مع بروتين وألياف في كل وجبة.',
    meals: [
      { name: 'الإفطار', items: ['شوفان', 'بيضة', 'خضار طازجة'], calories: 350 },
      { name: 'سناك', items: ['تفاحة صغيرة', 'جبنة قريش'], calories: 150 },
      { name: 'الغداء', items: ['دجاج مشوي', '3 ملاعق أرز بني', 'سلطة كبيرة'], calories: 550 },
      { name: 'سناك', items: ['زبادي يوناني غير محلى', 'قليل من اللوز'], calories: 150 },
      { name: 'العشاء', items: ['سمك مشوي', 'خضار', 'نصف رغيف أسمر'], calories: 430 },
    ],
    guidelines: ['قس سكر الدم قبل وبعد الوجبات الرئيسية', 'ثبّت مواعيد الوجبات', 'امشِ 15 دقيقة بعد الغداء', 'احتفظ بحلوى سريعة المفعول لانخفاض السكر'],
    avoid: ['العصائر والحلويات الشرقية', 'الخبز الأبيض بكثرة', 'تخطي الوجبات', 'القهوة المحلاة'],
  },
  {
    condition: 'thyroid',
    title: 'خطة دعم الغدة الدرقية',
    target_calories: 1700,
    summary: 'يود وسيلينيوم وألياف معتدلة مع مراعاة مواعيد دواء الغدة.',
    meals: [
      { name: 'الإفطار', items: ['بيضتان مسلوقتان', 'خبز أسمر', 'خيار وطماطم'], calories: 360 },
      { name: 'سناك', items: ['زبادي', 'حفنة جوز برازيلي'], calories: 170 },
      { name: 'الغداء', items: ['سمك مشوي', 'بطاطس مشوية', 'سلطة خضراء'], calories: 580 },
      { name: 'سناك', items: ['برتقال أو كيوي', 'بذور قرع'], calories: 140 },
      { name: 'العشاء', items: ['عدس', 'أرز صغير', 'خضار مطهوة'], calories: 420 },
    ],
    guidelines: ['خذ دواء الغدة على معدة فارغة قبل الإفطار بـ30 دقيقة', 'لا تتناول مكملات الكالسيوم والحديد مع دواء الغدة', 'مصادر يود وسيلينيوم معتدلة (سمك، بيض، مكسرات)', 'أعد تحليل الغدة حسب مواعيد طبيبك'],
    avoid: ['الكرنب والقرنبيط النيء بكميات كبيرة', 'الصويا بكثرة', 'المكملات العشوائية', 'تغيير جرعة الدواء دون الطبيب'],
  },
];

const COMORBIDITY_GUIDELINES = {
  obesity: ['قس وزنك مرة أسبوعيًا في نفس الوقت', 'احتفظ بسجل وجباتك يوميًا'],
  underweight: ['أضف وجبات صغيرة متكررة بين الوجبات الرئيسية', 'لا تشرب الماء قبل الوجبة مباشرة'],
  heart: ['تجنب الدهون المشبعة والمقليات قدر الإمكان', 'أضف مصدر أوميغا 3 (سمك أو بذر كتان) أسبوعيًا'],
  hypertension: ['قلل الملح إلى أقل من 5 جم يوميًا ولا تضع ملحًا على المائدة', 'سجّل الضغط صباحًا ومساءً في حسابك'],
  diabetes: ['وزّع الكربوهيدرات على 3 وجبات وسناكين', 'سجّل السكر قبل وبعد الوجبات الرئيسية'],
  thyroid: ['افصل دواء الغدة عن الأطعمة والمكملات 30–60 دقيقة', 'أعد تحليل الغدة حسب توجيه الطبيب'],
};

const COMORBIDITY_AVOID = {
  obesity: ['المشروبات المحلاة', 'السهر وتخطي الوجبات'],
  underweight: ['الوجبات السريعة قليلة القيمة الغذائية'],
  heart: ['اللحوم المصنعة', 'السمن والزبدة'],
  hypertension: ['المخللات والمعلبات المملحة', 'الصلصات الجاهزة'],
  diabetes: ['الحلويات والعصائر المحلاة', 'تخطي الوجبات'],
  thyroid: ['المكملات العشوائية دون استشارة', 'الكرنب النيء بكميات كبيرة'],
};

export function planForProfile(condition, extraConditions = []) {
  const base = templateFor(condition);
  const extras = [...new Set((Array.isArray(extraConditions) ? extraConditions : [])
    .filter((id) => CONDITION_IDS.includes(id) && id !== condition))];
  return {
    ...base,
    condition,
    guidelines: [...new Set([...base.guidelines, ...extras.flatMap((id) => COMORBIDITY_GUIDELINES[id] ?? [])])],
    avoid: [...new Set([...base.avoid, ...extras.flatMap((id) => COMORBIDITY_AVOID[id] ?? [])])],
    comorbidities: extras,
  };
}

export function templateFor(condition) {
  return PLAN_TEMPLATES.find((item) => item.condition === condition) ?? PLAN_TEMPLATES[0];
}

export function conditionLabel(id) {
  return CONDITIONS.find((item) => item.id === id)?.label ?? 'متابعة عامة';
}

export function defaultTargetCalories(condition) {
  return templateFor(condition).target_calories;
}
