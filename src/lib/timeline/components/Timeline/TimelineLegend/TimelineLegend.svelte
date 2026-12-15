<script lang="ts">
	import type { EraEvent } from '#lib/events';

	interface Props {
		eras: EraEvent[];
	}

	let { eras }: Props = $props();
</script>

{#if eras.length > 0}
	<div class="timeline-legend" aria-label="Era legend">
		{#each eras as era (era.id)}
			<div class="timeline-legend__item">
				<span class="timeline-legend__swatch" style={`background:${era.color || 'var(--timeline-era-fill)'}`}></span>
				<span class="timeline-legend__label">{era.title}</span>
			</div>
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
			pointer-events: none;
		}
		.timeline-legend__item { display: inline-flex; align-items: center; gap: 6px; min-width: 0; }
		.timeline-legend__swatch { width: 10px; height: 10px; border-radius: 999px; border: 1px solid var(--border-strong); flex: 0 0 auto; }
		.timeline-legend__label { font-size: 11px; color: var(--text-muted); white-space: nowrap; }
		@container (max-width: 700px) { .timeline-legend { display: none; } }
	}
</style>
