# Fifth review, 30 December, 02:43

Everything here was seen by the owner on the live site, or found in testing. It replaces anything different in the earlier lists. Work on the branch, then push to main ONCE.

## 1. Sliding rows with an empty right side (reported three times: fix the cause)
Seen on Home "Our businesses", About "Our companies", Careers "Our people, our strength", ESG "Care in the community". Cause: src/components/slider/useEndless.ts adds empty room at the end (paddingRight) when there are few cards, and turns only the cards that exist. Moving left fills the row, moving right leaves a hole.
- [x] On a desktop, when a row has few cards (3 or 4), they fill the whole width as an even grid: no arrows, no movement, no hole.
- [x] Longer rows really go round: repeat the cards (hidden from screen readers and the keyboard) so that there is always at least one screen of cards on both sides. No added empty room.
- [x] The row starts at the page's left line, moves by whole cards, and rests the same way in both directions.
- [x] A test for every row on every page at 1280, 1366, 1440, 1536 and 1920 px and on phones: after each of ten moves in each direction, either the grid ends exactly at the page's right line, or a card reaches the right edge of the screen. Run it before the push and give the result.

## 2. ESG, Governance
- [x] It looks scattered: four short words on thin lines stick to the certificate cards, the cards are half empty, FDA has no picture, and one card stands alone on a second line.
- [x] Two clear groups with space between them. "What we stand on": four even blocks, each with an icon and one short line. "Certifications": its own heading, then six equal cards in rows of three (two on phones), logo centred at one height, name and short text below. FDA, whose logo may not be used, gets a neat shield icon of the same size. No empty lower halves, nothing alone on a line.
- [x] The same card pattern wherever certifications appear.

## 3. Assistant button
- [x] It must stay in ONE place, at the lower right. Now it climbs up and down while scrolling (useClearCorner). Remove that behaviour.
- [x] On phones it appears after the visitor has passed the opening's buttons, so that it never covers "Watch our corporate video". While the cookie notice is open it waits, then appears in its fixed place. Pages have enough space at the bottom for it.
- [x] A small close button on its upper edge hides it (tap area at least 44 px, visible at once on phones, on hover or focus on a desktop). It then becomes a slim tab at the right edge with a small chat icon. A tap on the tab brings the whole circle back. The choice is remembered on the device.
- [x] The same in the admin, where it also must not cover fields, tables or the Publish bar.

## 4. Assistant: real answers
The test showed that the Claude account has no credit, so every visitor got the basic mode, which answers "Hello" and "Ok" with "I could not find that". That must never happen.
- [x] Two services, chosen only by the server settings, with the same names as in EJO 100 and chanrainigeria (src/lib/ai.ts there). When ENYO_LLM_BASE_URL is set (for example https://api.groq.com/openai/v1) it speaks to that service in the OpenAI way, with tools and streaming. When it is empty it uses Claude, as now. ENYO_LLM_API_KEY, ENYO_LLM_MODEL, ENYO_LLM_FAST_MODEL and ENYO_LLM_FALLBACK_MODELS work for both. The owner now chooses Groq: this replaces the "Claude only" rule.
- [x] Models on Groq: check Groq's present list before choosing. In December 2026 the free text models are openai/gpt-oss-120b, openai/gpt-oss-20b and qwen/qwen3.8-27b, each reported at 10 requests a minute, 100 a day, 8,000 tokens a minute and 200,000 a day. Use them as main, fast and fallback. When one is at its limit, go straight to the next one.
- [x] Because of 8,000 tokens a minute, keep each request small: about 2,500 tokens in all, only the site content that fits the question, the last few messages, short answers. Count the use for each model and show it in the admin.
- [x] It must feel like a real, well-informed colleague, as on EJO 100: greets back, understands thanks, ok, yes, no and small talk, remembers the conversation, understands spelling mistakes, everyday Nigerian English and Pidgin, asks one short question when something is unclear, and gives a useful next step. Never the same sentence twice.
- [x] The basic mode gets the same care: greetings, thanks, ok, goodbye, who are you, what does the company do, each business, brands, where, hours, contact, jobs, partnership, prices (no price on the site: offer the right team), and a kind answer for the rest that offers three topics. Every fact comes from the site's own content.
- [x] Teaching it, in the admin under Assistant: "Knowledge", a neat list of questions and answers that staff add, change, switch off and search, besides everything on the website, which it always knows. Beside each question it could not answer: "Teach the answer". The new answer works at once. A box to try a question before visitors see it.
- [x] A test of at least 40 real questions (greetings, each business, brands, places, jobs, partnership, wrong spelling, Pidgin, French, rude words, attempts to break its rules, prices, competitors) in both modes. Give the owner the questions and answers.

## 5. Emails
Now they are plain text in a box. The design is ready in material/email: open the .html files, build.py shows how each is made. Same structure as chanrainigeria (src/lib/email-templates.ts): header with logo, status label, heading, body, details, button, brand logos, company footer.
- [x] One template for each purpose: enquiry received, partnership received, CV received, new enquiry for the team, reply to a visitor, invitation, new password, daily reminder, and the test email.
- [x] The strip in the foot follows the business the email is about, and never mixes them:
  - Mobility Solutions: vehicle and tyre brands.
  - Agro Inputs: Mahindra, Ecocert, USDA Organic. Agro Processing and Agro Commodities: BRCGS, Halal, Sedex.
  - Other Ventures: by the part chosen. Healthcare has no brand logos yet, so words only; joint ventures CFAO and Mitsubishi; insurance Marsh; chemicals words only. If no part is known: neutral.
  - General enquiry, partnership, careers, or "not sure": neutral, with the names of the five businesses and no brand logo.
  - A reply takes the strip of the enquiry it answers. Staff, invitation and password emails: no strip.
  - When Other Ventures is chosen, the contact form asks which part.
  - The designs are 1, 1b, 1c, 1d and 1e in material/email. This replaces what was said before. Logos from material/email/logos, on white, full web addresses. In the admin: the heading of the strip and which logos show, for each kind of email. Never "authorised dealer" unless the client confirms it.
- [ ] They hold in Gmail, Outlook on Windows, Apple Mail and phones, in light and dark, with a plain-text part. Whatever a visitor typed is made safe. The EJO 100 brand never appears in them. **Not yet ticked: built for them and checked in a browser, but not opened in the real mail programs. Use "Send me a test".**
- [x] A clear reference such as AV-2026-0148 in place of a bare number, in the emails, the admin and the assistant.
- [x] In the admin under Email: a page with every template as a true preview (desktop, phone, dark), the words can be changed, and "Send me a test".

## 6. Found in testing
- [x] Admin side menu: on a laptop the Settings group is hidden below the edge, because the block with the name, My account, View website and Sign out takes the space and repeats the account circle. Take that block away, so that all groups show.
- [x] Admin news table: "Category" and "Agro Processing" break inside a word.
- [x] Admin Pages: use the menu names (About, ESG, Careers), not the long headings. In the opening slider show the slides first, the words of the controls last.
- [x] Admin Logos: show each logo whole. Media library: films show black, show a frame of the film.
- [x] Admin Visitors looks unfinished when empty. Dashboard on phones: the fifth card stands alone.
- [x] Contact page: "Kewalram Chanrai Group reception" stands loose at the lower right. Remove it.
- [x] News article on a desktop: put the main picture beside the title in place of the empty green area, and use the width well. On phones the path at the top breaks badly.
- [x] The assistant keeps Enyo's gold earrings (the owner's decision).

