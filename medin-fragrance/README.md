# MÉDIN Fragrance website

Open `index.html` in a browser to see the pages. There is nothing to install or build. Members, the bag, payments and the admin need the server: `SHOP.md` explains how to switch them on.

| To change | Edit |
| --- | --- |
| Any words, English or Malay | `js/content.js`, section 3 (pages) or 2 (labels) |
| Email, usual bottle size, boutique, shop and social links | `js/content.js`, section 1 |
| A scent's name, notes, verse, description, colour | `js/content.js`, section 5 |
| Which scents ride the flower on the home page | `js/content.js`, `pages.home.slider` |
| The order or layout of the series | `js/content.js`, section 4 |
| Prices, stock, promotions, orders | the admin at `/admin` once the shop is online (see `SHOP.md`). Before that: `price: 89` and `sizes: { "15 ml": 39 }` on the series in `js/content.js`, section 4, or on one scent in section 5 |
| Delivery times and the returns policy | `js/content.js`, `pages.delivery`; the short versions are `sendNote`, `sendFree` and `sendSafe` in section 8. The fees come from the admin |
| Business name, registration number, address | the admin, **Settings** |
| Words on the bag, login and checkout | `js/content.js`, section 8 |
| The five Armada bottles beside the poster | `js/content.js`, section 4, `fleet` |
| Customers' own photos on the Reviews page | `js/content.js`, `pages.reviews.shelf`; the photos are in `assets/photo/` |
| Customer reviews | `js/content.js`, section 6; their photos are in `assets/review/` |
| The rating line, the pop-up title, text and photos | `js/content.js`, `pages.reviews`; the photos are in `assets/popup/` |
| Which landmarks on the Kuala Lumpur map can be clicked | `js/content.js`, section 4, `spots` |
| Background music | put the file in `assets/sound/` and write its name at `music` in `js/content.js`, section 1. Only use music you own or have a licence for. Now: a shorter edit of "BGM Malaysia Baju Kurung Melody" by audiobay, from Pixabay (245594). How loud it plays is `VOLUME` in `js/sound.js` |
| The sound effects | `FX` in `js/sound.js`: the clink, the spray and the order chime |
| A film | replace the `.mp4` and the `.webp` still in `assets/film/` (keep the names); its title, text and subtitles are the `film` blocks in `js/content.js` |
| Colours, fonts, corner radius, spacing | `css/style.css`, the `:root` block at the top |
| Logo | the six files in `assets/logo/` (keep the names) |
| Pictures | replace the file in `assets/`, keep the name |

## Add a scent

Once the shop is online, use **Add a scent** in the admin. To add one to the files instead:

1. Put four pictures in place, all named after the scent, for example `dara`:
   `assets/bottle/dara.webp` and `assets/tube/dara.webp` (transparent background, 1300 px high),
   `assets/art/dara.webp` (label portrait, 900 px wide), `assets/scene/dara.webp` (full artwork, 1200 × 1200).
2. Copy any `{ slug: ... }` line in section 5 of `js/content.js` and change its values. Its page, card, table row and note links appear by themselves at `#dara`.
3. No bottle picture yet? Add `bottle: false` to that line and skip the bottle file. The tube is shown on its own. Delete `bottle: false` once you add the file.
4. No pictures at all? List the name and notes under `more` in its series (section 4). It appears as plain text until you have the pictures.

5. Bottle and box in one picture, like the Hybrid Series? Save it as `assets/tube/name.webp` and add `bottle: false, set: true`. `parents: ["ratna", "kesuma"]` links the two scents it is made from.
6. A customer's photo of the product: put it in `assets/photo/` and add `photo: "file name"`. It joins the gallery on the scent's page.
7. A different usual size: add `size: "30 ml"` to the series, or to one scent. More sizes beside it: `sizes: { "15 ml": 39, "30 ml": 69 }`.

## Add a review

Copy a line in section 6 of `js/content.js`. `scent` is the product's slug, so the review also shows on that product's page. `text` is what the customer wrote (use … where you cut it) and `en` is the translation the English site shows. `big: true` puts it in the large slider and needs a good photo in `assets/review/`.

## Add a pop-up photo

Save it as `assets/popup/12.webp` (810 × 1080) and add `"12"` to `photos` in `pages.reviews.popup`. Ask the people in it first, and the parents for anyone under 18.

## Add a film to a series

Put `name.mp4` (H.264) and a still `name.webp` in `assets/film/`, then copy the `film: { ... }` block from SriKandi into any other series in section 4 of `js/content.js`. `ambient: true` plays it silently until someone presses the button. `captions` is optional.

## Folders

`assets/cover` wide pictures and posters, `assets/cut` cut-outs, `assets/film` the two films and their stills, `assets/photo` photos taken by customers, `assets/review` customers' photos, `assets/popup` the pop-up booth, `assets/fonts` Bodoni Moda and Jost (Open Font License), `assets/vendor` GSAP 3.15.1, Lenis 1.3.32, Matter.js 0.20.0, qrcode-generator 2.0.4.

`MASTER_PROMPT.md` is the full brief for rebuilding or restyling the site with an AI tool.
