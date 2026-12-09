
Business details 
- web/src/lib/site.ts: the new email, Port Harcourt (city and location card), and all the payment wording kept in one place.

Home page
- web/src/app/(site)/page.tsx: the five steps, the new Payment & HMO section, Port Harcourt in the opening section and locations, the HMO and payment FAQs, and the new eyewear text.
- web/src/app/layout.tsx: the site description used by search engines, now mentioning Port Harcourt and HMO.

Booking
- web/src/app/(site)/book/booking-form.tsx: the HMO / self-pay question, the payment panel, the payment checkbox and the payment note on the "Thank you" screen.
- web/src/app/(site)/book/page.tsx: the payment box in the sidebar, and Port Harcourt in the page description.
- web/src/app/(site)/book/actions.ts: payment and HMO details in the clinic's email, and payment guidance in the client's confirmation email.
- web/src/lib/booking-schema.ts: the checks behind the new fields, plus Port Harcourt as a valid city.

Doctors' page
- web/src/app/clinician-network/page.tsx: the "How payment works" note and the Port Harcourt mention.
- web/src/app/clinician-network/clinician-form.tsx: the "I won't collect payment from patients" declaration.
- web/src/app/clinician-network/actions.ts: a line in the application email confirming the doctor agreed to that declaration.
- web/src/lib/clinician-schema.ts: the check behind that declaration, plus Port Harcourt as a city doctors can cover.

Shared parts
- web/src/components/form-ui.tsx: the rebuilt checkboxes, and the "How to pay / Please don't" panel.
- web/src/components/site-footer.tsx: the new footer layout with three locations, the new email, a payment line and the HMO mention.
