<script lang="ts">
  import { Select } from 'bits-ui';
  import { densityStore, type Density } from '#lib/common/store/density/density.store.svelte.ts';
  import { setDensity } from '#lib/common/logic/density/density.ts';

  const options: { value: Density; label: string }[] = [
    { value: 'compact', label: 'Compact' },
    { value: 'normal', label: 'Normal' },
    { value: 'comfortable', label: 'Comfortable' },
  ];

  const selectedLabel = $derived(
    options.find((o) => o.value === densityStore.value)?.label ?? 'Normal',
  );

  function onValueChange(value: string): void {
    if (value === 'compact' || value === 'normal' || value === 'comfortable') {
      setDensity(value);
    }
  }
</script>

<div class="density-control" title="Display size">
  <span class="density-control__label">Display</span>
  <Select.Root type="single" value={densityStore.value} {onValueChange}>
    <Select.Trigger class="density-control__trigger" aria-label="Display size">
      <span>{selectedLabel}</span>
      <svg
        class="density-control__chevron"
        viewBox="0 0 24 24"
        width="14"
        height="14"
        aria-hidden="true"
      >
        <path
          d="M6 9l6 6 6-6"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </Select.Trigger>
    <Select.Portal>
      <Select.Content class="density-control__content" sideOffset={6}>
        {#each options as option (option.value)}
          <Select.Item value={option.value} label={option.label} class="density-control__item">
            {#snippet children({ selected })}
              <span>{option.label}</span>
              {#if selected}<span class="density-control__check">✓</span>{/if}
            {/snippet}
          </Select.Item>
        {/each}
      </Select.Content>
    </Select.Portal>
  </Select.Root>
</div>

<style lang="scss">
  @layer components {
    .density-control {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .density-control__label {
      font-size: 12px;
      color: var(--text-faint);
      white-space: nowrap;
    }

    :global(.density-control__trigger) {
      height: var(--control-size, 38px);
      padding: 0 10px 0 12px;
      border: 1px solid #b9ac99;
      border-radius: 10px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      color: var(--text);
      font: inherit;
      font-size: 13px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      min-width: 124px;
      justify-content: space-between;
      box-shadow: 0 2px 8px rgba(47, 42, 37, 0.06);
    }

    .density-control__chevron {
      color: var(--text-faint);
      flex: 0 0 auto;
    }

    :global(.density-control__content) {
      z-index: 80;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 4px;
      box-shadow: 0 10px 24px rgba(47, 42, 37, 0.12);
      min-width: var(--bits-select-anchor-width);
    }

    :global(.density-control__item) {
      padding: 9px 10px;
      border-radius: 6px;
      font-size: 13px;
      color: var(--text);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      outline: none;
    }

    :global(.density-control__item[data-highlighted]) {
      background: var(--bg-muted);
    }

    :global(.density-control__item[data-selected]) {
      font-weight: 600;
    }

    .density-control__check {
      color: #8a5a3a;
      font-size: 12px;
    }
  }
</style>
