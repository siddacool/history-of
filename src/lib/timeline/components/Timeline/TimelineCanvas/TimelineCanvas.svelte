<script lang="ts">
  interface Props {
    canvas: HTMLCanvasElement | undefined;
    selectionAnnouncement: string;
    rangeStart: string;
    rangeEnd: string;
    onclick: (event: MouseEvent) => void;
    onkeydown: (event: KeyboardEvent) => void;
    onpointermove: (event: MouseEvent) => void;
    onpointerleave: () => void;
  }

  let {
    canvas = $bindable(),
    selectionAnnouncement,
    rangeStart,
    rangeEnd,
    onclick,
    onkeydown,
    onpointermove,
    onpointerleave,
  }: Props = $props();
</script>

<div class="hv-timeline__canvas-wrap">
  <canvas
    bind:this={canvas}
    class="hv-timeline__canvas"
    tabindex="0"
    aria-label="History timeline. Use arrow keys to move selection, plus and minus to zoom, F to fit, Ctrl+K or slash to search."
    aria-describedby="hv-timeline-a11y-help"
    {onclick}
    {onkeydown}
    {onpointermove}
    {onpointerleave}
  ></canvas>
  <p id="hv-timeline-a11y-help" class="hv-sr-only">
    Arrow keys move selection. Plus and minus zoom. F fits view. Ctrl+K or slash opens search.
    Escape clears selection.
  </p>
  <div class="hv-sr-only" aria-live="polite" aria-atomic="true">
    {selectionAnnouncement}. {rangeStart} to {rangeEnd}.
  </div>
</div>

<style lang="scss">
  @layer components {
    .hv-timeline__canvas-wrap {
      position: relative;
      width: 100%;
      height: 100%;
      min-width: 0;
      min-height: 0;
    }
    .hv-timeline__canvas {
      width: 100%;
      height: 100%;
      display: block;
      touch-action: none;
      cursor: grab;
    }
    .hv-timeline__canvas:active {
      cursor: grabbing;
    }
    .hv-timeline__canvas:focus-visible {
      outline: 2px solid var(--color-primary);
      outline-offset: -2px;
    }
    .hv-sr-only {
      position: absolute !important;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 1px, 1px);
      white-space: nowrap;
      border: 0;
    }
  }
</style>
