// Page: Short advice for heart conditions (English version).
// Short tips only — no meal plan, no meal table, nothing about medication or lab results.
// The individual plan is built in the follow-up, and the page sends the reader back to their doctor.

export default {
  slug: 'heart-health',
  lang: 'en',
  altSlug: 'heart-health',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Short advice for heart conditions | NutriCare',
  description:
    'Short tips for heart conditions: fats, salt, movement and weight, with a clear reminder to check with your doctor first.',
  h1: 'Short advice for heart conditions',
  eyebrow: 'General nutrition advice',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Heart disease', en: 'أمراض القلب' },


  intro:
    'Short tips for people with heart disease. Saturated fat and salt matter a great deal for your health.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Before any change to your food, you must go back to your own doctor who is following your condition.</p>
          <p>The follow-up plan is not a substitute for the medication your doctor has prescribed.</p>
          <p>This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>Saturated fat is where the difference is: ghee, butter, processed meats and fried food. Olive oil and nuts are the better swap.</li>
          <li>Fish twice a week; local fish such as tilapia or sardines does the job.</li>
          <li>Fibre counts: oats, beans and lentils, and vegetables and fruit with their skins.</li>
          <li>Read the label before you buy; it shows the fat and the salt before the food gets home.</li>
          <li>A heavy meal right before bed is harder on the heart than a light one.</li>
          <li>If your doctor has set a fluid limit, follow it before you add more water or soup.</li>
        </ul>
      </section>

      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If you feel chest pain, shortness of breath, or swelling in your feet.</li>
          <li>Before any fasting, or any big change in how you eat.</li>
        </ul>
      </section>

      <section id="fast">
        <h2>Quickest changes</h2>
        <ul>
          <li>Start with salad and vegetables before the starches.</li>
          <li>Cut down on fried food and animal fats, and use olive oil.</li>
          <li>Cut down on salt and ready-made food.</li>
          <li>Oily fish rich in omega 3 is very important for your heart health.</li>
          <li>Walk for 20 to 30 minutes a day.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day. If your doctor has set a fluid limit, follow it.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
