<template>
<media-i18n class="c-video-player-container">
  <!-- Translates the labels of the player controls. It follows the <html lang>. -->
  <video-player class="c-player">
    <media-container class="c-media-container">
      <!-- When the video.js player isn't ready yet or fails to load, show the native controls as a fallback. -->
      <video ref="videoEl"
        class="c-video"
        playsinline
        :controls="!isPlayerReady"
        :poster="resolvedPoster"
        @volumechange="saveSettings(['volume', 'muted'])"
        @ratechange="saveSettings(['playbackRate'])">
        <source :src="resolvedSrc" :type="mimeType" />
      </video>

      <media-gesture type="tap" pointer="mouse" action="togglePaused" region="center"></media-gesture>
      <media-gesture type="tap" pointer="touch" action="toggleControls"></media-gesture>
      <media-gesture type="doubletap" action="toggleFullscreen" region="center"></media-gesture>
      <media-hotkey keys="Space" action="togglePaused"></media-hotkey>
      <media-hotkey keys="m" action="toggleMuted"></media-hotkey>
      <media-hotkey keys="f" action="toggleFullscreen"></media-hotkey>
      <media-hotkey keys="ArrowRight" action="seekStep" :value="10"></media-hotkey>
      <media-hotkey keys="ArrowLeft" action="seekStep" :value="-10"></media-hotkey>
      <media-hotkey keys="ArrowUp" action="volumeStep"></media-hotkey>
      <media-hotkey keys="ArrowDown" action="volumeStep"></media-hotkey>

      <!-- Announces state changes (play/pause, volume, seek, fullscreen...) to screen readers. -->
      <media-status-announcer class="sr-only"></media-status-announcer>

      <media-play-button class="c-play-button-large">
        <i class="icon-play"></i>
      </media-play-button>

      <media-controls>
        <media-controls-content class="c-controls-content">
          <media-play-button class="c-control-btn c-play-button">
            <i class="icon-play c-when-paused"></i>
            <i class="icon-pause c-when-playing"></i>
          </media-play-button>

          <media-time-slider class="c-slider c-time-slider">
            <media-slider-track class="c-slider-track">
              <media-slider-buffer class="c-slider-buffer"></media-slider-buffer>
              <media-slider-fill class="c-slider-fill"></media-slider-fill>
            </media-slider-track>

            <media-slider-thumb class="c-slider-thumb"></media-slider-thumb>
            <media-slider-value class="c-slider-value" type="pointer"></media-slider-value>
          </media-time-slider>

          <media-time class="c-time c-time-duration" type="duration"></media-time>
          <media-time class="c-time c-time-current" type="current"></media-time>

          <media-mute-button class="c-control-btn c-mute-btn">
            <i class="icon-volume-mute c-when-muted"></i>
            <i class="icon-volume-up c-when-unmuted"></i>
          </media-mute-button>

          <media-volume-slider class="c-slider c-volume-slider">
            <media-slider-track class="c-slider-track">
              <media-slider-fill class="c-slider-fill"></media-slider-fill>
            </media-slider-track>
            <media-slider-thumb class="c-slider-thumb"></media-slider-thumb>
          </media-volume-slider>

          <!-- 'commandfor' makes the button open the menu below, instead of cycling through the rates. -->
          <media-playback-rate-button class="c-control-btn c-playback-rate-btn" :commandfor="rateMenuId"></media-playback-rate-button>
          <media-menu class="c-rate-menu" :id="rateMenuId" side="top" align="end">
            <media-menu-content class="c-rate-menu-content">
              <!-- Video.js generates a <media-menu-radio-item> for each rate. -->
              <media-playback-rate-radio-group rates="0.5 0.75 1 1.25 1.5 1.75 2 4"></media-playback-rate-radio-group>
            </media-menu-content>
          </media-menu>

          <media-fullscreen-button class="c-control-btn c-fullscreen-btn">
            <i class="icon-expand c-when-not-fullscreen"></i>
            <i class="icon-compress c-when-fullscreen"></i>
          </media-fullscreen-button>
        </media-controls-content>
      </media-controls>
    </media-container>
  </video-player>
</media-i18n>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, useId, useTemplateRef } from 'vue'
import { resolvePath } from '@/utils/helpers.js'

