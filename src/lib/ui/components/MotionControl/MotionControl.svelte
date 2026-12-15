<script lang="ts">
  import { motionStore, type MotionPreference } from "#lib/ui/motion/motion.svelte.ts";

  const options: Array<{ value: MotionPreference; label: string }> = [
    { value: "system", label: "System" },
    { value: "reduce", label: "Reduce" },
    { value: "full", label: "Full" },
  ];
</script>

<div class="motion-control" role="radiogroup" aria-label="Motion">
  {#each options as option (option.value)}
    <button type="button" class="motion-control__btn" aria-pressed={motionStore.preference === option.value} onclick={() => motionStore.set(option.value)}>
      {option.label}
    </button>
  {/each}
</div>

<style lang="scss">
  @layer components {
    .motion-control { display: inline-flex; gap: 6px; flex-wrap: wrap; }
    .motion-control__btn { border: 1px solid var(--border-strong); background: var(--bg-elevated); color: var(--text); border-radius: 8px; padding: 8px 12px; font: inherit; font-size: 13px; cursor: pointer; }
    .motion-control__btn[aria-pressed='true'] { background: var(--bg-muted); border-color: var(--focus); font-weight: 600; }
  }
</style>
