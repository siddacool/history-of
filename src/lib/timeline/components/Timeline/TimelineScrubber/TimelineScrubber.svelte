<script lang="ts">
  import { Slider } from 'bits-ui';

  interface Props {
    minLabel: string;
    maxLabel: string;
    value: number;
    onChange: (value: number) => void;
  }
  let { minLabel, maxLabel, value, onChange }: Props = $props();
</script>

<div class="timeline-scrubber" aria-label="Timeline scrubber">
  <span class="timeline-scrubber__label">{minLabel}</span>
  <Slider.Root
    type="single"
    min={0}
    max={1000}
    {value}
    onValueChange={(v) => onChange(v)}
    class="timeline-scrubber__root"
  >
    <span class="timeline-scrubber__track">
      <Slider.Range class="timeline-scrubber__range-fill" />
    </span>
    <Slider.Thumb index={0} class="timeline-scrubber__thumb" aria-label="Scrub timeline position" />
  </Slider.Root>
  <span class="timeline-scrubber__label timeline-scrubber__label--end">{maxLabel}</span>
</div>

<style lang="scss">
  @layer components {
    .timeline-scrubber {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: 10px;
      align-items: center;
      padding: 8px 16px;
      border-top: 1px solid var(--border);
      background: var(--bg-muted);
    }
    .timeline-scrubber__label {
      font-size: 12px;
      color: var(--text-muted);
      white-space: nowrap;
    }
    :global(.timeline-scrubber__root) {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      height: 20px;
      touch-action: none;
    }
    .timeline-scrubber__track {
      position: relative;
      flex: 1;
      height: 6px;
      border-radius: 999px;
      background: var(--border-strong);
      overflow: hidden;
    }
    :global(.timeline-scrubber__range-fill) {
      position: absolute;
      height: 100%;
      background: var(--accent);
      border-radius: 999px;
    }
    :global(.timeline-scrubber__thumb) {
      display: block;
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: var(--accent);
      border: 2px solid var(--bg-elevated);
      box-shadow: 0 1px 4px var(--shadow-color);
    }
  }
</style>
