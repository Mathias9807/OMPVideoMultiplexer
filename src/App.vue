<script setup lang="ts">
  import LayoutManager from './components/LayoutManager.vue';
  import VideoPlayer from './components/VideoPlayer.vue';
  import StreamSelector from './components/StreamSelector.vue';
  import Checkbox from './components/Checkbox.vue';
  import ShareScreenButton from './components/ShareScreenButton.vue'

  import { computed, ref, watch } from 'vue';
  import { askShareScreen } from './utils/webrtc';
  import { useConfigStore, PlayerLayout } from './stores/config';
  const config = useConfigStore();

  import { useStreamStore } from './stores/stream';
  const streamStore = useStreamStore();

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
    <LayoutManager v-if="streamStore.activeStreams.length > 0" :sources=streamStore.activeStreams>
      <template #default="{ source }">
        <VideoPlayer
          :key="source"
          :source="source"
          :muted="config.openMuted"
          :transport="config.tcpTransport ? 'tcp' : ''"
          @close="() => streamStore.closeStream(source)"
          @stopWatching="() => streamStore.closeStream(source, true)"
          @streamDied=""
          />
      </template>
    </LayoutManager>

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

</style>
