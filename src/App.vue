<script setup lang="ts">
  import VideoPlayer from './components/VideoPlayer.vue';
  import StreamSelector from './components/StreamSelector.vue';
  import Checkbox from './components/Checkbox.vue';
  import ShareScreenButton from './components/ShareScreenButton.vue'

  import { computed, ref, watch, type ComputedRef } from 'vue';
  import { askShareScreen } from './utils/webrtc';
  import { useConfigStore, PlayerLayout } from './stores/config';
  const config = useConfigStore();

  import { useStreamStore } from './stores/stream';
  const streamStore = useStreamStore();

  type GridShape = {
    rows: number;
    cols: number;
  };
  const gridShape: ComputedRef<GridShape> = computed(() => {
    switch (config.playerLayout) {
      case PlayerLayout.Grid:
        const cols = Math.max(1, Math.ceil(Math.sqrt(streamStore.activeStreams.length)));
        return {
          rows: Math.max(1, Math.ceil(streamStore.activeStreams.length / cols)),
          cols: cols,
        };
      case PlayerLayout.Column:
        return {
          rows: streamStore.activeStreams.length,
          cols: 1,
        };
      case PlayerLayout.Row:
        return {
          rows: 1,
          cols: streamStore.activeStreams.length,
        };
      default:
        throw new Error('"impossible" (non-exhaustive switch)');
    }
  });

  watch(() => config.background, (newBackground) => {
    document.body.className = newBackground;
  }, { immediate: true });

  streamStore.startPolling();

  const izuna = ref<boolean>(false);
  window.addEventListener('keypress', (ev) => {
    let nKeys: string = (window as any).lastNKeys || '';
    nKeys += ev.key;
    (window as any).lastNKeys = nKeys.substring(nKeys.length - 5);
    if ((window as any).lastNKeys.endsWith('izuna')) izuna.value = true;
  });

</script>

<template>
  <div class="top-controls">
    <Checkbox v-model="config.tcpTransport" label="TCP Transport" />
    <Checkbox v-model="config.autoplay" label="Auto Open New Streams" />
    <Checkbox v-model="config.openMuted" label="Open Muted" />
    <select v-model="config.background">
      <option value="babushka">Babushka</option>
      <option value="architect">Architect</option>
    </select>
    <select v-model="config.playerLayout">
      <option :value="PlayerLayout.Grid">Grid</option>
      <option :value="PlayerLayout.Column">Column</option>
      <option :value="PlayerLayout.Row">Row</option>
    </select>

    <ShareScreenButton />
  </div>

  <div class="content">
    <div v-if="streamStore.activeStreams.length > 0" class="video-area">
      <div class="video-grid" :style="{ '--cols': gridShape.cols, '--rows': gridShape.rows }">
        <VideoPlayer
          v-for="streamSource in streamStore.activeStreams"
          :key="streamSource"
          :source="streamSource"
          :muted="config.openMuted"
          :transport="config.tcpTransport ? 'tcp' : ''"
          @close="() => streamStore.closeStream(streamSource)"
          @stopWatching="() => streamStore.closeStream(streamSource, true)"
          @streamDied=""
          />
      </div>
    </div>

    <StreamSelector
      :autoOpenNewStreams="config.autoplay"
      />

    <iframe v-if="izuna" src="https://izuna.ninja/" style="width: 500px; height: 500px" ></iframe>
  </div>
</template>

<style>
  body {
    margin: 0;
    padding: 0;
    overflow: hidden;
  }

  #app {
    box-sizing: border-box;
    width: 100vw;
    height: 100vh;
    padding: 2px;
    display: flex;
    flex-direction: column;
  }

  .top-controls {
    position: absolute;
    top: 0;
    right: 2rem;
    display: flex;
    justify-content: end;
    align-items: center;
    gap: 1rem;
    z-index: 10;
  }

  .content {
    display: flex;
    flex-direction: column;
    padding-top: 4rem;
    height: 100vh;
    justify-content: center;
    align-items: center;
    flex-wrap: nowrap;
    gap: 1rem;
  }

  .video-area {
    container-type: size;  /* for .video-grid to reference */

    flex: auto;
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .video-grid {
    /* NOTE: --cols and --rows should be set dynamically from Vue depending on
    the number of players */

    --gap-size: 1em;
    --aspect-ratio: calc(16 / 9);

    gap: var(--gap-size);
    display: flex;
    flex-wrap: wrap;
    justify-content: center;

    /*
    Because the video players are a fixed aspect ratio, controlling their width
    will indirectly control their height as well.

    Here, we set the width of the grid to be either:

      a) the widest possible without overflowing horizontally.
      b) the widest possible without causing the video player sizes to grow in
         height to the point of overflowing vertically.  Since the number of
         rows are already determined, we know how much vertical space each
         player should be allocated.

    whichever is smaller, to ensure that we do not overflow on either axis.
    */
    --num-gaps-x: calc(var(--cols) - 1);
    --num-gaps-y: calc(var(--rows) - 1);
    --total-gap-width: calc(var(--num-gaps-x) * var(--gap-size));
    --total-gap-height: calc(var(--num-gaps-y) * var(--gap-size));

    /* For (a), trivially, the max width we can set without overflowing the
    parent, is the size of the parent */
    --width-overflow-threshold-x: 100cqw;

    /* For (b), we work backwards from the parent height to first calculate the
    max allowed player height, then use the aspect ratio to derive from that the
    max player (and grid) width */
    --width-overflow-threshold-y: calc(
      (100cqh - var(--total-gap-height))  /* Combined height of players */
      / var(--rows)  /* Height of a single player */
      * var(--aspect-ratio)  /* Width of a single player */
      * var(--cols)  /* Combined width of players */
      + var(--total-gap-width)  /* Include the gaps to get the max grid width */
    );

    --grid-width: min(
      var(--width-overflow-threshold-x),
      var(--width-overflow-threshold-y)
    );
    width: var(--grid-width)
  }

  .video-grid > * {
    /* It's tricky to use flexbox's normal scaling to get our video players to
    be the right width, so disable it and set the width explicitly instead
    based on the calculated grid size limits. */
    flex: none;
    width: calc(
      (100% - var(--total-gap-width))  /* Combined width of players */
      / var(--cols)
    );
  }

  @property --gap-size {
    syntax: "<length>";
    inherits: false;
    initial-value: 0px;
  }

</style>
