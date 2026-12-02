# AGENTS.md — Group Income Website

## Project Overview

This is the **marketing website** for [Group Income](https://groupincome.org), not the app itself. It's a static site built with **Astro 7** + **Vue 3** + **SCSS**, deployed to GitHub Pages. The app lives in a separate repository (`okTurtles/group-income`).

## Commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start dev server (`localhost:4321`). In an AI agent shell, Astro starts it in the background: stop it with `npx astro dev stop` |
| `npm run build` | Build for staging (`BUILD_TARGET=staging` → `okturtles.github.io/groupincome.org/`) |
| `npm run build:prod` | Build for production (`BUILD_TARGET=production` → `groupincome.org`) |
| `npm run preview` | Preview staging build locally |
| `npm run preview:prod` | Preview production build locally |
| `npm run typecheck` | Type-check with `vue-tsc --noEmit`: all `.ts` files and the `<script lang="ts">` blocks of `.vue` files |

No test suite or linter is configured in this project. `npm run typecheck` does not report errors in `.js` files or in `.vue` files without `lang="ts"` (`checkJs` is off), and it does not check `.astro` files (that needs `astro check`).

Every `astro` script in `package.json` starts with `ASTRO_TELEMETRY_DISABLED=1`. Keep it there when you add or change a script.

`.npmrc` has `save-exact = true` and `min-release-age=14`: npm does not install a release that is younger than 14 days. So the newest version of a package is sometimes not available yet.

## Architecture

### Build Targets & Base URL

The `BUILD_TARGET` env var controls `site` and `base` in `astro.config.mjs`:

- **staging**: `site: https://okturtles.github.io`, `base: /groupincome.org/`
- **production**: `site: https://groupincome.org`, `base: /`

This matters because all asset paths must go through `resolvePath()` (see below).

### Hybrid Astro + Vue

- **Astro** handles pages, layouts, routing, and markdown/mdx content
- Markdown and MDX go through the `unified()` processor from `@astrojs/markdown-remark` (`markdown.processor` in `astro.config.mjs`). Add remark/rehype plugins there.
- **Vue 3** powers interactive island components (Header, Footer, Navigation, HomeAnimation, etc.)
- Vue components are hydrated with `client:load` or `client:only="vue"` directives
- The Vue app entry point is `src/_app.ts` (registered via `@astrojs/vue` integration), which sets up custom directives and mixins, loads the page's translation table and installs `StringsPlugin` (see "Translations")
- State management uses **nanostores** (`src/store.ts`) — atoms for navigation open/close, fundraiser banner, and a modal stack

### Path Aliases

`@/*` maps to `src/*` in both `tsconfig.json` and Astro's resolution. Use `@/` imports throughout.

### Critical: `resolvePath()` for Asset URLs

`src/utils/helpers.js` → `resolvePath()` prepends `import.meta.env.BASE_URL` to relative paths. **All internal links and asset references in Vue components must use `resolvePath()`** or the custom `v-src`/`v-href`/`v-srcset` directives (registered in `_app.ts`). Raw `/path` strings will break on staging because of the `/groupincome.org/` base prefix.

### Layout System

- **`DefaultLayout.astro`** — wraps all pages: BaseHead → Header → `<slot>` → Footer, plus Matomo analytics
- **`BlogPost.astro`** — wraps individual blog posts with hero image + metadata, then the comments (`Comments.astro`, see "Comments (isso)")
- **`JobPost.astro`** — wraps job listings with sidebar navigation of open positions

## Content Model

### Blog Posts (`src/posts/*.{md,mdx}`)

Frontmatter fields (see existing posts for reference):

```yaml
title: string
description: string
author: string         # default: 'Greg Slepak'
date: string           # human-readable, e.g. 'November 13, 2025'
isoDate: string        # ISO 8601 for sorting
pubDate: string        # ISO 8601 duplicate of isoDate
image: string          # absolute path from public/, e.g. '/wp-content/uploads/...'
layout: "../layouts/BlogPost.astro"
permalink: /YYYY/MM/slug/
categories: [...]
tags: [...]            # used for tag filtering at /tag/[tag]
draft: true            # if present, post is excluded from builds
```

Posts are collected via `import.meta.glob('../posts/*.{md,mdx}', { eager: true })`, sorted by `pubDate` descending using `sortedPosts()` helper. Blog listing is paginated at 4 posts per page (`src/pages/[locale]/blog/[...page].astro`). Individual blog post routes come from `src/pages/[...blogpost].astro`.

### News Posts (`src/posts/news/*.md`)

Simpler frontmatter — `title` and `createdAt` only. Exposed as JSON at `/news.json` endpoint (`src/pages/news.json.js`) with CORS enabled, consumed by the Group Income app for in-app update notifications.

### Job Posts (`src/jobs/*.md`)

Files prefixed with `_` (e.g. `_fundraiser.md`) are hidden from the jobs listing. Non-prefixed files appear at `/hiring/[job-slug]/`.

Frontmatter:
```yaml
title: string
pubDate: string
type: string           # e.g. "remote"
permalink: /slug/
layout: "../layouts/JobPost.astro"
```

### Other Endpoints

- `/rss.xml` — RSS feed via `@astrojs/rss` (`src/pages/rss.xml.js`): the blog posts from `src/posts` (title, description, date, link; no full text), newest first. `BaseHead.astro` links to it from every page.
- `/sitemap` — auto-generated via `@astrojs/sitemap`
- `/tags/[tag]` — tag-based blog post filtering

## Comments (isso)

Blog posts show comments from an [isso](https://isso-comments.de/) server outside this repo: it runs in turtledock, whose nginx sends `/isso` to it. `src/components/Comments.astro` has the embed code and all the comment styles.

- Comments show on groupincome.org and in `npm run dev`: there, `vite.server.proxy` in `astro.config.mjs` sends `/isso` to https://groupincome.org, so you see the live comments. Not in `npm run preview` or on GitHub Pages (no `/isso` there, so the section stays empty).
- If no comments show in `npm run dev` and `npx astro dev logs` has `http proxy error: /isso/... unable to verify the first certificate`, Node does not trust the certificate of the server that groupincome.org resolves to (for example a local turtledock with a mkcert certificate). Start the dev server with `NODE_OPTIONS=--use-system-ca npm run dev`.
- `data-isso-id` is the raw frontmatter `permalink`, never `resolvePath(permalink)`: it must equal the thread uri in the isso database. Changing the `permalink` of a post hides its comments.
- The Website field of the comment form is hidden with CSS only, against spam links. The input must stay in the DOM (the isso client reads it when it sends). The isso API still accepts `website` from a program that posts to it directly.
- The old WordPress comments come from turtledock's `./cmd import isso-wp groupincome.org <path-to-xml>`, which writes `vol/isso/groupincome.org.{cfg,db}` there. Running it again starts over from the export: it keeps the `.cfg` and renames the old database to a `.bak`, so comments added after the first import are not in the new database.

## Translations

The English text is the translation key. The [okTurtles/strings](https://github.com/okTurtles/strings) tool makes the `strings/<language>.json` files from the `strings/<language>.strings` files. Never edit the `.json` files or `english.strings`. `docs/LOCALIZATION.md` explains how to add a language.

The site translates with [`@okturtles/strings`](https://github.com/okTurtles/strings-js#readme):

- `src/i18n/utils.ts` registers the loader of each `.json` file (`tableLoadersMap`) with `setTranslationLoaders()`. Import `LTags`, `useTranslation` and `loadTranslationTable` from `@/i18n/utils`, not from the library, so the loaders are registered first.
- In `.astro` files: `import I18n from '@okturtles/strings/astro'` and `const L = useTranslation(Astro.locals.locale)`. `<I18n>` reads `Astro.locals.locale`, which `src/middleware.ts` sets after it loads the table.
- In Vue components: `<i18n>` and `L` in templates, `const L = useL()` (from `@okturtles/strings/vue`) in `<script setup>`. `_app.ts` provides the translator of the island's locale with `app.use(StringsPlugin, { L: useTranslation(locale) })`.
- Never use the library's own `L` or `setLanguage()`. The build renders every locale in one process, so we never set a global language, and the library's `L` always shows English.
- The `strings` tool reads source code, so it only finds a string literal in `L('...')` (the function must be named `L`) and the text between `<i18n>`/`<I18n>` tags, not the `text` prop. Add `is:raw` to `<I18n>` when the text has `{placeholders}`.

1. After you change English text, run `strings.linux src` (on macOS: `strings.mac src`) from the project root.
2. In each `<language>.strings`, replace the English value of each `/* MISSING TRANSLATION */` entry that you added or changed. Do not translate `/* Not currently used */` entries. Some older missing entries (for example `Github`, `Paypal`) stay in English on purpose.
3. Run the command again. It updates the `.json` files and removes the `MISSING TRANSLATION` comments.

## Styling

### SCSS Architecture

Entry: `src/styles/main.scss` — imports partials in order:
`reset → misc → theme → typography → utilities → base → layout → transitions → icons` then `components/*`.

**Key file**: `src/styles/_variables.scss` forwards `_font_variables`, `_colors`, and `_mixins`. Import it as:

```scss
@use "../styles/variables" as *;
// or from deeper paths:
@use "../../styles/variables" as *;
```

The `_colors.scss` file defines CSS custom properties (e.g. `$primary_0: var(--primary_0)`) — actual color values come from `_theme.scss`.

### Responsive Breakpoints

Defined in `_mixins.scss`:
- **phone**: `max-width: 768px`
- **tablet**: `min-width: 769px`
- **touch**: `max-width: 1199px`
- **desktop**: `min-width: 1200px`
- **tall**: `min-height: 1000px`
- `$maxDesktop: 1120px`

Use mixins: `@include phone { }`, `@include tablet { }`, `@include desktop { }`, `@include until($tablet) { }`, `@include from($desktop) { }`.

### Layout Grid Classes

- `.l-1-2` — two-column grid (1fr 1fr, adjusts to 1.5fr 2fr on tablet+)
- `.l-1` — single column, max-width 45.625rem
- `.l-1-1-1` — three-column grid (responsive: 1 → 2 → 3 columns)

### CSS Naming Conventions

Component-scoped styles use BEM-like `c-` prefix for classes (e.g. `.c-header`, `.c-navbar`, `.c-article-image`). Layout classes use `l-` prefix.

### SCSS in Vue Components

Vue `<style lang="scss" scoped>` blocks use `@use "../styles/variables" as *` at the top. For styles that need to affect slot content (transcluded from Astro), use `<style lang="scss" is:global>` instead of scoped — see `[...blogpost].astro` and `JobPost.astro` for examples.

## Deployment

- **Platform**: GitHub Pages
- **Branch**: `master` (not `main`)
- **Staging deploy**: `.github/workflows/astro.yml` — on pushes to `master` (or a manual run), on Node 24 runs `npm install && npm run build` (staging), then uploads `dist` with `actions/upload-pages-artifact`. The production site is not deployed from this workflow.
- **Type check**: `.github/workflows/ci.yml` — on pushes to `master` and on PRs, on Node 24 runs `npm ci && npm run typecheck`. `npm ci` fails when `package-lock.json` is out of sync with `package.json`.

## Gotchas

1. **Never use raw `/` paths for internal links in Vue components** — always use `resolvePath()` or the `v-src`/`v-href` directives. The staging deploy uses a subdirectory base path.
2. **`import.meta.glob` paths are relative to the file calling it** — different page files use different relative depths (e.g. `'../../posts/*.{md,mdx}'` vs `'../posts/*.{md,mdx}'`).
3. **Blog post permalinks** must start and end with `/` — the `getStaticPaths()` functions strip these via `.slice(1).slice(0, -1)` to create URL params.
4. **`_variables.scss` cannot contain CSS classes** — only Sass variables, mixins, functions, and `@forward` rules. This file is included in Vue component `<style>` blocks, and any classes would be duplicated across components.
5. **`helpers.js` is plain JavaScript** (not TypeScript) — uses `'use strict'` and CommonJS-compatible `export function` syntax.
6. **All Vue components use `<script setup lang="ts">` (Composition API).** Write new components the same way, not with the Options API.
7. **Blog post images** historically reference `/wp-content/uploads/...` paths (legacy from WordPress). New posts can use any path under `public/`.
8. **The newsletter form** in Footer.vue blacklists Gmail/Google addresses and shows a warning modal instead — this is intentional.
9. **The `PageWrapper` Vue island (`client:load` in `DefaultLayout.astro`) wraps the whole page body.** When it hydrates (about 50 ms after `DOMContentLoaded`), Vue makes all the body DOM again from the server HTML. A page script that finds elements or adds listeners before that works on removed elements. Wait for the island's `astro:hydrate` event, as `Comments.astro` does. This is probably also why `waitForElement()` in helpers.js exists: it first looks 100 ms later.
10. **On phones, post images and videos can be wider than the text column.** Rules in `[...blogpost].astro` let an image grow up to the screen width and center it on the screen. They apply to images that are direct children of the post body or of a `<p>` (or `<p><a>`) in it, except `alignleft`/`alignright`. A small inline icon there would also move: wrap it, for example in a `<span>`. Every `<iframe>` that is a direct child of the post body (an embed on its own line in Markdown) becomes exactly as wide as the screen and 16:9 high, whatever its `width`/`height`. So put video embeds on their own line, and wrap an embed that is not a 16:9 video, for example in a `<div>`. On post pages, `main` clips content that goes past the sides of the screen.
11. **The Astro compiler does not repair bad HTML nesting.** Never put a `<ul>`, `<div>` or other block element inside a `<p>`: the browser then closes the `<p>` early and adds an empty `<p>`.
12. **Astro escapes `{expression}` attribute values.** In JS strings write a plain `&` (for example in URLs), not `&amp;`, or the HTML gets `&amp;amp;`.
