// Page: short advice for people with type 2 diabetes (English version).
// Same rules as the Arabic short page: short tips only — no meal plan, no meal
// table, no quantities, and nothing about medication, insulin or lab results.
// The individual plan is built in the follow-up, and the page sends the reader
// back to their doctor before any change.

export default {
  slug: 'diabetes-diet',
  lang: 'en',
  altSlug: 'diabetes-diet',
  title: 'Short advice for type 2 diabetes | NutriCare',
  description:
    'Short, practical tips for type 2 diabetes: the order you eat in, how to build your plate, walking after meals, and the habits that matter most, with a clear reminder to check with your doctor first.',
  h1: 'Short advice for type 2 diabetes',
  eyebrow: 'General nutrition advice',
  lead: 'Short tips you can use today. Your own plan is built around your case in the follow-up, with your doctor.',
  readingTime: '3 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',
  condition: { name: 'Type 2 diabetes mellitus', en: 'داء السكري من النوع الثاني' },

  quickFacts: {
    title: 'Four tips to start with',
    items: [
      'Start the meal with salad and vegetables, before the starches',
      'Make vegetables the biggest part of the plate',
      'Put a protein with every meal',
      'Walk for 10 to 15 minutes after eating',
    ],
  },

  intro:
    'If you have type 2 diabetes, you have probably heard a lot of conflicting advice. What follows is short: the things that actually make a difference in your day, without numbers or meal tables.',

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

      <section id="table">
        <h2>At the table</h2>
        <ul>
          <li>Start with salad and vegetables, and keep the starches for last.</li>
          <li>Make vegetables the biggest part of the plate.</li>
          <li>Put a protein with every meal: chicken, fish, eggs or cottage cheese.</li>
          <li>Eat slowly and take your time. Eating fast makes you eat more.</li>
        </ul>
      </section>

      <section id="day">
        <h2>Through your day</h2>
        <ul>
          <li>Walk for 10 to 15 minutes after a meal. No gym needed.</li>
          <li>Keep your meal times as steady as you can.</li>
          <li>Whole fruit beats juice.</li>
        </ul>
      </section>

      <section id="watch">
        <h2>What matters more than the rest</h2>
        <ul>
          <li>Honey and dates raise blood sugar like sugar does; being natural does not make them free.</li>
          <li>Eating out: grilled meat or fish, and salad before the main dish.</li>
          <li>Movement and sleep affect your blood sugar as much as food does.</li>
        </ul>
      </section>

      <section id="doctor">
        <h2>When to go back to your doctor</h2>
        <ul>
          <li>If you feel unwell or notice unusual symptoms, or you cannot get your eating on track alone.</li>
          <li>Before any fasting, or any big change in how you eat.</li>
        </ul>
      </section>`,

  related: [
    { href: '/', label: 'NutriCare home page' },
    { href: '/#/register', label: 'Create a patient account' },
  ],
};
