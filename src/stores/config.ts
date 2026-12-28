import { defineStore } from 'pinia'

export enum PlayerLayout {
  Grid,
  Column,
  Row,
}

export const useConfigStore = defineStore('config', {
  state: () => ({
    autoplay: true,
    openMuted: true,
    background: 'architect',
    privateStreams: [] as string[],
    tcpTransport: false,
    playerLayout: PlayerLayout.Column,
  }),
  persist: true,
})
