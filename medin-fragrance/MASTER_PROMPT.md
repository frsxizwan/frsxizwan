# Master prompt: MÉDIN Fragrance website

Copy everything below the line into your AI builder and attach your logo and artwork. Change anything inside `[square brackets]` first. The numbers were measured on the reference site at 1440 × 900.

---

You are a senior creative developer. Build a complete, production-quality website for **[MÉDIN Fragrance]**, a **[Malaysian perfume brand founded in 2015 by Fitri Pahimi, known for scents inspired by Malaysian culture, folklore, film, landmarks and wildlife]**.

Match the layout, proportions, section order, interactions and motion of **https://www.agrumeafarm.it/en** as closely as you can. Write original code. Use only my logo, artwork, words and colours: do not use Agrumea's logo, illustrations, photos, text, icon shapes or font files.

## 1. Technical rules

- Static site: `index.html`, `css/style.css`, `js/content.js`, `js/main.js`, `assets/`. No build step. It must also work when I double-click `index.html`.
- **Every word, price, link, product and image name lives in `js/content.js`.** Every colour, font, radius and spacing value lives in `:root` in `css/style.css`. I will edit these by hand, so name things plainly and comment each section.
- Two languages, [English and Bahasa Malaysia], switchable in the header. Store text as `{ en: "", ms: "" }`.
- Pages are hash routes: `#home #collection #notes #experience #about #reviews #contact #privacy`, plus one page per product (`#harimau`) and a jump per series (`#kl`, `#zoo`). Back, forward, reload and direct links must work.
- Libraries, stored locally: GSAP + ScrollTrigger (reveals, scroll-linked motion), Lenis (smooth scroll), Matter.js (contact page only).
- Works from 360 px to 1920 px with no sideways page scroll. Visible keyboard focus, real links and buttons, alt text, Escape closes the menu. With `prefers-reduced-motion`, show everything in its final state.
- Finished work only: no lorem ipsum, no TODO comments, no dead links. If a fact is missing, leave it out and list it for me at the end.

## 2. Look

| Token | Reference | Mine |
| --- | --- | --- |
| Page background | cream `#FDF3EB` | `[#FFF7F2]` |
| Text | burgundy `#762530` | `[#2B0F12]` |
| Titles, menu, accents | orange `#E94E1B` | `[hibiscus red #D8281F]` |
| Highlight band | amber `#F39200` | `[#F3A92B]` |
| Product cards | `#FFE9D7` | `[#FFE4D8]` |
| Footer | burgundy | `[#1D090C]` |

- Display type: elegant high-contrast serif, all capitals, regular weight, line-height about 1. Mine: `[Bodoni Moda, to echo the logo]`. Body: clean geometric sans. Mine: `[Jost]`.
- Sizes at 1440 px, fluid with `vw`: page title 205 px, product title 176 px, section title 128 px, cover statement 113 px, intro text 32/42 px, body 16 to 20 px, labels 14 to 15 px semibold.
- 12 columns, 30 px gutters, 13 px between cards, 15 px corner radius, 200 px between sections, 100 px inside intros.
- Ornament: the reference uses a small 18 px diamond above and below centred text, in the menu and in the cursor. Use `[our hibiscus mark]` instead.

## 3. On every page

- **Header:** two 37 px language circles on the left (active one filled), logo centred (135 × 116 px), "Menu" pill (90 × 37 px) with a 37 px accent disc on the right. The logo slides away on scroll. The buttons hide when scrolling down and return when scrolling up.
- **Menu:** full-screen accent colour, wipes down from the top. Four huge capital links step diagonally to the right, separated by thin lines that draw from left to right. Letters roll up one by one. The current page is light with the ornament beside it. Small links at bottom left: Reviews, About, Contact, Shop ↗. The pill text rolls from "Menu" to "Close" and the disc becomes an ×.
- **Titles:** each letter rises from behind a mask with a slight rotation, about 0.03 s apart. Paragraphs reveal line by line. Keep the font's kerning.
- **Page change:** an accent-coloured panel wipes up, shows the mark, then wipes away.
- **Cursor label:** a white pill with the ornament follows the pointer over sliders: "Discover the scent" or "Drag".
- **Section pills:** on long pages, a frosted white pill fixed at the bottom centre lists the sections. The active section has an accent pill that slides between items. It appears after the intro and leaves before the footer.
- **Footer:** dark, giant wordmark (75% of the width, right-aligned) rising on scroll, then four columns: mark and copyright, page links, addresses, social links with a question and email. A thin line, then privacy and a credit.
- **Page hero** (Collection, Notes, Experience, About): giant title at the top; below it a rounded picture, inset about 42 px, that grows to full width as it scrolls and is 130% of the screen height, with slow parallax and a dark tint. A centred light statement is revealed on top. Then the intro: ornament, 32 px centred paragraph, ornament.

