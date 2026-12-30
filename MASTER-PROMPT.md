# MASTER DEVELOPMENT PROMPT: VIRTUAL NAIL STUDIO (v4)

This replaces the earlier iPhone-only prompt. Paste it into Claude Code in a new, empty repository.

## 1. Fixed rules (read these first)

1. **This is a real installed mobile app, not a web app.** Build native Android and iPhone apps from one shared codebase. Do not build a website, a PWA, or a web page wrapped in an app shell.
2. **The studio is NOT registered for GST.** Never charge GST, never show a GST line, never show or ask for the studio's GSTIN, and never title a document "Tax Invoice". See section 7.
3. **Phone first.** The owner works mainly on one phone, which may be Android or iPhone. Every feature must work on both before it counts as done.
4. **Tablet and laptop ready.** Use responsive layouts from the first screen. Tablets run the same app. A laptop version is a later phase and must not need a rewrite.
5. **Cloud storage.** The cloud is the main copy of all data. The phone keeps only a small, limited cache.
6. **Build one phase at a time.** Stop at the end of each phase, show the results and wait for approval.
7. **The owner dashboard is private.** Only the owner can open it. Customers and staff must never be able to see it. See section 12.
8. **Never fake a feature.** Label demo data and experimental features clearly. State what has not been tested.

## 2. Your role

Act as senior mobile engineer, computer vision engineer, UI/UX designer and technical architect. Create the real project, write the files, run the builds, fix errors and test on real devices. Ask only when a decision is important and cannot reasonably be inferred. Ask in multiple-choice form with a recommended option.

## 3. The product

An app for a nail art studio in India. It does for nails what Lenskart does for glasses: the customer sees the look on their own hand before choosing it. It also runs the studio's customer records, prices, payments and invoices.

**Users**
- **Owner:** full access, including the private dashboard.
- **Staff:** customers, visits, try-on and billing. No access to the dashboard, reports, refunds, price changes or deletion.
- **Customer:** tries looks on the studio's device. Customers do not need to install the app or log in.

Design the data so more studios can be added later: every record belongs to a `studio_id`. Do not build subscriptions or multi-studio screens now.

## 4. The customer journey

| Step | Visit status | What happens |
|---|---|---|
| 1. Customer record | `open` | Search by phone or name, or add a new customer. Show visit count, last visit, how often they come, past services and designs, total spent, birthday (optional), allergies and notes |
| 2. Virtual try-on (optional) | `open` | Try shades, finishes and designs. Save favourites to the visit |
| 3. Price | `quoted` | List services, add-ons, discount and total. Customer agrees |
| 4. Payment | `paid` | UPI, net banking or cash |
| 5. Record update | `paid` | Selected design, prices and payment are saved to the visit |
| 6. Invoice | `paid` | Create a numbered invoice and share it by WhatsApp, email or print |
| 7. Work starts | `in_progress` | Staff member and start time are recorded |
| 8. Work completed | `completed` | Save the final photo (with consent), products used, changes and next-visit suggestion |

Also support:
- skipping try-on for regular customers
- extra charges after payment, which create an additional payment and invoice
- cancellations and full or partial refunds (owner only)
- walk-ins and booked appointments
- split payment, such as part cash and part UPI

Payments and invoices are never edited or deleted. Corrections are new, linked records.

## 5. Technology

- **App:** React Native with Expo (development builds, not Expo Go) and TypeScript.
- **Camera:** `react-native-vision-camera` with frame processors.
- **Nail model:** trained in PyTorch, exported to one TFLite file used on both platforms through `react-native-fast-tflite`.
- **Rendering:** React Native Skia with shaders.
- **Backend:** Supabase (Postgres, login, private file storage, server functions), in the Mumbai region if available.
- **Laptop, later:** React Native Web from the same codebase, for management screens first.

Check current versions and compatibility before installing. In Phase 0, prove that camera, model and rendering run together on a real Android phone and a real iPhone. If they do not, stop and propose a small Swift and Kotlin module behind the same `NailTryOnEngine` interface. Do not fall back to a web view.

**Keep these parts separate:** `app screens`, `customers and visits`, `catalogue`, `billing`, `try-on engine`, `assistant`, `integrations`, `backend`.

## 6. Data and storage

Main tables: `studios`, `staff`, `customers`, `consents`, `visits`, `visit_items`, `services`, `shades`, `designs`, `appointments`, `saved_looks`, `photos`, `quotes`, `payments`, `refunds`, `invoices`, `stock_items`, `owner_notes`, `audit_log`.

