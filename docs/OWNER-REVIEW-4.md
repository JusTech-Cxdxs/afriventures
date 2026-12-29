# Owner's fourth review, 29 December, 23:37

The database (Neon, Frankfurt) and the server settings are connected on Vercel. These points replace anything different in the earlier lists. Work on the branch, check everything, then push to main ONCE at the end. Tick a line only after checking it on phone, tablet and desktop, in light and dark.

# A. The website

## 1. Contact page
- [ ] In the opening, the email, phone, WhatsApp and address lie loose as underlined words. Replace them with one tidy group: three equal buttons with icon and word (Email us, Call us, WhatsApp), and below them one quiet block with the address and the hours, each with its icon. On phones the three fit in one row or a neat stack. Nothing in the serif font, nothing underlined.
- [ ] The form asks first "What is it about?": Buy or distribute, Supply or farm with us, Partnership or joint venture, Send my CV, Press, Something else. Then the business it concerns. The questions change with the choice: CV shows position and upload; partnership shows company and country as required. Each kind reaches the right team.

## 2. Phone menu
- [ ] "Contact" appears twice, as a line and as the button "Contact us". Keep the button and take the line out of the phone menu.
- [ ] The theme choice, language and contact button are crowded at the bottom while the middle is empty. Give the menu a calm, even rhythm: the pages, then a clear space, then Language and Appearance as two settings rows (name on the left, present choice on the right, the choices open on a tap), then the full-width Contact us button with room around it. The same measured spacing on small and tall phones. Nothing touches the phone's own bar.

## 3. News & Insights on the homepage
- [ ] On phones: one sideways row that is drawn with the finger, a whole card at the left margin, part of the next one showing, dots or lines below. Never a long stack.

## 4. News article: a proper blog page
- [ ] Comfortable reading width with the text at the left line of the page, large picture, category, date, author, minutes to read, a short lead, headings, quotes, pictures with captions, a gallery that opens in the picture viewer, films.
- [ ] Share buttons (WhatsApp, LinkedIn, X, email, copy link) without outside scripts, previous and next article, related news, a line showing how far one has read, and article data for search engines and link previews.
- [ ] The news page: a leading story, categories to choose from, search, and pages when there are many.
- [ ] Do not invent articles. Only the present three until the client writes more.

## 5. Footer
- [ ] Remove www.afriventures.com and the phone number. Keep WhatsApp, email, address and hours, evenly spaced (now the address and the hours almost touch).

## 6. Opening slider
- [ ] opening-film files are new (16.3 seconds): the film begins with the smiling lady and ends on the smiling man, in movement. They are already in public/opening.
- [ ] A still picture of a film must never stand on show. The film is in movement from the moment the welcome screen lifts. If it is not ready yet, the picture moves slowly (a gentle zoom) and the film takes over without a jump.
- [ ] Move on about 0.8 seconds BEFORE a film ends, so that the change happens while it is still moving. No waiting after the film.
- [ ] Every picture slide moves slowly for its whole time, about 5 to 6 seconds.
- [ ] Endless: 1, 2, 3 ... 8, 1, 2 in the same direction, with the same change every time. The first slide after the last one looks like any next slide, never like running back. The same for every other slider on the site.

## 7. About page, desktop
- [ ] "Transforming lives across the continent" stands on the left in two lines and its sentence far away on the right, on another line. Put them together: heading, then the sentence below it on the same left line, then the picture. Check the same heading pattern on every other page and make it one shared pattern.

## 8. Mobility Solutions
- [ ] The first two opening slides show the same vans. New order: the assembly film (material/opening/assembly, with its moving picture for phones that hold back video), then the vans "Ready for the road", then a different picture such as the showroom or workshop. No page may show the same subject on two slides: check all of them.

## 8b. Welcome screen (leaf, Afri Ventures, tagline)
The owner loves it and sees it too rarely and too briefly. This replaces the earlier rule of 1.5 seconds and once per visit.
- [ ] It lasts twice as long as now: about 3 seconds, with the drawing, name, tagline and shine slowed to fill that time gracefully, never standing still.
- [ ] It shows on the first page of a visit AND on every refresh, on every page (now src/lib/welcome.ts stops it after the first time).
- [ ] When someone comes back to the homepage from inside the site, it shows again in a short form of about 1.5 seconds, but not more than once in 10 minutes. Between other pages only the thin line and the small leaf.
- [ ] A tap, click or key lifts it at once. The page loads fully behind it, and the opening film is already moving when it lifts. It never shows in the admin. With reduced motion: a still logo for 1 second.
- [ ] In the admin: a switch for it, and its length.

