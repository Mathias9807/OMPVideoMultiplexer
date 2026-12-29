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
</script>

<template>
  <div class="video-area">
    <div class="video-grid" :style="{ '--cols': gridShape.cols, '--rows': gridShape.rows }">
      <template v-for="streamSource in sources">
        <slot :source="streamSource" />
      </template>
    </div>
  </div>
</template>

<style scoped>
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
    --aspect-ratio: calc(12 / 9);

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
