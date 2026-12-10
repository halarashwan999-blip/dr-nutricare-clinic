// Shown when the height and weight put BMI above 40: remote follow-up is not suitable for
// that case, so the site declines it and refers to an obesity specialist. Registration
// asks for height and weight before payment, so this screen comes before any transfer;
// it is also the guard when the measurements are edited later.
export const DECLINE_COPY = {
  title: 'نعتذر، لا نستطيع المتابعة معك عن بُعد',
  body: 'بناءً على الطول والوزن اللذين أدخلتهما، يزيد مؤشر كتلة الجسم (BMI) لديك على 40. هذه الحالة تحتاج إلى فحص وإشراف طبي مباشر، ولا تناسبها المتابعة الإلكترونية.',
  referral: 'ننصحك بالتوجه إلى طبيب متخصص في السمنة المفرطة لتقييم حالتك ووضع خطة مناسبة لك.',
  activatedNote: 'حسابك وبياناتك محفوظة ولم تُحذف. لو كنت قد أرسلت تحويل الاشتراك، تواصل مع الأخصائية على واتساب لتسوية الأمر.',
  unpaidNote: 'لم يتم خصم أي مبلغ، ولم يُطلب منك أي دفع. حسابك محفوظ باسمك ورقم موبايلك.',
  edit: 'تعديل الطول والوزن',
  home: 'العودة للصفحة الرئيسية',
};
