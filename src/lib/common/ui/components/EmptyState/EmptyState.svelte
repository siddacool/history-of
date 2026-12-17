<script lang="ts">
  import type { Snippet } from 'svelte';
  interface Props {
    title: string;
    description?: string;
    class?: string;
    action?: Snippet;
  }
  let { title, description, class: className = '', action }: Props = $props();
</script>

<div class={`ui-empty ${className}`.trim()}>
  <p class="ui-empty__title">{title}</p>
  {#if description}<p class="ui-empty__desc">{description}</p>{/if}
  {#if action}<div class="ui-empty__action">{@render action()}</div>{/if}
</div>

<style lang="scss">
  @layer components {
    .ui-empty {
      display: grid;
      gap: var(--space-05);
      justify-items: center;
      text-align: center;
      padding: var(--space-4) var(--space-2);
      color: var(--text-muted);
    }
    .ui-empty__title {
      margin: 0;
      font-size: var(--text-md);
      font-weight: var(--weight-semibold);
      color: var(--text);
    }
    .ui-empty__desc {
      margin: 0;
      font-size: var(--text-sm);
      line-height: var(--leading-normal);
      max-width: 40ch;
    }
    .ui-empty__action {
      margin-top: var(--space-1);
    }
  }
</style>
