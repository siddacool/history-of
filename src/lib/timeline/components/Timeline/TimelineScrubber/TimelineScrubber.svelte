<script lang="ts">
  import Slider from '#lib/common/ui/components/Slider/Slider.svelte';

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
  <Slider min={0} max={1000} {value} label="Scrub timeline position" onValueChange={onChange} />
  <span class="timeline-scrubber__label timeline-scrubber__label--end">{maxLabel}</span>
</div>

<style lang="scss">
  @layer components {
    .timeline-scrubber {
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: var(--space-1);
      align-items: center;
      padding: 8px 16px;
      border-top: 1px solid var(--border);
      background: var(--bg-muted);
    }
    .timeline-scrubber__label {
      font-size: var(--text-xs);
      color: var(--text-muted);
      white-space: nowrap;
    }
  }
</style>