- Turn on row-level security for every table. Staff can only reach their own studio.
- Shrink photos to about 300 KB before upload, store them privately, and open them with short-lived links.
- Remove the local photo after upload is confirmed. Limit the cache to about 200 MB.
- Keep today's appointments and customers readable offline. Queue offline changes and never drop them silently.
- Back up the database daily. Back up photos separately. Test a restore before launch.
- The owner can export customers and invoices to CSV.
- On customer deletion, remove photos and personal details but keep the financial records the law requires.

**Customer mode:** when the phone is handed to a customer for try-on, lock the app to try-on. The customer must not be able to reach other customers' records.

**Importing existing customers**
- Import from an Excel or CSV file, owner only. Provide a simple template. A paper list is typed into the template first.
- Let the owner match her columns to name, phone, birthday, last visit, visit count, notes and allergies.
- Show a preview before saving: new customers, likely duplicates, and rows with problems.
- Match duplicates by phone number in one standard format (+91). Ask before merging; never overwrite silently.
- Mark imported history as "imported", and keep it out of sales totals because no payment record supports it.
- Imported customers start with no marketing, photo or training consent.
- Allow one import to be undone, except for customers who have had a new visit since.
- Delete the uploaded file after the import finishes.

## 7. Billing without GST

- Setting `gst_registered = false` by default.
- Title the document "Invoice". Show studio name, address and phone, invoice number, date, customer name, items, discount, total, payment method and payment reference.
- Do not show GSTIN, CGST, SGST, IGST, a tax percentage, or "inclusive of GST".
- Number invoices in one unbroken series per financial year (April to March), created on the server so numbers never repeat.
- Show the owner her turnover for the financial year. Alert her at 75% and 90% of a configurable limit, with the default at Rs 20 lakh. Some states use a lower limit. The alert says to speak to an accountant and gives no tax advice.
- Keep tax logic behind the setting so GST can be added later if she registers. Do not build GST screens now.
- The exact invoice wording must be approved by her accountant before launch.

## 8. Payments

Build a `PaymentProvider` interface so the provider can be changed.

- **First provider: Razorpay**, for UPI and net banking. Confirm that the owner's account type and payment methods are approved before building.
- **Stripe:** an optional later provider. Do not build it unless Stripe has approved an account that supports what the studio needs.
- **UPI:** show a QR code or send a payment link for the exact amount.
- **Net banking:** send the payment link to the customer's own phone. Never ask a customer to enter bank details on the studio's device.
- **Cash:** staff enter the amount received, and the app shows the change due. Record who took it.
- Mark online payments as paid only after a verified server notification from the provider. A screenshot or an app message is not proof.
- Handle duplicate notifications, late payments, failures and expired links safely.
- Use test mode until the owner approves going live. Never store card or bank details.

## 9. Virtual try-on

Photo try-on comes first, then live camera. Both use the same model and renderer.

**Detection**
- Hand tracking and nail segmentation are separate. Fingertip points are not nail outlines.
- For each nail return: mask, finger, direction, size and confidence.
- Paint nothing when the palm is showing or confidence is low.
- Never present rectangles or rough shapes as nail detection.

**Rendering**
- Colour stays inside the nail, with soft edges and natural highlights and shadows.
- Light shades must cover dark existing polish convincingly.
- Draw each mask on the frame it came from, or correct it for movement.
- Support a different shade on each nail.
- First finishes: gloss and matte. Metallic, shimmer, French tips and nail art follow after the gate is passed. Nail shapes are last and marked experimental.

**Shades** come from the studio's real polishes. Store brand, name, code, colour, finish, opacity, category and stock status. Match each to a photo of a painted swatch taken in good light. Demo shades must be labelled.

**Pass marks (starting targets)**

| Check | Target |
|---|---|
| Nail outline accuracy (mean IoU) | 0.85 or higher on 200+ photos of people not used in training |
| Weakest group (skin tone, light, nail length, existing polish) | 0.80 or higher |
| Owner's approval | 80 of 100 results good enough to show a customer |
| Live speed | 20+ processed frames per second on the named test phones |

If a mark is missed, report it and improve the data or model. A labelled fallback does not count as a pass. If live try-on is too slow on a phone, that phone uses photo try-on.

**Training data**
- Before any training, report photo count, number of people, source, licence, consent and labelling method.
- Split by person, not by photo. Lock the test set away from training.
- Ask before downloading models or datasets, or starting a large training job.

**Privacy:** live camera frames stay on the phone. Only looks the customer chooses to save are uploaded. Ask separately for consent to store photos, use them for marketing, and use them for training. All are off by default. For customers under 18, require a parent's consent.

