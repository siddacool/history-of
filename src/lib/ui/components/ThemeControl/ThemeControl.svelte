<script lang="ts">
	import { Tabs } from "bits-ui";
	import Icon from "#lib/common/ui/components/icons/Icon.svelte";
	import { themeStore, type ThemePreference } from '#lib/ui/theme/theme.svelte.ts';

	const options: Array<{ value: ThemePreference; label: string; icon: "monitor" | "sun" | "moon" }> = [
		{ value: 'system', label: 'System', icon: 'monitor' },
		{ value: 'light', label: 'Light', icon: 'sun' },
		{ value: 'dark', label: 'Dark', icon: 'moon' }
	];
</script>

<Tabs.Root value={themeStore.preference} onValueChange={(v) => themeStore.set(v as ThemePreference)} class="theme-tabs">
	<Tabs.List class="theme-tabs__list" aria-label="Theme">
		{#each options as option (option.value)}
			<Tabs.Trigger value={option.value} class="theme-tabs__trigger">
				<Icon role={option.icon} size={15} />
				<span>{option.label}</span>
			</Tabs.Trigger>
		{/each}
	</Tabs.List>
</Tabs.Root>

<style lang="scss">
	@layer components {
		:global(.theme-tabs__list) {
			display: inline-flex;
			gap: 2px;
			padding: 3px;
			background: var(--bg-muted);
			border: 1px solid var(--border);
			border-radius: 10px;
			flex-wrap: nowrap;
		}
		:global(.theme-tabs__trigger) {
			font: inherit;
			font-size: 13px;
			font-weight: 500;
			color: var(--text-muted);
			background: transparent;
			border: 1px solid transparent;
			border-radius: 7px;
			min-height: 34px;
			padding: 0 12px;
			display: inline-flex;
			align-items: center;
			gap: 6px;
			cursor: pointer;
		}
		:global(.theme-tabs__trigger:hover) { color: var(--text); }
		:global(.theme-tabs__trigger[data-state="active"]) {
			background: var(--bg-elevated);
			color: var(--text);
			border-color: var(--focus);
			box-shadow: 0 1px 2px var(--shadow-color);
			font-weight: 600;
		}
		:global(.theme-tabs__trigger:focus-visible) { outline: 2px solid var(--focus); outline-offset: 2px; }
	}
</style>
