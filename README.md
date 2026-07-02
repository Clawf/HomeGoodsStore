# Home Goods Store — discovery

> Built as a hiring task. The brief put search first, graceful handling of messy data
> second, and a clean UI third — and said to open the data and get a feel for what
> it's really like. That instruction shaped everything: I led with what I found in the
> data and the decisions it drove.

A product‑discovery page for a ~4,000‑item home‑goods catalog. The brief put
search first, graceful handling of deliberately‑messy data second, and a clean,
premium UI third — so that's the order I optimized for.

Built with **Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4**,
with **zero runtime search/UI dependencies** (the search engine is hand‑rolled).

The visual identity is applied from a provided **Claude Design** spec (warm‑neutral
palette, Hanken Grotesk + IBM Plex Mono, four card states, hero search with a live
typeahead) as a presentation layer over the working logic below — the search engine,
messy‑data handling, and facets are unchanged from how they behave underneath.

---

## Quick start

**Prerequisites:** Node.js **20.9+** (Next 16 requirement) and npm.

```bash
npm install
npm run dev          # http://localhost:3000  (or: npm run dev -- -p 3200)
```

The catalog lives at [`public/items.json`](public/items.json) and is fetched by the
browser on load. Other scripts:

```bash
npm run build        # production build (Turbopack) — static prerender
npm start            # serve the production build
npm run lint         # ESLint (flat config)
npx tsc --noEmit     # typecheck
```

---

## What I built

- **Live, forgiving search** (debounced ~150 ms, no submit button) across
  title + brand + category + tags + description, with field‑weighted ranking,
  **light fuzzy typo tolerance**, **natural‑language price intent**
  (`oak under $300`), and matched‑term highlighting.
- **A hero search with a live typeahead** — on empty focus it shows popular
  searches + categories; while typing it shows ranked product matches (real
  thumbnails, highlighted terms, brand, price) plus matching categories, all
  driven by the same in‑memory engine.
- **Browse & filter:** the category chip bar, a prominent **material** facet
  (the latent taxonomy in the data), a **price‑preset** menu, and an in‑stock
  toggle. Natural‑language price shows as a removable chip.
- **Sort:** relevance (default), price ↑/↓, top rated (unrated last), most
  reviewed, newest — in a keyboard‑accessible dropdown.
- **Result count** (“128 of 4,000 results for …”) with a live "updating" state,
  a warm **empty state** with suggested searches, and a **wishlist** view.
- **A DOM‑capped grid** (48 cards at a time, infinite‑scroll + “Load more”) so
  4,000 items never all render at once, plus a shimmer loading state.

---

## The data is messy on purpose — here's how each case is handled

I started by inspecting the real `items.json` (all 4,000 records). What's actually
in there, and where it's handled:

