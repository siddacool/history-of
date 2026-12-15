<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import TimelineScrubber from "./TimelineScrubber.svelte";

  const { Story } = defineMeta({
    title: "Timeline/TimelineScrubber",
    component: TimelineScrubber,
    tags: ["autodocs"],
    args: {
      minLabel: "1900",
      maxLabel: "2000",
      value: 500,
      onChange: () => {},
    },
  });
</script>

<Story name="Default" />
