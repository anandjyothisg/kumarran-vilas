# Brand colours sampled from the Viboothi pack

![Swatches](brand-colours-swatches.svg)

Sampled, not guessed: `client/scripts/sample-pack-colours.mjs` reads the pack photos (`public/images/specialvibuthi/01`, `regularvibuthi/01`, `ppvibuthi/01`, `standupvibuthi/01`, `specialvibuthi/03`, `regularvibuthi/05`), keeps the pixels in each hue family (blue ribbon, yellow field) and runs k-means (k = 4) per family. Each token below is one of those cluster centres, taken from the largest cluster for the main colour and from the lightest or darkest cluster for the soft, deep and light roles. Re-run the script to see all clusters and their share.

Packs are photographed, so the sampled values carry the saturation of the photos (the blue is a vivid cobalt). They are the closest honest match to the pack; the owner can substitute exact print values (Pantone or CMYK from the pack artwork) in `src/palettes/base.css` and nothing else changes.

| Token | Hex | Where on the pack |
|---|---|---|
| `pack-blue` | `#068bf6` | The blue of the ribbon that carries the brand name (KUMARRAN VILAS / குமரன் விலாஸ்) at the top of every pack. Largest blue cluster. |
| `pack-blue-deep` | `#0d59d1` | The deeper blue at the lower edge and folds of the same ribbon. Used as the loader and page-curtain ground (white text passes AA). |
| `pack-blue-light` | `#55b9ef` | The pale blue highlight along the top of the ribbon. Used for the soft wave lines. |
| `pack-yellow` | `#fcc503` | The main yellow field of the pack. Largest yellow cluster. Chat launcher, header, send button, loader progress bar. |
| `pack-yellow-soft` | `#f9d354` | The lighter yellow where light hits the pack face. Hover state. |
| `pack-yellow-deep` | `#f0a909` | The darker, orange-leaning yellow in the folds and edges of the pack. Pressed state and rings. |

Other tones on the pack, sampled the same way but not tokenised (listed for later use): green footer band `#049013`, `#0a8941`; magenta ring around the deity picture `#f1085b`.

## Contrast (WCAG 2.1)

| Pair | Ratio | Needed | Result | Used for |
|---|---|---|---|---|
| ink on pack-yellow | 9.29:1 | 4.5:1 | pass | chat header text, launcher icon and label, send button, user bubble |
| ink on pack-yellow-soft | 10.24:1 | 4.5:1 | pass | launcher hover |
| ink on pack-yellow-deep | 7.35:1 | 4.5:1 | pass | pressed state |
| #ffffff on pack-blue-deep | 6.24:1 | 4.5:1 | pass | loader and curtain lettering, normal text |
| #ffffff on pack-blue | 3.48:1 | 3:1 | pass | large text only on the brighter blue (not used for body text) |
| pack-yellow on pack-blue-deep | 3.90:1 | 3:1 | pass | progress bar against the loader ground (non-text, 3:1) |
| pack-blue-light on pack-blue-deep | 2.84:1 | 1.5:1 | pass | wave lines: decorative only, no information |
| pack-yellow on ink | 9.29:1 | 4.5:1 | pass | yellow on maroon ink surfaces |
| ink on paper | 13.90:1 | 4.5:1 | pass | AI chat bubble text |
| pack-blue-deep on paper | 5.83:1 | 4.5:1 | pass | blue as text on paper |

Text on the new surfaces is maroon ink or white, never yellow on white. Status and errors never depend on these colours alone.
