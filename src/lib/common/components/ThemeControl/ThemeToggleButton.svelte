<script lang="ts">
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import { themeStore, type ThemePreference } from '#lib/common/store/theme/theme.store.svelte.ts';
  import { setThemePreference } from '#lib/common/logic/theme/theme.ts';

  interface Props {
    class?: string;
    variant?: 'default' | 'ghost';
  }
  let { class: className = '', variant = 'ghost' }: Props = $props();

  const order: ThemePreference[] = ['system', 'light', 'dark'];
  function next() {
    const idx = order.indexOf(themeStore.preference);
    setThemePreference(order[(idx + 1) % order.length] ?? 'system');
  }
  const icon = $derived(
    themeStore.preference === 'dark'
      ? 'moon'
      : themeStore.preference === 'light'
        ? 'sun'
        : 'monitor',
  );
  const label = $derived(`Theme: ${themeStore.preference} (click to change)`);
</script>

<IconButton {label} {variant} class={className} onclick={next}>
  <Icon role={icon} />
</IconButton>
