<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    class?: string;
    children?: Snippet;
    width?: number;
    minWidth?: number;
    onResize?: (width: number) => void;
  }
  let { class: className = '', children, width = 160, minWidth = 80, onResize }: Props = $props();
  let startX = 0;
  let startW = 0;
  function onPointerDown(e: PointerEvent) {
    startX = e.clientX;
    startW = width;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent) {
    if (!(e.buttons & 1)) return;
    const next = Math.max(minWidth, startW + (e.clientX - startX));
    onResize?.(next);
  }
</script>

<th
  class={`ui-table__th ui-table__th--resizable ${className}`.trim()}
  style={`width:${width}px; min-width:${minWidth}px;`}
>
  <div class="ui-table__th-inner">
    <span class="ui-table__th-label">{@render children?.()}</span>
    <span
      class="ui-table__resize"
      role="separator"
      aria-orientation="vertical"
      onpointerdown={onPointerDown}
      onpointermove={onPointerMove}
    ></span>
  </div>
</th>

<style lang="scss">
  @layer components {
    .ui-table__th--resizable {
      position: relative;
    }
    .ui-table__th-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .ui-table__th-label {
      min-width: 0;
    }
    .ui-table__resize {
      width: 6px;
      align-self: stretch;
      cursor: col-resize;
      border-right: 2px solid transparent;
      flex: none;
    }
    .ui-table__resize:hover {
      border-right-color: var(--border-strong);
    }
  }
</style>
