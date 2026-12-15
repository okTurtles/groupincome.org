<template>
<div class="video-player-container">
  <video-player class="c-player" ref="player">
    <media-container class="c-container">
      <video playsinline controls :poster="resolvedPoster">
        <source :src="resolvedSrc" :type="mimeType" />
      </video>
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

const resolvedSrc = computed<string | undefined>(() => resolvePath(props.src))
const resolvedPoster = computed<string | undefined>(() => props.poster ? resolvePath(props.poster) : undefined)

</script>
