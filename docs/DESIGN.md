# Afri Ventures website: design

Status: approved. The home page, header, menu and footer are built first. The admin, forms and email follow after the home page is approved.

The site presents one pan-African group: agriculture, mobility and other ventures, its people and its impact. It is not a product catalogue. Within five seconds a visitor should know who the group is, what it does and where.

## 1. Five things to do better than the earlier websites

| # | Better | How we will know |
|---|---|---|
| 1 | **One group story.** Every page leads back to the group, its businesses, its countries and its impact. | From the home page, a customer, farmer or supplier, partner, job seeker or journalist reaches the right place in two taps. |
| 2 | **Fast on a Nigerian phone.** Pages are built once and served ready-made, then rebuilt when staff press Publish. The earlier home pages are rebuilt on every visit. | Main picture within 2.5 s on 4G. Lighthouse mobile: performance 90+, the other three 95+. |
| 3 | **Designed for the phone first.** Short screens, a menu within thumb reach, no self-moving sliders, pictures never cropped through a sign or logo. | No sideways scrolling at 360, 390, 768, 1024 and 1440 px. Every tap target 44 px or more. |
| 4 | **Real languages.** French and Portuguese are proper pages with their own addresses, checked by a person. No translation widget. | `/`, `/fr`, `/pt` with correct language tags. A language shows only when complete. |
| 5 | **Lean and easy to hand over.** Only what this site needs, pictures handled by the admin, one plain database migration, an admin with preview. | The unused-code check comes back empty. A staff member changes a heading and a photo without help. |

## 2. The home page, section by section

The draft's order and wording are kept. New sections are marked **+**.

| | Section | What the visitor sees |
|---|---|---|
| 0 | Header | Group strip, logo, About, Our Businesses, ESG, Careers, search, language switch (once a second language exists), Contact us. On phones: logo, search, menu. |
| 1 | Hero | "165+ Years of Heritage", the draft heading and text, "Explore our businesses", "Watch our corporate video", and one large real photograph: the smiling colleague in the laboratory. It sits beside the words on a wide screen and above them on a phone, never stretched past the size at which it is sharp. Three plain links to the three businesses follow. Nothing moves by itself. |
| 2 | Figures | 165+, 21+, 2,600+, 20+, counting up once. No country names beside 20+. |
| 3 | Our businesses | The draft text, then three large alternating picture-and-text blocks, each listing its parts as links. A quiet line, "Our partners and brands", names them in text. No logos until the client gives permission. Under Mobility, a slow strip of the vehicle brands (Foton, Isuzu, Soueast, BAIC, Arcfox) with a pause button; it stands still with reduced motion. |
| 4 | Where we work **+** | A drawn map. **The memorable moment:** when it comes into view it draws itself outward from Nigeria to the other countries, once. With reduced motion it shows complete. Choose a country, on the map or in the list, to see what the group does there. |
| 5 | Heritage and film | "Over 165 Years of Innovation. A Future of Opportunity.", the draft text, the film (loads only on play), "Read our story". |
| 6 | ESG and impact | Environment, Social, Governance, led by one proven figure: over 1.7 million people served by the group's primary healthcare centres, including the two hospitals. |
| 7 | News **+** | The latest three articles. Absent until the first one is published. |
| 8 | Work with us **+** | Five routes: customer or distributor, farmer or supplier, partner, job seeker, journalist. Each opens the contact form already set to the right team. |
| 9 | Careers | "Build your career with us", a staff photograph, send your CV. |
| 10 | Footer | Businesses, company, contact (email only until a phone and address are supplied), privacy. |

## 3. The look

- **Feel:** a well-made annual report. Calm, confident, a lot of space, large photographs with honest captions.
- **Colour:** white paper; ink `#1F2A30`; body text `#3B474D`; green `#1F7A3D` for actions and links only; pale green `#EEF3EF` for quiet bands. Dark ink only behind the film and the footer.
- **Type:** Source Serif 4 for headings, Public Sans for text, both served from the site. Large headings, lines of 60 to 75 characters.
- **Layout:** a 12-column grid on desktop, 8 on tablet, 1 on phone, with thin rules between ideas in place of boxed cards. The leaf shape from the logo marks section starts, sparingly.
- **Words on pictures:** never on a busy picture. Text sits beside or below.
- **Motion:** gentle reveals and one count-up. All stopped when the visitor asks for reduced motion.

