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
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Underweight and malnutrition', en: 'النحافة وسوء التغذية' },


  intro:
    'Short tips for people who are underweight or malnourished. Being underweight and malnutrition are not the same thing, and neither is always about eating too little.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Before any change to your food, you must go back to your own doctor who is following your condition.</p>
          <p>The follow-up plan is not a substitute for the medication your doctor has prescribed.</p>
          <p>This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>Make breakfast a fixed habit, and do not start the day on coffee or tea.</li>
          <li>Eat something small every two to three hours; snacks move the needle more than one big meal.</li>
          <li>An easy, energy-dense snack: tahini, peanut butter, nuts, dates, or yoghurt with olive oil.</li>
          <li>Protein in every meal and snack; if you cannot eat much at once, get protein and energy together.</li>
          <li>Drink fluids between meals, not with them, so they do not take the place of food.</li>
          <li>A light snack before bed helps if your weight is flat and not moving up.</li>
          <li>Simple resistance exercise at home twice a week builds muscle rather than fat.</li>
          <li>Weigh yourself once a week on the same scale, and watch the direction rather than the daily number.</li>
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
