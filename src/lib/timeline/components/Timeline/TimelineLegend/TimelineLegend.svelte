<script lang="ts">
	import type { EraEvent } from '#lib/events';

	interface Props {
		eras: EraEvent[];
		hiddenEraIds?: string[];
		onToggle?: (id: string) => void;
	}

	let { eras, hiddenEraIds = [], onToggle }: Props = $props();
</script>

{#if eras.length > 0}
	<div class="timeline-legend" aria-label="Era legend">
		{#each eras as era (era.id)}
			<button type="button" class="timeline-legend__item" aria-pressed={!hiddenEraIds.includes(era.id)} onclick={() => onToggle?.(era.id)}>
				<span class="timeline-legend__swatch" style={`background:${era.color || 'var(--timeline-era-fill)'}`}></span>
				<span class="timeline-legend__label" class:timeline-legend__label--hidden={hiddenEraIds.includes(era.id)}>{era.title}</span>
			</button>
		{/each}
	</div>
{/if}

<style lang="scss">
	@layer components {
		.timeline-legend {
			position: absolute;
			left: 16px;
			bottom: 52px;
			display: flex;
			flex-wrap: wrap;
			gap: 8px 12px;
			max-inline-size: min(520px, calc(100% - 32px));
			padding: 8px 10px;
			border: 1px solid var(--border);
			border-radius: 10px;
			background: color-mix(in srgb, var(--bg-elevated) 94%, transparent);
			z-index: 2;
		}
		.timeline-legend__item { display: inline-flex; align-items: center; gap: 6px; min-width: 0; border:0; background:none; padding:0; cursor:pointer; font:inherit; }
		.timeline-legend__swatch { width: 10px; height: 10px; border-radius: 999px; border: 1px solid var(--border-strong); flex: 0 0 auto; }
		.timeline-legend__label { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
		.timeline-legend__label--hidden { opacity: 0.45; text-decoration: line-through; }
		@container (max-width: 700px) { .timeline-legend { display: none; } }
	}
</style>