| Reality in the data | Count | Handling | Where |
| --- | --- | --- | --- |
| `price` as number, comma‑string (`"1,081.43"`), `null`, or `0` | 141 strings / 164 null / 14 zero | `cleanPrice` parses commas, treats `null`/`0`/negatives as unknown → **“Price on request”**, never `NaN`. Unknown prices **sink** in price sorts and fail price filters (can't be verified). | [`lib/normalize.ts`](src/lib/normalize.ts) |
| `rating` null with `reviews: 0` | 205 null | Renders **“No reviews yet”**, never “0 stars”; sorts **last** in Top‑rated (`rating ?? -1`) and never floats to the top of the quality‑aware default. | [`RatingInline`](src/components/RatingInline.tsx), [`localSearchEngine.ts`](src/lib/search/localSearchEngine.ts) |
| `image` null, or a URL on a host that 404s | 183 null + 168 bad host (~9%) | The design's **"No image" tile** (a muted block with an image‑slash glyph) on the *same 4:5 footprint*, via a real `<img onError>` fallback. The grid never shifts or shows a broken image. | [`ProductImage`](src/components/ProductImage.tsx), [`PlaceholderTile`](src/components/PlaceholderTile.tsx) |
| Wildly varying aspect ratios (500×320, 300×400, 360×480…) | — | Fixed **4 : 5** image container with `object-fit: cover`, so the grid stays uniform and intentional. | [`ProductCard`](src/components/ProductCard.tsx) |
| Stray casing / whitespace (`"  VINTAGE OAK BIN "`) | 58 titles | `toTitleCase` trims, collapses, and re‑cases for **display**; search normalizes to lowercase separately, so matching stays case‑insensitive. | [`lib/normalize.ts`](src/lib/normalize.ts) |
| Sparse, inconsistent tags | 83 unique, 2–4 each | Search looks across **all** fields, not just the title; ranking weights title > tag/material > brand/category > description. | [`localSearchEngine.ts`](src/lib/search/localSearchEngine.ts) |
| `description` null | 207 null | Tolerated everywhere; never breaks a card or search. | [`lib/normalize.ts`](src/lib/normalize.ts) |

Everything is normalized **once** at load time into a typed `Product`
([`types/product.ts`](src/types/product.ts)) with precomputed search fields, so
searching, sorting, and rendering all 4,000 items stays cheap.

### The hidden taxonomy (a design decision the data drove)

Every title follows `[Style] [Material] [Type]` — e.g. *Brushed **Rattan** Crate*.
**100% of titles contain one of 14 materials** (oak, linen, brass, marble, walnut,
velvet…). Material is how people actually shop for home goods, so I lift it out of
the title into a **first‑class, multi‑select facet rail** rather than leaving it
buried in the text. See [`lib/taxonomy.ts`](src/lib/taxonomy.ts).

---

## Search — the star of the show

Search is a small, well‑structured engine behind a swappable interface, not a
library call. Design goals: *instant, forgiving, and explainable.*

**Pipeline** ([`lib/search/localSearchEngine.ts`](src/lib/search/localSearchEngine.ts)):

1. **Parse price intent.** `oak under $300`, `over 1000`, `between $50 and 150`
   are parsed out of the query into a min/max, shown as a **removable chip**, and
   the price words are stripped before text search.
   ([`priceIntent.ts`](src/lib/search/priceIntent.ts))
2. **Resolve tokens with typo tolerance.** A token that matches nothing is snapped
   to the closest real catalog word within a tiny edit budget, using **Damerau /
   OSA edit distance** (so a transposition like `vevlet → velvet` costs 1 edit,
   not 2) against a length‑bucketed vocabulary built once from the data. The
   correction is surfaced to the user (“Showing results for velvet”).
   ([`fuzzy.ts`](src/lib/search/fuzzy.ts))
3. **Filter** with **AND** semantics — every token must appear somewhere — plus
   the category / material / price / in‑stock facets.
4. **Rank.** Field‑weighted score (**title 10 › tag/material 6 › brand 4 ›
   category 3 › description 1**, with a multi‑word‑phrase bonus), then a
   **quality‑aware** nudge (in stock, higher rated, more reviewed rank higher;
   out‑of‑stock is de‑emphasized, not hidden). With no query, the score degrades
   to that pure quality signal, so the default browse order still leads with the
   best of the catalog.

**Highlighting** wraps matched terms (including the corrected token, so the
highlight matches what's on screen) in `<mark>`.
([`Highlight.tsx`](src/components/Highlight.tsx))

### Why hand‑rolled (Fuse.js was allowed)?

Fuse would give fuzzy matching for free, but the brief's ranking is specific —
field weighting, a quality‑aware default order, and natural‑language price intent
layered on top — which is more directly expressed in ~150 lines than bent around a
library's scoring. It also keeps the bundle lean and the ranking fully readable,
which matters for a reviewed task. The tradeoff: I own the fuzzy algorithm (an
early‑exiting bounded OSA distance) instead of leaning on a battle‑tested one.

### Built to move server‑side later

The UI only ever talks to a `SearchEngine` interface via
`createSearchEngine(products)` ([`lib/search/index.ts`](src/lib/search/index.ts)).
Swapping to a server/API search means implementing that one interface (a debounced
`fetch` to `/api/search` returning the same `SearchOutcome`) — **no component
changes.** Client‑side today because 4,000 items fit comfortably in memory and make
results feel instant.

---

## UI / UX

Design direction (from the provided Claude Design spec): a **warm‑neutral** system
— bone canvas, ink text, cool sand hairlines — with a single confident **Sage**
accent (the spec's default; it sits calmly under the varied product photography).
Type pairs **Hanken Grotesk** (display/UI/body) with **IBM Plex Mono** (labels,
eyebrows, brand), both via `next/font`. The full token set lives in `@theme` in
[`globals.css`](src/app/globals.css).

- **Editorial hero search** with a live typeahead; a **fluid auto‑fill 4:5 card
  grid**; a sticky header + sticky filter bar (the bar pins flush beneath the
  header, whose height is measured at runtime into `--header-h`).
- **Four card states**, exactly as specified: normal, no‑image fallback,
  new/unrated, and out‑of‑stock (a soft scrim + a quiet pill, never alarming).
- **Responsive** down to ~360 px; header, filters, rails, and controls reflow and
  scroll cleanly.
- **Accessible:** semantic landmarks, `aria-label`s on icon buttons, a designed
  `:focus-visible` ring, `role="switch"`/`aria-pressed` toggles, a `combobox`
  search + `listbox` suggestions, keyboard‑navigable `menu` dropdowns (Escape /
  arrows / outside‑click), and `prefers-reduced-motion` respected.
- **Micro‑interactions:** card hover lift + slow image zoom, a slim progress bar +
  field spinner while results update, shimmer skeletons on load — all disabled
  under reduced motion.

---

## Project structure

```
src/
  app/                 layout (fonts, metadata) · page (server shell) · globals.css
  components/          DiscoveryApp (the one 'use client' boundary) + presentational parts
  hooks/               useCatalog (load + normalize) · useDebouncedValue
  lib/
    normalize.ts       messy record -> typed Product; facet derivation
    format.ts          price / count / rating formatting (NaN-proof)
    taxonomy.ts        the 14 materials + 14 styles
    search/            engine interface, local engine, fuzzy, price intent
  types/product.ts     RawProduct (messy) vs Product (clean)
```

The page is a static server shell; all interactivity is isolated to
[`DiscoveryApp`](src/components/DiscoveryApp.tsx), the single client boundary.

---

## Tradeoffs & what I'd do next

- **Pagination over windowing.** A DOM cap + infinite scroll keeps the grid buttery
  and the code simple. For a catalog 10× larger I'd add virtualization
  (`@tanstack/react-virtual`), which is why the grid slice is a clean seam.
- **Plain `<img>`, not `next/image`.** Deliberate: the catalog mixes a working
  image host with a deliberately‑broken one, so I want a real `onError` → designed
  tile rather than allowlisting a junk host in the Next image optimizer (which in
  v16 also requires a `qualities` allowlist and 400s unlisted hosts).
- **Wishlist is in‑memory** (no persistence) and cart/account are intentionally
  absent — this is a browse experience, not a store, per the brief.
- **Single light theme.** I focused on making one theme excellent rather than
  shipping a half‑considered dark mode.
- **With more time:** unit tests for the search engine and normalizers (they're
  pure and very testable), a clickable “did you mean?” chip, URL‑synced filters
  (shareable searches), and moving search behind a route handler to prove the swap.

---

## Notes on Next.js 16

This targets the current Next 16 conventions (Turbopack is the default builder — no
`--turbopack` flag and no webpack config; `next lint` is gone in favor of the ESLint
CLI; async request APIs; Tailwind v4's CSS‑first `@theme`). `turbopack.root` is
pinned in [`next.config.ts`](next.config.ts) to avoid an unrelated parent lockfile
being inferred as the workspace root.