## 4. Pages

1. **Home:** one screen, no page scroll. An endless wheel of products: each item is `[the bottle in front of its tube]`, about 500 px high, spaced 30% of the screen width. Items tilt with distance from the centre, drop slightly, shrink and blur at the edges. Mouse wheel, drag, touch and arrow keys turn it and it snaps to the nearest product. Click opens the product. Behind it, a large shape 1106 px wide rises from y = 428 px and turns with the wheel. Mine is `[a red five-petal hibiscus]` with our tagline running around it: `[Jenama lokal haruman terpaling Malaysia]`. At the bottom: product name, "Scroll to discover", and a privacy link at bottom left.
2. **Collection** (reference: Pantry). One section per series, each with a different layout:
   - `[Kuala Lumpur]`, our signature series, comes first: title, centred text, then our illustrated city map at 60% of the width with its white paper blended into the page. Beside it, a list of the scents and their notes that stays in view while the map scrolls. Each landmark that has a scent is clickable; pointing at a landmark highlights its name and the other way round. On phones the map comes first, then the list. Then a row of product cards.
   - `[SriKandi]`: title; picture 796 × 574 px on the left, text at the top right and size chips (outlined circles) at the bottom right; row of 334 × 437 px product cards. Between the picture and the cards, a 1147 px wide 16:9 film `[SriKandi, 1 min]`: it plays silently while on screen, and a round play button starts it again with sound and controls.
   - `[Teruna & Dara]`: title; two cards on the left, text and size chips on the right.
   - `[Studio Jalan Ampas]`: full-width scene with a 270 px title **behind** the cut-out figures, the two moving at different speeds; centred text, chips, cards.
   - `[Zoo Malaya]`: title, centred text, 913 × 559 px picture, 1147 px wide table (name, notes, size) with thin lines, cards.
   - `[Warisan]`: like SriKandi, with the picture cropped to 796 × 574 px.
   - `[Armada]`: title, centred text, two 3:4 pictures side by side (the poster and a real photo of the tubes), size chip `[30 ml]`, cards.
   - `[Hybrid]`: title, centred text, the series emblem blended into the page, a table, cards. Each product is one picture of the bottle, box and fruit together, and its page links to the two scents it is made from.
   - `[Greatest Hits]`: title, the whole poster on the left, text on the right, cards of scents picked from the other series.
   - Finish with a full-width parallax picture that runs into the footer.
   - Hovering a card lifts the bottle away and reveals its portrait.
