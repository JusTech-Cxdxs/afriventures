# Owner's third review, 29 December, night

These points replace anything different in the earlier lists. Tick each line after checking it on a phone and a desktop, in light and dark.

## 1. The opening films start by themselves
- [x] Reason found: an iPhone in Low Power Mode refuses to start any video before a touch. Copied in a test, it gives exactly what the owner sees: only pictures, and the film plays after a swipe. In a normal browser the films already start by themselves.
- [x] When the browser refuses the film (SlideFilm, onRefused), show the same film as a moving picture in its place: material/opening/opening-film-phone.avif and assembly-phone.avif (2.0 MB and 1.0 MB), with the .webp files for older phones, in a `<picture>`. Fetch them only after a refusal, never otherwise.
- [x] The slide then stays for one full play of the film (17 seconds and 7.8 seconds), exactly as with the video. Each time the slide comes back, the moving picture starts from its first frame. If a touch lets the real film start, do not restart what is already showing.
- [x] Order on page load, with no touch: film 1, film 2, then the pictures one after another, then round again. Give the video element autoplay, muted and playsinline in the HTML itself as well.
- [x] Test it in both ways: normally, and with play() refused until the first touch. With reduced motion, or when the visitor asks to save data, the still pictures stay.

## 2. Slider controls at the bottom
- [x] On phones the lines and arrows were moved to the top of the picture. Move them back to the bottom of the opening, below the buttons, with the design they have now. They stay clear of the figure cards that rise over the opening. The cookie panel may cover them until the visitor answers it.

## 3. Corporate video
- [ ] Put the cover back as it was before: the photograph of the Sagamu plant (pictures.sagamuPlant) with the large play button, the title and the length. No globe, lines or specks on it.
- [ ] Keep this, the owner likes it: any "Watch our corporate video" button plays the video at once, without going to a section.

## 4. "Touching Lives Across Africa" in the footer
- [ ] Bring the globe here, on every page. In the band above the footer: the words on the left, and the upper part of a slowly turning globe on the right, rising from the lower edge, facing Africa. On phones the globe rises behind the words, faint enough for them to stay easy to read.
- [ ] A real turning globe, drawn in light from the shapes already used by the map: soft green land on the dark green, Africa brighter, small points on the countries where the group works, thin arcs of light travelling between them, and a few drifting specks. The light keeps passing over the words.
- [ ] Keep it short: at most about 9rem high on phones and 11rem on a desktop. The words stay "Touching Lives Across Africa", which is the company's own line.
- [ ] It moves only while it is on screen, and it must not slow the page. With reduced motion the globe stands still.

## 5. Footer
- [ ] Remove the "Vehicle brands" row completely. The partner logos stay on the homepage line and on the business pages only.

## 6. Phone menu
- [ ] Remove the email, phone and address from the menu, so that it is open and clear. They stay on the Contact page and in the footer. When the AI assistant is built, they also go under Contact inside it.
- [ ] Theme choice: one low row, about 44 px high, with a small icon and its word side by side in each of the three parts: Light, Dark, Device. No word goes onto a second line. The full name "Same as my device" stays as the label for screen readers and in the desktop menu.
