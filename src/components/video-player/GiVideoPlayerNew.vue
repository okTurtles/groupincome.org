<template>
<div class="c-video-player-container">
  <video-player class="c-player" ref="player">
    <media-container class="c-media-container">
      <video class="c-video" ref="videoEl" playsinline :poster="resolvedPoster">
        <source :src="resolvedSrc" :type="mimeType" />
      </video>

      <media-gesture class="c-gesture" type="tap" pointer="mouse" action="togglePaused"></media-gesture>

      <media-play-button class="c-play-button is-large">
        <i class="icon-play"></i>
      </media-play-button>

      <media-controls class="c-controls">
        <media-controls-content class="c-controls-content">
          <media-play-button class="c-play-button is-inline">
            <i class="icon-play c-when-paused"></i>
            <i class="icon-pause c-when-playing"></i>
          </media-play-button>

          <media-time-slider class="c-time-slider">
            <media-slider-track class="c-slider-track">
              <media-slider-buffer class="c-slider-buffer"></media-slider-buffer>
              <media-slider-fill class="c-slider-fill"></media-slider-fill>
            </media-slider-track>

            <media-slider-thumb class="c-slider-thumb"></media-slider-thumb>
            <media-slider-value class="c-slider-value" type="pointer"></media-slider-value>
          </media-time-slider>

          <media-time class="c-time" type="current"></media-time>

          <media-mute-button class="c-control-btn c-mute-btn">
            <i class="icon-volume-mute c-when-muted"></i>
            <i class="icon-volume-up c-when-unmuted"></i>
          </media-mute-button>

          <media-volume-slider class="c-volume-slider">
            <media-slider-track class="c-slider-track">
              <media-slider-fill class="c-slider-fill"></media-slider-fill>
            </media-slider-track>
            <media-slider-thumb class="c-slider-thumb"></media-slider-thumb>
          </media-volume-slider>

          <media-playback-rate-button class="c-control-btn c-playback-rate-btn"></media-playback-rate-button>

          <media-fullscreen-button class="c-control-btn c-fullscreen-btn">
            <i class="icon-expand c-when-not-fullscreen"></i>
            <i class="icon-compress c-when-fullscreen"></i>
          </media-fullscreen-button>
        </media-controls-content>
      </media-controls>
    </media-container>
  </video-player>
</div>
</template>

<script setup lang="ts">
import '@videojs/html/video/player'
import '@videojs/html/ui/container'
import '@videojs/html/ui/gesture'
import '@videojs/html/ui/controls'
import '@videojs/html/ui/controls-content'
import '@videojs/html/ui/play-button'
import '@videojs/html/ui/time-slider'
import '@videojs/html/ui/slider-track'
import '@videojs/html/ui/slider-buffer'
import '@videojs/html/ui/slider-fill'
import '@videojs/html/ui/slider-thumb'
import '@videojs/html/ui/slider-value'
import '@videojs/html/ui/time'
import '@videojs/html/ui/mute-button'
import '@videojs/html/ui/volume-slider'
import '@videojs/html/ui/playback-rate-button'
import '@videojs/html/ui/fullscreen-button'
import type { VideoPlayerElement } from '@videojs/html/video'

import { useTemplateRef, computed } from 'vue'
import { resolvePath } from '@/utils/helpers.js'

interface ComponentProps {
  src: string,
  mimeType: string,
  poster?: string
}

const props = defineProps<ComponentProps>()

const player = useTemplateRef<VideoPlayerElement>('player')
const videoEl = useTemplateRef<HTMLVideoElement>('videoEl')

const resolvedSrc = computed<string | undefined>(() => resolvePath(props.src))
const resolvedPoster = computed<string | undefined>(() => props.poster ? resolvePath(props.poster) : undefined)

</script>

<style lang="scss" scoped>
.c-video-player-container {
  // Define the theme variables for the video player
  --player-container-bg-color: #000;
  --player-controls-text-color: #fff;
  --player-feature-color: var(--primary_0);
  --player-slider-buffer-bg-color: rgba(255, 255, 255, 0.25);
  --player-slider-track-bg-color: rgba(255, 255, 255, 0.25);
  --player-slider-thumb-bg-color: #fff;
  --player-slider-thumb-shadow: 0 1px 1px rgba(35, 40, 47, 0.15), 0 0 0 1px rgba(35, 40, 47, 0.2);
  --player-controls-bg: linear-gradient(to top, rgba(0, 0, 0, 0.75), rgba(0, 0, 0, 0));
  --player-tooltip-bg-color: #fff;
  --player-tooltip-text-color: #4a5464;
}

.c-player {
  position: relative;
  display: block;
  width: 100%;
}

.c-media-container {
  position: relative;
  display: block;
  width: 100%;
  background-color: var(--player-container-bg-color);
}

.c-video {
  display: block;
  width: 100%;
}
</style>
