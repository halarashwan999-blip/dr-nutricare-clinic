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
  lead: 'Short tips you can use today. Your own plan is built around your case in the follow-up, with your doctor.',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Thyroid disorders', en: 'أمراض الغدة الدرقية' },

  intro:
    'The thyroid is affected by how much iodine you get, by your weight and by how much you move. What follows is short: the things that actually make a difference in your day.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Any change to how you eat should be agreed with your doctor before you start. This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>No food is banned outright. What matters is how much, and when.</li>
          <li>A plan that fits you is built around your own case in the follow-up, not from a page online.</li>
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
