<script lang="ts">
  import { Dialog as BitsDialog } from 'bits-ui';
  import type { Snippet } from 'svelte';
  import IconButton from '../IconButton/IconButton.svelte';
  import Icon from '../icons/Icon.svelte';
  import Separator from '../Separator/Separator.svelte';

  interface Props {
    open?: boolean;
    title: string;
    description?: string;
    ariaLabel?: string;
    closeLabel?: string;
    children?: Snippet;
    footer?: Snippet;
  }

  let {
    open = $bindable(false),
    title,
    description = '',
    ariaLabel,
    closeLabel = 'Close',
    children,
    footer,
  }: Props = $props();
</script>

<BitsDialog.Root bind:open>
  <BitsDialog.Portal>
    <BitsDialog.Overlay class="ui-modal__overlay" />
    <BitsDialog.Content class="ui-modal" aria-label={ariaLabel ?? title}>
      <div class="ui-modal__header">
        <div class="ui-modal__heading">
          <BitsDialog.Title class="ui-modal__title">{title}</BitsDialog.Title>
          {#if description}
            <BitsDialog.Description class="ui-modal__description">
              {description}
            </BitsDialog.Description>
          {/if}
        </div>
        <BitsDialog.Close>
          {#snippet child({ props })}
            <IconButton {...props} label={closeLabel} variant="ghost">
              <Icon role="close" />
            </IconButton>
          {/snippet}
        </BitsDialog.Close>
      </div>
      <Separator />
      <div class="ui-modal__body">{@render children?.()}</div>
      {#if footer}
        <div class="ui-modal__footer">{@render footer()}</div>
      {/if}
    </BitsDialog.Content>
  </BitsDialog.Portal>
</BitsDialog.Root>

<style lang="scss">
  @layer components {
    :global(.ui-modal__overlay) {
      position: fixed;
      inset: 0;
      background: var(--overlay);
      backdrop-filter: blur(2px);
      z-index: var(--z-overlay);
    }
    :global(.ui-modal) {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      inline-size: min(540px, calc(100vi - 32px));
      max-block-size: min(88dvh, 740px);
      overflow: auto;
      background: var(--bg-elevated);
      border: var(--border-w) solid var(--border);
      border-radius: var(--radius-xl);
      padding: 0;
      z-index: var(--z-modal);
      box-shadow: var(--shadow-3);
    }
    .ui-modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-2) var(--space-2) var(--space-3);
    }
    .ui-modal__heading {
      display: grid;
      gap: var(--space-05);
    }
    :global(.ui-modal__title) {
      margin: 0;
      font-size: var(--text-xl);
      line-height: var(--leading-tight);
      color: var(--text);
      font-weight: var(--weight-bold);
    }
    :global(.ui-modal__description) {
      margin: 0;
      color: var(--text-muted);
      font-size: var(--text-md);
      line-height: var(--leading-normal);
    }
    .ui-modal__body {
      display: grid;
      gap: var(--space-2);
      padding: var(--space-2) var(--space-3) var(--space-3);
    }
    .ui-modal__footer {
      padding: 0 var(--space-3) var(--space-3);
      display: flex;
      justify-content: flex-end;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
  }
</style>
