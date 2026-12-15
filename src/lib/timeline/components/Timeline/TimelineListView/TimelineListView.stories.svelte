<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import TimelineListView from "./TimelineListView.svelte";
  import { timelineDataMock } from "../../../../events/mocks/timeline.mock";

  const noop = () => {};

  const { Story } = defineMeta({
    title: "Timeline/TimelineListView",
    component: TimelineListView,
    tags: ["autodocs"],
    args: {
      pointEvents: timelineDataMock.pointEvents,
      eras: timelineDataMock.eras,
      selectedPointId: null,
      selectedEraId: null,
      onSelectPoint: noop,
      onSelectEra: noop,
    },
  });
</script>

<Story name="Default" />
