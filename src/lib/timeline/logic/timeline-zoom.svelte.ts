import {
  zoom as d3Zoom,
  zoomIdentity,
  type D3ZoomEvent,
  type ZoomBehavior,
  type ZoomTransform,
} from 'd3-zoom';
import { select } from 'd3-selection';

export class TimelineZoomController {
  transform = $state<ZoomTransform>(zoomIdentity);
  behavior: ZoomBehavior<HTMLCanvasElement, unknown> | undefined;
  private zoomTimer: ReturnType<typeof setInterval> | undefined;
  private suppressNextClick = false;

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

  zoomIn(canvas: HTMLCanvasElement): void {
    this.scaleBy(canvas, 1.3);
  }

  zoomOut(canvas: HTMLCanvasElement): void {
    this.scaleBy(canvas, 1 / 1.3);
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

  startContinuousZoom(canvas: HTMLCanvasElement, direction: 'in' | 'out'): void {
    this.stopContinuousZoom();
    this.suppressNextClick = true;
    const step = () => (direction === 'in' ? this.zoomIn(canvas) : this.zoomOut(canvas));
    step();
    this.zoomTimer = setInterval(step, 160);
  }

  stopContinuousZoom(): void {
    if (this.zoomTimer) {
      clearInterval(this.zoomTimer);
      this.zoomTimer = undefined;
    }
    setTimeout(() => {
      this.suppressNextClick = false;
    }, 0);
  }

  handleZoomButtonClick(canvas: HTMLCanvasElement, direction: 'in' | 'out'): void {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    if (direction === 'in') this.zoomIn(canvas);
    else this.zoomOut(canvas);
  }
}
