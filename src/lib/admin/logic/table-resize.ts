export function startColumnResize(
  e: PointerEvent,
  startWidth: number,
  onWidth: (next: number) => void,
  min = 120,
): void {
  e.preventDefault();
  e.stopPropagation();
  const startX = e.clientX;
  const target = e.currentTarget as HTMLElement | null;
  try {
    target?.setPointerCapture?.(e.pointerId);
  } catch {
    // ignore
  }
  const onMove = (ev: PointerEvent) => {
    onWidth(Math.max(min, startWidth + (ev.clientX - startX)));
  };
  const onUp = () => {
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
    window.removeEventListener('pointercancel', onUp);
  };
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
}