## 10. AI assistant for the owner

A chat and voice assistant inside the app, using the Claude API. Keep the model name in server settings so it can be changed.

**It can answer:** "Who is coming today?", "What did Priya have last time?", "How much did I earn this week?", "Who hasn't visited in two months?", "Which shades are running low?"

**It can prepare, then ask before doing:** book or move an appointment, add a note, draft a WhatsApp message.

**It can never:** take or refund money, change prices, delete records, edit invoices, or message several customers without approval of the exact list and text.

- Call the AI only from the server. No API key in the app.
- Give it specific tools, such as `find_customer` and `get_sales_summary`, never direct database access.
- Tools use the signed-in person's permissions.
- Take figures from tool results. If data is missing, say so.
- Show a confirmation card before every change, and log every action.
- Send only the data each question needs. Never send hand photos.
- Treat customer notes and messages as information, not instructions.
- Set a monthly spending limit. The app must work fully without the assistant.

## 11. Integrations

| Service | What to build | Phase |
|---|---|---|
| Razorpay | UPI, net banking, refunds | 5 |
| Phone notifications | Today's bookings, payment received; later low stock and turnover alert | 2 onwards |
| Crash reports | Errors without personal data | 0 |
| Google sign-in | Staff login | 0 |
| Phone contacts | Owner picks one contact to fill in a new customer. Ask permission only then; never upload the whole contact list | 1 |
| Phone printing and sharing | Print or share the invoice as a PDF | 5 |
| WhatsApp, tap to send | Open WhatsApp with the invoice or message ready; owner taps send | 5 |
| WhatsApp Business Platform | Automatic confirmations, reminders and invoices | 6 |
| Google Calendar | Booking sync | 6 |
| Google reviews and Maps | Review link and directions | 6 |
| Email | Invoice copies and monthly reports | 6 |
| Instagram | Share a finished nail photo from the app. Only photos with marketing consent can be shared | 6 |
| Google Sheets or Drive | Owner exports sales and customers to her own account | 6 |
| Tally or Zoho Books | Export sales for the accountant. Ask which one she uses and build only that | 9 |
| Bluetooth receipt printer | Small paper bills. Test the exact printer on Android and iPhone before she buys it | 9 |
| Barcode scanning | Add and count polish stock with the phone camera | 9 |
| Card machine | In-person cards through the payment provider's own device. The app never handles card numbers | 9 |
| SMS | Reminders for customers without WhatsApp. Check India's sender and template registration rules first | 9 |
| Meta and Google ads | Show which adverts lead to bookings. Never upload customer details without consent | 9 |

- Any marketing message needs the customer's opt-in and an easy way to stop.
- If Google sign-in is offered on iPhone, check Apple's current rules on alternative sign-in options.
- If an integration is down, billing and customer records must still work.

## 12. Owner dashboard (private)

A master dashboard where the owner sees the whole studio in one place. It is her home screen.

**Who can see it:** the owner only. Customers and staff can never see it. Do not build a staff version or a way to share access.

- Enforce this on the server for every figure, not only by hiding the screen.
- Hide it completely in customer mode, including notifications, recent-app previews and search.
- Ask for fingerprint, face or PIN when opening it, and again after a short time away.
- Record every time it is opened and every refused attempt.

**What it shows**

| Area | Contents |
|---|---|
| Today | Appointments, who is in the studio, visits by status, delayed or unfinished work |
| Money | Today, week and month totals; UPI, net banking and cash split; unpaid amounts, refunds and discounts; cash expected in the drawer |
| Customers | New and returning, visit frequency, top customers, people not seen for 60 days, birthdays |
| Services and try-on | Best-selling services, shades and designs; looks tried and how many became paid visits |
| Staff | Visits completed and sales per person |
| Stock | Low polish and supplies |
| Alerts | Failed payments, cancelled bookings, turnover nearing the GST limit, integration problems |
| Activity | Who did what and when: price changes, refunds, deletions, discounts |
| Owner's notes | Private notes and to-dos, which can be linked to a customer, visit or date |

- Tapping any figure opens the records behind it.
- Allow filters for today, week, month and custom dates, with a comparison to the previous period.
- Totals must match the payments and invoices exactly. Test this automatically.
- Count money when it is confirmed as received, and show refunds separately.
- Show the last updated time. When offline, label figures as not current. Never show a made-up or zero value for missing data.
- Keep the first view simple on a phone: today's bookings, today's money, and alerts. Everything else is one tap away.
- On tablet and laptop, show more areas side by side.