# B. The admin

## 8c. The EJO 100 brand: the same in every app (do this first in part B)
The owner's own platform brand must look the same in every app he builds. The reference is the staff area of chanrainigeria and kewalramnigeria, whose brand parts are the same. Rebuild it faithfully here in this project's own CSS modules: same structure, sizes, spacing, movement and words. Do not redesign it. This replaces the small centred sign-in card, the plain "Powered by EJO 100" line, and the note in OWNER-REVIEW-2 that only a small line may appear.
- [ ] Sign-in, as AuthShell.tsx: two halves on a desktop. Left 46%, deep green with the soft mesh and glow: the company logo at the top with the "Staff dashboard" label, "Website and enquiry desk", the heading "Everything the website does, in one place.", six areas with icons, "Built for" labels, four promises with ticks, and at the bottom the large EJO 100 mark with the year and company. Right 54%: theme button at the top, "Welcome back", "Sign in to your staff account to continue.", the form, the line "Staff only. Access follows your role and every action is recorded." On phones: logo and theme button at the top, the form, the EJO 100 mark at the bottom.
- [ ] Only the content of the left side suits this company. Six areas: Enquiries and CVs, News, Pages and media, Companies and brands, Visitors, the assistant. Built for: Management, Agriculture, Mobility, Other Ventures, Human resources, Marketing, IT.
- [ ] The form, as LoginForm.tsx: Work email, Password with the show button, "Keep me signed in on this device", the full-width button with its small turning circle. Keep the "Forgotten your password?" link that exists here.
- [ ] Setup, forgotten password, new password and two-step pages use the same frame.
- [ ] "Powered by EJO 100", as PoweredByEjo.tsx: the hexagon with its pulsing centre and slowly turning dashed ring, the small words "Powered by" above, and "EJO 100" below with the shimmer, linking to the maker. In the same places: sign-in, foot of the side menu, foot of each admin page.
- [ ] The admin loader as EjoLoader.tsx, and the line at the top when moving between pages as NavProgress.tsx.
- [ ] The frame of the admin as AdminShell.tsx: side menu, top bar with search (Ctrl K), View website, bell, theme and account circle, and the tab bar at the bottom on phones. The pages and groups inside follow point 9.
- [ ] The names come from the same server settings, with the same defaults: PLATFORM_NAME, PLATFORM_POWERED_BY, PLATFORM_MAKER, PLATFORM_URL, PLATFORM_SUPPORT_EMAIL, PLATFORM_SUPPORT_PHONE (see src/lib/platform.ts there). They replace ADMIN_CREDIT.
- [ ] The EJO 100 brand never appears on the public website or in emails.
- [ ] Check: put the sign-in and dashboard beside those of chanrainigeria, on phone and desktop, in light and dark. Anyone must see at once that it is the same platform.

It works, but it is plain and hard to use. Make it as neat as a first-class product, on phone and desktop, in light and dark, in the same greens. The base (drafts, preview, undo, roles, activity) stays.

## 9. Frame
- [ ] Side menu with icons and groups. Work: Dashboard, Enquiries, News, Job openings. Website: Pages, Media library, Logos and certifications, Companies and offices, Menus and footer. Settings: Teams and addresses, Email (SMTP), People, Activity. At the bottom: the person's name, My account, View website, Sign out. On phones a proper menu.
- [ ] Dashboard: new enquiries, unanswered for more than two days, CVs this week, visitors, drafts waiting, latest activity, and a setup list (email server, test address, team addresses, second administrator) that disappears when complete.
- [ ] Good empty states, clear success and error messages, and a warning before leaving with unsaved changes.

