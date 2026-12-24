# Thera.Net website plan

Status: draft for review, 2026-12-24.

## Who the site is for

Two audiences share one homepage, then each gets a page of its own.

| | Solo physio | Clinic owner (2–5 therapists) |
|---|---|---|
| Typical day | Treats everyone, does the admin at night, often visits homes | Treats patients and also runs staff, front desk and money |
| Main worry | "My notes and dues are in my head" | "I can't see what each therapist did, or what I owe them" |
| What wins them | Quick notes, dues and packages tracked, professional bills | One calendar, roles, therapist pay, hospital share |
| Objection | "I'm too small for software" | "My staff won't use it" and "moving our data is painful" |
| Plan | Lite, then Solo | Clinic, then Clinic+ |
| Goal of the page | Sign up without help | Sign up, or ask for setup help on WhatsApp |

**Rule for shared pages:** only promise what both get. Hospital share, therapist pay and staff logins start at the
Clinic plan, so they belong on the clinic page and not in the homepage headline.

## Sitemap

| Page | Address | Job |
|---|---|---|
| Home | `/` | State the promise, then send each visitor to their page |
| For solo physios | `/solo` | Convert to a self-serve sign-up |
| For clinics | `/clinics` | Convert to a sign-up or a setup call |
| Features | `/features` | One page with sections: notes, schedule, packages and payments, offline |
| Hospital-based clinics | `/hospital-physiotherapy` | Revenue share, TDS, settlement; a narrow search page |
| Pricing | `/pricing` | Plans side by side, prices in rupees |
| Your data | `/your-data` | Where data is kept, who can see it, how to export it |
| Resources | `/resources` | Assessment templates, score calculators, registration and privacy guides |
| About, Contact, Privacy, Terms | | Trust and legal |

**Launch set:** Home, Solo, Clinics, Pricing, Your data, Contact, Privacy, Terms. The rest follow.

Top menu: Solo physios · Clinics · Pricing · Sign in · **Start free**

## Homepage copy

**1. Hero**

> # Notes, packages and payments for physios, even when the internet drops
> Thera.Net keeps each patient's assessment, sessions and dues together on your phone, tablet or computer.
>
> [Start free] [See how it works]
>
> Made for physiotherapy practices in India.

Picture: the real Workspace screen on a phone, with sample patients.

**2. Choose your path**

> ## How do you practise?
>
> **On my own.** Finish notes between patients and know who still owes you.
> [Thera.Net for solo physios]
>
> **With a team.** One calendar, one ledger, and each therapist's work and pay in view.
> [Thera.Net for clinics]

**3. The problem**

> ## The treatment is the easy part
> - The assessment is in a file, the package count is in a register, and the payment is in your UPI history.
> - Patients feel better after three sessions and stop coming. Nobody notices for a month.
> - An insurer asks for session dates and you spend an evening putting them together.

**4. What changes**

> ## One record from first visit to last payment
>
> **Notes you can finish in the room.** Tap through pain, movement, strength and special tests. Your last visit is
> there to build on.
>
> **Progress you can show.** Record pain scores, ODI, NDI, SPADI, QuickDASH and more, and see the change since the
> last assessment.
>
> **Packages that count themselves.** See sessions used, sessions left and patients who haven't been in for two weeks.
>
> **Dues you don't have to remember.** Take cash, UPI, card, part payments and advances. The balance stays on the
> patient's record.

**5. Offline**

> ## Keeps working when the network doesn't
> Log visits and write notes in a basement clinic or a patient's home. Everything syncs when you're back online.
>
> *Issuing a numbered bill needs a connection.*

**6. Switching**

> ## Start with today's patients
> 1. Name your practice and add your services.
> 2. Log your first visit.
> 3. Bring in old visits from Excel when you're ready.

**7. Your data**

> ## Your records stay yours
> Each clinic sees only its own patients. Export a full backup whenever you want.
> [How we handle your data]

**8. Proof** (add when real; leave the section out until then)

A named physio, their clinic and city, a photo, and one specific result in their words.

**9. Questions**

