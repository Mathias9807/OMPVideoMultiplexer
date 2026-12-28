<script setup lang="ts">
  import { useIntervalFn } from '@vueuse/core';
  import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
  import PrivateStreamInput from './PrivateStreamInput.vue';

  import { useStreamStore } from '../stores/stream';
  const streamStore = useStreamStore();

  const props = defineProps<{
  }>();

  const streams = computed(() => streamStore.streams);
  const activeStreams = computed(() => streamStore.activeStreams);
  const unselectedStreams = ref([] as string[]);

  watch(streams, () => {
    unselectedStreams.value = streams.value.filter((s) => !activeStreams.value.includes(s));
  }, { immediate: true });

  function addStream(stream: string) {
    streamStore.startStream(stream);
  }

  watch(() => [streams.value], () => {
    if (streams.value.length == 0 && activeStreams.value.length == 0) {
      // Animate the "no streams" message
      requestAnimationFrame(animateNoStrems);
    }
  }, { immediate: true });
  function animateNoStrems(t: number) {
    const spans = document.querySelectorAll('#no-strems-msg span');
    spans.forEach((span, i) => {
      const y = Math.cos((t / 800) - i * 0.8) * 15 * (0.3 + i * 0.3);
      (span as HTMLElement).style.transform = `translateY(${y}px)`;
    });

    if (streams.value.length == 0 && activeStreams.value.length == 0)
      requestAnimationFrame(animateNoStrems);
  }

  const showActiveStreams = computed(() => unselectedStreams.value.length > 0);
  const showNoStrems = computed(() =>
    streams.value.length == 0 && activeStreams.value.length == 0
  );
</script>

<template>
  <div :class="{'container': true, 'no-strems': showNoStrems}">
    <div v-if="showActiveStreams" class="active-streams-container">
      <span>Active streams:</span>
      <input v-for="stream in unselectedStreams" :key="stream" class="unselected-streams" type="button" :value="stream" @click="addStream(stream)" />
    </div>

    <template v-if="showNoStrems">
      <div id="no-strems-msg" style="font-family: sans-serif"><span>( ~－ω－~)</span><span>ｚ</span><span>ｚ</span><span>ｚ</span><span>～</span></div>
      <div>no streams</div>
    </template>

    <div v-if="showActiveStreams || showNoStrems" class="divisor"></div>

    <PrivateStreamInput
      :ignore-streams="activeStreams.map(s => s.replace('priv:', ''))"
      @add="addStream('priv:' + $event)" />
  </div>
</template>

<style scoped>
.container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin: 1rem;
  background: #2d253e;
  color: white;
  border-radius: 6px;

  padding: 0.5rem 1rem;
}

.container .unselected-streams {
  margin: 0.5rem;
  padding: 5px;
  font-size: 16px;
  background: #ae9ad9;
  color: #000;
  border: none;
  border-radius: 5px;
}

.container .divisor {
  width: 100%;
  height: 0;
  margin: 0 1rem 0.5rem 1rem;
  padding: 0;
  border: 0;
  border-bottom: 2px;
  border-style: solid;
  border-color: rgb(160, 125, 173);
}

.no-strems {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  background: #2d253e;
  color: rgb(160, 125, 173);
  border-radius: 18px;

  font-size: 2rem;
}

.no-strems div {
  margin: auto;
  padding: 0.5rem;
}

.no-strems #no-strems-msg span {
  display: inline-block;
}
</style>
