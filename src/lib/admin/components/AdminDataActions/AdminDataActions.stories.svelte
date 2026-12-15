<script module lang="ts">
  import { defineMeta } from "@storybook/sveltekit";
  import AdminDataActions from "./AdminDataActions.svelte";
  const { Story } = defineMeta({
    title: "Admin/AdminDataActions",
    component: AdminDataActions,
    tags: ["autodocs"],
    args: { onExportJson: () => {}, onExportCsv: () => {}, onImportFile: () => {} },
  });
</script>
<Story name="Default" />
