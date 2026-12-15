<script lang="ts">
  interface Props {
    domainStartMs: number;
    domainEndMs: number;
    viewStartMs: number;
    viewEndMs: number;
    onChange: (startMs: number, endMs: number) => void;
  }
  let { domainStartMs, domainEndMs, viewStartMs, viewEndMs, onChange }: Props = $props();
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
    ctx.strokeStyle = style.getPropertyValue('--border').trim() || '#bbb';
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);
    const x1 = Math.max(0, Math.min(w, toX(viewStartMs, w)));
    const x2 = Math.max(0, Math.min(w, toX(viewEndMs, w)));
    ctx.fillStyle = style.getPropertyValue('--accent').trim() || '#888';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(x1, 1, Math.max(2, x2 - x1), h - 2);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.getPropertyValue('--focus').trim() || '#666';
    ctx.strokeRect(x1 + 0.5, 1.5, Math.max(2, x2 - x1) - 1, h - 3);
  }
  $effect(() => {
    void domainStartMs;
    void domainEndMs;
    void viewStartMs;
    void viewEndMs;
    draw();
  });

  function setFromClientX(clientX: number) {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const center = fromX(x, rect.width);
    const span = Math.max(viewEndMs - viewStartMs, 1);
    onChange(center - span / 2, center + span / 2);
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

<canvas
  bind:this={canvas}
  class="timeline-minimap"
  width="300"
  height="28"
  aria-label="Timeline minimap"
  onpointerdown={onPointerDown}
  onpointermove={onPointerMove}
  onpointerup={onPointerUp}
  onpointerleave={onPointerUp}
></canvas>

<style lang="scss">
  @layer components {
    .timeline-minimap {
      width: 100%;
      height: 28px;
      display: block;
      border-top: 1px solid var(--border);
      background: var(--bg-muted);
      cursor: pointer;
      touch-action: none;
    }
  }
</style>
