<template>
<div class="video-player-container">
  <video-player class="c-player" ref="player">
    <media-container class="c-container">
      <video ref="videoEl" playsinline controls :poster="resolvedPoster">
        <source :src="resolvedSrc" :type="mimeType" />
      </video>
    </media-container>

    <media-gesture class="c-gesture" type="tap" pointer="mouse" action="togglePaused"></media-gesture>

    <media-play-button class="c-play-button">
      <i class="icon-play"></i>
    </media-play-button>

    <media-controls class="c-controls">
      <media-controls-content class="c-controls-content">
        <media-play-button class="c-play-button">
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
