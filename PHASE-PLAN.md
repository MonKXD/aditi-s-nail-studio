# Virtual Nail Studio: team plan

**You** are part time. **Your friend** is full time. Ownership is shared equally; hours are not.

## Fixed decisions
- Real installed Android and iPhone apps, not a web app. Tablet supported; laptop later.
- The studio has no GST registration. Invoices show no GST.
- Customer record -> try-on -> price -> payment -> record update -> invoice -> work starts -> work completed.
- Data and photos live in the cloud, not on the phone.
- Razorpay is the first payment provider.
- The app launches in English, ready for more languages later.
- Her existing customers are imported in Phase 1.
- The owner has a private master dashboard. Customers and staff never see it.
- All listed integrations are included, spread across Phases 0 to 9.

## Who does what

| Phase | You | Your friend |
|---|---|---|
| 0. Setup | Client agreement, test phones, business accounts | Project, backend, camera test |
| 1. Customers | **Lead.** Fields, screens, cleaning up her customer list, testing with the client | Reviews security; starts Phase 3 |
| 2. Catalogue and bookings | **Lead.** Real prices, shades and swatches | Continues Phase 3 |
| 3. Photo try-on | Photos, consent, and scoring the model | **Lead.** Labels, model and rendering |
| 4. Live try-on | Tests with real hands in the studio | **Lead** |
| 5. Billing | Cash, invoice wording, accountant's approval | **Lead.** Online payments and refunds |
| 5B. Owner dashboard | **Lead.** Agree with the client what she checks daily; check totals by hand | Access rules and calculations |
| Pilot | **Lead.** Sits with the client and logs problems | Fixes problems |
| 6. WhatsApp and Google | **Lead.** Accounts and message wording | Server connections |
| 7. AI assistant | Writes the 50 test questions with the client | **Lead** |
| 8. Launch | Store text, screenshots, client training | **Lead.** Builds and release |
| 9. Extra integrations | **Lead.** Choose the order with the client, open accounts | Builds one at a time |

Whoever trains the model should not be the person who scores it.

## Get these from the client
- [ ] Signed agreement: scope, price, monthly costs, who owns the code, model and data
- [ ] Service and price list, with time per service
- [ ] Her 30 most-used shades, with painted swatches
- [ ] Existing customer list, in any format. Share it privately; never put it in Git or paste it into a chat
- [ ] Languages she, her staff and her customers prefer, and who can check the translations
- [ ] Phone models used in the studio
- [ ] The five things she wants to see first on her dashboard
- [ ] Accounting software her accountant uses (Tally, Zoho Books or other)
- [ ] Refund and cancellation rules
- [ ] PAN, address proof and bank details, entered by her directly in the payment provider's sign-up. She should not send them to you in chat
- [ ] Accountant's confirmation that no GST registration is needed, and approval of the invoice layout

## Accounts, in the client's name where possible
- [ ] Apple Developer (paid yearly) and Google Play Console (one-time fee)
- [ ] Supabase
- [ ] Razorpay
- [ ] WhatsApp Business
- [ ] Google account for Calendar and Business Profile
- [ ] Claude API, with a monthly spending limit

## Check before relying on it
- Razorpay: her account type is approved for UPI, net banking and refunds, and the current fees.
- Stripe: whether an invitation is possible, and whether UPI is supported for Indian businesses.
- Receipt printer: the exact model works with both Android and iPhone, before she buys it.
- SMS: sender and message template registration in India.
- WhatsApp: current India message prices and business verification documents.
- GST: the turnover limit for her state.
