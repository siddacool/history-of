<script lang="ts">
  import { Dialog } from 'bits-ui';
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

<Dialog.Root bind:open>
  <Dialog.Portal>
    <Dialog.Overlay class="ui-modal__overlay" />
    <Dialog.Content class="ui-modal" aria-label={ariaLabel ?? title}>
      <div class="ui-modal__header">
        <div class="ui-modal__heading">
          <Dialog.Title class="ui-modal__title">{title}</Dialog.Title>
          {#if description}
            <Dialog.Description class="ui-modal__description">{description}</Dialog.Description>
          {/if}
        </div>
        <Dialog.Close>
          {#snippet child({ props })}
            <IconButton {...props} label={closeLabel} variant="ghost">
              <Icon role="close" />
            </IconButton>
          {/snippet}
        </Dialog.Close>
      </div>
      <Separator />
      <div class="ui-modal__body">
        {@render children?.()}
      </div>
      {#if footer}
        <div class="ui-modal__footer">
          {@render footer()}
        </div>
      {/if}
    </Dialog.Content>
  </Dialog.Portal>
</Dialog.Root>

<style lang="scss">
  @layer components {
    :global(.ui-modal__overlay) {
      position: fixed;
      inset: 0;
      background: var(--overlay);
      backdrop-filter: blur(2px);
      z-index: 40;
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
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 0;
      z-index: 41;
      box-shadow: 0 10px 32px var(--shadow-color);
    }

    .ui-modal__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 14px 14px 14px 22px;
    }

    .ui-modal__heading {
      display: grid;
      gap: 6px;
    }

    :global(.ui-modal__title) {
      margin: 0;
      font-size: 22px;
      line-height: 1.2;
      color: var(--text);
      font-weight: 700;
    }

    :global(.ui-modal__description) {
      margin: 0;
      color: var(--text-muted);
      font-size: 14px;
      line-height: 1.5;
    }

    .ui-modal__body {
      display: grid;
      gap: 14px;
      padding: 18px 22px 20px;
    }

    .ui-modal__footer {
      padding: 0 22px 20px;
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      flex-wrap: wrap;
    }
  }
</style>
