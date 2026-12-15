<script module lang="ts">
	import { defineMeta } from '@storybook/sveltekit';
	import TimelineLegend from './TimelineLegend.svelte';
	import { timelineDataMock } from '../../../../events/mocks/timeline.mock';

	const { Story } = defineMeta({
		title: 'Timeline/TimelineLegend',
		component: TimelineLegend,
		tags: ['autodocs'],
		args: {
			eras: timelineDataMock.eras
		}
	});
</script>

<Story name="Default" />
