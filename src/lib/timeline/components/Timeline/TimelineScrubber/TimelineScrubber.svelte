<script lang="ts">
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
  <input
    class="timeline-scrubber__range"
    type="range"
    min="0"
    max="1000"
    {value}
    aria-label="Scrub timeline position"
    oninput={(e) => onChange(Number((e.currentTarget as HTMLInputElement).value))}
  />
  <span class="timeline-scrubber__label timeline-scrubber__label--end">{maxLabel}</span>
</div>

<style lang="scss">
  @layer components {
    .timeline-scrubber { display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: center; padding: 8px 16px; border-top: 1px solid var(--border); background: var(--bg-muted); }
    .timeline-scrubber__label { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
    .timeline-scrubber__range { width: 100%; accent-color: var(--accent); }
  }
</style>
