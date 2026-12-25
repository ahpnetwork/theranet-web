# TheraNet website

The marketing site for TheraNet, built with [Astro](https://astro.build) as plain static pages.

| Command | What it does |
| --- | --- |
| `npm install` | Install |
| `npm run dev` | Work on it locally |
| `npm run check` | Check types |
| `npm run build` | Build into `dist/` |

- **Name, links, menu and contact details** live in `src/site.ts`.
- **Plans, prices, limits and features** live in `src/plans.ts`. Keep them in step with `plans.ts` and `planOffer.ts` in the app.
- **Pages** are in `src/pages/`; colours and layout are in `src/styles/site.css`.
- **App screens** in `src/assets/` are real captures of the app with an invented clinic and patients. Keep their real colours. Files ending in `-phone` are versions for small screens.
- **The body chart** is a blank chart plus one transparent layer per colour, which fade in one by one.
- **The free FM chart** (`/fm/`) is the app's own FM screens in `src/fm/app/`, copied by `npm run sync-fm -- <path to the app>`. Never edit that folder by hand. Around it, `src/fm/store.ts` keeps patients in the browser only and `src/fm/FmTool.tsx` is the page.

When the domain is connected, change `SITE.url` in `src/site.ts`. Before launch: fill in `LEGAL`, have a lawyer check the privacy and terms pages, and set `launched: true` in `src/site.ts` (until then search engines are told to stay away), and point `signUp` at a direct sign-up link once the app has one.

## Hosting

Cloudflare builds and serves the site from this repository. Settings: build command `npm run build`, deploy command `npx wrangler deploy`. `wrangler.jsonc` says what to serve, and `public/_headers` sets the security headers. The script rule also blocks Cloudflare's visitor analytics, because the Privacy page says there are none; change both together. Don't use `no-transform` for that: it turns compression off. Don't add a long cache time for `/_astro/*`: Cloudflare also applies it to "not found" answers, so a file missed during an update would stay missing.
