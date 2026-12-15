<script lang="ts">
	interface Props {
		start: string;
		end: string;
		pointCount: number;
		eraCount: number;
		selectedLabel: string;
	}

	let { start, end, pointCount, eraCount, selectedLabel }: Props = $props();
</script>

<div class="hv-timeline-status" aria-label="Timeline status">
	<div class="hv-timeline-status__left">
		<span class="hv-timeline-status__range"><strong>{start}</strong> to <strong>{end}</strong></span>
		<span class="hv-timeline-status__sep">·</span>
		<span class="hv-timeline-status__selected">{selectedLabel}</span>
	</div>
	<div class="hv-timeline-status__right">
		<span class="hv-timeline-status__counts">{pointCount} events · {eraCount} eras</span>
	</div>
</div>

<style lang="scss">
	@layer components {
		.hv-timeline-status {
			flex: 0 0 auto;
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: 16px;
			padding: 10px 16px;
			border-top: 1px solid #d8cfbf;
			background: #f1ebe1;
			font-size: 13px;
			color: #5f564d;
			min-height: 40px;
			overflow: hidden;
		}

		.hv-timeline-status__left {
			display: flex;
			align-items: center;
			gap: 10px;
			min-width: 0;
			overflow: hidden;
			white-space: nowrap;
			flex: 1 1 auto;
		}

		.hv-timeline-status__range,
		.hv-timeline-status__selected {
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}

		.hv-timeline-status__range strong {
			color: #3f372f;
			font-weight: 600;
		}

		.hv-timeline-status__selected {
			color: #7a6f62;
			min-width: 0;
		}

		.hv-timeline-status__right {
			flex: 0 0 auto;
			white-space: nowrap;
			color: #5f564d;
		}

		.hv-timeline-status__sep {
			color: #b8aa98;
			flex: 0 0 auto;
		}
	}
</style>
