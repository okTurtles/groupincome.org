# Plan: #211 Switch to `@okturtles/strings`

Issue: https://github.com/okTurtles/groupincome.org/issues/211
Package: `@okturtles/strings@1.0.0` (already in `dependencies`, installed with `--min-release-age=0`)

## What the library replaces, and what it doesn't

The library is the **runtime** half of the strings workflow. It does not replace the **extraction** half.

| Part of the current workflow (`docs/LOCALIZATION.md`) | After the switch |
|---|---|
| `strings.mac` / `strings.linux` binary from okTurtles/strings releases (v2.3.2) | **Unchanged.** Still needed and still a downloaded binary: it is not on npm. |
| `.strings` files, generated `.json` files, both committed | **Unchanged.** The library reads the same flat `{ "English": "translation" }` JSON. |
| `tableLoaders`, `translationTables`, `loadTranslationTable()`, `useTranslation()`, `replaceArgs()`, `LTags()`, `TranslationFn` in `src/i18n/utils.ts` | **Replaced** by `setTranslationLoaders()` and the library's exports. |
| `src/i18n/i18n.astro` | **Replaced** by `I18n` from `@okturtles/strings/astro`. |
| `src/i18n/i18n.vue`, `LKey` and `useL()` in `src/composables/translations.ts`, `app.component('I18n', …)` in `_app.ts` | **Replaced** by `StringsPlugin`, `LKey` and `useL()` from `@okturtles/strings/vue`. |
| `languageDisplayNames`, `flagEmojiMap`, `rtlLangCodes`, `isPageRTL()` | **Unchanged.** The library has no display names, flags, or text direction. |
| `getRedirectLocale()` (browser language → route) | **Unchanged.** The library's tag matching (`fr-CA` → `fr`) only chooses a table. It does not choose among our routes, and it has no step 3 (`he` → `he-IL`). |
| `getDynamicRoutes()`, `supportedLangCodes`, `localeAwareDateString()`, `classNames()` | **Unchanged.** `classNames()` is only used by `i18n.astro`, so it can be deleted with it. |
| `sitemapLocales` in `astro.config.mjs` (repeated by hand) | **Unchanged.** Out of scope (see "Optional follow-ups"). |
| `globalThis.giVueLocale` and the "never raise `build.concurrency`" note | **Unchanged.** The library's own Astro + Vue advice (`appEntrypoint`, `loadTranslationTable(locale)`, `useTranslation(locale)`) is what `_app.ts` already does. |

**Conclusion:** the translation workflow in `docs/LOCALIZATION.md` stays the same: extract, translate, re-extract, register the locale. What gets smaller is our own code: about 100 lines of `utils.ts`, two component files and the `LKey`/`useL` plumbing. The docs only need small wording changes (step 6).

## Behavior differences to expect

From `node_modules/@okturtles/strings/dist/index.js` compared with `src/i18n/utils.ts`:

1. **French gets non-breaking spaces.** A whitespace character before `; : ? !` becomes U+00A0, in every language. Today only `french.json` has such strings (54 of them). That is the intended French typography, but it shows up in the build diff.
2. **Placeholders are filled even without `args`.** Our `useTranslation()` only replaced `{name}` when `args` was given. The library always does, so `{name}` without args becomes `''`. 48 English keys have placeholders. The build diff (step 0) shows any that are used without args.
3. **`0` is kept.** We wrote `args[x] || ''`, so a `0` value became `''`. The library gives `'0'`.
4. **The key as written is looked up first**, then the normalized key (trailing whitespace and indentation after newlines removed). We only looked up the normalized key. This adds matches; it doesn't remove any.
5. **Vue `<i18n>` translates again when its props change.** Our component translated once in `setup()`, so a changed `:args` had no effect. The library only reads `Text` vnodes from the slot.
6. **`useL()` no longer throws** when nothing is provided: it falls back to the core `L`, which shows English. The other `use*()` helpers in `composables/translations.ts` keep throwing.
7. **Astro `<I18n class>`** is passed through as given. We ran it through `classNames()` first. Every current use passes a plain string, so the HTML is the same.

## Step 0: Branch and baseline build


```sh
git switch -c "sebin/task/#211-migrate-to-strings-library"   # done
npm run build:prod && cp -R dist .claude/211-migrate-to-strings/baseline-dist   # done (333 pages)
```

After each later step, build again and compare with the baseline:

```sh
npm run build:prod && diff -r .claude/211-migrate-to-strings/baseline-dist dist | less
```

For steps 1–5, the only expected differences are items 1 and 3 above (the French NBSP and `0`), plus changed hashed asset file names.

## Step 1: Core: `src/i18n/utils.ts` on top of the library

