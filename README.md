# BrewChoice

BrewChoice is an English-language coffee maker guide with a catalog, a recommendation quiz, side-by-side comparisons, a kitchen fit checker, and brewing calculators with browser-local saved recipes. Model specifications reference manufacturer pages for the US market. Purchases take place on the linked merchant's site.

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

## Deploy from GitHub to Cloudflare

Connect the repository to a Cloudflare Workers project named `brewchoice`. Select `main` as the production branch and use the repository root as the build directory.

| Setting | Value |
| --- | --- |
| Build command | `npm run build:production` |
| Deploy command | `npm run deploy` |
| Static output directory | `dist` |
| Public address | The `workers.dev` subdomain assigned to the project |

In Cloudflare's build environment, set `PUBLIC_OPERATOR_NAME`, `PUBLIC_CONTACT_EMAIL`, and `PUBLIC_POLICY_EFFECTIVE_DATE` (`YYYY-MM-DD`). These are published on policy or contact pages. Production builds validate these values before generating the site. Cloudflare supplies deployment credentials to its Git integration. To check the upload locally without publishing, run `npm run build` followed by `npm run deploy:check`.

Catalog records and their sources are in `src/catalog.mjs`. Add approved store links to `merchantLinks` and authorized price quotes to `offers`. A store link can be displayed on its own, while the price requires a current, time-limited quote.

The reviewed pages in `src/seo.mjs` have search metadata and are included in `/sitemap.xml`. The public template applies `noindex` to other routes, including saved views and deal pages without verified offers.


The production hostname is `brewchoice.cc`. After the first successful production deployment, add it under the Worker’s **Domains** tab as a **Custom Domain**. Verify that the HTTPS homepage, Coffee Maker Finder, Privacy Policy, Terms of Use, and Contact page load on the custom domain.
