# delegateasy.com

Static site for Delegateasy. GitHub Pages serves it from the `main` branch; `CNAME` holds the custom domain. **Pushing to `main` publishes the site within a couple of minutes.**

Plain HTML, CSS and two small scripts. No build step, no framework, system fonts only. The header and footer are repeated in each page, so a change to the menu or the footer needs editing every page (a find-and-replace works).

## Pages

| URL | File | What it's for |
|---|---|---|
| `/` | `index.html` | Hero with the call-assistant demo, the three automations, the AI call assistant, quick poll, the call, FAQ |
| `/owner-approvals/` | `owner-approvals/index.html` | Owner approval follow-up (topic `approvals`) |
| `/ohio-deadlines/` | `ohio-deadlines/index.html` | Ohio repair and deposit deadlines (topic `deadlines`) |
| `/3-day-notice/` | `3-day-notice/index.html` | 3-day notices (topic `notice`) |
| `/book/` | `book/index.html` | Google Calendar booking page, embedded, plus a note form |
| `/thanks/` | `thanks/index.html` | Thank-you page (`?booked=1` or `?via=form`); not indexed |
| `/about/` | `about/index.html` | Why this niche, how we work, company details, accessibility |
| `/privacy/` | `privacy/index.html` | Privacy Policy |
| `/terms/` | `terms/index.html` | Terms of Use |
| `/cookies/` | `cookies/index.html` | Cookie Policy |
| any missing URL | `404.html` | GitHub Pages serves it for broken links |
| `/robots.txt` | `robots.txt` | Lets search engines crawl everything and points to the sitemap |
| `/sitemap.xml` | `sitemap.xml` | The 14 public pages: 9 English, 5 Russian (not the thanks pages or the 404) |
| `/ru/…` | `ru/` | Russian site, see below |

The AI call assistant has its own section on the home page (`/#call-assistant`), linked from the menu, and its own booking topic (`calls`).

## Russian version

