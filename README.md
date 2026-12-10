# NIGHTLUX Philippines

A static React, TypeScript and Vite storefront for NIGHTLUX automotive LED bulbs.

## Local setup

Use Node.js 22.18+ or a current Node.js LTS release supported by Vite.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The build includes TypeScript checking. To run the browser suite, run `npx playwright install chromium`, then `npm run test:browser` after building. Set `NIGHTLUX_BROWSER=msedge` to use an installed Microsoft Edge instead. Screenshots are saved under `test-results/`.

## Catalog and media

Edit prices and pair-rated specs in `src/data/products.ts`. The catalog, comparison and inquiry messages share that dataset. If the five currently equal non-H4 prices diverge, split the grouped display in `src/main.tsx` and update the tests.

| Site media | Original |
| --- | --- |
| `landscape.mp4`, `landscape.webp` | `Landing Page Videos/Landscape.mp4` (1280 × 720) |
| `portrait.mp4`, `portrait.webp` | `Landing Page Videos/portrait.mp4` (720 × 1280) |
| `s3.webp`, `s3-alternate.webp` | `MODELS/s3/s3 no1.jpg`, `MODELS/s3/s3 no2.jpg` |
| `s2.webp`, `s2-alternate.webp` | `MODELS/s2/s2 no 1.jpg`, `MODELS/s2/s2 no 2.jpg` |
| `s1.webp`, `s1-alternate.webp` | `MODELS/s1/s1 no1.jpg`, `MODELS/s1/s1 no2.jpg` |
| `wordmark.webp` | Crop from `pricing/b103d820-f992-44ed-973b-8daf2209cbc8.jfif` |
| `favicon.webp` | `695846363_122096952567318453_5440059633575399637_n.jpg` |

The hero loops the full supplied landscape and portrait videos with audio removed. The poster images are frames from the original videos. The six cards in NIGHTLUX in Action use the correspondingly numbered files in `VIDEO ADS/`. Optimized video copies and poster frames live in `public/media/ads/`, and muted previews autoplay while their cards are in view. The full clip opens in a dialog. The photo gallery uses WebP copies of the ten numbered images in `ASSETS/photos/`. The published pair ratings follow the seller’s price-list artwork, which matches the implementation brief.

## Vercel

Select the Vite preset and run `npm run build` with `dist` as the output directory. The storefront uses anchor navigation and requires no rewrites or environment variables. When the production domain is confirmed, use an absolute production URL for the Open Graph image and add the canonical URL and sitemap.
