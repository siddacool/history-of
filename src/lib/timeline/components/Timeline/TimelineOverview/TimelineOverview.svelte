<script lang="ts">
  import { Slider } from "bits-ui";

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
  let { domainStartMs, domainEndMs, viewStartMs, viewEndMs, minLabel, maxLabel, value, onViewportChange, onScrub }: Props = $props();
  let canvas = $state<HTMLCanvasElement | null>(null);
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
    const w = canvas.clientWidth || 300;
    const h = 32;
    const dpr = window.devicePixelRatio || 1;
    const bw = Math.max(1, Math.floor(w * dpr));
    const bh = Math.max(1, Math.floor(h * dpr));
    if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,w,h);
    const style = getComputedStyle(canvas);
    ctx.fillStyle = style.getPropertyValue('--bg-muted').trim() || '#eee';
    ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = style.getPropertyValue('--border').trim() || '#bbb';
    ctx.strokeRect(0.5,0.5,w-1,h-1);
    const x1 = Math.max(0, Math.min(w, toX(viewStartMs, w)));
    const x2 = Math.max(0, Math.min(w, toX(viewEndMs, w)));
    ctx.fillStyle = style.getPropertyValue('--accent').trim() || '#888';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(x1, 1, Math.max(2, x2-x1), h-2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.getPropertyValue('--focus').trim() || '#666';
    ctx.strokeRect(x1+0.5, 1.5, Math.max(2, x2-x1)-1, h-3);
  }
  $effect(() => { void domainStartMs; void domainEndMs; void viewStartMs; void viewEndMs; draw(); });

  function setFromClientX(clientX: number) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const center = fromX(x, rect.width);
    const span = Math.max(viewEndMs - viewStartMs, 1);
    onViewportChange(center - span/2, center + span/2);
  }
  function onPointerDown(e: PointerEvent) { dragging = true; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); setFromClientX(e.clientX); }
  function onPointerMove(e: PointerEvent) { if (dragging) setFromClientX(e.clientX); }
  function onPointerUp() { dragging = false; }
</script>

<div class="timeline-overview" aria-label="Timeline overview">
  <div class="timeline-overview__labels">
    <span>{minLabel}</span>
    <span class="timeline-overview__title">Overview</span>
    <span>{maxLabel}</span>
  </div>
  <canvas
    bind:this={canvas}
    class="timeline-overview__minimap"
    width="300"
    height="32"
    aria-label="Timeline minimap"
    onpointerdown={onPointerDown}
    onpointermove={onPointerMove}
    onpointerup={onPointerUp}
    onpointerleave={onPointerUp}
  ></canvas>
  <Slider.Root type="single" min={0} max={1000} {value} onValueChange={(v) => onScrub(v)} class="timeline-overview__slider">
    <span class="timeline-overview__track">
      <Slider.Range class="timeline-overview__range" />
    </span>
    <Slider.Thumb index={0} class="timeline-overview__thumb" aria-label="Scrub timeline position" />
  </Slider.Root>
</div>

<style lang="scss">
  @layer components {
    .timeline-overview { display: grid; gap: 6px; padding: 10px 16px; border-top: 1px solid var(--border); background: var(--bg-muted); }
    .timeline-overview__labels { display:flex; justify-content:space-between; gap:10px; font-size: 11px; color: var(--text-muted); }
    .timeline-overview__title { font-weight: 600; color: var(--text); }
    .timeline-overview__minimap { width: 100%; height: 32px; display:block; border: 1px solid var(--border); border-radius: 6px; background: var(--bg-muted); cursor: pointer; touch-action: none; }
    :global(.timeline-overview__slider) { position: relative; display:flex; align-items:center; width:100%; height: 16px; touch-action:none; }
    .timeline-overview__track { position:relative; flex:1; height: 4px; border-radius: 999px; background: var(--border-strong); overflow:hidden; }
    :global(.timeline-overview__range) { position:absolute; height:100%; background: var(--accent); border-radius:999px; }
    :global(.timeline-overview__thumb) { display:block; width: 14px; height: 14px; border-radius: 999px; background: var(--accent); border: 2px solid var(--bg-elevated); box-shadow: 0 1px 4px var(--shadow-color); }
  }
</style>
