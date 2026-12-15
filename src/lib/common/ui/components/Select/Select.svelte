<script lang="ts">
  import { Select as BitsSelect } from "bits-ui";
  import Icon from "../icons/Icon.svelte";

  interface Option { value: string; label: string; }
  interface Props {
    value: string;
    options: Option[];
    placeholder?: string;
    ariaLabel?: string;
    onValueChange?: (value: string) => void;
  }
  let { value = $bindable(""), options, placeholder = "Select...", ariaLabel, onValueChange }: Props = $props();
  const selectedLabel = $derived(options.find((o) => o.value === value)?.label ?? placeholder);
</script>

<BitsSelect.Root type="single" {value} onValueChange={(v) => { value = v; onValueChange?.(v); }} items={options}>
  <BitsSelect.Trigger class="ui-select__trigger" aria-label={ariaLabel}>
    <span>{selectedLabel}</span>
    <Icon name="chevron-down" size={14} />
  </BitsSelect.Trigger>
  <BitsSelect.Portal>
    <BitsSelect.Content class="ui-select__content" sideOffset={6}>
      <BitsSelect.Viewport class="ui-select__viewport">
        {#each options as opt (opt.value)}
          <BitsSelect.Item value={opt.value} label={opt.label} class="ui-select__item">
            {#snippet children({ selected })}
              <span>{opt.label}</span>
              {#if selected}<Icon name="check" size={14} />{/if}
            {/snippet}
          </BitsSelect.Item>
        {/each}
      </BitsSelect.Viewport>
    </BitsSelect.Content>
  </BitsSelect.Portal>
</BitsSelect.Root>

<style lang="scss">
  @layer components {
    :global(.ui-select__trigger) { display:inline-flex; align-items:center; justify-content:space-between; gap:10px; min-height:42px; padding:10px 12px; border:1px solid var(--border-strong); border-radius:10px; background:var(--bg-elevated); color:var(--text); font:inherit; font-size:14px; cursor:pointer; min-width: 140px; }
    :global(.ui-select__content) { z-index:80; border:1px solid var(--border); border-radius:10px; background:var(--bg-elevated); box-shadow:0 8px 24px var(--shadow-color); overflow:hidden; }
    :global(.ui-select__viewport) { padding:4px; }
    :global(.ui-select__item) { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:9px 10px; border-radius:8px; cursor:pointer; font-size:14px; color:var(--text); }
    :global(.ui-select__item[data-highlighted]) { background:var(--bg-muted); outline:none; }
  }
</style>