- *Does it work on my phone?* Yes. It opens in the browser and can be added to your home screen.
- *Are WhatsApp reminders automatic?* No. Thera.Net writes the message and you send it from your own WhatsApp.
- *Do my patients need an app?* No. Booking and feedback open from a link.
- *Can I leave with my data?* Yes. You can export a backup from Settings.

**10. Last call**

> ## Log your next patient in Thera.Net
> [Start free] [Ask us on WhatsApp]

## Solo page copy

> # Stop writing notes at 10 pm
> Assess, record and collect before the next patient, with nobody at the front desk.
>
> [Start free]

1. **Between patients:** short session notes that start from the last visit.
2. **At their home:** home visits work offline and have their own prices and place on the bill.
3. **Getting paid:** dues, advances and packages per patient, plus a UPI QR for the exact amount.
4. **Looking established:** numbered bills and printed notes with your name, logo and registration number.
5. **Getting booked:** a booking link for your WhatsApp profile and Google listing.

Objection to answer: "I only see a few patients a day." Lite covers 50 visits a month.

## Clinic page copy

> # Know what every therapist did, earned and still needs to finish
> One calendar, one ledger and one set of notes for the whole clinic.
>
> [Start free] [Get help setting up]

1. **Front desk and therapists on one calendar:** online requests, waitlist, no-show history, working hours.
2. **The right access for each person:** front desk can open completed notes but not drafts; therapists edit only their own.
3. **Month-end without the spreadsheet:** pay plans, commission, payslips and a monthly statement per therapist.
4. **Inside a hospital:** your share, their share and TDS worked out on every visit, with the balance to settle.
5. **Patients who are slipping away:** idle packages and one-visit patients, with a message ready to send.
6. **Insurance requests:** session log and insurer packet from the notes you already have.

Objections to answer: staff adoption (show the three screens front desk uses) and moving data (Excel import plus help).

## Pricing page

Limits below come from the app's `src/domain/plans.ts`. **Prices are not decided.**

| | Lite | Solo | Clinic | Clinic+ |
|---|---|---|---|---|
| Logins | 1 | 1 | 5 | 10 |
| Visits a month | 50 | 200 | Unlimited | Unlimited |
| Notes, schedule, packages, payments | Yes | Yes | Yes | Yes |
| Numbered bills, printed notes | – | Yes | Yes | Yes |
| Hospital share, therapist pay | – | – | Yes | Yes |
| Leave, attendance, expenses | – | – | – | Yes |

Rivals advertise about ₹699 to ₹999 a month at entry level (from search summaries; recheck before launch).

## What we must not claim yet

| Claim | Why |
|---|---|
| Home exercise programs | Open to two named clinics only |
| Inpatient or ward rounds | Open to one named clinic only |
| Automatic WhatsApp reminders | Staff send each one |
| AI notes, Hindi or other languages | Not found in the app |
| "DPDP compliant", ABDM or ABHA | No patient consent record, privacy policy or ABDM link found |
| "Only", "first" or "No. 1" | Competitors were not fully checked |
| Time saved, number of clinics, testimonials | No measured data yet |

## Needed in the app before launch

1. A sign-up link. The sign-in page always opens on "Sign in", so "Start free" would land people on the wrong form.
2. A way to pay, or a clear "message us to upgrade" step.
3. A privacy policy and terms.
4. A demo clinic with made-up patients, for screenshots.
5. A check of the plan-limits switch (`tier_enforcement_enabled`). While it is off, every plan has full access.

## Decisions for the owner

1. **Prices** for Solo, Clinic and Clinic+, and whether Lite is free for good.
2. **Trial:** a 30-day full trial is recommended, because Lite hides bills and printing.
3. **Solo physios who work in a hospital on a share** need the Clinic plan today. Keep that, or add the share to Solo?
4. **Web address:** the app's own text mentions `theranet.in`. Is it yours?
5. **Named proof:** which physio or pilot clinic can be quoted?

## How we will know it works

Track each audience separately: visits to the page, "Start free" clicks, clinics created, and first visit logged within
7 days. The last one matters most. Interview 4–5 solo physios and 4–5 clinic owners before the copy is final.