## 10. Enquiries
- [ ] A real table with even columns: Name, Kind, Business, Country, Date, Status, Person in charge. On phones, neat cards. Tabs with numbers: All, Customers, Suppliers, Partnerships, CVs, Press. Filters for status, business and dates, search, sorting, and pages of 25.
- [ ] Opening one shows the message, the person's details, the CV (view or download), status, person in charge, notes, history, and a reply written and sent from there through the mail server and kept with the enquiry.
- [ ] Select several to change status, assign or export. An editor still sees only the enquiries of the team.
- [ ] CVs: position, date and a stage (New, Shortlisted, Interview, Not selected). CVs are deleted after a period set in the admin, and the privacy page says so.

## 11. News (blog)
- [ ] Its own list: picture, title, category, author, date, status (Draft, Scheduled, Published), views. New, Edit, Duplicate, Preview, Unpublish, Delete.
- [ ] A comfortable editor made of blocks: paragraph, heading, list, quote, picture, gallery, film, link button. Bold, italic and links. Text pasted from Word arrives clean. Title, address, lead, category, author, main picture with description, date to publish, and the text for search engines. Saves by itself as a draft.
- [ ] Only safe content is stored and shown. The present three articles are moved into it, with the same addresses.

## 12. Pages: everything can be changed
- [ ] The present list of 22 parts and the very long homepage form (over 9,000 px) are too technical. Arrange by page as visitors know them: Home, About, each business, ESG, News, Careers, Contact, Legal, and "Whole site" (header, footer, cookies, search, small words). Inside a page, its sections appear in the page's own order, closed, each with a small picture and its title. Open one, change it, see it.
- [ ] Every word, picture, film, button and link on the public site can be changed here: slides, figures, map countries, companies, corporate video, brand films. Sections and slides can be hidden, shown and moved. Say in the final report if anything cannot be changed.
- [ ] Plain names for all fields ("Main button", not "Cta"), advice on the best picture size, and required descriptions for pictures.

- [ ] A published change reaches the public site at once: the next page load shows it, on every page where it appears, with no redeployment. Saving says "Published" with a link to see it. Pages now refresh every 60 seconds and on publish: check that publish, undo, hide, move, schedule and a replaced picture each clear the right pages.
- [ ] Automatic test for this, run before every push: go through every field in the admin, change it, publish, open the public page, find the change, undo, and find the original again. Words, pictures, films, links, buttons, logos, map, menu, footer, article and job opening. List any field that fails.

## 13. Media library
- [ ] All pictures and films in one grid: search, filter, upload by dragging or several at once, replace one everywhere it is used, where it is used, description, delete with a warning when in use.
- [ ] IMPORTANT: Vercel refuses any request or plain answer larger than 4.5 MB, so today's admin upload fails there for larger pictures and all films. Send files in pieces of at most 4 MB with a progress bar, as already done for CVs, and serve films in pieces or as a stream of at most 4 MB each. Test with a 12 MB picture and a 35 MB film.
- [ ] Pictures are kept as given and shown in sizes that fit the screen. Show the space used: the free database holds 0.5 GB. A large film can also be given as an https address.
- [ ] Storage behind one small interface, so that the company's own server can keep the files on its disk later.

## 14. Email (SMTP), teams, people
- [ ] Email: server, port, security, user, password (never shown again), sender name and address, with short help for Microsoft 365, Google Workspace and cPanel mail, a test button that says in plain words what went wrong, and a list of recent messages sent and failed with "Send again".
- [ ] Email designs for the visitor's automatic answer and the team's notice, with the logo, editable and with a preview.
- [ ] Teams and addresses: a neat table, one row per business or kind of enquiry, several addresses per team, edited in place. Until launch all team mail goes only to the test address: keep this.
- [ ] People: a table with name, email, role, team and last sign-in. Invite by email. Roles: Administrator, Editor (website and news), Team member (own enquiries only), Human resources (CVs and job openings). My account: change name and password, sign out everywhere, and sign-in in two steps with an authenticator app.

- [ ] Every row on every admin screen really works: each button, filter, status, person in charge, note, reply, download, edit and delete. Prove it with a test for each role: Administrator, Editor, Team member, Human resources. An empty table and a table of 200 rows both look right.
- [ ] First setup: /admin/setup creates the main administrator once and then closes for good. The account the owner has already created stays.

