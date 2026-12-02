import type { App } from 'vue'
import { StringsPlugin } from '@okturtles/strings/vue'
import { resolvePath, imgPathToSrcSet } from '@/utils/helpers.js'
// Imported from @/i18n/utils, not from the library: importing it registers the translation loaders.
import { loadTranslationTable, useTranslation } from '@/i18n/utils'
import { LocaleKey, LangDirKey, IsBlogpostKey } from '@/composables/translations'
import type { LangDir } from '@/types'

// This is a flag to check whether this file runs during compilation time(NodeJS environment) or runtime(Browser context).
const isNode = typeof globalThis.window === 'undefined' && typeof globalThis.document === 'undefined'

const getLang = (): string => {
  return isNode
    ? globalThis.giVueLocale || ''
    : document.body.dataset.locale || '' // data-locale attribute is set in the DefaultLayout.astro file
}
const getIsBlogpost = (): boolean => {
  return isNode
    ? globalThis.giVueIsBlogpost || false
    : document.body.dataset.pageType === 'blogpost' // data-page-type attribute is set in the DefaultLayout.astro file
}
const getLangDir = (): LangDir => {
  const dir = isNode
    ? globalThis.giVueLangDir
    : document.documentElement.dir // html dir attribute is set on the <html> tag in the DefaultLayout.astro file
  return dir === 'rtl' ? 'rtl' : 'ltr'
}

const setResolvedPathToAttr = (attrName: string, el: HTMLElement, relPath: string, useLocale: boolean = false) => {
  el.setAttribute(attrName, resolvePath(relPath, useLocale ? getLang() : '') || '')
}

export default async (app: App) => {
  // custom-directives
  app.directive('src', (el, binding) => {
    setResolvedPathToAttr('src', el, binding.value, binding.modifiers.locale)
  })
  app.directive('srcset', (el, binding) => {
    el.setAttribute(
      'srcset',
      imgPathToSrcSet(binding.value, parseInt(binding.arg || '1'))
    )
  })
  app.directive('href', (el, binding) => {
    setResolvedPathToAttr('href', el, binding.value, binding.modifiers.locale)
  })

  // global mixins
  app.mixin({
    resolvePath
  })

  const locale = getLang()
  await loadTranslationTable(locale)
  // Registers <i18n>, adds L and LTags to templates, and provides this locale's L to useL().
  app.use(StringsPlugin, { L: useTranslation(locale) })

  // global provides (reference: https://vuejs.org/guide/components/provide-inject.html#app-level-provide)
  app.provide(LocaleKey, locale)
  app.provide(LangDirKey, getLangDir())
  app.provide(IsBlogpostKey, getIsBlogpost())
}
