<template>
  <nav class="c-navbar"
    :class="{ 'is-open': $isNavigationOpen }"
    role="navigation"
    aria-label="main navigation">
    <div class="c-navbar-backdrop hide-desktop" @click="closeNavigation"></div>

    <div v-if="menuList.length > 0" class="c-navbar-main">
      <a v-for="entry in menuList"
        :key="entry.id"
        :data-test="entry.id"
        v-href.locale="entry.path"
        @click="closeNavigation"
        class="c-navbar-item">
        <span>{{ entry.name }}</span>
        <span v-if="entry.badge" class="c-badge">{{ entry.badge }}</span>
      </a>

      <LanguageSwitch v-if="!isBlogpost" class="c-language-switch hide-touch" />

      <a class="c-get-started-btn button is-primary" v-href.locale="'/get-started'" @click="closeNavigation">{{ L('Get started') }}</a>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useL } from '@okturtles/strings/vue'
import { isNavigationOpen, closeNavigation } from '../store.ts';
import { useStore } from '@nanostores/vue';
import { useIsBlogpost } from '@/composables/translations';
import LanguageSwitch from '@/components/LanguageSwitch.vue';

type NavMenuItem = {
  name: string,
  id: string,
  path: string,
  badge?: number
}

const L = useL()
const isBlogpost = useIsBlogpost()

// local-state
const $isNavigationOpen = useStore(isNavigationOpen);
const menuList = ref<NavMenuItem[]>([])

const activeJobPostNames = Object.keys(import.meta.glob('../jobs/*.md'))
  .map((filepath) => filepath.split('/').pop())
  .filter(fileName => fileName && !fileName.startsWith('_'))

onMounted(() => {
  menuList.value = [
    { name: L('Home'), id: 'homeLink', path: '/' },
    { name: L('About us'), id: 'aboutUsLink', path: '/about-us' },
    { name: L('Blog'), id: 'blogLink', path: '/blog' },
    { name: L('FAQS'), id: 'faqLink', path: '/faq' },
    { name: L('Hiring'), id: 'hiringLink', path: '/hiring', badge: activeJobPostNames.length },
    { name: L('Donate'), id: 'donateLink', path: '/donate' }
  ].filter(Boolean)
})
</script>

<style lang="scss" scoped>
@use "../styles/variables" as *;

$zindex-navigation-on-mobile: $zindex-banner + 1;

.c-navbar {
  position: relative;
  top: 0;
  width: 100%;
  height: 100%;
  display: flex;
  flex: 1;
  flex-direction: column;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: center;
  margin-inline-end: -5px;
  background-color: #fff;

  @include touch {
    position: fixed;
    overflow: hidden;
    z-index: $zindex-navigation-on-mobile;
    background-color: rgba(0, 0, 0, 0);
    left: 0;
    pointer-events: none;

    &.is-open {
      pointer-events: initial;
    }
  }
}

.c-navbar-backdrop {
  position: relative;
  display: block;
  height: 100%;
  width: 100%;
  pointer-events: inherit;
  background-color: rgba(0, 0, 0, 0);
  z-index: 0;

  .is-open & {
    background-color: rgba(237,237, 237, 0.425);
  }
}
.c-navbar-main {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-around;
  text-align: center;
  width: 42.75rem;
  max-height: 30rem;
  border-inline-start: none;

  @include touch {
    position: absolute;
    inset-inline-end: 0;
    top: 0;
    flex-direction: column;
    align-items: stretch;
    justify-content: flex-start;
    height: 100%;
    max-height: unset;
    width: min(22.75rem, 100vw);
    padding: 2.75rem 1.25rem 3.75rem;
    background-color: #fff;
    border-inline-start: 1px solid $general_1;
    pointer-events: inherit;
    z-index: 1;
    transform: translateX(110%);

    @include is-rtl {
      transform: translateX(-110%);
    }

    .is-open & {
      transition: transform 250ms ease-out;
      transform: translateX(0%);

      // This is necessary here to override the above 'transform: translateX(-110%);', do not remove this.
      @include is-rtl {
        transform: translateX(0%);
      }
    }
  }

  @include phone {
    width: 100%;
  }
}

.c-navbar-item {
  position: relative;
  display: inline-block;
  white-space: nowrap;
  text-decoration: none;
  font-family: var(--font-display, "Poppins");
  font-size: 1rem;
  font-weight: 500;
  text-transform: uppercase;

  .c-badge {
    $badge-side: 16px;

    position: relative;
    display: inline-block;
    width: $badge-side;
    height: $badge-side;
    font-size: 10px;
    line-height: $badge-side;
    text-align: center;
    border-radius: $badge-side;
    background-color: $primary_0;
    color: #fff;
    transform: translateY(-3px);
    margin-inline-start: 2px;
  }

  @include desktop {
    &:first-child {
      display: none;
    }
  }

  @include touch {
    display: block;
    padding: 0.75rem 0;
    border-radius: 1.75rem;
    border: 1px solid rgba(0, 0, 0, 0);
    white-space: initial;

    &:hover {
      text-decoration: underline;
      background-color: $general_2;
      border-color: $general_1;
    }
  }
}

.c-language-switch {
  @include touch {
    margin-left: auto;
    margin-right: auto;
  }
}

.c-get-started-btn {
  text-transform: capitalize;

  @include touch {
    margin-top: 0.75rem;
  }
}
</style>