interface ComponentProps {
  src: string,
  mimeType: string,
  poster?: string
}

const props = defineProps<ComponentProps>()

const resolvedSrc = computed<string | undefined>(() => resolvePath(props.src))
const resolvedPoster = computed<string | undefined>(() => props.poster ? resolvePath(props.poster) : undefined)
const rateMenuId = `rate-menu-${useId()}` // must be unique, since the rate button finds its menu by id.

// The video shows the native controls until Video.js has loaded, so it's still playable if the loading fails.
const isPlayerReady = ref(false)

// Video.js doesn't remember the user's settings, so we keep them in localStorage, shared by all the players.
// (Same as in the Group Income app: https://github.com/okTurtles/group-income/pull/3208)
type MediaSetting = 'volume' | 'muted' | 'playbackRate'
type MediaSettings = Partial<Record<MediaSetting, number | boolean>>
const SETTINGS_STORAGE_KEY = 'media-player-settings'

const videoEl = useTemplateRef<HTMLVideoElement>('videoEl')

const loadSettings = (): MediaSettings => JSON.parse(localStorage.getItem(SETTINGS_STORAGE_KEY) || '{}')

const restoreSettings = (keys: MediaSetting[]) => {
  try {
    const settings = loadSettings()
    keys.forEach(key => {
      if (key in settings) Object.assign(videoEl.value!, { [key]: settings[key] })
    })
  } catch (err) {
    // e.g. localStorage is blocked, or it has an invalid value.
    console.warn('GiVideoPlayer.vue: failed to restore the player settings:', err)
  }
}

const saveSettings = (keys: MediaSetting[]) => {
  try {
    const settings = loadSettings()
    keys.forEach(key => { settings[key] = videoEl.value![key] })
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch (err) {
    console.warn('GiVideoPlayer.vue: failed to save the player settings:', err)
  }
}

onMounted(async () => {
  restoreSettings(['volume', 'muted', 'playbackRate'])

  try {
    // Lazy-load the Video.js elements so that they don't become part of the initial JS of the page.
    await import('./videojs-elements')
    isPlayerReady.value = true
  } catch (err) {
    console.error('Failed to load Video.js:', err)
  }
})
</script>

<style lang="scss" scoped>
@use "../../styles/variables" as *;

// Video.js UI components bring no styles of their own. They expose their state as data-* attributes
// (e.g. [data-paused], [data-muted], [data-visible]) and the slider positions as CSS custom properties
// (--media-slider-fill, --media-slider-buffer, --media-slider-pointer).
// (Reference: node_modules/@videojs/html/docs/guides/build-your-own-skin.md)

$slider-track-height: 0.3125rem;
$slider-thumb-size: 0.825rem;

@mixin focus-visible-styles {
  // Reference for :focus-visible pseudo-class:
  // https://www.thisdot.co/blog/understanding-the-difference-between-focus-and-focus-visible-in-css
  outline: 1px dashed var(--player-feature-color);
  outline-offset: 2px;
}

.c-video-player-container {
  // Define the theme variables for the video player
  --player-container-bg-color: #000;
  --player-controls-text-color: #fff;
  --player-feature-color: var(--green);
  --player-slider-buffer-bg-color: rgba(255, 255, 255, 0.25);
  --player-slider-track-bg-color: rgba(255, 255, 255, 0.25);
  --player-slider-thumb-bg-color: #fff;
  --player-slider-thumb-shadow: 0 1px 1px rgba(35, 40, 47, 0.15), 0 0 0 1px rgba(35, 40, 47, 0.2);
  --player-controls-bg: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0));
  --player-tooltip-bg-color: #fff;
  --player-tooltip-text-color: #4a5464;
}

.c-video-player-container,
.c-player {
  position: relative;
  display: block;
  width: 100%;
}

.c-media-container {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  overflow: hidden;
  background-color: var(--player-container-bg-color);
  direction: ltr; // Media controls keep their left-to-right order on RTL pages too.

  &:focus {
    outline: none;
  }
}

.c-video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

// Video.js hides the controls that the device doesn't support with the 'hidden' attribute (e.g. volume on iOS).
// Make sure the display rules below don't override it.
[hidden] {
  display: none !important;
}