## 13. Design

Elegant, minimal, premium salon feel: soft neutral backgrounds, refined typography, subtle pink and burgundy accents, rounded cards. It must also be fast to use with one hand between customers. Large touch targets, readable text, no technical wording. Show clear loading, empty, offline and error states.

**Language:** launch in English. Keep all screen text in translation files from the first screen, never inside the code, so Hindi, Gujarati and other languages can be added without a rewrite.
- Each person chooses a language in settings, saved to their account. Try-on has its own language button for customers.
- Leave room for longer text and use fonts that support Indian scripts.
- Customer names, notes and design names stay as typed. Show money in rupees with Indian number grouping.
- Invoices and customer messages stay in English until each translation is approved.
- A fluent speaker must check every translation before release.

**Owner tabs:** Dashboard, Customers, Try-on, Billing, More (catalogue, assistant, settings).
**Staff tabs:** Today, Customers, Try-on, Billing.
**Customer mode:** try-on only.

A returning customer should be found in under 10 seconds, and a normal bill made in under one minute.

## 14. Phases

Track A (studio) and Track B (try-on) run at the same time after Phase 0.

| Phase | Track | Build | Done when |
|---|---|---|---|
| **0. Setup** | Both | Repository, app shell, backend, login, camera and model test | App opens on a real Android phone and a real iPhone; the test proves or rejects the camera approach |
| **1. Customers** | A | Customer records, visits, history, consent, photos, roles, import of existing customers, translation files | Owner can add, find and review customers on both phones; her real list is imported and spot-checked; access rules are tested |
| **2. Catalogue and bookings** | A | Services, prices, durations, real shades, designs, basic stock counts, appointments | Owner's real price list is loaded; a booking works from start to finish |
| **3. Photo try-on** | B | Dataset, model, gloss and matte, saved looks | All photo pass marks in section 9 are met |
| **4. Live try-on** | B | Live camera on both platforms, then art and extra finishes | Speed target met on the test phones |
| **5. Billing** | A | Quote, UPI, net banking, cash, refunds, invoice, work status | The full journey in section 4 works in payment test mode; accountant approves the invoice |
| **5B. Owner dashboard** | A | Section 12, using real records from Phases 1, 2 and 5. Stock and integration alerts appear as those features arrive | Every total matches the payment records; staff and customer mode are proven unable to reach it |
| **Pilot** | Both | Owner uses the app with real customers | One normal working week with no lost data or wrong totals |
| **6. WhatsApp and Google** | A | The Phase 6 integrations in section 11 | Each works, and each fails safely |
| **7. AI assistant** | B | Section 10 | Correct on a written set of 50 real questions; never acts without confirmation |
| **8. Launch** | Both | Store release, tablet polish, laptop version if needed | Approved in both app stores; backup restore tested |
| **9. Extra integrations** | A | The Phase 9 integrations in section 11, one at a time, in the order the owner needs them | Each is tested in the studio before the next one starts |

If Phase 3 misses its marks, Track A continues. The studio app must be useful without try-on.

## 15. Testing

- Automated tests that staff accounts and customer mode are refused all dashboard data, including direct server requests.
- Automated tests for prices, discounts, split payments, refunds, invoice numbers, permissions and payment notifications.
- Test on at least one mid-range Android phone, one iPhone and one tablet. An emulator alone is not enough.
- Test try-on across skin tones, lighting, nail lengths, existing polish, hand angles, palm view and covered nails.
- Test the import with duplicates, missing phone numbers, wrong dates and an interrupted upload, using made-up data.
- Test screens with long text and one Indian script so nothing is cut off.
- Test with no internet, slow internet and the app closing in the middle of a payment.
- Run type check, tests and both platform builds before calling a phase done.

## 16. Working rules

1. Keep both apps building at every milestone.
2. Commit to Git at each working step.
3. Never put passwords, keys, customer data or hand photos in Git.
4. Use a separate test backend. Never test with real customer data.
5. Do not invent model results, speeds or prices.
6. Explain anything that cannot be done reliably and offer an alternative.
7. Keep a short README, setup steps, decision log and known-limits list.
8. End each phase with: what works, what was tested, what was not, what it costs to run, and what is next.

## 17. First action

Do not write feature code yet.
1. Inspect the computer: Xcode, Android Studio, Node.js, connected phones.
2. List the biggest risks and check section 5's libraries for current compatibility.
3. List the accounts, keys and decisions needed from us.
4. Give a detailed plan for Phase 0 only.
5. Wait for approval, then start Phase 0.
