<script lang="ts">
	import { Dialog } from 'bits-ui';
	import type { Snippet } from 'svelte';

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
		footer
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
				<Dialog.Close class="ui-modal__close" aria-label={closeLabel}>×</Dialog.Close>
			</div>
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
			background: rgba(0, 0, 0, 0.35);
			z-index: 40;
		}

		:global(.ui-modal) {
			position: fixed;
			left: 50%;
			top: 50%;
			transform: translate(-50%, -50%);
			inline-size: min(560px, calc(100vi - 32px));
			max-block-size: calc(100dvb - 32px);
			overflow: auto;
			background: var(--bg-elevated);
			border: 1px solid var(--border);
			border-radius: 14px;
			padding: 20px;
			z-index: 41;
			box-shadow: 0 20px 60px rgba(0, 0, 0, 0.22);
		}

		.ui-modal__header {
			display: flex;
			align-items: flex-start;
			justify-content: space-between;
			gap: 16px;
			margin-block-end: 10px;
		}

		.ui-modal__heading {
			display: grid;
			gap: 6px;
		}

		:global(.ui-modal__title) {
			margin: 0;
			font-size: 26px;
			color: var(--text);
			font-weight: 600;
		}

		:global(.ui-modal__description) {
			margin: 0;
			color: var(--text-muted);
			font-size: 14px;
			line-height: 1.5;
		}

		:global(.ui-modal__close) {
			border: 1px solid var(--border-strong);
			background: var(--bg-muted);
			color: var(--text);
			inline-size: 32px;
			block-size: 32px;
			border-radius: 8px;
			cursor: pointer;
			font: inherit;
			line-height: 1;
			flex: 0 0 auto;
		}

		.ui-modal__body {
			display: grid;
			gap: 14px;
		}

		.ui-modal__footer {
			margin-block-start: 16px;
			display: flex;
			justify-content: flex-end;
			gap: 8px;
			flex-wrap: wrap;
		}
	}
</style>
