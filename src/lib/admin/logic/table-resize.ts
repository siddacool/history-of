export function startColumnResize(
  e: PointerEvent,
  startWidth: number,
  onWidth: (next: number) => void,
  min = 120,
): void {
  const startX = e.clientX;
  const target = e.currentTarget as HTMLElement;
  target.setPointerCapture(e.pointerId);
  const onMove = (ev: PointerEvent) => {
    onWidth(Math.max(min, startWidth + (ev.clientX - startX)));
  };
  const onUp = () => {
    target.removeEventListener('pointermove', onMove);
    target.removeEventListener('pointerup', onUp);
  };
  target.addEventListener('pointermove', onMove);
  target.addEventListener('pointerup', onUp);
}