// The controls are in the server-rendered HTML, but they don't work until Video.js has loaded.
.c-player:not(:defined) {
  .c-play-button-large,
  .c-controls-content {
    visibility: hidden;
  }
}

// --- Large play button in the middle of the video ---

.c-play-button-large {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  padding-left: 0.3125rem; // optical centering of the play icon
  border-radius: 50%;
  background-color: var(--player-feature-color);
  color: var(--player-controls-text-color);
  font-size: 1.125rem;
  line-height: 1;
  cursor: pointer;
  opacity: 0.9;
  transform: translate(-50%, -50%);
  transition: opacity 300ms ease;

  &:hover,
  &:focus-visible {
    opacity: 1;
  }

  &:focus-visible {
    @include focus-visible-styles;
  }

  &:not([data-paused]) {
    display: none;
  }
}

// --- Control bar ---

.c-controls-content {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  column-gap: 0.25rem;
  padding: 2rem 0.625rem 0.625rem;
  background: var(--player-controls-bg);
  color: var(--player-controls-text-color);
  user-select: none;
  transition:
    opacity 300ms ease-in-out,
    transform 300ms ease-in-out;

  // Hide the controls while the user is idle, but keep them while one of them has keyboard focus.
  &:not([data-visible]):not(:has(:focus-visible)) {
    opacity: 0;
    pointer-events: none;
    transform: translateY(100%);
  }

  @include until($phone_narrow) {
    padding: 1.25rem 0.3125rem 0.3125rem;
  }
}

.c-control-btn {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  border-radius: 0.25rem;
  font-size: $size_5;
  line-height: 1;
  cursor: pointer;
  transition: background-color 300ms ease;

  &:hover,
  &:focus-visible {
    background-color: var(--player-feature-color);
  }

  &:focus-visible {
    @include focus-visible-styles;
  }
}

.c-time,
.c-playback-rate-btn {
  font-size: $size_6;
  font-variant-numeric: tabular-nums;
}

.c-time {
  flex-shrink: 0;
  padding: 0 0.25rem;
}

.c-playback-rate-btn {
  padding: 0 0.25rem;

  &::after {
    content: attr(data-rate) "\00D7"; // e.g. "1.5×"
  }

  &[aria-expanded="true"] {
    background-color: var(--player-feature-color);
  }

  // On narrow screens, give the time slider more room by hiding the less essential playback-rate control.
  @include until($phone_narrow) {
    display: none;
  }
}

// --- Playback-rate menu ---

.c-rate-menu {
  --media-menu-side-offset: 0.5rem;
  box-sizing: border-box;
  min-width: 8rem;
  max-height: var(--media-menu-available-height);
  padding: 0.375rem;
  overflow-y: auto;
  border: none;
  border-radius: $radius-large;
  background-color: $background_0;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.3);
  color: $text_0;
  font-size: $size_5;
  font-family: inherit;
  transform: translateY(-0.5rem);

  // Also hides the menu in the server-rendered HTML, before Video.js has loaded.
  &:not([data-open]) {
    display: none;
  }
}

.c-rate-menu-content {
  display: block;
  outline: none;
}

// The items (<media-menu-radio-item>) are created by Video.js, not by our template, so they need :deep().
.c-rate-menu :deep([role="menuitemradio"]) {
  display: flex;
  align-items: center;
  column-gap: 0.5rem;
  height: 2rem;
  padding: 0 0.5rem;
  border-radius: $radius;
  outline: none;
  cursor: pointer;
  font-size: $size_6;

  // Radio dot
  &::before {
    content: "";
    flex-shrink: 0;
    box-sizing: border-box;
    width: 1rem;
    height: 1rem;
    border: 1px solid currentColor;
    border-radius: 50%;
  }

  &[aria-checked="true"]::before {
    border: 0.3125rem solid var(--player-feature-color);
    background-color: $background_0;
  }

  // Set by Video.js on the item that is hovered, or focused with the arrow keys.
  &[data-highlighted] {
    background-color: var(--player-feature-color);
    color: $background_0;

    &[aria-checked="true"]::before {
      box-shadow: 0 0 0 1px $background_0;
    }
  }
}

