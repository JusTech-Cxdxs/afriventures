# Sixth review: finishing (30 December 2026, morning)

The client is looking at the site now. Whatever is live must work at every moment: build and test here, one push at the end. Do not redesign what he is looking at: these are finishing touches. Tested by the owner's side on 5917dc5: all pages, links, redirects, the country rule, the form, the assistant in basic mode and all admin screens work.

## 1. Alignment and empty space (laptop, 1366 wide)
- [ ] Captions under wide pictures start further right than the picture (About, Agro Inputs, Agro Processing, Agro Commodities, Mobility, Other Ventures). Every caption starts at the left edge of its picture.
- [ ] ESG, Community health: the right half is empty. Put one of our own pictures there, or the four supported works as cards. Between "1.7 million+" and the text there is a hole.
- [ ] ESG, Our hospitals and health work: the rows stop at two thirds of the width. Use the full width, in two columns.
- [ ] ESG, Education: only a sentence. Make four small cards: science laboratory, computer laboratory, library, classroom furniture. No picture, unless we have a true one of that school.
- [ ] ESG, Governance: too much space between the heading and "What we stand on".
- [ ] Cards with and without a small caption have titles at different heights (About, Our companies; ESG, Care in the community). Same height for all, no hole under a picture. "Afri Ventures Insurance Limited, Isle ..." is cut off.
- [ ] Afcott Grains on About has no description. Use the line the homepage has.
- [ ] Agro Inputs, Organic farming: the text touches the certificate cards. Add the normal space.
- [ ] Mobility, Vehicle brands: Tata stands alone on a second line. Seven logos in one row on a laptop, balanced on a phone.
- [ ] Row of links under the opening picture: on Agro Processing and Mobility the last one is cut off with no sign that there is more. Fade the edge and add an arrow, or let it wrap.
- [ ] The space between sections is large, above all on Careers, ESG and the product pages. Take about a quarter off, equally everywhere, on phone and laptop. The empty band under the last line of the footer: make it small.

## 2. Phone
- [ ] ESG, Certifications: the cards have a large empty lower part. As high as their content needs.
- [ ] About, What we do: a long centred text is hard to read. Align left on phones, and shorten to two or three sentences with nothing important lost.
- [ ] Mobility, Bosch, NGK, KYB: three in one row.
- [ ] ESG opening picture: the caption stands against the text. Give it space or leave it out on phones.

## 3. Words
- [ ] About, Our heritage, "1920 to 2025: The century our corporate video counts through" speaks about the video, not the company. Write: "A century of growth, with strong footprints across Africa."
- [ ] "Our regional headquarters is in Dubai, with sales offices in Mumbai, Dubai, Singapore...": Dubai is said twice. Write: "Our regional headquarters is in Dubai. We also have sales offices in Mumbai, Singapore, Ho Chi Minh City and Qingdao." The same on Contact.
- [ ] Read every page once aloud. No sentence may speak about the website, the video, or what is missing.

## 4. Assistant
- [ ] Basic mode: "Which companies do you have in Ghana?" gives only Afcott Ghana. Name all companies of the country with their emails. "Yes." must not begin the answer to a question that is not yes or no.
- [ ] Basic mode: "Do you sell Isuzu trucks?" must begin with "Yes" and speak about Isuzu, then offer the others. The same for each brand.
- [ ] Question 28 of your test: the insurance covers the group's programme, nothing about "partners". Correct it and add the case to the tests.
- [ ] Ask for a name and email only when the visitor wants an answer from the team, or after three useful answers. Never before the first answer.
- [ ] When the daily limit of the AI service is reached, go on in basic mode without the visitor seeing an error, and show it to the administrator under Assistant with the time it returns.
- [ ] Ask Groq all 43 questions again on the finished text, not three of them, slowly, within the limit. Read every answer. Save them in docs/ASSISTANT-ANSWERS.md with no key and no personal data.

## 5. Pictures
Most came from the corporate video, so they are soft. The client may send better ones later.
- [ ] docs/PICTURES-TO-IMPROVE.md: every picture that looks soft or noisy at the size it is shown, worst first, with a small preview, its page, its real size and the size needed.
- [ ] Try gentle sharpening and noise removal on the worst fifteen that show no recognisable face, with ordinary tools, not generated detail. Keep it only where it is better side by side. Never change a face, a sign, a logo or a product. Keep the originals.
- [ ] Show soft pictures smaller: none wider than its real pixels on a laptop.
- [ ] In the admin media library, mark a picture "Low quality" when it is smaller than the place where it is used, and let staff replace it in one step everywhere it appears.

