# What's On Gero: Astro directory experiment

An experiment in generating the business directory with [Astro](https://astro.build). It is data-driven: one Markdown file per business, validated at build time, and every profile page generated from a single template based on `../business-profile.html`.

**Everything lives in this `astro-directory/` folder.** The existing site files at the repo root (`index.html`, `business-profile.html`, `submit-business.html`, `assets/`) are not modified. Styles, fonts and images used here are duplicates of those originals.

The listings under `src/content/businesses/` are **placeholder / fake data** for testing.

## Quick start

```sh
cd astro-directory
nvm use            # Node version from .nvmrc
npm ci             # install exact locked versions
npm run dev        # http://localhost:4321
```

| Command                          | What it does                                               |
| -------------------------------- | ---------------------------------------------------------- |
| `npm run dev`                    | Local dev server with hot reload                           |
| `npm run build`                  | Type-check, build the static site to `dist/`, index search |
| `npm run preview`                | Serve the built `dist/` locally (search works here)        |
| `npm test`                       | Unit tests (Vitest)                                        |
| `npm run lint` / `format`        | ESLint / Prettier                                          |
| `npm run new:business -- "Name"` | Scaffold a new listing                                     |

## Managing businesses

Each business is a folder under `src/content/businesses/`. **The folder name is the URL**:

```
src/content/businesses/cafe-fleur/
  index.md            → /directory/cafe-fleur/
  gallery-1.jpg       (photos live next to the listing)
```

### Add

```sh
npm run new:business -- "Cafe Fleur"
```

Fill in `src/content/businesses/cafe-fleur/index.md`, add photos to the same folder, set `status: published`. Use `src/content/businesses/cafe-fleur/index.md` as the reference example.

The build **fails with a clear message** if anything is wrong. Some examples:

- missing required fields, or a short description over 140 characters
- a description over 1,000 characters
- a link that is not `https://`
- a Facebook or Instagram field that is not a facebook.com or instagram.com URL
- opening hours not written as `"HH:MM"`
- a postcode that is not 4 digits, or an unknown state
- an unknown category
- raw HTML in the description

### Edit

Edit the `index.md`. Templates never need to change.

### Feature on the home page

Add `featured: true` to a published listing. The home page "Featured Businesses" carousel shows every featured listing A–Z (up to `homeFeaturedLimit` in `src/site.ts`, currently 8), using its first gallery photo, primary category, suburb and rating. Remove the line to un-feature it. If nothing is featured, the carousel is hidden.

### Remove

- **Temporarily:** set `status: archived` (or `draft`). The page is no longer generated.
- **Permanently:** delete the folder.

If a page has been public, consider adding a redirect in `astro.config.mjs` (`redirects: { "/directory/old-slug/": "/directory/" }`).

### Rename (change URL)

Rename the folder and add a redirect from the old URL.

### Address

Write the address in parts. The page shows it as one line ("186 Marine Terrace, Geraldton WA 6530"), and Google gets each part separately:

```yaml
location:
  street: 186 Marine Terrace # optional: leave out if there's no street address
  suburb: Geraldton # the real suburb; shown on cards and in page titles
  state: WA # defaults to WA
  postcode: "6530" # in quotes
  geo: { lat: -28.7774, lng: 114.6146 } # optional, from Google Maps
```

### Categories

Categories are defined in `src/content/categories.yaml`. The key is the URL (`/directory/category/<key>/`). A business lists categories by key, primary first. Categories with no published businesses get no page.

A category can set `schemaType`, the [schema.org](https://schema.org/LocalBusiness) type Google sees for businesses whose **primary** category it is (e.g. `Restaurant`, `Plumber`). Without one, the parent category's type is used, then plain `LocalBusiness`. Allowed values are listed in `src/lib/schema-types.ts`.

## Search

`/search/` is powered by [Pagefind](https://pagefind.app): `npm run build` indexes the generated profile pages into `dist/pagefind/`, and the browser downloads only the small index chunks a query needs, so it stays fast with thousands of listings. No server or third-party service is involved.

- **What is indexed:** only business profiles (the `data-pagefind-body` block in `pages/directory/[slug].astro`): name, categories (weighted higher), suburb and descriptions. Contact details, hours and owner info are excluded.
- **Filters:** results can be narrowed by category; suburb is indexed as a filter too, ready for a future suburb filter.
- **Locally:** the index only exists after a build. In `npm run dev` the search page shows a hint; use `npm run build && npm run preview` to try it.
- **Entry points:** the home page hero, the directory pages and `/search/?q=…` links all go to the search page.

## Maps

Each profile's Location box embeds a Google Map. It uses the listing's `geo` coordinates if set (exact pin), otherwise the business name and address. The map loads only when scrolled near.

- **No setup needed:** without a key, it uses Google's keyless embed. It works, but Google doesn't officially document it, so it could change.
- **Recommended for production:** create a free [Maps Embed API](https://developers.google.com/maps/documentation/embed/get-api-key) key, restrict it to the site's domain (it is visible in the page), and set `GOOGLE_MAPS_EMBED_KEY` in Netlify's environment variables (see `.env.example`). Maps then use the official API.

## Structured data (for Google)

Pages include schema.org JSON-LD that visitors don't see:

- **Business profiles:** the business (type from its primary category, address in parts, contact, hours, coordinates if set) and its breadcrumb trail.
- **Home page:** `WebSite` and `Organization` (site name, logo from `SITE.logo`, social profiles).

Ratings are shown on the page but deliberately **not** sent to Google: they come from other sites, and Google only allows rating markup for reviews collected on this site. Test a deployed page with [Google's Rich Results Test](https://search.google.com/test/rich-results).

## Submit-business form (Netlify Forms)

`/submit-business/` posts to [Netlify Forms](https://docs.netlify.com/forms/setup/): no backend code. Netlify finds the form in the built HTML at deploy time and stores submissions in the Netlify UI. After submitting, visitors land on `/submit-business/thanks/`.

One-time setup in Netlify:

1. **Enable form detection:** _Site configuration → Forms → Enable form detection_, then redeploy. Without this, submissions are not captured.
2. **Notifications:** _Site configuration → Forms → Form notifications → Add notification → Email notification_, to email new submissions to the team. Leave the subject blank there: the form sets it ("New listing: <business name> (<submission id>)"), and the form's subject overrides the UI anyway.
3. **Spam:** submissions go through Akismet automatically, and the form has a honeypot field (`bot-field`). Flagged submissions appear under _Spam submissions_.

Submissions are **not published automatically**. Validation in the browser mirrors the listing schema, but treat submissions as untrusted: the build-time schema checks are the real gate.

### Turning a submission into a listing

1. Run `npm run new:business -- "Business Name"`. It creates `src/content/businesses/<slug>/index.md` as a draft.
2. Copy the submission into it:

   | Submission field                   | In `index.md`                | Notes                                                                                                             |
   | ---------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------- |
   | `business_name`                    | `name`                       | Quote it if it contains `:` or `#`                                                                                |
   | `category`                         | `categories: [<key>]`        | Already a key from `categories.yaml`. Add more if they fit, primary first                                         |
   | `short_description`                | `shortDescription`           | Quote it. Max 140 characters                                                                                      |
   | `full_description`                 | Text below the closing `---` | Markdown is fine, HTML is rejected. Max 1,000 characters                                                          |
   | `street_address`                   | `location.street`            | Leave the line out if blank                                                                                       |
   | `suburb`                           | `location.suburb`            |                                                                                                                   |
   | `postcode`                         | `location.postcode`          | In quotes: `"6530"`                                                                                               |
   | `phone_number`                     | `contact.phone`              |                                                                                                                   |
   | `public_email`                     | `contact.email`              | Leave out if blank                                                                                                |
   | `website`, `facebook`, `instagram` | `contact.website` etc.       | Leave out if blank. Open each link to check it's real                                                             |
   | `contact_name`                     | `owner` (optional)           | _Hidden for now (see below)._ Only if they're happy to be named on the profile; otherwise keep it out of the file |
   | `contact_email`                    | **Not in the file**          | _Hidden for now (see below)._ Private: for contacting the submitter only                                          |
   | `consent`                          | **Not in the file**          | Must be `yes`; the form won't submit without it                                                                   |

3. Add what the form doesn't collect: `hours`, photos (in the same folder, listed under `gallery`), and optionally `geo` from Google Maps.
4. Set `status: published` and run `npm run build`. Any mistake stops the build with a message naming the file and field.

Formatting rules that trip people up:

- Indent with **2 spaces**, never tabs.
- Times are 24-hour and quoted: `"06:30"`, not `6:30am`. A day with no hours is `closed`.
- Postcode in quotes: `"6530"`.
- Quote any text that contains `:` or `#`, or starts with a quote mark.
- Photo paths start with `./`; max 8 photos, each with an `alt` description.
- Photos: landscape 4:3 (1440×1080 or larger) works best, with the subject near the centre. Portrait photos are fine in the gallery (shown whole), but the **cover** (first photo, or `cover: ./photo.jpg`) is cropped to about 2:1 for cards and share previews, so make it landscape. The build warns when it isn't.

Use `src/content/businesses/cafe-fleur/index.md` as a complete example.

The form's "Your Details" section (`contact_name`, `contact_email`) is switched off for now. To bring it back, set `showYourDetails = true` at the top of `src/pages/submit-business.astro`.

## Deploying to Netlify

`netlify.toml` at the repo root sets the base directory to `astro-directory/`, runs `npm run build` and publishes `dist/`. Node comes from `.nvmrc`. Set `SITE_INDEXABLE=true` as an environment variable for the **Production** context only once the real domain is live.

## Project structure

```
src/
  content.config.ts        Schema for businesses and categories (the data contract)
  content/                 Listing data (Markdown + photos) and categories.yaml
  pages/
    directory/[slug].astro                       Business profile template (one for all)
    directory/[...page].astro                    Directory, paginated
    directory/category/[category]/[...page].astro  Category listings, paginated
  components/site/         Header, Footer, CTA, Breadcrumbs
  components/business/     Profile building blocks (Gallery, ContactInfo, OpeningHours…)
  lib/                     Pure helpers + unit tests (hours, ratings, related, JSON-LD, safety)
  layouts/BaseLayout.astro <head>, SEO and Open Graph tags, structured data
  styles/                  SCSS (ported from the original templates)
public/                    Fonts, static images, _headers
```

## Security notes

- **Output is static HTML.** There is no server or database to attack at runtime.
- **Escaping:** all listing fields are escaped by Astro. Raw HTML in descriptions is rejected at build time; Markdown is fine. `set:html` is banned by lint, except for JSON-LD, which is escaped by `serializeJsonLd`.
- **CSP:** Astro emits a hash-based `script-src`/`style-src` CSP per page (`security.csp`). If you add third-party scripts such as Google Tag Manager, add them to the CSP config or they will be blocked.
- **Security headers:** HSTS, `frame-ancestors`, nosniff, Referrer-Policy and Permissions-Policy live in `public/_headers`. That file works on Netlify and Cloudflare Pages; on Vercel, move them to `vercel.json`.
- **Search indexing:** controlled by `SITE_INDEXABLE` (see `.env.example`). It defaults to `noindex` and should be set to `true` only for production.
- **Dependencies:** versions are pinned exactly and the lockfile is committed. `ci.example.yml` is a ready-made CI workflow (`npm audit`, lint, tests, build; actions pinned to commit SHAs). Copy it to `.github/workflows/` at the repo root to enable it.
- **Forms:** submit-business is handled by Netlify Forms (Akismet spam filtering + honeypot; see above). The newsletter form is not wired to a backend yet.
- **Search page CSP:** Pagefind runs WebAssembly, so `/search/` alone adds `'wasm-unsafe-eval'` to its `script-src`. No other page allows it.
