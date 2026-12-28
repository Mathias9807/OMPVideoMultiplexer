import { useIntervalFn } from '@vueuse/core';
import { defineStore } from 'pinia'
import { useConfigStore } from './config';

const POLL_DELAY = 5000;

type StreamMemory = {
  openOnDiscovery: boolean;
};

export const useStreamStore = defineStore('stream', {
  state: () => ({
    memory: {} as Record<string, StreamMemory>,
    streams: [] as string[],
    activeStreams: [] as string[],
  }),
  getters: {
  },
  actions: {
    startPolling() {
      useIntervalFn(() => {

        fetch(`https://${import.meta.env.VITE_OME_HOST}/streams`, {
          signal: AbortSignal.timeout(POLL_DELAY),
        }).then((res) => res.json())
        .then((data) => {

          // Search for new streams
          const oldStreams = this.streams;
          this.streams = data.response as string[];
          for (const str of this.streams) {
            if (oldStreams.includes(str)) continue;

            this.handleNewStream(str);
          }

          // Clean up old active streams
          for (const actStr of this.activeStreams) {
            if (!this.streams.includes(actStr)) {
              const idx = this.activeStreams.indexOf(actStr);
              if (idx >= 0) this.activeStreams.splice(idx, 1);
            }
          }
        });
      }, POLL_DELAY, { immediateCallback: true });
    },
    handleNewStream(newStr: string) {
      if (this.activeStreams.includes(newStr)) return;

      let strMem = this.memory?.[newStr];
      if (!strMem) {
        const config = useConfigStore();
        this.memory[newStr] = strMem = {
          openOnDiscovery: config.autoplay,
        };
      }

      if (strMem && strMem.openOnDiscovery)
        this.activeStreams.push(newStr);
    },
    startStream(str: string) {
      this.memory[str] = { openOnDiscovery: true };

      if (this.activeStreams.includes(str)) return;

      this.activeStreams.push(str);
    },
    closeStream(strID: string, byUserIntention=false) {
      if (byUserIntention) {
        const strMem = this.memory?.[strID];
        if (strMem) strMem.openOnDiscovery = false;
      }

      const idx = this.activeStreams.indexOf(strID);
      if (idx >= 0) this.activeStreams.splice(idx, 1);
    },
  },
})
