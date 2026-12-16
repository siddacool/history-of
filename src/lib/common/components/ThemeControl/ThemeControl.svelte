<script lang="ts">
  import Segmented, {
    type SegmentedItem,
  } from '#lib/common/ui/components/Segmented/Segmented.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import { themeStore, type ThemePreference } from '#lib/common/store/theme/theme.store.svelte.ts';
  import { setThemePreference } from '#lib/common/logic/theme/theme.ts';

  const options: Array<{
    value: ThemePreference;
    label: string;
    icon: 'monitor' | 'sun' | 'moon';
  }> = [
    { value: 'system', label: 'System', icon: 'monitor' },
    { value: 'light', label: 'Light', icon: 'sun' },
    { value: 'dark', label: 'Dark', icon: 'moon' },
  ];
</script>

<Segmented
  value={themeStore.preference}
  items={options}
  ariaLabel="Theme"
  onValueChange={(v) => setThemePreference(v as ThemePreference)}
>
  {#snippet item(it: SegmentedItem)}
    {@const opt = options.find((o) => o.value === it.value)}
    {#if opt}<Icon role={opt.icon} size={15} />{/if}
    <span>{it.label}</span>
  {/snippet}
</Segmented>
