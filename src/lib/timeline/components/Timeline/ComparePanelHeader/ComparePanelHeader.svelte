<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  interface Props {
    count: number;
    onRequestAdd?: () => void;
    onFit?: () => void;
    onClose: () => void;
  }

  let { count, onRequestAdd, onFit, onClose }: Props = $props();
</script>

<header class="compare-panel__header">
  <div class="compare-panel__heading">
    <p class="compare-panel__eyebrow">Compare</p>
    <h2 class="compare-panel__title">{count} selected</h2>
  </div>
  <div class="compare-panel__header-actions">
    {#if onRequestAdd}
      <Button size="sm" variant="ghost" onclick={onRequestAdd}>
        <Icon name="plus" size={15} />Add event
      </Button>
    {/if}
    {#if onFit}
      <Button size="sm" variant="ghost" onclick={onFit}><Icon role="fit" size={15} />Fit</Button>
    {/if}
    <IconButton label="Close compare" variant="ghost" onclick={onClose}>
      <Icon role="close" />
    </IconButton>
  </div>
</header>

<style lang="scss">
  @layer components {
    .compare-panel__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-2);
      padding: 14px 16px 10px;
      border-bottom: 1px solid var(--border-subtle);
    }
    .compare-panel__eyebrow {
      margin: 0 0 2px;
      font-size: var(--text-2xs);
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .compare-panel__title {
      margin: 0;
      font-size: var(--text-lg);
      color: var(--text);
    }
    .compare-panel__header-actions {
      display: flex;
      align-items: center;
      gap: 6px;
      flex-wrap: wrap;
    }
  }
</style>
