# Product photography specification

**New photography is the single biggest premium upgrade available to this site.** Almost every current product photo is only 350 to 400 px wide (see `client/src/data/image-dims.json`). That is fine for a small card, but it looks soft on the product page on a laptop or a high-density phone. No code can add detail that is not in the photograph, so the interface presents the photos at or below their native size instead of enlarging them.

## What to shoot, per product (15 products; 12 with prices)

| Shot | Purpose | Notes |
|---|---|---|
| 1. Front of the pack, straight on | Main image, cards, search results, social share | Label fully readable, pack upright, centred, 10 percent clear space around |
| 2. Back of the pack with the label | Trust: manufacturer, weight, MRP, address | Whole label flat and sharp; no glare |
| 3. Side or three-quarter view | Shows depth and pack type (pouch, foil, tin, jar) | 30 to 45 degrees |
| 4. Contents close-up (texture) | Shows the viboothi, powder, tablet or ball itself | Macro, even light, a clean small bowl or plate |
| 5. Scale shot | Shows real size | Pack beside a hand or a common object |
| 6. In-use shot (optional) | Pooja plate, dhoop burner | Only if it can be set up authentically |
| 7. Cut-out (transparent PNG, then WebP) | Spotlight stage and cards | Clean edge, soft shadow added by the site, not baked in |

Pack-size families (for example the four pouch sizes of Pouch Packing Viboothi) need one shot of all sizes together, plus one of each size if the pack looks different.

## Technical requirements

- Minimum **2000 px on the long edge** (3000 px is better); sRGB; shot from a tripod.
- Neutral background (white or very light grey), or a transparent cut-out for shot 7.
- **Consistent light**: soft, from the same side for the whole set (a light tent or two softboxes). No flash glare on foil packs. Consistent white balance across all products.
- Same camera distance and framing for the same shot type, so cards line up.
- Deliver the original (JPEG at high quality or RAW) and do not pre-compress. We will make the web versions.
- Naming: `<product-slug>/<nn>-<shot>.jpg`, for example `special-javvathu-scented-viboothi/01-front.jpg`, `.../02-back.jpg`, `.../04-texture.jpg`. Slugs are in `client/src/data/products.js`.
- Also welcome: one photograph of the shop front and the founder's portrait scanned at 2000 px or more, plus a 1920 px wide set of banners **without text baked in** (text is then real, searchable and translatable).
- Written confirmation that the shop owns the rights to every image supplied.

## Which existing images are weakest (judged by pixel size; confirmed by eye in the 1440 px screenshots)

1. Single-photo products: **Sandal Scented Powder Pouch** (only 1 photo), and products with 2 photos: **Stand Up Pouch Viboothi**, **Special Panchamirtham**.
2. The wide 700x350 pairs (**Pouch Packing Viboothi** 01 and 02, **Regular Sandal** 03) look soft when shown large.
3. Cut-outs under 260 px wide: **Plain Viboothi** `04`, **Pouch Packing** `03trans`, **Javvathu Powder** `01trans`, **Hand Made Paper Packets** (244 px). These sit on the spotlight stage and cards.
4. Hero banners (1920x900) carry baked-in text and a busy composition; they are sharp enough, but alt text cannot carry their text.

## After new photos arrive

Run `npm run images:manifest` (updates width/height attributes), then `npm run og-images`. Responsive sizes (400/800/1200 or similar) become worthwhile at that point and can be generated then.

## Hero banners

The home hero banners (1920x900) carry their red, text and composition inside the artwork, so no code change can retune them. Owner decision (final): leave the current banners as they are. When new hero banners are made, shoot or design them together with the new product photography, so colour, lighting and layout match the product shots and the palette (variant B, turmeric-led), and keep any text out of the image.
