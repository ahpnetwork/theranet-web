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

Before launch: fill in `CONTACT` and `LEGAL`, have a lawyer check the privacy and terms pages, and set `launched: true` in `src/site.ts` (until then search engines are told to stay away), and point `signUp` at a direct sign-up link once the app has one.
