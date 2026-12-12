// Egyptian home dishes as recipes over the ingredient table above.
// A dish's macros are always computed from its ingredient grams, never stored by hand.
import type { DietPattern } from '../nutrition';

export type DishSlot = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export type DishFlag =
  | 'vegetarian' | 'fiber' | 'protein' | 'salt' | 'salted' | 'sugar' | 'satfat'
  | 'fried' | 'refined' | 'goitrogen' | 'energy' | 'omega3' | 'nitrate' | 'folk' | 'proxy';

export interface DishItem { food: string; grams: number; measure: string }

export interface Dish {
  id: string;
  name: string;
  slots: DishSlot[];
  role: 'main' | 'side' | 'snack';
  patterns: DietPattern[];
  flags: DishFlag[];
  items: DishItem[];
  // Mahshi and stuffed vegetables are counted, not weighed: 12 صابع, 2 حبة.
  pieces: { unit: string; count: number } | null;
}

export const DISHES: Dish[] = [
  {
    id: "foel-zayt", name: "فول مدمس بالزيت والليمون",
    slots: ["breakfast", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f08', grams: 180, measure: "كوب" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f16', grams: 30, measure: "ربع حبة وسط" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }],
  },
  {
    id: "foel-beid", name: "فول مدمس بالبيض",
    slots: ["breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "protein"], pieces: null,
    items: [{ food: 'f08', grams: 120, measure: "تلتين كوب" }, { food: 'f60', grams: 50, measure: "بيضة" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }, { food: 'f16', grams: 40, measure: "تلت حبة وسط" }],
  },
  {
    id: "taameya", name: "طعمية (٣ أقراص)",
    slots: ["breakfast"], role: 'main',
    patterns: ["normal", "vegetarian"], flags: ["vegetarian", "fried", "fiber"], pieces: null,
    items: [{ food: 'f09', grams: 60, measure: "تلت كوب" }, { food: 'f18', grams: 15, measure: "ربع حبة وسط" }, { food: 'f33', grams: 10, measure: "٣ ملاعق كبيرة" }, { food: 'f70', grams: 3, measure: "ملعقة صغيرة" }, { food: 'f62', grams: 12, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "beid-maslouq", name: "بيض مسلوق بالعيش والسلطة",
    slots: ["breakfast", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["protein"], pieces: null,
    items: [{ food: 'f60', grams: 100, measure: "2 بيضات" }, { food: 'f01', grams: 45.5, measure: "نص رغيف" }, { food: 'f17', grams: 60, measure: "نص حبة وسط" }, { food: 'f16', grams: 60, measure: "نص حبة وسط" }],
  },
  {
    id: "gebna-areesh", name: "جبنة قريش بالزيتون",
    slots: ["breakfast", "dinner", "snack"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f46', grams: 150, measure: "تلتين كوب" }, { food: 'f74', grams: 15, measure: "3 حبات وسط" }, { food: 'f17', grams: 60, measure: "نص حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }],
  },
  {
    id: "gebna-beida", name: "جبنة بيضاء بالطماطم والعيش",
    slots: ["breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["salt", "vegetarian"], pieces: null,
    items: [{ food: 'f47', grams: 50, measure: "قطعة ونص" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f01', grams: 45.5, measure: "نص رغيف" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }],
  },
  {
    id: "shofan-mawz", name: "شوفان باللبن والموز",
    slots: ["breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f06', grams: 40, measure: "نص كوب" }, { food: 'f42', grams: 200, measure: "تلات أرباع كوب" }, { food: 'f34', grams: 100, measure: "تلات أرباع حبة وسط" }],
  },
  {
    id: "halawa", name: "حلاوة طحينية بالعيش",
    slots: ["breakfast", "snack"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["sugar", "energy", "vegetarian"], pieces: null,
    items: [{ food: 'f73', grams: 30, measure: "قطعة" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }],
  },
  {
    // Her own recipe, approved with these numbers: half a loaf, 100 g chicken, 3 g oil.
    id: "shawarma-beit", name: "شاورما دجاج بالبيت",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein"], pieces: null,
    items: [{ food: 'f49', grams: 100, measure: "كف إيد" }, { food: 'f44', grams: 40, measure: "ربع كوب" }, { food: 'f19', grams: 5, measure: "فص" }, { food: 'f32', grams: 10, measure: "ملعقة كبيرة" }, { food: 'f61', grams: 3, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }, { food: 'f01', grams: 45, measure: "نص رغيف" }, { food: 'f16', grams: 40, measure: "تلت حبة وسط" }, { food: 'f17', grams: 40, measure: "تلت حبة وسط" }, { food: 'f18', grams: 20, measure: "ربع حبة وسط" }, { food: 'f33', grams: 5, measure: "ملعقة كبيرة" }],
  },
  {
    id: "kebda", name: "كبدة إسكندراني",
    slots: ["breakfast", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein"], pieces: null,
    items: [{ food: 'f54', grams: 120, measure: "قطعة ونص" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f27', grams: 50, measure: "نص حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "shakshouka", name: "بيض بالطماطم (شكشوكة)",
    slots: ["breakfast", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f60', grams: 100, measure: "2 بيضات" }, { food: 'f16', grams: 150, measure: "حبة وسط وربع" }, { food: 'f61', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f18', grams: 30, measure: "ربع حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "koshari", name: "كشري (طبق متوسط)",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["refined", "vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f03', grams: 150, measure: "كوب" }, { food: 'f10', grams: 100, measure: "نص كوب" }, { food: 'f04', grams: 100, measure: "تلات أرباع كوب" }, { food: 'f16', grams: 68, measure: "نص حبة وسط" }, { food: 'f76', grams: 12, measure: "٢ ملاعق صغيرة" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "molokhia-farkh", name: "ملوخية بالفراخ والأرز",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean", "dash"], flags: ["protein", "fiber"], pieces: null,
    items: [{ food: 'f25', grams: 150, measure: "كوب ونص" }, { food: 'f49', grams: 100, measure: "تلتين كف إيد" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f19', grams: 5, measure: "فص ونص" }, { food: 'f03', grams: 120, measure: "تلات أرباع كوب" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "bamia-lahma", name: "بامية باللحمة والأرز",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: null,
    items: [{ food: 'f23', grams: 200, measure: "2 أكواب" }, { food: 'f52', grams: 80, measure: "قطعة بحجم الكف" }, { food: 'f16', grams: 51, measure: "تلت حبة وسط" }, { food: 'f76', grams: 9, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mesa2a", name: "مسقعة بالباذنجان",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f22', grams: 250, measure: "حبة وسط" }, { food: 'f16', grams: 68, measure: "نص حبة وسط" }, { food: 'f76', grams: 12, measure: "٢ ملاعق صغيرة" }, { food: 'f61', grams: 10, measure: "ملعقة كبيرة" }, { food: 'f18', grams: 30, measure: "ربع حبة وسط" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mahshi-koronb", name: "محشي كرنب",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "dash"], flags: ["goitrogen", "fiber"], pieces: { unit: "صابع", count: 12 },
    items: [{ food: 'f03', grams: 120, measure: "تلات أرباع كوب" }, { food: 'f26', grams: 200, measure: "2 أكواب" }, { food: 'f51', grams: 40, measure: "تلتين قطعة بحجم الكف" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f16', grams: 42, measure: "تلت حبة وسط" }, { food: 'f76', grams: 8, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "bolti", name: "سمك بلطي مشوي بالأرز والسلطة",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean", "dash"], flags: ["protein", "omega3"], pieces: null,
    items: [{ food: 'f55', grams: 200, measure: "تلات أرباع سمكة وسط" }, { food: 'f03', grams: 120, measure: "تلات أرباع كوب" }, { food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "bouri", name: "سمك بورى مشوي بالعيش والسلطة",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein", "omega3"], pieces: null,
    items: [{ food: 'f56', grams: 180, measure: "قطعة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "sadr-dagag", name: "صدر دجاج مشوي بالأرز والخضار",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean", "dash"], flags: ["protein"], pieces: null,
    items: [{ food: 'f49', grams: 150, measure: "كف إيد" }, { food: 'f03', grams: 120, measure: "تلات أرباع كوب" }, { food: 'f21', grams: 150, measure: "كوب وربع" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "wark-dagag", name: "ورك دجاج بالفرن مع البطاطس",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "mediterranean", "dash"], flags: ["protein"], pieces: null,
    items: [{ food: 'f50', grams: 150, measure: "وركة" }, { food: 'f28', grams: 200, measure: "حبة وسط وربع" }, { food: 'f61', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "lahma-mashwia", name: "لحمة مشوية بالسلطة والعيش",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal"], flags: ["protein", "satfat"], pieces: null,
    items: [{ food: 'f52', grams: 120, measure: "قطعة بحجم الكف ونص" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "kofta", name: "كفتة لحم بالأرز",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "dash"], flags: ["protein"], pieces: null,
    items: [{ food: 'f51', grams: 120, measure: "2 قطع بحجم الكف" }, { food: 'f18', grams: 30, measure: "ربع حبة وسط" }, { food: 'f33', grams: 10, measure: "٣ ملاعق كبيرة" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "fasolia-beida", name: "فاصوليا بيضاء بالصلصة والأرز",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f12', grams: 200, measure: "كوب" }, { food: 'f16', grams: 51, measure: "تلت حبة وسط" }, { food: 'f76', grams: 9, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "lobia", name: "لوبيا باللحمة والأرز",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: null,
    items: [{ food: 'f13', grams: 180, measure: "كوب" }, { food: 'f52', grams: 60, measure: "تلات أرباع قطعة بحجم الكف" }, { food: 'f16', grams: 42, measure: "تلت حبة وسط" }, { food: 'f76', grams: 8, measure: "نص ملعقة كبيرة" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "shorbet-ads", name: "شوربة عدس بالعيش",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f10', grams: 250, measure: "كوب وربع" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }, { food: 'f20', grams: 30, measure: "نص حبة وسط" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "besila", name: "بسلة بالجزر واللحمة والأرز",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: null,
    items: [{ food: 'f14', grams: 150, measure: "كوب" }, { food: 'f20', grams: 60, measure: "حبة وسط" }, { food: 'f52', grams: 60, measure: "تلات أرباع قطعة بحجم الكف" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "bashamel", name: "مكرونة بالبشاميل",
    slots: ["lunch"], role: 'main',
    patterns: ["normal"], flags: ["satfat", "refined", "salt"], pieces: { unit: "كف إيد", count: 1 },
    items: [{ food: 'f04', grams: 150, measure: "كوب وربع" }, { food: 'f51', grams: 60, measure: "قطعة بحجم الكف" }, { food: 'f42', grams: 100, measure: "تلت كوب" }, { food: 'f07', grams: 10, measure: "ربع كوب" }, { food: 'f48', grams: 15, measure: "نص قطعة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "batates-lahma", name: "صينية بطاطس باللحمة",
    slots: ["lunch"], role: 'main',
    patterns: ["normal"], flags: ["satfat"], pieces: null,
    items: [{ food: 'f28', grams: 250, measure: "حبة وسط ونص" }, { food: 'f52', grams: 80, measure: "قطعة بحجم الكف" }, { food: 'f16', grams: 51, measure: "تلت حبة وسط" }, { food: 'f76', grams: 9, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "gamari", name: "جمبري مشوي بالأرز",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean", "dash"], flags: ["protein"], pieces: null,
    items: [{ food: 'f59', grams: 150, measure: "10 حبات" }, { food: 'f03', grams: 120, measure: "تلات أرباع كوب" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f27', grams: 50, measure: "نص حبة وسط" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "tuna-salata", name: "تونة بالسلطة والعيش",
    slots: ["lunch", "dinner", "snack"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein", "salt"], pieces: null,
    items: [{ food: 'f58', grams: 100, measure: "علبة صغيرة" }, { food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }],
  },
  {
    id: "makreel", name: "سمك ماكريل مشوي بالعيش",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein", "omega3"], pieces: null,
    items: [{ food: 'f57', grams: 150, measure: "قطعة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "areesh-khyar", name: "جبنة قريش بالخيار والعيش",
    slots: ["dinner", "snack"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f46', grams: 120, measure: "نص كوب" }, { food: 'f17', grams: 100, measure: "تلات أرباع حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }],
  },
  {
    id: "beid-eyoun", name: "بيض عيون بالعيش والسلطة",
    slots: ["dinner", "breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["protein"], pieces: null,
    items: [{ food: 'f60', grams: 100, measure: "2 بيضات" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f17', grams: 60, measure: "نص حبة وسط" }, { food: 'f16', grams: 60, measure: "نص حبة وسط" }, { food: 'f62', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "zabadi-khyar", name: "زبادي بالخيار والعيش",
    slots: ["dinner", "snack"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian"], pieces: null,
    items: [{ food: 'f44', grams: 200, measure: "تلات أرباع كوب" }, { food: 'f17', grams: 100, measure: "تلات أرباع حبة وسط" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }],
  },
  {
    id: "sandawish-gebna", name: "ساندوتش جبنة بيضاء",
    slots: ["dinner", "breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["salt", "vegetarian"], pieces: null,
    items: [{ food: 'f01', grams: 45.5, measure: "نص رغيف" }, { food: 'f47', grams: 40, measure: "قطعة وربع" }, { food: 'f16', grams: 40, measure: "تلت حبة وسط" }, { food: 'f17', grams: 40, measure: "تلت حبة وسط" }],
  },
  {
    id: "batates-beid", name: "بطاطس مسلوقة بالبيض",
    slots: ["dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f28', grams: 200, measure: "حبة وسط وربع" }, { food: 'f60', grams: 100, measure: "2 بيضات" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "molokhia-khafifa", name: "ملوخية بالفراخ (عشاء خفيف)",
    slots: ["dinner"], role: 'main',
    patterns: ["normal", "mediterranean"], flags: ["protein", "fiber"], pieces: null,
    items: [{ food: 'f25', grams: 150, measure: "كوب ونص" }, { food: 'f49', grams: 80, measure: "نص كف إيد" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f19', grams: 5, measure: "فص ونص" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "toffaha", name: "تفاحة",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f35', grams: 180, measure: "حبة وسط" }],
  },
  {
    id: "mawza", name: "موزة",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian"], pieces: null,
    items: [{ food: 'f34', grams: 100, measure: "تلات أرباع حبة وسط" }],
  },
  {
    id: "borto2an", name: "برتقالة",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f36', grams: 140, measure: "حبة وسط" }],
  },
  {
    id: "zabadi-asal", name: "زبادي بالعسل",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian"], pieces: null,
    items: [{ food: 'f44', grams: 170, measure: "علبة" }, { food: 'f71', grams: 5, measure: "تلات أرباع ملعقة صغيرة" }],
  },
  {
    id: "loz", name: "لوز (حفنة)",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "energy"], pieces: null,
    items: [{ food: 'f65', grams: 20, measure: "تلات أرباع حفنة" }],
  },
  {
    id: "tamr", name: "٣ حبات تمر",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "sugar", "energy"], pieces: null,
    items: [{ food: 'f41', grams: 24, measure: "حبة وسط" }],
  },
  {
    id: "hommos", name: "حمص مسلوق بالليمون",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f11', grams: 100, measure: "تلتين كوب" }, { food: 'f32', grams: 5, measure: "ملعقة صغيرة" }],
  },
  {
    id: "khyar-gazar", name: "خيار وجزر",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f17', grams: 100, measure: "تلات أرباع حبة وسط" }, { food: 'f20', grams: 100, measure: "حبة وسط ونص" }],
  },
  {
    id: "batikh", name: "بطيخ",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian"], pieces: null,
    items: [{ food: 'f39', grams: 250, measure: "كوب ونص" }],
  },
  {
    id: "asir-borto2an", name: "عصير برتقال طازج",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["sugar", "vegetarian"], pieces: null,
    items: [{ food: 'f77', grams: 200, measure: "تلات أرباع كوب" }],
  },
  {
    id: "kob-laban", name: "كوب لبن",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "protein"], pieces: null,
    items: [{ food: 'f42', grams: 200, measure: "تلات أرباع كوب" }],
  },
  {
    id: "areesh-saghira", name: "جبنة قريش بالخيار",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f46', grams: 100, measure: "نص كوب" }, { food: 'f17', grams: 50, measure: "نص حبة وسط" }],
  },
  {
    id: "termes", name: "ترمس مسلوق",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "protein", "fiber"], pieces: null,
    items: [{ food: 'f15', grams: 100, measure: "تلتين كوب" }],
  },
  {
    id: "fosha", name: "فشار (بدون زبدة)",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f78', grams: 20, measure: "2.5 أكواب" }],
  },
  {
    id: "gawafa", name: "جوافة",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f37', grams: 150, measure: "2.5 حبات وسط" }],
  },
  {
    id: "makarona-salsa", name: "مكرونة بالصلصة",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["refined", "vegetarian", "salt"], pieces: null,
    items: [{ food: 'f04', grams: 150, measure: "كوب وربع" }, { food: 'f16', grams: 85, measure: "تلتين حبة وسط" }, { food: 'f76', grams: 15, measure: "٣ ملاعق صغيرة" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f48', grams: 5, measure: "ربع قطعة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "roz-khodar", name: "أرز بالخضار بالفرن",
    slots: ["lunch"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f03', grams: 150, measure: "كوب" }, { food: 'f21', grams: 100, measure: "كوب" }, { food: 'f20', grams: 60, measure: "حبة وسط" }, { food: 'f14', grams: 60, measure: "تلت كوب" }, { food: 'f61', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "shorbet-khodar", name: "شوربة خضار",
    slots: ["dinner", "lunch"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f21', grams: 100, measure: "كوب" }, { food: 'f20', grams: 60, measure: "حبة وسط" }, { food: 'f28', grams: 80, measure: "نص حبة وسط" }, { food: 'f61', grams: 3, measure: "تلت ملعقة كبيرة" }, { food: 'f01', grams: 60, measure: "تلتين رغيف" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mawz-laban", name: "موز باللبن",
    slots: ["snack", "breakfast"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["energy", "vegetarian"], pieces: null,
    items: [{ food: 'f42', grams: 200, measure: "تلات أرباع كوب" }, { food: 'f34', grams: 100, measure: "تلات أرباع حبة وسط" }, { food: 'f71', grams: 10, measure: "نص ملعقة كبيرة" }],
  },
  {
    id: "salata-khadra", name: "سلطة خضراء بالليمون",
    slots: ["lunch", "dinner", "snack"], role: 'side',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f17', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f16', grams: 80, measure: "تلتين حبة وسط" }, { food: 'f33', grams: 10, measure: "٣ ملاعق كبيرة" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }],
  },
  {
    id: "khodar-sote", name: "خضار سوتيه بزيت الزيتون",
    slots: ["lunch", "dinner"], role: 'side',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f21', grams: 120, measure: "كوب" }, { food: 'f20', grams: 60, measure: "حبة وسط" }, { food: 'f31', grams: 100, measure: "تلات أرباع كوب" }, { food: 'f61', grams: 6, measure: "نص ملعقة كبيرة" }, { food: 'f79', grams: 0.5, measure: "رشة" }],
  },
  {
    // Her snacks: a glass of buttermilk, and guava with banana and honey.
    id: "laban-rayeb", name: "لبن رايب",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["protein", "vegetarian"], pieces: null,
    items: [{ food: 'f93', grams: 240, measure: "كوب" }],
  },
  {
    id: "gawafa-mawz", name: "جوافة بالموز بالعسل",
    slots: ["snack", "breakfast"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["energy", "vegetarian", "sugar"], pieces: null,
    items: [{ food: 'f37', grams: 100, measure: "نص حبة وسط" }, { food: 'f34', grams: 60, measure: "نص حبة وسط" }, { food: 'f42', grams: 150, measure: "تلتين كوب" }, { food: 'f71', grams: 5, measure: "ملعقة صغيرة" }],
  },
  {
    id: "sudani", name: "فول سوداني محمص (بدون ملح)",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "energy"], pieces: null,
    items: [{ food: 'f91', grams: 25, measure: "حفنة" }],
  },
  {
    id: "sudani-melah", name: "فول سوداني محمص مملح خفيف",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["vegetarian", "energy", "salted"], pieces: null,
    items: [{ food: 'f92', grams: 25, measure: "حفنة" }],
  },
  {
    id: "betingan-mashwi", name: "باذنجان مشوي بالفلفل والثوم (سلطة)",
    slots: ["lunch", "dinner"], role: 'side',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f22', grams: 250, measure: "حبة وسط" }, { food: 'f27', grams: 40, measure: "تلت حبة وسط" }, { food: 'f19', grams: 5, measure: "فص ونص" }, { food: 'f61', grams: 6, measure: "نص ملعقة كبيرة" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }, { food: 'f79', grams: 0.5, measure: "رشة" }],
  },
  {
    id: "mahshi-wara2", name: "محشي ورق عنب",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: { unit: "صابع", count: 15 },
    items: [{ food: 'f03', grams: 140, measure: "كوب" }, { food: 'f80', grams: 45, measure: "9 ورقات" }, { food: 'f51', grams: 25, measure: "نص قطعة بحجم الكف" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f16', grams: 34, measure: "ربع حبة وسط" }, { food: 'f76', grams: 6, measure: "ملعقة صغيرة" }, { food: 'f32', grams: 5, measure: "ملعقة صغيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mahshi-betingan", name: "محشي باذنجان",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: { unit: "حبة", count: 2 },
    items: [{ food: 'f22', grams: 200, measure: "2.5 أكواب" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f51', grams: 30, measure: "نص قطعة بحجم الكف" }, { food: 'f16', grams: 42, measure: "تلت حبة وسط" }, { food: 'f76', grams: 8, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mahshi-felfel", name: "محشي فلفل أخضر",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: { unit: "حبة", count: 2 },
    items: [{ food: 'f27', grams: 200, measure: "حبة وسط ونص" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f51', grams: 30, measure: "نص قطعة بحجم الكف" }, { food: 'f16', grams: 42, measure: "تلت حبة وسط" }, { food: 'f76', grams: 8, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "mahshi-kosa", name: "محشي كوسة",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: ["fiber"], pieces: { unit: "حبة", count: 3 },
    items: [{ food: 'f21', grams: 250, measure: "2 أكواب" }, { food: 'f03', grams: 100, measure: "تلتين كوب" }, { food: 'f51', grams: 30, measure: "نص قطعة بحجم الكف" }, { food: 'f16', grams: 42, measure: "تلت حبة وسط" }, { food: 'f76', grams: 8, measure: "نص ملعقة كبيرة" }, { food: 'f62', grams: 8, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 1, measure: "رشة" }],
  },
  {
    id: "golden-milk", name: "لبن بالكركم (جولدن ميلك)",
    slots: ["snack", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "ra", "dash"], flags: ["vegetarian"], pieces: null,
    items: [{ food: 'f42', grams: 200, measure: "تلات أرباع كوب" }, { food: 'f81', grams: 1, measure: "ربع ملعقة صغيرة" }, { food: 'f71', grams: 5, measure: "تلات أرباع ملعقة صغيرة" }, { food: 'f79', grams: 0.2, measure: "رشة" }],
  },
  {
    id: "salat-bangar-bidun", name: "سلطة بنجر بالليمون (بدون ملح)",
    slots: ["lunch", "dinner", "snack"], role: 'side',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber", "nitrate"], pieces: null,
    items: [{ food: 'f82', grams: 150, measure: "كوب" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f33', grams: 5, measure: "ملعقة كبيرة" }],
  },
  {
    id: "salat-bangar", name: "سلطة بنجر بالليمون (بالملح)",
    slots: ["lunch", "dinner", "snack"], role: 'side',
    patterns: ["normal", "vegetarian", "mediterranean"], flags: ["vegetarian", "fiber", "nitrate", "salt"], pieces: null,
    items: [{ food: 'f82', grams: 150, measure: "كوب" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }, { food: 'f33', grams: 5, measure: "ملعقة كبيرة" }, { food: 'f79', grams: 0.5, measure: "رشة" }],
  },
  {
    id: "yansoon", name: "كوب ينسون (بدون سكر)",
    slots: ["snack", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "folk"], pieces: null,
    items: [{ food: 'f85', grams: 200, measure: "تلات أرباع كوب" }, { food: 'f83', grams: 1, measure: "نص ملعقة صغيرة" }],
  },
  {
    id: "telyo", name: "كوب تيليو (بدون سكر)",
    slots: ["snack", "dinner"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "folk"], pieces: null,
    items: [{ food: 'f85', grams: 200, measure: "تلات أرباع كوب" }],
  },
  {
    id: "salat-gargir", name: "سلطة جرجير بالليمون",
    slots: ["lunch", "dinner", "snack"], role: 'main',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "fiber"], pieces: null,
    items: [{ food: 'f84', grams: 100, measure: "3 أكواب" }, { food: 'f32', grams: 10, measure: "٢ ملاعق صغيرة" }, { food: 'f61', grams: 5, measure: "نص ملعقة كبيرة" }],
  },
  {
    id: "asir-mukhaffaf", name: "عصير برتقال مخفف (نص عصير ونص مية)",
    slots: ["snack"], role: 'snack',
    patterns: ["normal", "vegetarian", "mediterranean", "dash"], flags: ["vegetarian", "sugar"], pieces: null,
    items: [{ food: 'f77', grams: 100, measure: "تلت كوب" }, { food: 'f85', grams: 100, measure: "نص كوب" }],
  },
  {
    id: "re2a2-lahma", name: "رقاق باللحمة (حصة من صينية)",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: [], pieces: { unit: "قطعة", count: 12 },
    items: [{ food: 'f07', grams: 173, measure: "كوب ونص" }, { food: 'f85', grams: 93, measure: "تلت كوب" }, { food: 'f62', grams: 30, measure: "٣ ملاعق كبيرة" }, { food: 'f51', grams: 150, measure: "2.5 قطع بحجم الكف" }],
  },
  {
    id: "gelash-lahma", name: "جلاش باللحمة (حصة من صينية)",
    slots: ["lunch", "dinner"], role: 'main',
    patterns: ["normal", "dash"], flags: [], pieces: { unit: "قطعة", count: 12 },
    items: [{ food: 'f07', grams: 173, measure: "كوب ونص" }, { food: 'f85', grams: 93, measure: "تلت كوب" }, { food: 'f62', grams: 30, measure: "٣ ملاعق كبيرة" }, { food: 'f51', grams: 150, measure: "2.5 قطع بحجم الكف" }],
  },
];