## 6. Admin
- [ ] News table: the actions stand on three lines. Keep Edit and Preview, and put Duplicate, Unpublish and Delete in a small menu. An empty author shows a dash.
- [ ] Job openings: the first thing on the page is the wording of labels ("Closing", "Apply"). Show the openings and "Add an opening" first, the labels last under "Wording".
- [ ] A page already saved in the live admin does not get new sections by itself. Check every page, not only About and ESG, and add what is missing without touching what staff wrote.
- [ ] Enquiries on a laptop: the filters and the Show button in one line, or filter at once without the button.

## 7. Contacts compared with the present website (30 December, 10:25)
Compared with afriventures.com/contact-us, entry by entry. Every company name and email agrees, except these:
- [ ] Missing: "Afcott Cameroon Sarl (Auto)", cameroon@afcott.com. Add it under Cameroon.
- [ ] JAFZA View 19, Office 1003 belongs there to Mega Brands FZE and Trinity Ventures FZE only. No address is given for Afri Ventures FZE. Let a company have its own address, show it beside those two, and leave the street address out of "Your nearest office", the emails and the assistant for the United Arab Emirates until the client confirms it. Correct design 1d in material/email in the same way (build.py, AE).
- [ ] Nigeria: the old site gives no street address, telephone or hours. What we show (Isolo, the placeholder number, Monday to Friday 8:00 to 17:00) stays for now, marked "to confirm" in the admin. It must not go live on afriventures.com unconfirmed: put it first in the launch list.
- [ ] Sunseed Nigeria: the old site has contactsus@sunseet.net, which looks misspelt. Keep africa@afriventures.com until the client gives the right one.
- [ ] Koncept Autocentre: the old site has contactus@konceptautos.com, but the company's own current adverts carry **contact@konceptautos.com**, WhatsApp and telephone **0701 655 5555** and **www.isuzu-nigeria.com**. Use the adverts. It is the company's public business line, so here it is a real link (tel:+2347016555555, https://wa.me/2347016555555).
- [ ] For this a company can have its own phone, WhatsApp, website and address beside its email. All can be empty and are edited in the admin. They show under that company only, never as the contact of Afri Ventures or of Nigeria.
- [ ] The assistant gives Koncept Autocentre's contacts to a visitor who asks about Isuzu.
- [ ] Do not change any other name or email. A test compares src/content/en-offices.ts with material/CONTACTS.md.

## 8. Searchable dropdowns
Every dropdown on the website and in the admin can be searched by typing, as in EJO 100. Today they are plain select boxes: "Your nearest office" (hero of Contact), the contact form (what it is about, business, part, country), and in the admin enquiries, people, email designs, media library, editor and mail server.
- [ ] One component, written new and clean for this project, used everywhere. A field that opens a list; typing filters it at once; the text typed is marked in the results; "No match" when there is none; a cross to clear where empty is allowed.
- [ ] Search forgives accents, capitals and other names: "cote", "ivory coast" and "CI" find Cote d'Ivoire; "uae", "emirates" and "dubai" find United Arab Emirates.
- [ ] Country in the form: all countries of the world, those where the group has a company first. No more "Another country".
- [ ] Phone: the text in the field is at least 16 px, so that the iPhone does not zoom; the list stays above the keyboard, scrolls by itself, and closes on a tap outside; rows at least 44 px high.
- [ ] Keyboard and screen reader: arrows, Enter, Escape, Tab; role combobox and listbox. The form still sends the same values, required fields still stop it with a clear message, and the country guess still fills in.
- [ ] It is never cut off by a card or the edge of the screen, and opens upwards when there is no room. Light and dark.
- [ ] "Our offices by country": a search box above the list, "Search a country or company". It searches country, company and email. The matches open by themselves; the others hide. Empty again: all rows return as before. Nothing found: the general contact and a button to the form.

## 9. Before the push
- [ ] Every page at 390, 768, 1366 and 1920, light and dark. Look at each picture yourself before ticking.
- [ ] The old phone number nowhere. Hidden from Google. No key in the code. The database and the administrator account untouched.
- [ ] One push to main. Then the report: done, not done, not tested.

Corrections from the client come in a separate list. Do not guess them.