// --- Time slider + volume slider ---

.c-slider {
  position: relative;
  display: flex;
  align-items: center;
  height: 1.25rem;
  cursor: pointer;
  touch-action: none;

  &[data-disabled] {
    cursor: default;
    pointer-events: none;
  }
}

.c-time-slider {
  flex-grow: 1;
  min-width: 0;
  margin: 0 0.5rem;
}

.c-volume-slider {
  flex: 0 1 5.625rem;
  min-width: 3.75rem;
  margin: 0 0.4375rem 0 0.3125rem;

  @include phone {
    min-width: 0;
    max-width: 3.75rem;
  }
}

.c-slider-track {
  position: relative;
  width: 100%;
  height: $slider-track-height;
  border-radius: calc(#{$slider-track-height} / 2);
  background-color: var(--player-slider-track-bg-color);
}

.c-slider-buffer,
.c-slider-fill {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  border-radius: inherit;
}

.c-slider-buffer {
  width: var(--media-slider-buffer);
  background-color: var(--player-slider-buffer-bg-color);
}

.c-slider-fill {
  width: var(--media-slider-fill);
  background-color: var(--player-feature-color);
}

.c-slider-thumb {
  position: absolute;
  left: var(--media-slider-fill);
  width: $slider-thumb-size;
  height: $slider-thumb-size;
  border-radius: 50%;
  background-color: var(--player-slider-thumb-bg-color);
  box-shadow: var(--player-slider-thumb-shadow);
  transform: translateX(-50%);

  .c-slider[data-dragging] & {
    box-shadow: var(--player-slider-thumb-shadow), 0 0 0 3px rgba(255, 255, 255, 0.5);
  }

  &:focus-visible {
    @include focus-visible-styles;
  }
}

// Tooltip above the time slider that shows the time at the mouse position.
.c-slider-value {
  position: absolute;
  bottom: 100%;
  left: var(--media-slider-pointer);
  z-index: 3;
  margin-bottom: 0.625rem;
  padding: 0.25rem 0.375rem;
  border-radius: 0.25rem;
  background-color: var(--player-tooltip-bg-color);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  color: var(--player-tooltip-text-color);
  font-size: 0.825rem;
  font-variant-numeric: tabular-nums;
  line-height: 1.3;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transform: translate(-50%, 0.625rem) scale(0.8);
  transform-origin: 50% 100%;
  transition: transform 200ms ease 100ms, opacity 200ms ease 100ms;

  // Tooltip arrow
  &::before {
    content: "";
    position: absolute;
    bottom: -4px;
    left: 50%;
    border-top: 4px solid var(--player-tooltip-bg-color);
    border-right: 4px solid transparent;
    border-left: 4px solid transparent;
    transform: translateX(-50%);
  }

  .c-time-slider[data-pointing] &,
  .c-time-slider[data-dragging] & {
    opacity: 1;
    transform: translate(-50%, 0) scale(1);
  }
}

// Each button holds one icon per state: show only the one that matches.
.c-play-button:not([data-paused]) .c-when-paused,
.c-play-button[data-paused] .c-when-playing,
.c-mute-btn:not([data-muted]) .c-when-muted,
.c-mute-btn[data-muted] .c-when-unmuted,
.c-fullscreen-btn:not([data-fullscreen]) .c-when-fullscreen,
.c-fullscreen-btn[data-fullscreen] .c-when-not-fullscreen {
  display: none;
}

// [data-started] stays on the controls once playback has started, even when the video is paused.
.c-controls-content:not([data-started]) .c-time-current,
.c-controls-content[data-started] .c-time-duration {
  display: none;
}

// Forced-colors mode (e.g. Windows high contrast) removes background colors: draw the shapes with borders instead.
@media (forced-colors: active) {
  .c-play-button-large,
  .c-slider-track,
  .c-slider-thumb {
    border: 1px solid CanvasText;
  }

  .c-slider-fill {
    forced-color-adjust: none;
    background-color: Highlight;
  }

  .c-rate-menu {
    border: 1px solid CanvasText;
  }

  .c-rate-menu :deep([role="menuitemradio"][data-highlighted]) {
    outline: 2px solid CanvasText;
    outline-offset: -2px;
  }
}
</style>
