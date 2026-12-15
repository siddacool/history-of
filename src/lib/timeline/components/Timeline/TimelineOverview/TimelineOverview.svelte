<script lang="ts">
  /* eslint-disable @typescript-eslint/no-unsafe-argument */
  import Slider from '#lib/common/ui/components/Slider/Slider.svelte';

  interface Props {
    domainStartMs: number;
    domainEndMs: number;
    viewStartMs: number;
    viewEndMs: number;
    minLabel: string;
    maxLabel: string;
    value: number;
    onViewportChange: (startMs: number, endMs: number) => void;
    onScrub: (value: number) => void;
  }
  let {
    domainStartMs,
    domainEndMs,
    viewStartMs,
    viewEndMs,
    minLabel,
    maxLabel,
    value,
    onViewportChange,
    onScrub,
  }: Props = $props();
  let canvas = $state<HTMLCanvasElement | null>(null);
  let wrap = $state<HTMLDivElement | null>(null);
  let dragging = $state(false);

  function toX(ms: number, w: number) {
    const span = Math.max(domainEndMs - domainStartMs, 1);
    return ((ms - domainStartMs) / span) * w;
  }
  function fromX(x: number, w: number) {
    const span = Math.max(domainEndMs - domainStartMs, 1);
    return domainStartMs + (x / Math.max(w, 1)) * span;
  }
  function draw() {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = Math.max(1, canvas.clientWidth || 300);
    const h = 28;
    const dpr = window.devicePixelRatio || 1;
    const bw = Math.max(1, Math.floor(w * dpr));
    const bh = Math.max(1, Math.floor(h * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const style = getComputedStyle(canvas);
    ctx.fillStyle = style.getPropertyValue('--bg-muted').trim() || '#eee';
    ctx.fillRect(0, 0, w, h);
    const x1 = Math.max(0, Math.min(w, toX(viewStartMs, w)));
    const x2 = Math.max(0, Math.min(w, toX(viewEndMs, w)));
    ctx.fillStyle = style.getPropertyValue('--focus').trim() || '#666';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(x1, 1, Math.max(4, x2 - x1), h - 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.getPropertyValue('--focus').trim() || '#666';
    ctx.lineWidth = 1;
    ctx.strokeRect(x1 + 0.5, 1.5, Math.max(4, x2 - x1) - 1, h - 3);
  }

  $effect(() => {
    void domainStartMs;
    void domainEndMs;
    void viewStartMs;
    void viewEndMs;
    draw();
  });
  $effect(() => {
    if (!wrap) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(wrap);
    return () => ro.disconnect();
  });

  function setFromClientX(clientX: number) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const center = fromX(x, rect.width);
    const span = Math.max(viewEndMs - viewStartMs, 1);
    onViewportChange(center - span / 2, center + span / 2);
  }
  function onPointerDown(e: PointerEvent) {
    dragging = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setFromClientX(e.clientX);
  }
  function onPointerMove(e: PointerEvent) {
    if (dragging) setFromClientX(e.clientX);
  }
  function onPointerUp() {
    dragging = false;
  }
</script>

<div class="timeline-overview" aria-label="Timeline overview" bind:this={wrap}>
  <div class="timeline-overview__labels">
    <span>{minLabel}</span>
    <span class="timeline-overview__title">Overview</span>
    <span>{maxLabel}</span>
  </div>
  <canvas
    bind:this={canvas}
    class="timeline-overview__minimap"
    height="28"
    aria-label="Timeline minimap"
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointerleave={onPointerUp}
  ></canvas>
  <Slider
    min={0}
    max={1000}
    {value}
    label="Scrub timeline position"
    onValueChange={(v) => onScrub(v)}
    class="timeline-overview__slider"
  />
</div>

<style lang="scss">
  @layer components {
    .timeline-overview {
      display: grid;
      gap: 8px;
      padding: 10px 12px;
      border: 1px solid var(--border);
      border-radius: 12px;
      background: color-mix(in srgb, var(--bg-elevated) 94%, transparent);
      box-shadow: 0 4px 14px var(--shadow-color);
      backdrop-filter: blur(8px);
      min-width: 0;
    }
    .timeline-overview__labels {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      font-size: 11px;
      color: var(--text-muted);
      min-width: 0;
    }
    .timeline-overview__labels span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .timeline-overview__title {
      font-weight: 600;
      color: var(--text);
      flex: 0 0 auto;
    }
    .timeline-overview__minimap {
      width: 100%;
      height: 28px;
      display: block;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg-muted);
      cursor: pointer;
      touch-action: none;
    }
    :global(.timeline-overview__slider) {
      width: 100%;
    }
    @container (max-width: 700px) {
      .timeline-overview {
        display: none;
      }
    }
  }
</style>
