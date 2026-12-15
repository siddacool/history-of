<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import MotionControl from "./MotionControl.svelte";

  const { Story } = defineMeta({
    title: "UI/MotionControl",
    component: MotionControl,
    tags: ["autodocs"],
  });
</script>

<Story name="Default" />
