// Page: short advice for people with type 2 diabetes (English version).
// Same rules as the Arabic short page: short tips only — no meal plan, no meal
// table, no quantities, and nothing about medication, insulin or lab results.
// The individual plan is built in the follow-up, and the page sends the reader
// back to their doctor before any change.

export default {
  slug: 'diabetes-diet',
  lang: 'en',
  altSlug: 'diabetes-diet',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Short advice for diabetes | NutriCare',
  description:
    'Short, practical tips for diabetes: the order you eat in, how to build your plate, walking after meals, and the habits that matter most, with a clear reminder to check with your doctor first.',
  h1: 'Short advice for diabetes',
  eyebrow: 'General nutrition advice',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Diabetes mellitus', en: 'داء السكري' },



  intro:
    'Short advice for diabetes, and the actual plan is built around your case while you follow up with your doctor.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Before any change to your food, you must go back to your own doctor who is following your condition.</p>
          <p>The follow-up plan is not a substitute for the medication your doctor has prescribed.</p>
          <p>This page is general advice, not a plan for your case.</p>
        </div>
</section>


      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If you feel unwell or notice unusual symptoms, or you cannot get your eating on track alone.</li>
          <li>Before any fasting, or any big change in how you eat.</li>
        </ul>
      </section>

      <section id="fast">
        <h2>Quickest changes</h2>
        <ul>
          <li>Start with salad and vegetables before the starches.</li>
          <li>Half the plate vegetables, a quarter protein, a quarter starches.</li>
          <li>Starches within half a cup of rice or a quarter of a baladi loaf.</li>
          <li>Walk for 10 to 15 minutes after lunch.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
