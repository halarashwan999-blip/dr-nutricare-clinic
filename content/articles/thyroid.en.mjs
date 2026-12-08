// Page: Short advice for thyroid conditions (English version).
// Short tips only — no meal plan, no meal table, nothing about medication or lab results.
// The individual plan is built in the follow-up, and the page sends the reader back to their doctor.

export default {
  slug: 'thyroid',
  lang: 'en',
  altSlug: 'thyroid',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Short advice for thyroid conditions | NutriCare',
  description:
    'Short tips for thyroid conditions: iodine, ready-made food, protein and movement, with a clear reminder to check with your doctor first.',
  h1: 'Short advice for thyroid conditions',
  eyebrow: 'General nutrition advice',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Thyroid disorders', en: 'أمراض الغدة الدرقية' },


  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Before any change to your food, you must go back to your own doctor who is following your condition.</p>
          <p>The follow-up plan is not a substitute for the medication your doctor has prescribed.</p>
          <p>This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>Iodine matters for the thyroid, but more is not better: keep the salt at home iodised, and do not start iodine supplements on your own.</li>
          <li>Eating fish, and oily fish regularly, gives the body the iodine it needs, and that is an important point in treating hypothyroidism.</li>
          <li>Cabbage, cauliflower and turnip: cook them rather than eating them raw, and in reasonable amounts.</li>
          <li>Put a protein with every meal, especially if your weight is climbing.</li>
          <li>Vegetables and fibre help you feel full and keep things moving, and they take the place of a lot of ready-made food.</li>
          <li>Track your weight on the same scale regularly; a sudden change is worth raising with your doctor.</li>
          <li>Daily movement helps your energy and mood; if you tire quickly, start with easy walking.</li>
        </ul>
      </section>

      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If you feel unusually tired, or your weight or heartbeat changes.</li>
          <li>Before any fasting, or any big change in how you eat.</li>
        </ul>
      </section>

      <section id="fast">
        <h2>Quickest changes</h2>
        <ul>
          <li>Keep iodised salt as the salt you use at home.</li>
          <li>Cut down on ready-made food and fried food.</li>
          <li>Put a protein with every meal.</li>
          <li>Make movement part of your day; if you tire quickly, start with easy walking.</li>
          <li>Cook cabbage and cauliflower, and don't eat them raw.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
