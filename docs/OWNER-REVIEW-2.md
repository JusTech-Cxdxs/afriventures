# Owner's second review, 29 December, evening

First compare this list with what is already on main. Skip anything already done. Tick each line after checking it on a phone and a desktop, in light and dark.

## 1. Opening film
- [x] On the first visit the film must start on slide 1 by itself, from the smiling laboratory colleague. Now visitors see only a picture until they leave the slide and come back, because the file was heavy and the slide moved on before it was ready.
- [x] Lighter files at the same visible quality are in material/opening: .hevc.mp4 for browsers that support it, .mp4 for the rest. Offer both, the lighter one first.
- [x] Start fetching the film straight after the first picture, not after the whole page. Slide 1 waits for the film (up to 8 seconds), then stays for one full play before moving on. Coming back to slide 1 starts the film from the beginning.
- [x] The still picture is the film's own first frame, so the change cannot be seen.
- [x] The slider does not move on the owner's phone: only the first picture shows. Tested: when the phone asks for reduced motion, it never moves on. globals.css removes every animation there, and Opening.tsx moves on only when the line's animation ends. Move on with a timer instead, and let the line only show the time. With reduced motion, change with a simple fade and no zoom.
- [x] A phone may refuse to start a film (low power mode). The picture then stays, the slider still moves on, and the film is tried again at the visitor's first touch.
- [x] After a touch, a scroll, closing the corporate video or coming back to the browser, the slider always continues. Check swipe, arrows and lines on a real phone size, and that the arrows are visible without scrolling and never under the cookie panel.
- [x] New slide with a film, straight after slide 1: the assembly plant. Files in material/opening: assembly-desktop and assembly-phone (.hevc.mp4 first, .mp4 second), with assembly-poster-desktop.jpg and assembly-poster-phone.jpg. The slide stays for one full play, about 8 seconds. Eyebrow "Assembly plant", title "Assembling world-class brands", text "Assembly, painting and inspection by our own team, for vehicles engineered for African roads.", buttons "Mobility Solutions" and "Contact us". Its film is fetched only while slide 1 is showing. Keep all the other slides.

## 2. Phone menu and theme switch
- [x] Remove the green square around the logo in the open menu. It is the focus outline. Put the first focus on the menu panel; show outlines only for keyboard users, soft and rounded.
- [x] Redesign the menu to feel premium: a small icon beside each item, comfortable spacing, businesses opening smoothly with small pictures, and the contact details at the bottom.
- [x] Theme choice with icons and words, in the phone menu and on the desktop: sun "Light", moon "Dark", screen "Same as my device". On the desktop it opens as a small neat menu with a tick beside the present choice.
- [x] Contact us button, language and theme arranged as one tidy block, not three separate heavy ones.

## 3. Search
- [x] When search opens it is not empty: popular searches, the five businesses with small pictures, and the latest news. While typing: instant results grouped as Pages, Businesses, Companies, News, with the match shown in bold. When nothing is found: helpful suggestions and a link to Contact.

## 4. Contact page and enquiries
- [ ] Keep the present team cards. Add the form above them, or beside them on a desktop: name, email, phone, company, country, team, message, and CV upload for job seekers (PDF or Word, up to 5 MB, checked and stored privately). *(All done except the size: the limit is 4 MB, because the hosting service accepts requests of at most 4.5 MB. 5 MB needs a separate file store.)*
- [x] If the database is not connected, show the form area with the email address and a clear line, never an empty gap.
- [x] Each enquiry is saved in the admin, goes to the right team, and is also sent to that team's email. A person sees only the enquiries of their own team; administrators see all. Status, assigned person, notes and reply are kept with it.
- [x] Add the offices by country from material/CONTACTS.md: a tidy list with companies, email and address. Fill the footer and contact details from the same file, so nothing is empty.

## 5. Footer
- [x] Equal columns: six links each. Businesses: the five businesses and "Vehicle Brands". Company: Home, About, ESG, News & Insights, Careers, Contact.
- [x] No brand logos in the footer (changed by the owner, see OWNER-REVIEW-3.md).

## 6. Partner logos
Every brand and mark seen in the corporate video is now in material/logos, as PNG without background. This replaces the earlier note that five logos were still to come.
- [ ] "Our partners and brands" on the homepage is a moving line of real logos, never words, all at the same visual height (wide names lower, round and tall marks higher). 17 logos: Isuzu, Foton, Soueast, BAIC, Arcfox, Sinotruk, Tata, Mitsubishi, Mahindra, Hero, CFAO, Bridgestone, Firestone, Bosch, NGK, KYB, Marsh. No logo is stretched or recoloured. It moves without a jump, pauses under the pointer, and can be swiped on a phone.
- [ ] Several logos are dark blue, grey or black (CFAO, Marsh, Mahindra, Hero, Arcfox, Mitsubishi, Bridgestone). In dark mode the whole line stands on one soft pale mint band, so that every logo stays clear in its own colours.
- [ ] The same logos also appear where they belong. Mobility, vehicles: Isuzu, Foton, Soueast, BAIC, Arcfox, Sinotruk, Tata. Motorcycles: Hero. Tyres: Bridgestone, Firestone. Spares & Accessories: Bosch, NGK, KYB. Farm Mechanization: Mahindra. Joint Ventures: CFAO, Mitsubishi. Captive Insurance: Marsh.
- [ ] Certifications, in material/logos/certifications, are not partners, so they have their own quiet row. Cashew Processing and ESG: BRCGS Food Safety with the words "AA+ certified", Halal, Sedex 4-pillar. Farmer programme of Afcott Nigeria: Ecocert, USDA Organic. The FDA does not let companies use its logo: write "FDA Food Safety Modernization Act" in words only.
- [ ] The admin has one switch for each certification, so that one can be hidden at once if it is no longer valid.
- [ ] Rotary (material/logos/community) goes only beside the blood donation and health centre stories on ESG.
- [ ] In the admin, a person can add, replace, reorder and hide logos, with a name and an optional link.

