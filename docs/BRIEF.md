Build the new Afri Ventures corporate website. It replaces afriventures.com, the Group MD will review it himself, and he needs a first version within the week. It must be the best site I have built: better than chanrainigeria, kewalramnigeria and isuzu-nigeria in design, speed and phone experience. My AI usage is limited, so spend the effort on design and content, and work in the order below.

**Clean code, for handover.** The full source code goes to the client's IT team, so this is a new project, not a copy of another one. Start from a fresh Next.js project and write the pages, layout, components and styles new. Never copy a whole repository or folder from another project. For the admin, forms, email, assistant and Docker, learn from how my earlier sites do it, then write a cleaner and better version with only what this website needs. A small proven piece (for example password hashing or spam checks) may be reused only after reading it, improving it and renaming it for Afri Ventures. Nothing goes in "in case we need it": no unused files, pages, tables, packages, settings, pictures or commented-out code. One new database migration for only the tables this site uses, not the old migration history.

**Repository:** JusTech-Cxdxs/afriventures (new). **My earlier websites, for learning only:** study kewalramnigeria first (closest in scope: several businesses, brands, workshops, assembly), then chanrainigeria and isuzu-nigeria. Take the knowledge: what worked, what was weak, how the admin, forms, email, assistant and Docker setup solve their problems. Then build a better version for Afri Ventures. Do not use ejo100 or any other repository, and do not change any of them.

**The big picture.** Those sites each sell one line of products. This one presents a whole pan-African group: agriculture, mobility and other ventures, its people and its impact. It should feel like the site of a major international corporation, telling one clear story from the homepage down into each business, not like a product catalogue. Before writing code, put a one-page docs/DESIGN.md together: five things to improve on from the earlier sites, the homepage story section by section, and the page layouts. Then build to it.

**The standard to beat.** Compare with the sites of large groups, not with small company sites: cfaogroup.com (closest match: a pan-African group in mobility, healthcare and consumer goods, and a partner of Afri Ventures), tata.com (many businesses under one name) and olamgroup.com (agriculture across many countries). Look at them before writing docs/DESIGN.md. Learn how they organise things; never copy their words, pictures or layouts. What this site must have at that level:
- Within five seconds, a visitor knows who the group is, what it does and where.
- A clear path for each visitor from the homepage: customer or distributor, supplier or farmer, partner, job seeker, journalist. The contact form sends each to the right team.
- "Where we work": a drawn, tappable map that opens to each country and what the group does there, using only the facts in CONTENT.md, with a plain list for phones and screen readers.
- Heritage told as a proper story, and impact shown with real evidence (for example the 1.7 million people served), not slogans.
- Search across the whole site.
- A News section the client can publish from the admin. It stays hidden from visitors until the first article is published.
- One consistent layout for all five business pages: what we do, where, proof, pictures, who to contact.

**The client's pictures and sliders.** Follow material/CLIENT-PICTURES.md. It replaces anything in docs/DESIGN.md about a single opening picture or no moving sliders. Record where each picture is used in docs/PICTURE-CHECK.md.

**The film is the content.** Every line of material/VIDEO-CHECKLIST.md must be on the site, in the place it names. Tick each one in a copy at docs/VIDEO-CHECK.md with the page and section.