## 4. Page layouts

**Business pages** (Agro Inputs, Agro Processing, Agro Commodities, Mobility Solutions, Other Ventures) share one shape:

1. Title, one line, one photograph, and jump links to each part.
2. **What we do:** every menu item has its own anchor. Items with real facts get a full block; items without yet get a short line in a list, not padded text.
3. **Where:** the countries, linking to the map.
4. **Proof:** facts and certifications from the approved content only.
5. **Pictures:** a small captioned gallery.
6. **Who to contact:** the enquiry form, already set to that team.

**About:** the heritage told in chapters (group, seven generations, Africa, today), using only supplied facts, with no invented dates. **ESG:** the three pillars, then community health with pictures. **Careers:** people, learning, send your CV. **Contact:** choose who you are, then a short form. **Privacy:** written for this site. **News:** list and article pages.

## 5. How the special features work

**Map.** Our own drawing made from public-domain country outlines, built into the page as a small vector file. No map service, no tracking. Each country's text and whether it shows are edited in the admin.

The film's map labels countries as origins or markets. Where nothing more is known, the site shows that label and nothing else.

| Country | Label | What else the approved content says |
|---|---|---|
| Nigeria | Origin | Fertilizer blending and agrochemical plant (Sagamu), oil mills (Zaria, Yola), sesame processing, showrooms, medicines, primary healthcare, Mitsubishi joint venture |
| Cameroon | Origin | Fertilizer blending (Douala), showrooms |
| Côte d'Ivoire | Origin | Cashew processing (Yamoussoukro) |
| Mozambique | Origin | Sesame processing |
| Ghana, Kenya, Tanzania, Malawi, South Africa | Origin | Nothing until the client confirms |
| India, Vietnam | Market | New cashew facilities |
| United Arab Emirates | Market | Hero motorcycles across the GCC region |
| China | Market | Nothing until the client confirms |
| Isle of Man | Captive insurance | A group-owned insurance company |

**Search** (built with the other pages). A search button on every page. It looks through published pages and news, in the visitor's language, and works from a small index that loads only when search is opened.

**Languages.** English is written first. After approval, French and Portuguese text is drafted, then a person ticks "checked" for each page in the admin. The layout is built so Arabic (right to left) can be added later. The assistant answers in the visitor's language.

**AI assistant.** Name: Chanrai, set in one place. Engine: Enyo 1.0. It reads only the published pages and settings. It points to pages, takes an enquiry (name, email, phone, need) and passes it to the right team, says when it does not know, and says it is an AI if asked. It never gives prices, job promises or medical, investment or insurance advice. A new drawn male character with six moods; the female one can be chosen in the admin. Without a key it runs in basic mode, and it can be switched off.

**Admin.** Pages (text and pictures, with preview and undo), picture library, news, enquiries, assistant chats, users (Administrator and Editor) and settings. A new photo is resized automatically.

**Technology.** Next.js (current version), TypeScript, PostgreSQL, Docker for the client's Linux server. Public pages are ready-made, so their script security rule is slightly looser than the admin's; the admin keeps the strict rule. Keys and server details stay out of the repository. Hidden from Google until launch.

## 6. Needed from the client

1. Confirm the figures 20+, 21+ and 2,600+, and what the group does in Ghana, Kenya, Tanzania, Malawi, South Africa and China.
2. Phone number, head office address, the exact name of the Abuja eye hospital.
3. Text for items with no facts yet, such as Cocoa, Pulses, Coffee Beans, Farm Implements and Multigrain Processing.
4. Original high-resolution photographs. The film frames are real but soft at full width.
5. Several draft pictures look like mock-ups, collages or computer-made (for example a showroom sign reading "DEALER NAME"). Real photographs from the film are used first; please confirm any draft picture that is genuine.
6. Are BAIC and Arcfox brands to be listed? They are left out until confirmed.
