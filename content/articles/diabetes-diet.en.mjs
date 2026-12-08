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
  lead: 'Short tips you can use today. Your own plan is built around your case in the follow-up, with your doctor.',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Diabetes mellitus', en: 'داء السكري' },


  intro:
    'The advice you hear about diabetes is often conflicting. What follows is short: the things that actually make a difference in your day, without numbers or meal tables.',

  body: `<section id="before">
        <h2>Before you start</h2>
        <div class="callout warn">
          <b>Check with your doctor first</b>
          <p>Any change to how you eat should be agreed with your doctor before you start. This page is general advice, not a plan for your case.</p>
        </div>
        <ul>
          <li>No food is banned outright. What matters is how much, when, and what you eat it with.</li>
          <li>A plan that fits you is built around your own case in the follow-up, not from a page online.</li>
        </ul>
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