- Keep the `tableLoaders` map (it is still where a locale is registered, and `supportedLangCodes` comes from it). Add `setTranslationLoaders(tableLoaders)`.
- Delete `translationTables`, `loadTranslationTable`, `replaceArgs`, `LTags`, `useTranslation`, `argsRegex` and the `TranslationFn` type.
- Re-export them from the library, so no caller changes in this step:
  `export { LTags, loadTranslationTable, useTranslation, type TranslationFn } from '@okturtles/strings'`
  Do **not** re-export the core `L` or `setLanguage`. We never call `setLanguage()` (the build renders every locale in one process, so a global language would leak between pages), so the core `L` always shows English. Always get a translator with `useTranslation(locale)` (Astro) or `useL()` (Vue).
  This also follows the README's "register the loaders in one module" advice: everything that imports `@/i18n/utils` (the middleware, `_app.ts`, the pages) registers the loaders first.
- `src/env.d.ts`: `Locals.L` uses `import('./i18n/utils').TranslationFn`. Nothing sets `Astro.locals.L`, so delete the field.

Check: `npm run typecheck`, then the build diff.

## Step 2: Astro: `<I18n>` from the library

- In the 11 `.astro` files that do `import I18n from '@/i18n/i18n.astro'`, import from the library instead:
  `import I18n from '@okturtles/strings/astro'`. The extractor finds `<I18n>` by its tag name, so keep the name `I18n`.
- Delete `src/i18n/i18n.astro`, and `classNames()` in `utils.ts` (nothing else uses it).
- The library's component gets the locale from `Astro.locals.locale`, which the middleware already sets. It only finds the loaded tables when the middleware and the component share one copy of the library. That is the case because the package is in `package.json`. If the build fails with `Unknown file extension ".astro"`, add `vite.resolve.noExternal: ['@okturtles/strings']` (README, Astro section).

Check: the build diff. `npm run typecheck` does not cover `.astro` files.

## Step 3: Vue: `StringsPlugin`

- `src/_app.ts`: replace `app.component('I18n', I18n)` and `app.provide(LKey, L)` with
  `app.use(StringsPlugin, { L: useTranslation(locale) })`. Keep `await loadTranslationTable(locale)` before it, and keep the other three `provide`s.
- `src/composables/translations.ts`: delete the local `LKey` and `useL`. Components import `useL` from `@okturtles/strings/vue` (or the composables file re-exports it, so the 7 components keep their imports; pick one).
- Delete `src/i18n/i18n.vue`.
- Optional, can be done later: `StringsPlugin` also adds `L` and `LTags` to every template. A component that only uses `L` in its template no longer needs `const L = useL()`. Keep `useL()` for `L(...)` calls in `<script setup>`.

Check: `npm run typecheck` (it covers the `<script setup lang="ts">` blocks), the build diff, and `npm run dev` with a few locales. Watch a Vue island in French and in Hebrew for flashes of English after hydration: the server HTML and the client render must still match.

## Step 4: Clean up the imports

- Search for leftovers: `grep -rnE "i18n/i18n|composables/translations.*useL|TranslationFn" src`.
- `LTags`, `useTranslation`, `loadTranslationTable` may stay imported from `@/i18n/utils` (the re-export of step 1), so that the loaders are always registered first. Importing them straight from `@okturtles/strings` also works, but only when something has already imported `@/i18n/utils`. I recommend keeping the one module.

## Step 5: The extractor still finds every string

```sh
./strings.mac src     # or ./strings.linux src
git status strings/
```

Expected: no changes to any `.strings` or `.json` file. The deleted `i18n.astro`/`i18n.vue` have no translatable text. If the `/* file */` comments in the `.strings` files change, check them; strings themselves must not appear or disappear.

## Step 6: Documentation

- `docs/LOCALIZATION.md`, step 2-1: `tableLoaders` is passed to `setTranslationLoaders()` of `@okturtles/strings`. Drop "each translation table is ~75KB…" only if it is no longer true (it still is: the loaders stay dynamic imports). Link to the library README for `L()`, `<i18n>`, `<I18n>` and placeholders.
- `docs/LOCALIZATION.md`, step 1-2: mention the French NBSP behavior (item 1 above), so translators don't add U+00A0 by hand.
- `AGENTS.md`, "Translations" and "Hybrid Astro + Vue": say that the runtime is `@okturtles/strings` (`StringsPlugin` in `_app.ts`, `I18n` from `@okturtles/strings/astro`), and that `src/i18n/utils.ts` registers the loaders.

## Step 7: Final checks and PR

- `npx npm@11.19.1 ci`, `npm run typecheck`, `npm run build`, `npm run build:prod`, the final build diff against the baseline.
- PR description: say that the package was installed with `--min-release-age=0` (an okTurtles package, younger than 14 days), and list the behavior differences above that showed up in the diff.

## Optional follow-ups (not needed for #211)

- Generate `sitemapLocales` in `astro.config.mjs` from `tableLoaders` instead of repeating the list (`astro.config.mjs` would have to import a `.ts` module, or the list moves to a plain `.js`/`.json` file).
- Make it easier to get the extractor binary (an npm script that downloads the right release, and `strings.linux` in `.gitignore`).
