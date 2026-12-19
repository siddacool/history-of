import { zoom as d3Zoom, zoomIdentity, type D3ZoomEvent, type ZoomBehavior, type ZoomTransform } from 'd3-zoom';
import { select } from 'd3-selection';

export class TimelineZoomController {
  transform = $state<ZoomTransform>(zoomIdentity);
  behavior: ZoomBehavior<HTMLCanvasElement, unknown> | undefined;

  attach(canvas: HTMLCanvasElement): () => void {
    const selection = select(canvas);
    this.behavior = d3Zoom<HTMLCanvasElement, unknown>()
      .scaleExtent([0.1, 80000])
      .on('zoom', (event: D3ZoomEvent<HTMLCanvasElement, unknown>) => {
        this.transform = event.transform;
      });
    selection.call(this.behavior);
    return () => {
      selection.on('.zoom', null);
    };
  }

  apply(canvas: HTMLCanvasElement, target: ZoomTransform): void {
    if (!this.behavior) return;
    this.behavior.transform(select(canvas), target);
  }

  scaleBy(canvas: HTMLCanvasElement, factor: number): void {
    if (!this.behavior) return;
    this.behavior.scaleBy(select(canvas), factor);
  }

  animateTo(canvas: HTMLCanvasElement, target: ZoomTransform, prefersReducedMotion: boolean): void {
    if (!this.behavior) return;
    if (prefersReducedMotion) {
      this.apply(canvas, target);
      return;
    }
    const start = this.transform;
    const startT = performance.now();
    const dur = 220;
    const step = (now: number) => {
      const t = Math.min(1, (now - startT) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      const k = start.k + (target.k - start.k) * e;
      const x = start.x + (target.x - start.x) * e;
      const y = start.y + (target.y - start.y) * e;
      const next = zoomIdentity.translate(x, y).scale(k);
      this.apply(canvas, next);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  reset(canvas: HTMLCanvasElement): void {
    this.apply(canvas, zoomIdentity);
    this.transform = zoomIdentity;
  }
}
