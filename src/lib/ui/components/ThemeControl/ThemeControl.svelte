<script lang="ts">
	import { themeStore, type ThemePreference } from '#lib/ui/theme/theme.svelte.ts';

	const options: Array<{ value: ThemePreference; label: string }> = [
		{ value: 'system', label: 'System' },
		{ value: 'light', label: 'Light' },
		{ value: 'dark', label: 'Dark' },
		{ value: 'sepia', label: 'Sepia' },
		{ value: 'high-contrast', label: 'High contrast' }
	];
</script>

<div class="theme-control" role="radiogroup" aria-label="Theme">
	{#each options as option (option.value)}
		<button
			type="button"
			class="theme-control__btn"
			aria-pressed={themeStore.preference === option.value}
			onclick={() => themeStore.set(option.value)}
		>
			{option.label}
		</button>
	{/each}
</div>

<style lang="scss">
	@layer components {
		.theme-control {
			display: inline-flex;
			gap: 6px;
			flex-wrap: wrap;
		}
		.theme-control__btn {
			border: 1px solid var(--border-strong);
			background: var(--bg-elevated);
			color: var(--text);
			border-radius: 8px;
			padding: 8px 12px;
			font: inherit;
			font-size: 13px;
			cursor: pointer;
		}
		.theme-control__btn[aria-pressed='true'] {
			background: var(--bg-muted);
			border-color: var(--focus);
			font-weight: 600;
		}
	}
</style>