`/ru/` is a separate Russian site for any kind of business, not a translation of the English pages. It shows what we build (AI call assistants, chat bots, automation for a client's own task) and how we work.

| URL | What's there |
|---|---|
| `/ru/` | One long page: an example call, the three services, an example chat, kinds of business it fits, the four steps of our work, a quick poll, the free call, FAQ |
| `/ru/book/` | The same Google Calendar booking page, in Russian (`hl=ru`), and the note form with Russian topics |
| `/ru/thanks/` | Thank-you page; not indexed |
| `/ru/privacy/`, `/ru/terms/`, `/ru/cookies/` | Translations of the legal pages; a line at the top says the English version is the one that counts |

- Copy rules: no country or state, no industry jargon (no "PMS"), no clients, cases, prices or results. The call is with Георгий.
- Every English page links to the Russian site ("Русский" in the header, the menu and the footer): to the matching page where there is one (home, booking, thanks, legal pages), otherwise to `/ru/`. Only the legal pages carry `hreflang` alternates, because only they are the same page in both languages.
- **Don't edit files in `ru/` by hand.** `tools/build_ru.py`, kept outside this repo next to the link-preview template, writes them: the home, booking and thanks pages from `tools/ru_pages.py`, the legal pages translated from the English ones with `tools/ru/legal.json`. After changing an English legal page: `python -I tools\build_ru.py extract` lists texts without a translation, translate them, then `python -I tools\build_ru.py build`.
- `assets/events.js` uses Russian texts and topics on pages with `<html lang="ru">`: topics `chatbot`, `calls`, `automation`, `other`; the poll sends `vote_calls`, `vote_chatbot`, `vote_automation`, `vote_none`, `vote_other`. Other events are the same as in English; the page path tells the languages apart.
- Link previews for the Russian pages are in `assets/og/ru/`.

## Assets

- `assets/site.css`: all styles. Colors and sizes are variables at the top of the file.
- `assets/attribution.js`: keeps the tags from a DM link (`utm_*`, `ref`) for the whole visit and adds them, plus the topic, to every link to `/book/` and to the hidden fields of the form.
- `assets/events.js`: analytics settings and loaders (Umami, GA4), events that need code (card views, poll votes, FAQ opens, form sends, plus a copy of every `data-umami-event` click for GA4), and the note form.
- `assets/og/`: 1200×627 link-preview images. They're rendered from a template outside this repo; replace a PNG with the same size if a page title changes.
- `favicon.svg` (modern browsers) and `favicon.ico` (fallback).

## Settings that live in the code

| What | Where | Now |
|---|---|---|
| Umami website ID | `assets/events.js`, `UMAMI_WEBSITE_ID` | Empty, so Umami is off |
| GA4 Measurement ID | `assets/events.js`, `GA4_ID` | Empty, so GA4 is off |
| Booking calendar | `book/index.html`, iframe `src` and the "open it in a new tab" link | George's Google Calendar booking page |
| Note form | `book/index.html`, form `action` | `mailto:team@delegateasy.com`: opens the visitor's email app with the note filled in |

Find leftovers before publishing anything new:

```sh
grep -rn "REPLACE_ME\|TBD\|\[Last name\]" --include=*.html --include=*.js .
```

## Still to add later

- The team block (names and roles) is off the home page and `/about/` for now. Its styles (`.team`, `.person`, `.avatar`) are still in `site.css` for when it comes back with photos, last names and LinkedIn links.
- Analytics IDs (see the table above).
- Legal review: the Privacy Policy, Terms of Use and Cookie Policy, whether a cookie banner is needed for your audience, and the Ohio Revised Code references (5321.07, 5321.16, 1923.04) on the home cards, `/ohio-deadlines/` and `/3-day-notice/`.
- Check that the copy matches the product: the site says the call assistant introduces itself as an AI assistant, emails a summary, and that reminders go by email (no texts).

Commitments written into the policies that someone has to keep: booking details and emails deleted after 24 months, privacy requests answered within 30 days, notes answered within one business day.

## Booking: Google Calendar

`/book/` embeds the Google Calendar appointment page (the link with `?gv=true` is Google's embed mode). In the Google Calendar booking settings, it's worth adding booking-form questions for **Company** and **What would you like to talk about?** (Owner approvals / Ohio deadlines / 3-day notices / AI call assistant / Something else), because the site can't prefill Google's form.

What Google Calendar can't do here: the site doesn't learn when a booking is made, so `booking_completed` isn't sent, and DM tags don't reach the booking. Bookings are tracked as visits to `/book/` and `cta_book_click`. If you later switch to Cal.com, `events.js` already has the embed code: replace the iframe with `<div class="cal-embed" id="cal-embed" data-cal-link="user/intro-15" data-cal-namespace="intro-15"></div>` and booking completions start counting again.

## Note form

The form on `/book/` has `action="mailto:team@delegateasy.com"`: `events.js` opens the visitor's email app with the note, their name, email, company and topic filled in, and shows a line with the address in case nothing opened. To collect notes without email (for example with n8n), set the form `action` to the webhook URL and remove `enctype="text/plain"`. The script then sends `form_submit` and posts the fields `name`, `email`, `company`, `topic`, `message`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `ref`, `page` and `website`. `website` is a honeypot: drop the submission if it isn't empty. Answer with a 303 redirect to `https://delegateasy.com/thanks/?via=form`.

## Analytics events

The same events go to Umami and GA4 once their IDs are set. Locally nothing is sent.

| Event | Sent when | Properties |
|---|---|---|
| `offer_approvals_view`, `offer_deadlines_view`, `offer_notice_view` | A home card is at least half on screen for 1 second, once per load | `position` (1–3; the card order is shuffled on every load) |
| `offer_approvals_click`, `offer_deadlines_click`, `offer_notice_click` | Click to an automation page | `location`: `home_card` / `nav` / `cross_link` / `footer`; `position` for cards |
| `offer_approvals_book`, `offer_deadlines_book`, `offer_notice_book` | "Talk to us about this" on a card, or a booking button on an automation page | `location`: `home_card` / `offer_hero` / `offer_page`; `position` for cards |
| `vote_approvals`, `vote_deadlines`, `vote_notice`, `vote_calls`, `vote_none`, `vote_other` | An answer in the home poll. The visitor can switch answers; each answer counts once per load | none |
| `cta_book_click` | Any other booking button | `location`: `header` / `hero` / `call_assistant` / `pulse` / `call_block` / `final` / `about` / `404` / `book_fallback`; `topic` when known |
| `forward_click` | "Forward this page" on an automation page | `offer` |
| `faq_open` | A FAQ question opened | `q`: `access` / `price` / `calls` / `legal` / `data` |
| `email_click` | An email link | `location` |
| `form_submit` | The note form sent (opens the email app, for now) | `topic` |
| `booking_completed` | Only with a Cal.com embed (see Booking) | `topic`, `utm_campaign`, `utm_content`, `source` |

Funnel to set up: any page → `/book/`. Compare topics only on visits that started on the home page: a DM that links straight to an automation page has already picked the topic.

## Google Analytics 4

`assets/events.js` loads GA4 only when all of these hold, as the Privacy and Cookie policies say: the page is on delegateasy.com and `GA4_ID` is filled in; the browser sends neither Do Not Track nor Global Privacy Control; the device isn't set to a European time zone. Consent mode denies ad storage everywhere and analytics cookies for visitors Google places in the EU, EEA, UK or Switzerland. Google never receives the `ref` code, and `/thanks/` sends no query string.

Setup in GA4: create a web data stream for `https://delegateasy.com` and put its Measurement ID into `GA4_ID`; keep Google signals off; set event data retention to 14 months (the Privacy Policy says so); turn off "Form interactions" in Enhanced measurement (the site sends its own `form_submit`); add event-scoped custom dimensions `location`, `position`, `topic`, `offer`, `q`, `source`.

## Umami

Add the website in Umami Cloud for `delegateasy.com` and put its ID into `UMAMI_WEBSITE_ID`. The script only counts on the live domain, and `/thanks/` doesn't record its query string.

## Links for LinkedIn messages

```
https://delegateasy.com/?utm_source=linkedin&utm_medium=dm&utm_campaign=ohio-pm-w1&utm_content=v1-generic
```

- Lowercase, words joined with hyphens. `utm_campaign` is the outreach wave, `utm_content` is the message variant.
- Optional `ref=k7q2`: a random code per recipient, decoded only in your own sheet. Never a name, email or company.
- To point at one topic, use its page: `https://delegateasy.com/ohio-deadlines/?utm_source=linkedin&...`, or the call assistant: `https://delegateasy.com/?utm_source=linkedin&...#call-assistant`.

## Search engines

- Every page has its own title, description, canonical URL and link-preview image. `/thanks/` and `404.html` are `noindex` and stay out of `sitemap.xml`.
- Structured data (JSON-LD in `<head>`): `Organization` on the home page, `BreadcrumbList` on the subpages, matching the visible breadcrumbs. It's `Organization` and not `LocalBusiness` because there's no office that clients visit.

## Design notes

- Tokens at the top of `site.css`: background `--bg` #fbfbf9, ink `--ink` #1d1d1f, accent `--accent` #e8542b (dots, round arrows; not for small text), cards with a 28 px radius.
- Headlines come in two tones: `<span class="soft">` makes the second half grey. `--soft-ink` only passes contrast for large text, so use it only in `h1`/`h2`.
- Small grey text uses `--muted` (#6e6e73), which passes contrast on all three backgrounds.
- Content is visible without JavaScript; the only motion is the small "listening" wave in the hero, and it stops for visitors who prefer reduced motion.

## Local preview

From the repo root: `python -m http.server 8080`, then open http://localhost:8080/. The local server doesn't serve `404.html` for missing pages; open `/404.html` directly.

## Rules

- A push to `main` is a publish. For bigger changes, work in a branch and merge when it's checked.
- GitHub Pages runs Jekyll here, so Markdown files you add to this repo get published as pages on delegateasy.com. Keep internal notes somewhere else.
- No testimonials, case studies, client logos, result numbers or product screenshots until they are real.
- Every image needs alt text that says what's in it.
- A new page also needs: a title and description, OG tags and an image, breadcrumbs plus the `BreadcrumbList` block in `<head>`, a line in `sitemap.xml`, and a "Русский" link (add the page to `EN_PAGES` in `tools/build_ru.py`).
