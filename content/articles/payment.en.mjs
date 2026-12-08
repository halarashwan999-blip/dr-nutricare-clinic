// Page: payment and subscription (English version).
// A standalone page linked from the top navigation. Payment only, no nutrition tips.
// Inside Egypt: Vodafone Cash. Outside Egypt: PayPal (link pending, space reserved).

export default {
  slug: 'payment',
  lang: 'en',
  altSlug: 'payment',
  hideAuthorCard: true,
  hideCtaBand: true,
  title: 'Payment and subscription | NutriCare',
  description:
    'How to pay for NutriCare follow-up: Vodafone Cash inside Egypt, PayPal from outside Egypt, with the transfer steps and how your account is activated.',
  h1: 'Payment and subscription',
  eyebrow: 'Payment options',
  lead: 'Choose your plan and pay from inside Egypt with Vodafone Cash, or from outside Egypt with PayPal. Your account is activated once I confirm the transfer.',
  readingTime: '2 min',
  published: '2026-12-08',
  updated: '2026-12-08',
  updatedLabel: 'December 2026',

  intro: '',

  body: `<section id="plans">
        <h2>Plans and prices</h2>
        <ul>
          <li>First consultation — EGP 150, one payment.</li>
          <li>Monthly follow-up — EGP 500 every 30 days.</li>
          <li>3-month plan — EGP 1,250 for 90 days, EGP 250 off the monthly rate.</li>
        </ul>
        <p>All prices are in Egyptian pounds.</p>
      </section>

      <section id="egypt">
        <h2>Paying from inside Egypt</h2>
        <p>Payment is by Vodafone Cash to this number:</p>
        <div class="callout">
          <b>01022972812</b>
          <p>Registered to Hala Rashwan. Send the plan amount to that number, then record the transfer in your account.</p>
        </div>
        <ol>
          <li>Create a patient account on the site.</li>
          <li>Choose the plan that suits you.</li>
          <li>Send the amount by Vodafone Cash.</li>
          <li>Enter the transaction number and the wallet you sent from on the billing page.</li>
          <li>I review the transfer and activate the account once it is confirmed.</li>
        </ol>
      </section>

      <section id="abroad">
        <h2>Paying from outside Egypt</h2>
        <p>If you are paying from outside Egypt, payment is by PayPal, in US dollars according to the plan you choose.</p>
        <p>The payment link will be here. Before you send anything, message me on WhatsApp and I will confirm the amount and how to transfer it.</p>
      </section>

      <section id="note">
        <h2>Before you pay</h2>
        <div class="callout warn">
          <b>The first consultation is not follow-up</b>
          <p>The first consultation is an assessment and a plan, with no follow-up period. If you want to continue, you can upgrade it to a monthly plan.</p>
        </div>
      </section>`,

  related: [],
};
