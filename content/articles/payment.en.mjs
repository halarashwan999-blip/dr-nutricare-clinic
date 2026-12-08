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
        <div class="pay-plans">
          <div class="pay-card">
            <p class="pay-plan-name">First consultation</p>
            <p class="pay-plan-price">EGP 150 <span>inside Egypt</span></p>
            <p class="pay-plan-price">$15 <span>from outside Egypt</span></p>
          </div>
          <div class="pay-card">
            <p class="pay-plan-name">Monthly follow-up</p>
            <p class="pay-plan-price">EGP 500 <span>every 30 days inside Egypt</span></p>
            <p class="pay-plan-price">$29 <span>from outside Egypt</span></p>
          </div>
          <div class="pay-card">
            <p class="pay-plan-name">3-month plan</p>
            <p class="pay-plan-price">EGP 1,250 <span>90 days inside Egypt</span></p>
            <p class="pay-plan-price">$75 <span>from outside Egypt</span></p>
          </div>
        </div>
      </section>

      <section id="egypt">
        <h2>Paying from inside Egypt</h2>
        <div class="pay-block">
          <h3>Vodafone Cash</h3>
          <p class="pay-number" dir="ltr">01022972812</p>
          <p>Registered to Hala Rashwan. Send the plan amount to that number, then record the transfer in your account.</p>
          <ol>
            <li>Create a patient account on the site.</li>
            <li>Choose the plan that suits you.</li>
            <li>Send the amount by Vodafone Cash.</li>
            <li>Enter the transaction number and the wallet you sent from on the billing page.</li>
            <li>I review the transfer and activate the account once it is confirmed.</li>
          </ol>
        </div>
      </section>

      <section id="abroad">
        <h2>Paying from outside Egypt</h2>
        <div class="pay-block">
          <h3>PayPal</h3>
          <p>Payment is in US dollars to this PayPal account:</p>
          <p class="pay-email" dir="ltr">hassanienhala070@gmail.com</p>
          <a class="btn btn-primary pay-paypal" href="https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&amp;business=hassanienhala070%40gmail.com&amp;currency_code=USD" target="_blank" rel="noreferrer">Pay with PayPal</a>
          <ol>
            <li>Open PayPal.</li>
            <li>Choose Send.</li>
            <li>Enter the email above and the amount in dollars: 15 for the first consultation, 29 for the monthly plan, 75 for the 3-month plan.</li>
          </ol>
          <p dir="ltr">Before you send anything, message me on WhatsApp and I will confirm the amount and how to transfer it.</p>
        </div>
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
