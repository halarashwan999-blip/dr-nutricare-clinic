// Page: Short advice for underweight and malnutrition (English version).
// The two topics are close enough to share one page.
// Short tips only — no meal plan, no meal table, nothing about medication or lab results.
// The individual plan is built in the follow-up, and the page sends the reader back to their doctor.

export default {
  slug: 'underweight-malnutrition',
  lang: 'en',
  altSlug: 'underweight-malnutrition',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Short advice for underweight and malnutrition | NutriCare',
  description:
    'Short tips for underweight and malnutrition: small frequent meals, protein, healthy energy and fluids at the right time, with a clear reminder to check with your doctor.',
  h1: 'Short advice for underweight and malnutrition',
  eyebrow: 'General nutrition advice',
  lead: 'Short tips you can use today. Your own plan is built around your case in the follow-up, with your doctor.',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Underweight and malnutrition', en: 'النحافة وسوء التغذية' },

  intro:
    'Being underweight and malnutrition are not the same thing, and neither is always about eating too little. What follows is short: the things that matter if your goal is a healthy weight and enough nutrition.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Any change to how you eat should be agreed with your doctor before you start. This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>The goal is healthy weight gain, not fat at the expense of your health.</li>
          <li>Malnutrition can happen at a normal weight; quality and quantity matter together.</li>
          <li>Being underweight or malnourished can have a health cause, and that is where the follow-up starts.</li>
        </ul>
      </section>

      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If your weight is dropping fast for no clear reason, you tire quickly, or a wound is not healing.</li>
          <li>If you have lasting loss of appetite, or you cannot eat or have eaten very little for a long time.</li>
        </ul>
      </section>

      <section id="fast">
        <h2>Quickest changes</h2>
        <ul>
          <li>Split your food into small, frequent meals instead of two big ones.</li>
          <li>Put a protein in every meal and snack.</li>
          <li>Add energy gently: olive oil, nuts and avocado.</li>
          <li>Drink fluids between meals, not with them.</li>
          <li>Do simple resistance exercise at home twice a week.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
