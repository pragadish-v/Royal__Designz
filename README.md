# Royal Designz

**Live site:** [Royal Designz Site](https://pragadish-v.github.io/Royal__Designz/)

Single-page site for a men's bespoke clothing studio. ...
# Royal Designz

Single-page site for a men's bespoke clothing studio. Vite + React + TypeScript + Tailwind CSS, with framer-motion for animation and three.js for the signature gallery only.

```bash
npm install && npm run dev
```

Production build: `npm run build` (output in `dist/`).

## Deploy to GitHub Pages

The `main` branch is built and deployed automatically with GitHub Actions. In the repository's **Settings → Pages**, set **Build and deployment → Source** to **GitHub Actions**. The Vite build is configured for the `/Royal__Designz/` project-site path.

## What to swap

Everything you are likely to change lives in **`src/data.ts`**:

- `WHATSAPP_NUMBER`, phone numbers, Instagram and Maps links, studio timings
- Every image URL (hero, six styles, signature designs, rack, film columns, reels, groom collection)
- `FILM.url` and `FILM.poster` for the studio film (currently a placeholder clip)
- Button wording (`CTA`), so a label stays identical wherever it appears

Images are Unsplash placeholders. Replace them with your own photos. Images used by the **Signature designs** gallery are loaded in WebGL, so they must come from a host that sends CORS headers (Unsplash and most CDNs do; a plain file server may not). If any image fails to load, the site shows a quiet crest panel instead of a blank gap.

The placeholder text for the reels, rack pieces and groom outfits (titles, fabrics, work notes, tags) is sample copy. Edit it in `src/data.ts` to match your real pieces.

## Structure

```
src/
  data.ts                    all URLs, numbers and copy constants
  App.tsx                    section order
  components/
    ui/                      arc-gallery, card-deal, button, crest, gold-frame, safe-image, reveal
    sections/                hero, styles, signature, process, rack, film, reels, groom, visit
    navbar.tsx  preloader.tsx  floating-dm.tsx  smooth-scroll.tsx
  lib/                       hooks, scroll helpers, utils
```

## Behaviour notes

- No cart or checkout. Every action opens WhatsApp with a pre-filled message naming the design, or calls a number.
- `prefers-reduced-motion` is respected: smooth scrolling, the intro, parallax, marquees, card dealing and reel autoplay are switched off or simplified.
- WebGL is used only in the Signature designs gallery, which pauses when off screen and falls back to a swipeable row if WebGL is unavailable.
- The rack, reels and groom carousel use CSS transforms and light JS.

## Changing the logo, dress names and photos

**Logo.** Replace `public/logo.png` with your new file (keep the name `logo.png`, use a transparent PNG). The favicon is `public/favicon.png`. The logo path is the `LOGO` constant in `src/data.ts`.

**Dress names and photos.** Open `src/data.ts`. Each list has a `name` and an `image`; edit those two lines and the whole site updates, including the WhatsApp message, which uses the name automatically.

| What you see on the site | List in `src/data.ts` |
| --- | --- |
| Hero background | `HERO_IMAGE` |
| Six style arches | `STYLES` |
| Signature designs (3D arc) | `SIGNATURE` |
| The rack (front and back photo) | `RACK` |
| Reels | `REELS` |
| Groom collection | `GROOM` |
| Photo columns beside the film | `FILM_COLUMNS` |
| Studio film | `FILM.url` and `FILM.poster` |

To use your own photo, save it in `public/images/` and write `local("file-name.jpg")` instead of the Unsplash link.

To add a piece to the rack, copy one line in `RACK`, give it a new `id`, a `name`, a `category` (one of the six styles) and its photos. The filter counts and the "pieces" caption update on their own.