## 7. Pictures and cards
- [x] Arcfox: use the new picture in material/brands/arcfox.jpg. It shows the same car as the film.
- [x] Every card on the whole site (Careers "Our people, our strength", About "Our companies", business pages, news): caption, title and text start on the same left line. Now the caption sits at the card's edge while the title and text are pushed in. Fix it once in the shared card, then check every page.
- [x] The same fault is on Mobility: "Diagnostics" and "Tyre showroom" sit at the card's edge, while the lines, title and text below are pushed in. Give the caption, lines, arrows, title and text one shared left margin inside the card.
- [x] Mobility, on a desktop: the bar of section names (Assembly plant, Commercial Vehicles, Passenger Vehicles...) lies over the pictures. Give it a solid background, and stop the pictures and headings from sliding under it when a section is opened.
- [x] The full-screen picture viewer is broken on every page that has "pictures": Close and the arrows are huge white boxes, their words and arrows cannot be seen, and one arrow is off the screen. Cause: in Gallery.module.css, ".gallery button" (width 100%, height, pale background) and ".gallery img" also reach the buttons inside the viewer. Limit those rules to the small pictures (".gallery li button", ".gallery li img").
- [x] Then make the viewer worthy of the site: the picture as large as the screen allows and never cut, a round close button at the top right, clear previous and next buttons (at the two sides on a desktop, at the bottom on a phone), the caption and "3 / 12", and a row of small pictures on a desktop. Swipe, keyboard arrows, Escape, and a tap outside the picture to close. The phone's own back button closes the viewer and does not leave the page.
- [x] The picture fills the card from side to side, with no white strip beside it and no separate rounded box inside the card. If the caption only repeats the title (Springfield Agro, Springfield Agro), leave the caption out.
- [x] Rows of cards on phones: a card always comes to rest whole at the left margin, with only a small part of the next one showing. Never cut on both sides. The row runs to the edge of the screen, and shadows are not cut off. Equal card heights, no empty space at the bottom.
- [x] The Afri Ventures picture with the globe (material/brand/film-poster.jpg): use it as the cover of the corporate video and at the top of the heritage part of About, brought to life with a slow turning globe, drifting particles and a soft shine across the logo.

## 8. Colour
- [x] Remove gold from the whole site: lines, numbers, labels, map and footer. Use greens only: deep #0B2A1C, brand #1F7A3D, bright leaf #2FBF5B, soft mint #A7E3BC. On the map: Origins bright leaf, Markets blue-teal, Captive insurance pale mint with a ring, so the three stay easy to tell apart.

## 9. Cookies
- [x] Cookie settings as on kewalramnigeria: a panel titled "Your cookie choices" with the shield icon, the present choice, Essential "Always on", Visit statistics with a switch, and Decline, Save my choice, Accept. On phones nothing is cut off at the top.

## 10. Map names
- [x] The country names on the map (China, India, Kenya, Nigeria and the rest) are buttons, just like the country shapes and points. Tapping a name does the same: a bright light runs to it, its card comes forward and the right group tab opens. Tap area at least 44 px, a hand pointer and a soft highlight on a computer, and usable with the keyboard.

## 11. Loading screen
- [x] Public site: study BrandLoader on chanrainigeria and make a more beautiful one for Afri Ventures. The leaf draws itself from the bottom upwards in green, the name "Afri Ventures" appears, then "Touching Lives Across Africa", over a very faint turning globe like the one in material/brand/film-poster.jpg, with a soft shine across the logo. Greens only, designed for light and dark.
- [x] Shown on the first visit of a session. It leaves as soon as the page is ready: at most about 1.5 seconds, never holding back a page that is ready. The opening film begins loading behind it, so that the film is already playing when it lifts.
- [x] Moving between pages: no full screen. A thin green line at the top at once, and if a page takes longer than about half a second, the small leaf with a soft pulse. The same small leaf wherever something is loading (forms, search, news, pictures).
- [x] The public site shows only the Afri Ventures name and logo.
- [x] There are three different loading effects: the welcome above (first visit only), the thin line and small leaf (moving between pages), and the admin's own.
- [x] Admin (sign-in, loading and footer only): the hexagon with turning rings and a soft green glow, as in src/components/ejo/EjoLoader.tsx on chanrainigeria, written again cleanly here with CSS only and no extra package, and a small line "Powered by EJO 100". The words come from a server setting, so that they can be changed or removed. This is the only place where that name may appear.
- [x] With reduced motion on: a still logo, briefly.

## 12. Finish
- [x] Open every page on a phone, a tablet and a desktop. On each one, open the picture viewer, move every slider, and check that captions, titles and text share one left line.
- [x] Map cards: replace the general lines with the companies in material/CONTACTS.md.
- [x] Look at every page once more beside the two reference sites. List what is still weaker, then fix it.
