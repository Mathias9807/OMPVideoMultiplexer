<script setup lang="ts">
  import { computed, ref, watch } from 'vue';
  import { useConfigStore, PlayerLayout } from '../stores/config';
  const config = useConfigStore();

  const props = defineProps<{
    sources: string[],
  }>();

  type GridShape = {
    rows: number;
    cols: number;
  };
  const gridShape = computed<GridShape>(() => {
    switch (config.playerLayout) {
      case PlayerLayout.Grid:
        const cols = Math.max(1, Math.ceil(Math.sqrt(props.sources.length)));
        return {
          rows: Math.max(1, Math.ceil(props.sources.length / cols)),
          cols: cols,
        };
      default:
      case PlayerLayout.Column:
        return {
          rows: props.sources.length,
          cols: 1,
        };
      case PlayerLayout.Row:
        return {
          rows: 1,
          cols: props.sources.length,
        };
    }
  });

  const streamRows = computed(() => {
    const rows = [];
    for (let y = 0; y < gridShape.value.rows; y++) {
      rows.push(props.sources.slice(y * gridShape.value.cols, (y + 1) * gridShape.value.cols));
    }
    return rows;
  });
</script>

<template>
  <div class="video-area">
    <div v-for="row in streamRows" class="video-row" :style="{ '--cols': gridShape.cols, '--rows':
                gridShape.rows }">
      <template v-for="streamSource in row">
        <slot :source="streamSource" />
      </template>
    </div>
  </div>
</template>

<style scoped>
  .video-area {
    container-type: size;  /* for .video-grid to reference */
    --gap-size: 1em;
    --aspect-ratio: calc(16 / 9);
    gap: var(--gap-size);

    width: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
  }

  .video-row {
    flex: 0 1 auto;
    display: flex;
    gap: var(--gap-size);
    justify-content: space-around;
    align-items: center;
    width: 100%;
  }

  .video-row > * {
    flex: 0 1 calc(
      (100% - (var(--cols) - 1) * var(--gap-size)) / var(--cols)
    );
    min-width: 0;
    max-width: calc(
      (100cqh - (var(--rows) - 1) * var(--gap-size))
      / var(--rows) * var(--aspect-ratio)
    );
  }

  @property --gap-size {
    syntax: "<length>";
    inherits: true;
    initial-value: 0px;
  }

</style>
