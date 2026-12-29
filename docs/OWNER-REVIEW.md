# Owner's review, 29 December: what to correct

These points come before anything in the other documents. The model is chanrainigeria (header, footer, translator, search, phone menu) and kewalramnigeria (opening, vehicle films). Match how they work and look, then improve on them. Tick each line when it is on main and checked on a phone and a desktop.

## 1. Picture and film quality (the main complaint)
The softness was made on our side: brand films were reduced to 960 px, the phone film to 640 px, and pictures to 1600 px at quality 75.
- [x] New films are in material/opening (1920x1080 and 864x1080) and material/brands. Use them as they are. Do not shrink or re-encode them.
- [x] Pictures: go back to the originals in material/images at their full size (up to 1920 px). Next.js image quality 90 for full-width pictures, 85 for cards. Correct `sizes`, so phones with sharp screens receive large enough files.
- [x] Never show a picture wider than its real size. Client pictures of about 1550 px go in cards or behind a shade, not at full width on large screens.
- [x] Remove the blurred filler bars above and below pictures in cards (Afcott Grains, Afcott Nigeria). Crop properly with a focus point.
- [x] Speed: first picture first, films after the page is ready and only when in view. Quality wins over a perfect speed score.

## 2. Films play by themselves
- [x] The opening film and every vehicle film start by themselves, silently, in a loop, as on the two reference sites. No play or pause buttons on them. They pause when off screen, and stay as pictures with reduced motion or data saving on.
- [x] Opening slider: remove the pause button. Keep progress lines and two arrows. It pauses on hover, touch and focus.
- [x] Vehicle brands: Soueast (the green night film) first, then Foton (its film is very wide: keep the wide shape, do not enlarge it to fill), Isuzu (new film), BAIC, Arcfox. The next brand comes by itself when a film ends.
- [x] The corporate video opens large with its sound when tapped. Browsers do not allow sound to start by itself.
- [x] Button text: "Watch our corporate video", not "Watch our film".

## 3. Header and navigation
- [x] "Home" is the first item in the desktop menu, the phone menu and the footer. The logo also goes home. The page you are on is marked. Inner pages show a breadcrumb starting with Home.
- [x] Clear over the opening, solid on scrolling, as now. Larger, clearer logo.
- [x] Desktop, in order: logo, Home, About, Our Businesses, ESG, News, Careers, then search, language, light or dark, Contact us.
- [x] Phone, as on chanrainigeria: logo on the left; search, language and menu button on the right. The menu slides in from the right with all pages, businesses opening under their heading, and the light or dark choice. Remove the bottom bar.
- [x] The wide "Our Businesses" menu shows a small picture beside each business, and one large picture that changes as the visitor moves over the items.

## 4. Translator
- [x] A language button works now, on every page, the same way as LanguagePicker on the reference sites (nothing loads from Google until someone chooses a language). English, French, Portuguese, Arabic, Hausa, Yoruba, Igbo, Hindi, Chinese, Spanish, German. The choice is remembered, "English" returns to the original, and the layout holds in Arabic and in longer languages. Allow what it needs in the security rules. Brand and company names are not translated.
- [ ] The checked French and Portuguese pages replace it for those two languages later.

## 5. News and blog
- [x] A visible section named "News & Insights": in the menu, in the footer, and as three cards on the homepage before Careers.
- [x] Start with three articles written only from CONTENT.md and VIDEO-CHECKLIST.md: the Isolo assembly plant from 2016 to the first Soueast S07 on 20 October 2026; Afcott Cashew in Yamoussoukro; the group's health centres and the 1.7 million people served. Date only what has a confirmed date.

## 6. Footer, as on chanrainigeria
- [x] The same deep green (#0B2416) with a slow, soft moving glow of greens and a little gold.
- [x] First column: logo, the line "Touching lives across Africa through agriculture, mobility and other ventures.", the small rounded label "A Kewalram Chanrai Group company", and social icons (each appears when its link is entered).
- [x] Then Businesses, Company (Home, About, ESG, News, Careers, Contact), and Contact with round icons: phone, WhatsApp, email, address, hours. Rows without details stay hidden from visitors until they are entered.
- [x] Bottom line: "© 2026 Afri Ventures. A Kewalram Chanrai Group company." (the year updates by itself), then Privacy notice, Cookie notice, Cookie settings, Terms of use, Back to top. All of them work.
- [x] The large "Touching Lives Across Africa" line: about half its present size on desktop, on one line, with a slow shine passing through the letters.

## 7. Where we work
- [ ] Three groups with clear colours, used on the map, the labels and the cards: Origins (leaf green), Markets (blue-teal, clearly different from green), Captive insurance (gold). Three tabs above the cards: Origins 9, Markets 4, Captive insurance 1. Choosing a tab lights up those countries.
- [ ] Nigeria keeps the same colour as the other Origins on the map, with a ring to show it is the centre.
- [ ] All cards are exactly the same size: small flag or country shape, label, name, and up to three short lines. More than three goes behind "See all", which opens a panel.
- [ ] Countries with no stated activity get one true line in the same style, for example "Ghana: an origin country in our global network." Do not invent activities. The client will send the rest.

- [ ] Living map: keep the present map and its layout, and make it move. After the lines are drawn from Nigeria, small lights keep travelling along them, one after another, in the colour of each group (leaf green, blue-teal, gold). Lines fade softly in and out, never all at once. Each country point has a slow pulse; Nigeria's is the largest. Behind the map, a very faint globe of thin gold and green lines turns slowly.
- [ ] Small rounded labels float beside the main countries. On phones show only the label of the chosen country, so nothing is crowded or cut at the edge.
- [ ] Choosing a country sends a brighter light along its line, and its card comes forward. Drawn with SVG or canvas in our own code, light on the battery, stopped when off screen and with reduced motion on.

## 8. Other corrections
- [ ] Favicon: use material/brand/leaf.svg, favicon.ico and apple-touch-icon.png, the same leaf as the other two sites.
- [ ] Other Ventures card: show the Mitsubishi Motors sign clearly in the picture, not cut or covered by the words.
- [ ] The moving line of partner names stays as text for now, built so that real logos can replace the names from the admin later.
- [ ] Headings: check every heading for size, spacing and line breaks beside the reference sites. No heading larger than it needs to be.
- [ ] Light and dark mode: every section, menu and card checked in both.
- [ ] Inner pages get the same new style as the homepage.