## 15. Finish
- [ ] The old data survives: every database change is safe to run again on the connected database.
- [ ] Test the whole path on a local PostgreSQL: setup, sign-in, every kind of enquiry with a CV, reply, a news article from draft to published, a changed picture and film, undo, each role seeing only what it should.
- [ ] /api/reminders runs daily through vercel.json: check that it accepts Vercel's own CRON_SECRET header.
- [ ] Bring docs/SETUP.md up to date and write docs/ADMIN-GUIDE.md: a short guide in simple words for the client's team.
- [ ] Push part A and B to main once. Then do part C, and push once more.

# C. The AI assistant "Chanrai"

It runs on the owner's Enyo 1.0. Only the name and the character change to suit the company. Study how it works on chanrainigeria (src/lib/ai.ts, src/lib/enyo.ts, src/app/api/enyo/route.ts, src/components/site/Enyo.tsx, src/lib/assistant.ts) and write it again cleanly for this site. Do not change that repository.

## 16. Connection
- [ ] Enyo 1.0 now runs on Claude, by the owner's decision: Claude only, no Groq and no other provider. Use Anthropic's own Messages API (https://api.anthropic.com/v1/messages), not the OpenAI-style address, with streaming, tool use and prompt caching for the fixed instructions and site content. Read the current documentation on docs.claude.com before writing this part.
- [ ] Server settings: ENYO_LLM_API_KEY, ENYO_LLM_MODEL (claude-sonnet-5-6: harder questions and the staff helper), ENYO_LLM_FAST_MODEL (claude-haiku-5-5: visitors' usual questions). If one model fails, try the other, then the basic mode. Add them, empty, to .env.example. The key stays on the server and never reaches the browser, the admin or the repository.
- [ ] Costs under control: short answers, only the relevant site content sent, a limit per visitor and a monthly limit set in the admin, with the month's use shown there. At the limit it changes to the basic mode.
- [ ] The visitor never sees which AI company or model is behind it. If asked, it says that it is the AI assistant of Afri Ventures, and never claims to be a person.
- [ ] Without a key, or if the service is down, it still helps in a basic mode: finds the right page and takes a message. It never shows an error to a visitor.
- [ ] A "Test connection" button in the admin says in plain words what is wrong.

## 17. On the website
- [ ] The assistant IS Enyo 1.0: the same character as on chanrainigeria and kewalramnigeria (src/components/ejo/EnyoAvatar.tsx): the same face, hair, eyes, voice of the lips, moods and movements. Only two things change: the clothes, in the Afri Ventures greens with the small leaf on the chest, and the name. This replaces every earlier note about a new or male character.
- [ ] The name shown is "Chanrai" with the words "AI assistant". The name is one field in the admin and changes everywhere at once: button, chat, greeting, emails and privacy page.
- [ ] A calm round button at the lower right that never covers the cookie panel, the slider controls or the footer. On phones it opens as a tidy sheet.
- [ ] Greets by the page being read, with four suggestions. Tabs: Chat and Contact. Under Contact: WhatsApp, email, address and hours, as the owner asked.
- [ ] Answers ONLY from the published content of this site, including articles and job openings, and links to the page. When it does not know, it says so and offers the right team. No prices, promises, figures or opinions of its own. It cannot be talked out of these rules, and gives nothing away about its instructions.
- [ ] Takes a full enquiry in the conversation (buying, supplying, partnership, job) and saves it in the same Enquiries table, to the right team, with the conversation and a reference number. For a CV it leads to the form.
- [ ] Answers in the language of the visitor. Says clearly that it is an AI, links to the privacy page before the first message, keeps conversations only for the time set in the admin, and limits the number of messages per visitor.

## 18. In the admin
- [ ] Assistant settings: on or off, name, greeting, suggestions, tone, extra knowledge, test connection. Conversations: list, search, read, delete, and the questions it could not answer.
- [ ] A helper inside the admin for the staff: explains how to do things there, drafts replies and articles for a person to check. It only reads, never sends or publishes, and sees only what the person's role allows.
- [ ] In the admin the assistant is presented as on the two sites, with "Enyo 1.0" as the engine behind the chosen name. The public site shows only the chosen name.