**Vehicle brands.** On Mobility Solutions, a brand section for Foton, Isuzu, Soueast, BAIC and Arcfox with the pictures and short silent films in material/brands/ (official maker's media; Isuzu has a picture only). Films load only when they come into view, show the picture first, have a pause button, and do not play with reduced motion or data saving on. Make smaller web copies; keep them out of the homepage's first load. On the homepage, one compact moving brand strip inside or after Mobility is enough.

**Admin (CMS): the client's staff can run the site alone.** PostgreSQL database; secure sign-in with a first-time setup page, forgotten password, and two roles (Administrator, Editor). They can change, with preview and undo:
- every heading, text, picture and film on every page; figures; map countries; brands and their links; certificates; menus and footer; social links; page titles and descriptions for Google
- news articles, and job openings with a closing date
- contact details, and a separate address, phone and receiving email for each business (Agro Inputs, Agro Processing, Agro Commodities, Mobility, Other Ventures, Careers, Media), with one fallback address
- email settings (SMTP server, port, user, password, sender) with a "Send test email" button; the password is stored encrypted and never shown again; the wording of the automatic replies
- enquiries: saved in the database even if an email fails, with status, assigned person, notes and download to Excel (CSV)
- the assistant (name, character, on or off) and languages
Also: an activity log, limits on repeated sign-in attempts, spam protection on forms, and a written backup and restore guide.

**Also on this website (my earlier sites have these; do them better):**
- **Light and dark mode:** a small switch in the header with three choices: light, dark, same as my device. Light is the default. Remembered, with no flash of the wrong colour, and every page, form, map, film cover, logo and the assistant designed and checked in both.
- **Cookies:** a small, clear notice with Accept and Reject of equal size, a Cookies page, and "Cookie settings" in the footer to change the choice later. Nothing optional is stored before consent. The remembered light or dark choice and language need no consent.
- **Visitor statistics:** our own simple count in the admin (pages, countries, devices, source), only for people who accept. No Google Analytics.
- **Other pages:** Privacy, Cookies, Terms of use, News list and article, search results, a helpful "page not found" and an error page.
- **Contact:** the form, contact details for each business, office map link once an address is supplied, and a WhatsApp button that appears only when a number is entered in the admin.
- **Behind the scenes:** sitemap and robots files, sharing picture for each page, security.txt, a health check for the client's server, and a reminder email for enquiries nobody has answered.
- **Not needed here:** vehicle or product catalogue, model pages, 360 views, booking and test drives, testimonials, branches, fleet pages. Do not build them.

**Languages.** Build the site for several languages from the first day (/ for English, /fr, /pt), with proper translated pages, correct language tags for Google and a clear language switch in the header. No Google Translate widget. English first. French (Cameroon, Côte d'Ivoire) and Portuguese (Mozambique) are added only after the English text is approved, so nothing is translated twice. A language appears in the switch only when its pages are complete and marked as checked by a person in the admin. Keep the layout able to take Arabic (right to left) later. The assistant replies in the visitor's language, using the same approved facts.

**Material:** in this repository under material/: CONTENT.md (the only source of facts), images/ sorted by section, brand/ logos. The film is at https://cozy-truffle-db6e9a.netlify.app/videos/corporate-film.mp4 (72 MB, 7:11). His draft, https://cozy-truffle-db6e9a.netlify.app/, is the baseline for the homepage: keep its order, wording and menu.

**Design direction: cinematic and luxurious.** This replaces the calm, white, annual-report style in earlier notes and in docs/DESIGN.md. kewalramnigeria and chanrainigeria feel richer than the present site: match their depth, motion and phone experience, then go beyond them, with new code and an Afri Ventures character.

- **Homepage opening:** fills the whole screen on phone and desktop. material/opening/ has a 17-second silent film made from the company's own scenes, with a separate phone version and still pictures. Large heading over it, with a deep green-black shade so the words are easy to read. The header is transparent over it and turns solid on scrolling. The still picture shows first; the film fades in after the page is ready; pause button; still picture only with reduced motion or data saving. The film is the first slide, and the client's pictures are the next slides, each with its own heading. material/SLIDERS.md gives the exact slides, sliders and homepage order.
- **Top of every business page, About, ESG and Careers:** full-width picture slider with slow zoom and the title over it, never a half-width box beside white space.
- **Colour:** deep forest green #0B2A1C, brand green #1F7A3D, bright leaf green #2FBF5B in small touches, warm ivory #F7F4EC in place of plain white and pale mint, and a restrained warm gold #C6A15B for thin lines, numbers and small labels only. Dark, ivory and picture sections alternate, so that the page has rhythm. Dark mode uses the same family of colours. Check contrast in both.
- **Type:** larger and more confident headings: about 80 px on desktop and 40 px on phones for the main ones. Keep Source Serif 4 and Public Sans.
- **Depth:** pictures and cards layered over section edges, soft shadows, fine gold lines, the leaf shape as a large faint background detail and as a picture frame in one or two places. Consistent rounded corners.
- **Motion:** slow zoom on large pictures, headings rising line by line, cards arriving one after another, figures counting, the map drawing itself, pictures moving slightly slower than the page, smooth change between pages, and refined hover and press effects on every button, card and link. 60 frames a second on a mid-range Android phone. Everything still with reduced motion on.
- **Phone first, properly:** design each section for the phone, not a stacked copy of the desktop. Swipe cards with the next card peeking in, shorter text with "Read more", full-width pictures, a bottom bar with Menu, Businesses, Search and Contact, a full-screen menu with pictures, and the map with a swipeable country list in place of rows of buttons. The homepage on a phone should be about half its present length.
- **Slider controls:** small and elegant, laid over the picture. Not a row of circles, a counter and a caption under every photograph.
- **Pictures:** film stills are slightly soft, so use them large only with a shade, a slow zoom or a film version. The client's own pictures are sharper: use those largest.

**Quality bar:** Lighthouse on mobile 90+ for performance and 95+ for accessibility, best practices and SEO on Home and one business page (SEO measured with noindex set aside); main picture visible within 2.5 seconds on 4G; no sideways scrolling at 360, 390, 768, 1024 and 1440 px; every tap target at least 44 px.

**First version, 10 pages:** Home, About, Agro Inputs, Agro Processing, Agro Commodities, Mobility Solutions, Other Ventures, ESG, Careers, Contact. All 27 menu items from the draft are sections on those pages, and each menu link goes to its section. Add an Agriculture overview only if it is quick. Privacy page written for this site.

**AI assistant**
- Learn from the assistant in kewalramnigeria (chat window, moving character, chats page in the admin) and build a cleaner, better one for this site. The engine stays Enyo 1.0, my own product.
- On this website its name is **Chanrai**. Take the name from one assistant name setting everywhere (button, chat, transcripts, emails, admin), so it can be changed in one place without code. No visitor-facing "Enyo" text.
- Draw a new male character for it, in the same drawn SVG style with the same moods (idle, wave, listening, thinking, speaking, happy): a friendly young African professional, smart jacket in the brand green, open collar. An original design that resembles no real person. The female character stays available as a choice in the admin.
- It answers only from this site's approved content (the pages and settings, first filled from CONTENT.md). It covers all the businesses, points to the right page, and takes an enquiry with name, email, phone and need, sent to the right team. If it does not know, it says so and offers to pass the question on. It never gives prices, invented figures, job promises, or medical, investment or insurance advice, and it says it is an AI assistant when asked.
- None of the Chanrai Nigeria knowledge comes with it: CNG, forklifts, LiuGong, BYD, SOPAN, service booking. Test with 20 questions, including items "to be confirmed" and attempts to make it ignore its rules, and record the results in docs/ASSISTANT-TEST.md.
- Keys stay in server settings, never in Git. Without a key it runs in basic mode and nothing breaks. It can be switched off in the admin.

**Rules**
1. No text, products, pictures, phone numbers, emails, cookie names, database names or code names from Chanrai Nigeria, Kewalram Autos, Isuzu or EJO 100 may appear anywhere: pages, admin, emails, metadata, sitemap, seeds. (The group name, the two Chanrai Memorial Hospitals and the assistant's name are the only places the word belongs.)
2. Pictures: only from material/images/. The assistant's drawn character is the one exception. No stock, no internet pictures, no AI-generated pictures. Where a section has none, use a clean text layout and record it in docs/PICTURES-NEEDED.md. The client agreed that missing pictures can be filled in later through the admin.
3. No invented facts. Items marked "to be confirmed" stay editable in the admin. Never show "[Phone number]" or similar.
4. The film loads only when someone taps play, with material/brand/film-poster.jpg as the cover. Keep the video out of Git; make its address a setting.
5. Pictures resized and served as AVIF/WebP. Good keyboard use, contrast and alt text. Title, description and sharing picture on every page. Redirects from the old site: /who-we-are, /joint-ventures, /agriculture, /automobile, /food-and-fmcg, /healthcare, /transport, /distributors-for, /csr-healthcare, /education, /other-activities, /people-and-career, /contact-us.
6. The preview must not appear on Google (noindex) until launch.
7. Commits under my name only: no AI co-author lines, session links or AI credits anywhere.
8. Docker files and the setup guide stay working, for handover to the client's IT team on a Linux server. Before handover, material/ and this brief are removed.

**Order:** (a) docs/DESIGN.md, then a fresh project with the content structure settled, building without errors; (b) header, menu, footer, home; then put the homepage online as a Vercel preview; (c) the five business pages, with search; (d) About, ESG, Careers, Contact, Privacy, Cookies and Terms, with light and dark mode and the cookie notice; then the database, admin, contact form and email described above; (e) the AI assistant and its character; (f) French and Portuguese, once I confirm the English is approved; (g) check the quality bar, every link, the form, and run a clean-code check: search every file for names from my other projects, run a tool that finds unused files, exports and packages, remove what it finds, and record the result in docs/CLEAN-CHECK.md; also look at real screenshots of every page on phone and desktop and fix what looks weak; (h) push, and give me the steps for a Vercel preview. After (b), stop and show me phone and desktop screenshots of the homepage before going on. After every step, make sure it builds, then merge and push it to main directly, so the live link always shows the latest work. Nothing waits on a branch. Report briefly after each step and ask only if you are truly blocked.

## Publishing (29 December, night: replaces "push to main after each part")
Vercel's free plan allows 100 deployments a day, and the site passed that number. Finish and check a whole list on the work branch, then push to main once, at the end. Never push to main for a single small change. The work branch is no longer published (vercel.json).
