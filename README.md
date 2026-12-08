# 5K-Ranch

Multi-page static website for 5K Ranch (Brookesmith, Texas), built from the approved interactive prototype (`5K_Ranch_Interactive_Prototype_v2`). All copy comes from that prototype.

Pages: `index.html` (hero, mission, Hartebeest return, 5K Engine), `species.html`, `genetics.html`, `management.html`, `stories.html`, `partners.html`, `sister.html`, `404.html`.

- No framework and no build step: plain HTML, one stylesheet (`css/site.css`) and one script (`js/site.js`).
- Prototype modals and forms (species, creator, partnership, genetics) are built by `js/site.js`. Submitting a form only shows the prototype message; nothing is sent anywhere until a real destination is connected.
- Animations: staggered hero reveal, drawn horn line art, drifting gold dust, scroll reveals, spotlight hover on cards, animated tabs/filters/timeline, animated modals, and cross-page fade transitions where the browser supports them. Everything is switched off for visitors who prefer reduced motion.
- Species art is original line-art, not photography. Real ranch photos should replace it later (the prototype itself has no species photos).
- `images/logo-5k.jpg` and `images/logo-ak.jpg` are the logos supplied in the prototype. `images/logo-5k.png` is the same 5K artwork with the square corners cut away to transparent (circular alpha mask only, no redrawing); it is used for the header, footer, intro, the single scroll watermark and hover accents, and the favicon and touch icon are resized from it.

Serve locally with any static server, for example `python3 -m http.server 4173 --bind 127.0.0.1`.

## Placeholder images

`images/species-*.jpg` are AI-generated placeholder animal images (shown with a "Placeholder image" chip). Replace them with real 5K photography using the same file names.

## Night and day themes

Night (dark and gold) is the design baseline. Day mode (warm ivory and stone, deep antique gold) is switched with `data-theme="day"` on `<html>`, which overrides the colour variables at the top of `css/site.css`. A head script applies the saved choice (`localStorage` key `5k-theme`) before first paint, falling back to `prefers-color-scheme` on a first visit and to night otherwise. The header toggle (`.themeToggle`) is wired in `js/site.js`.

## Hosting on Azure Static Web Apps (not yet live)

The repository is prepared for Azure Static Web Apps via `staticwebapp.config.json` and `.github/workflows/azure-static-web-apps.yml`. No Azure resources or DNS changes have been made yet.

- **Resource to create:** Azure Static Web App on the **Free** plan, in resource group `<RESOURCE_GROUP>` and region `<REGION>` (for example `centralus` or `eastus2`), deploying from the repo root (`/`) with no build step.
- **Deployment token:** copy the Static Web App deployment token from Azure and store it as a GitHub Actions repository secret named `AZURE_STATIC_WEB_APPS_API_TOKEN` (Repository **Settings -> Secrets and variables -> Actions**). Until this secret is added, the deploy workflow skips cleanly without failing on `main` or pull requests.
- **Custom domain (`5k-ranch.com`) — not yet done:**
  1. In the Azure Static Web App, add `5k-ranch.com` (apex) and `www.5k-ranch.com` under **Custom domains**.
  2. Add the validation `TXT` record and the `ALIAS`/`ANAME` (or `A`) record for the apex and `CNAME` for `www` at the DNS host when ready to cut over from GoDaddy.
  3. Wait for Azure to validate the records and issue the managed TLS certificate before retiring the old site.
