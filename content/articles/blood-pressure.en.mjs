// Page: Short advice for high blood pressure (English version).
// Short tips only — no meal plan, no meal table, nothing about medication or lab results.
// The individual plan is built in the follow-up, and the page sends the reader back to their doctor.

export default {
  slug: 'blood-pressure',
  lang: 'en',
  altSlug: 'blood-pressure',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Short advice for high blood pressure | NutriCare',
  description:
    'Short tips for high blood pressure: hidden salt, ready-made food, movement and weight, with a clear reminder to check with your doctor first.',
  h1: 'Short advice for high blood pressure',
  eyebrow: 'General nutrition advice',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Hypertension', en: 'ارتفاع ضغط الدم' },


  intro:
    'Short tips for people with high blood pressure, and your own plan is built around your case in the follow-up with your doctor.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Before any change to your food, you must go back to your own doctor who is following your condition.</p>
          <p>The follow-up plan is not a substitute for the medication your doctor has prescribed.</p>
          <p>This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>Read the label before you buy, so you know how much salt is in it, and do not add more salt after that.</li>
          <li>Flavour food with lemon, cumin, garlic, parsley and vinegar instead of adding more salt.</li>
          <li>Vegetables and fruit are rich in potassium, which helps blood pressure. If you have a kidney problem, ask your doctor before you eat a lot more of them.</li>
          <li>If your weight is high, losing some of it makes a difference to your blood pressure.</li>
          <li>If 30 minutes of walking does not suit you, start with ten minutes only.</li>
          <li>Cut down on extra tea and coffee, and on smoking.</li>
        </ul>
      </section>

      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If you get a bad headache, dizziness or shortness of breath, or your readings stay high.</li>
          <li>Before any fasting, or any big change in how you eat.</li>
        </ul>
      </section>

      <section id="fast">
        <h2>Quickest changes</h2>
        <ul>
          <li>Take the salt shaker off the table and flavour food with lemon, cumin and parsley.</li>
          <li>Cut down on ready-made food, pickles and salty cheese.</li>
          <li>Walk for 30 minutes a day.</li>
          <li>Cut down on extra tea and coffee, and do not smoke.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
