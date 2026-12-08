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
  lead: 'Short tips you can use today. Your own plan is built around your case in the follow-up, with your doctor.',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Heart disease', en: 'أمراض القلب' },

  intro:
    'Fats and salt are the two things that matter most for heart health. What follows is short: the things that actually make a difference in your day.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Any change to how you eat should be agreed with your doctor before you start. This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>Saturated fat and salt matter more than calories on their own.</li>
          <li>No food is banned outright; what matters is how much, and which fat.</li>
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
          <li>Walk for 20 to 30 minutes a day at an easy pace.</li>
          <li>Drink water regularly, 6 to 8 cups a day, spread through the day. If your doctor has set a fluid limit, follow it.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
