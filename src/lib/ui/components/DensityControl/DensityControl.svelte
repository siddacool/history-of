<script lang="ts">
  import { densityStore, type Density } from '#lib/ui/density/density.svelte.ts';

  const options: { value: Density; label: string }[] = [
    { value: 'compact', label: 'Compact' },
    { value: 'normal', label: 'Normal' },
    { value: 'comfortable', label: 'Comfortable' },
  ];

  function onChange(event: Event): void {
    const value = (event.currentTarget as HTMLSelectElement).value;
    if (value === 'compact' || value === 'normal' || value === 'comfortable') {
      densityStore.set(value);
    }
  }
</script>

<label class="density-control" title="Display size">
  <span class="density-control__label">Display</span>
  <select class="density-control__select" value={densityStore.value} onchange={onChange}>
    {#each options as option (option.value)}
      <option value={option.value}>{option.label}</option>
    {/each}
  </select>
</label>

<style lang="scss">
  @layer components {
    .density-control {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #5f564d;
    }

    .density-control__label {
      font-size: 12px;
      color: #7a6f62;
      white-space: nowrap;
    }

    .density-control__select {
      height: var(--control-size, 38px);
      padding: 0 10px;
      border: 1px solid #b9ac99;
      border-radius: 10px;
      background: rgba(255, 250, 242, 0.96);
      color: #3f372f;
      font: inherit;
      font-size: 13px;
      cursor: pointer;
    }
  }
</style>