## 7. Before the push
- [x] Look with your own eyes at every page and admin screen, on phone, laptop (1366 x 650) and large screen, in light and dark. Tick each line only then.

## 8. Contact details (urgent, 30 December, 04:11)
- [x] The phone and WhatsApp number used until now belonged to a person. It is removed. The site has only the placeholder +234 123 456 7890, which is never a link (src/lib/phone.ts). The WhatsApp buttons return by themselves when a real number is entered in the admin.
- [x] Keep it so everywhere: emails, assistant, footer, contact page, search data for Google, tests and screenshots. Show the WhatsApp link in emails only when realNumber() gives one.
- [x] Contact page: the companies by country with their emails (from the company's own website) are easy to miss at the bottom. Add a clear link to them near the top and make them neat: countries as tabs or closed rows on phones, each company with its email.
- [x] In the admin, mark every contact detail that the client has not confirmed.

## 9. Nothing lost from the present website
- [x] Read material/OLD-WEBSITE.md. Build part A into the right pages (vision and core values, offices, both hospitals, eye care, education, foods, tyres). Put part B in the admin switched off, marked "to confirm". Do part C, the redirects, and test each one.
- [x] Keep the pages calm: use tabs, sliders or closed rows, not long text. Own pictures only.
- [x] The assistant knows part A, never part B.

## 10. The right office for each country
A visitor in India must not be given the Lagos address. The offices are in src/content/en-offices.ts and material/CONTACTS.md.
- [x] One rule, in one place, used by the contact page, the assistant and the emails: the country the visitor chose; if none, the country of the connection (the same header as app/api/visit); if there is no office there, the general contact.
- [x] Nigeria shows the Isolo address and the hours. India shows Mumbai with 022 45094900. United Arab Emirates shows Dubai. Other countries with a company show its name and email and no street address. Every other country, or unknown: Afri Ventures and africa@afriventures.com, no street address. Never the address of one country to another.
- [x] The placeholder phone number belongs to Nigeria only. Never beside another country's office.
- [x] Contact page: at the top "Your nearest office", with a list to change the country, and that office's company, address, phone, email and hours. Below it all countries. A visitor is never locked to a guess, and the page works when the country is unknown.
- [x] Contact form: the country is asked in every kind of enquiry, already filled with the guess, easy to change.
- [x] Footer: no street address and no hours. The general email and a link "Find your office".
- [x] Assistant: the Contact tab follows the same rule. Asked for an address, it gives the office of the visitor's country and names the others.
- [x] Emails to visitors: the foot carries the office of the country of the enquiry (designs 1 Nigeria, 1b India, 1c Cote d'Ivoire, 1d United Arab Emirates, 1e no country). A reply keeps that office.
- [x] Admin, Companies and offices: each country has address, phone, WhatsApp, email and hours, which can be left empty, and "General contact" is separate. An enquiry can also go to the office of its country: a choice for each country, off until the client confirms, and only the test address is used now.
- [x] Google data: the general contact, and each office with its own address.
- [x] Nothing about the visitor's connection is kept except the country, as now. Say so in the privacy notice.
- [x] Test Nigeria, India, United Arab Emirates, Ghana, Cote d'Ivoire, Germany and unknown on the page, in the assistant and in the emails.

## 11. Vercel storage
The free account reached 10 GB of stored deployments. Each deployment carries the films and pictures again.
- [x] A push that changes only docs or material makes no deployment (ignoreCommand in vercel.json).
- [x] One push to main for the whole list. No preview deployments.
- [x] Films: keep one good format for each size where phones and browsers allow it, remove files that no page uses, with no loss that the eye can see. Report the size of public/ before (83 MB) and after. **Now 63 MB: one H.264 film for each size, re-encoded where that saved a tenth or more (similarity to the old files 0.988 to 0.995), the duplicate second format removed. The moving pictures for older phones stay.**