3. **Notes** (reference: Production). One section per family: `[citrus and fruit, flowers, woods and musk, sweet and spice]`. Each has a title, short text, a two-column table (note → scents that contain it, linked and worked out from the product data) and a drag gallery with an 878 × 629 px centre slide and its neighbours showing at the sides.
4. **Experience:** hero and intro, then the highlight colour band with a three-line title and two small floating labels. Three white 1147 × 645 px cards stick and stack: each new card slides over the last, which shrinks, tilts about 3° and darkens. Card: tall picture on the left; big "01." number, title, where, the visit, what you'll find. Mine: `[1 Medin Boutique 2.0, StarParc Point, Setapak; 2 TikTok Shop and Shopee; 3 pop-ups and fragrance fairs]`.
5. **About:** hero and intro; the founder's film `[Fitri Pahimi, 4 min]` with Malay and English subtitles, loaded only when played; the grand opening poster with a short text beside it; a pinned scene where four cut-outs `[hornbill, hibiscus, rose, honey jar]` start in a cluster and scatter to the corners while a short line appears in the middle; story paragraph; full-width parallax picture with a small caption; closing paragraph; large centred picture.
6. **Reviews:** calm and easy to scan. Giant title, then one line with five stars and `[12.1K five-star reviews on TikTok Shop]`. A slider that shows one review at a time: customer photo (3:4) on the left, a short quote in the display font on the right, the scent and the masked name below. Then six short reviews in three columns under thin lines (stars, words, small photo, scent, name) and a "Show more reviews" button. Then `[At our pop-up booth]`: title, two lines of text and a row of 3:4 visitor photos to drag. Use only real reviews, in the customer's own words, and mark translations.
7. **Contact:** one screen. On the left, `[bottles, tubes, stamps and flowers]` fall and pile up with real physics and can be picked up and thrown. On the right: title, one line in the display font, address, shops, social links, question and email.
8. **Product page:** giant name; series on the left and type on the right; the bottle rises from the bottom, then climbs, tilts 17° and shrinks as you scroll. Then the verse from the label, a one-sentence description, the notes; a three-part row with thin dividers (how to wear it, size, where to buy); a drag gallery with a real product photo where I have one; up to three customer reviews of that scent; "The other scents" with a row of cards.

## 5. Content

- Contact: `[medinfragrance@gmail.com]`, `[@medinfragrance]` on Instagram, Threads and Facebook, `[@medin_fragrance]` on TikTok, WhatsApp `[60126996196]`. Prices: about `[RM89]` for `[50 ml]`; `[Armada and Hybrid, 30 ml]` `[RM89]`; `[Kuala Lumpur]` `[RM159, sold out]`. Show the price beside the size. When a scent is sold out, say so on its card and page and replace the shop links with a link to the collection.
- Voice: warm, plain, a little playful. Describe what is in the bottle and who is on the label. No superlatives beyond the tagline and no invented awards, reviews or opening hours.
- Products, one per line as `name | series | type | style | notes | verse`:

```
[Masjid Jamek | Kuala Lumpur | not printed | Unisex | Rose, Oakmoss, Amber, Oud | The fragrance resembles the scenario of Mosque as the heart of the city and the unity of the community.]
[Harimau | Zoo Malaya | Eau de Parfum | Unisex | Bergamot, Lemon, Civet, Musk | ]
[Mahsuri | SriKandi | Eau de Parfum | Unisex | Dewberry, Magnolan, Coconut, Musk | Senyummu adalah belantara hutan dan aku menikmati ketersesatanku di dalamnya.]
[A Go Go '67 | Studio Jalan Ampas | Eau de Toilette | Unisex | Strawberry, Cupcake, Whipped cream | ]
[add the rest]
```

## 6. Artwork I will attach

- Logo as SVG or a large PNG. Split it into mark, wordmark and full logo in dark, light and accent colours.
- Per product, named after the product: bottle and tube on transparent backgrounds (1300 px high), label portrait (900 px), full square artwork (1200 px). If a product has no bottle picture, show the tube on its own.
- One wide or tall picture per page hero and per series.
- Do not redraw, retouch or replace my illustrations. Only crop and cut out.

## 7. Before you finish

Open every page at 360, 768, 1440 and 1920 px in both languages. Confirm: no console errors, no sideways scroll, no title wider than the screen, dragging never opens a link by accident, every product page loads, the back button works. Then list anything you could not confirm.

## Follow-up prompts

- "Change the accent colour to `[#hex]` and check the contrast of all small text."
- "Add the scent `[Dara]` with these notes: `[...]`. Attached: bottle, tube, portrait, artwork."
- "Replace the hibiscus behind the home slider with `[shape]`. Keep the size and the rotation."
- "Rewrite the About page text using this: `[paste]`. Keep the layout and give me both languages."
- "Swap the display font to `[font]` and refit every title."
