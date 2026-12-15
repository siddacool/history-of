<script lang="ts">
	import Icon from '#lib/common/ui/components/icons/Icon.svelte';
	import Button from '#lib/common/ui/components/Button/Button.svelte';
	import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
	const appBase = import.meta.env.BASE_URL.replace(/\/$/, '');
	interface Props {
		search?: string;
		searchInput?: HTMLInputElement | null;
		onSettings?: () => void;
		onFit: () => void;
		onZoomIn: () => void;
		onZoomOut: () => void;
		onZoomStart: (direction: 'in' | 'out') => void;
		onZoomStop: () => void;
		onZoomClick: (direction: 'in' | 'out') => void;
		onJumpDate?: () => void;
		suggestions?: Array<{ kind: 'point' | 'era'; id: string; label: string; meta: string }>;
		onSelectSuggestion?: (item: { kind: 'point' | 'era'; id: string; label: string; meta: string }) => void;
	}

	let {
		search = $bindable(''),
		searchInput = $bindable(null),
		onSettings,
		onFit,
		onZoomIn,
		onZoomOut,
		onZoomStart,
		onZoomStop,
		onZoomClick,
		onJumpDate,
		suggestions = [],
		onSelectSuggestion
	}: Props = $props();
</script>

<div class="hv-timeline-controls">
	<div class="hv-timeline-controls__left"></div>
	<div class="hv-timeline-controls__center">
		<div class="hv-timeline-controls__search-wrap">
			<label class="hv-timeline-controls__search" aria-label="Search timeline">
				<span class="hv-timeline-controls__search-icon"><Icon name="search" size={16} /></span>
				<input
					bind:this={searchInput}
					type="search"
					bind:value={search}
					placeholder="Search..."
					class="hv-timeline-controls__search-input"
				/>
				{#if search}
					<IconButton label="Clear search" size="sm" variant="ghost" onclick={() => { search = ''; searchInput?.focus(); }}><Icon name="close" size={14} /></IconButton>
				{/if}
			</label>
			{#if search.trim() && suggestions.length > 0}
				<div class="hv-timeline-controls__suggestions" role="listbox" aria-label="Search suggestions">
					{#each suggestions as item (item.kind + ':' + item.id)}
						<button type="button" class="hv-timeline-controls__suggestion" onclick={() => onSelectSuggestion?.(item)}>
							<span class="hv-timeline-controls__suggestion-label">{item.label}</span>
							<span class="hv-timeline-controls__suggestion-meta">{item.meta}</span>
						</button>
					{/each}
				</div>
			{/if}
		</div>
		{#if onSettings}
			<span class="hv-timeline-controls__mobile-only">
				<IconButton label="Settings" variant="default" class="hv-timeline-controls__float-btn" onclick={onSettings}><Icon name="settings" /></IconButton>
			</span>
		{/if}
	</div>
	<div class="hv-timeline-controls__right">
		<span class="hv-timeline-controls__desktop-only"><IconButton label="Zoom out" variant="default" class="hv-timeline-controls__float-btn" onclick={() => onZoomClick('out')} onpointerdown={() => onZoomStart('out')} onpointerup={onZoomStop} onpointerleave={onZoomStop} onpointercancel={onZoomStop}><Icon name="minus" /></IconButton></span>
		<span class="hv-timeline-controls__desktop-only"><IconButton label="Zoom in" variant="default" class="hv-timeline-controls__float-btn" onclick={() => onZoomClick('in')} onpointerdown={() => onZoomStart('in')} onpointerup={onZoomStop} onpointerleave={onZoomStop} onpointercancel={onZoomStop}><Icon name="plus" /></IconButton></span>
		<span class="hv-timeline-controls__desktop-only"><IconButton label="Fit to view" variant="default" class="hv-timeline-controls__float-btn" onclick={onFit}><Icon name="fit" /></IconButton></span>
		<span class="hv-timeline-controls__desktop-only"><IconButton label="Admin" variant="default" class="hv-timeline-controls__float-btn" href={`${appBase}/admin/events`}><Icon name="edit" /></IconButton></span>
		{#if onSettings}
			<span class="hv-timeline-controls__desktop-only"><IconButton label="Settings" variant="default" class="hv-timeline-controls__float-btn" onclick={onSettings}><Icon name="settings" /></IconButton></span>
		{/if}
	</div>
</div>

<button type="button" class="hv-timeline-controls__btn hv-timeline-controls__fit-float" onclick={onFit} aria-label="Fit to view" title="Fit to view">
	<Icon name="fit" />
</button>

<style lang="scss">
	@layer components {
		.hv-timeline-controls {
			position: absolute;
			top: 12px;
			left: 16px;
			right: 16px;
			display: grid;
			grid-template-columns: 1fr minmax(240px, 420px) 1fr;
			align-items: start;
			gap: 12px;
			z-index: 2;
			pointer-events: none;
		}
		.hv-timeline-controls__center,
		.hv-timeline-controls__right,
		.hv-timeline-controls__btn { pointer-events: auto; }
		.hv-timeline-controls__left { min-width: 0; }
		.hv-timeline-controls__center { display: flex; justify-content: center; min-width: 0; }
		.hv-timeline-controls__right { display: flex; justify-content: flex-end; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0; }
		.hv-timeline-controls__search-wrap { position: relative; width: 100%; min-width: 0; }
		.hv-timeline-controls__search { display: inline-flex; align-items: center; gap: 8px; height: var(--control-size, 38px); padding: 0 12px; border: 1px solid var(--border-strong); border-radius: 10px; background: color-mix(in srgb, var(--bg-elevated) 96%, transparent); color: var(--text-muted); box-shadow: 0 2px 8px var(--shadow-color); width: 100%; min-width: 0; }
		.hv-timeline-controls__suggestions { position: absolute; top: calc(100% + 6px); left: 0; right: 0; background: var(--bg-elevated); border: 1px solid var(--border); border-radius: 10px; box-shadow: 0 10px 24px rgba(0,0,0,0.12); overflow: hidden; z-index: 10; }
		.hv-timeline-controls__suggestion { width: 100%; text-align: left; border: 0; border-bottom: 1px solid var(--border); background: transparent; padding: 8px 10px; display: grid; gap: 2px; cursor: pointer; font: inherit; }
		.hv-timeline-controls__suggestion:last-child { border-bottom: 0; }
		.hv-timeline-controls__suggestion:hover { background: var(--bg-muted); }
		.hv-timeline-controls__suggestion-label { font-size: 13px; color: var(--text); }
		.hv-timeline-controls__suggestion-meta { font-size: 11px; color: var(--text-muted); }
		.hv-timeline-controls__search-icon { flex: 0 0 auto; color: var(--text-faint); }
		.hv-timeline-controls__search-input { border: 0; outline: none; background: transparent; color: var(--text); font: inherit; font-size: 13px; min-width: 0; width: 100%; padding: 0; }
		.hv-timeline-controls__search-input::placeholder { color: var(--text-faint); }
		.hv-timeline-controls__search-input::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; }
		.hv-timeline-controls__btn { width: var(--control-size, 42px); height: var(--control-size, 42px); padding: 0; border: 1px solid var(--border-strong); border-radius: 10px; background: color-mix(in srgb, var(--bg-elevated) 96%, transparent); color: var(--text); font: inherit; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px var(--shadow-color); transition: background 120ms ease, border-color 120ms ease; }
		.hv-timeline-controls__btn:hover { background: var(--bg-muted); }
		.hv-timeline-controls__btn:active { background: var(--bg-ui-active); }
		:global(.hv-timeline-controls__float-btn) { box-shadow: 0 2px 8px var(--shadow-color); background: color-mix(in srgb, var(--bg-elevated) 96%, transparent); }
		:global(.hv-timeline-controls__float-btn:hover) { background: var(--bg-muted); }
		:global(.hv-timeline-controls__float-btn:active),
		:global(.hv-timeline-controls__float-btn[aria-pressed='true']) { background: var(--bg-ui-active); }
		.hv-timeline-controls__mobile-only { display: none; }
		.hv-timeline-controls__desktop-only { display: inline-flex; }
		.hv-timeline-controls__fit-float { display: none; }

		@container (max-width: 980px) {
			.hv-timeline-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
			.hv-timeline-controls__left { display: none; }
			.hv-timeline-controls__center { order: 1; flex: 1 1 280px; min-width: 0; }
			.hv-timeline-controls__right { order: 2; flex: 0 0 auto; margin-inline-start: auto; flex-wrap: nowrap; }
		}

		@container (max-width: 700px) {
			.hv-timeline-controls { left: 12px; right: 12px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
			.hv-timeline-controls__left { display: none; }
			.hv-timeline-controls__center { order: 1; width: 100%; flex: 0 0 100%; display: flex; align-items: center; gap: 8px; }
			.hv-timeline-controls__search { flex: 1 1 auto; }
			.hv-timeline-controls__right { display: none; }
			.hv-timeline-controls__desktop-only { display: none; }
			.hv-timeline-controls__mobile-only { display: inline-flex; }
			.hv-timeline-controls__fit-float { display: inline-flex; position: absolute; right: 12px; bottom: calc(60px + env(safe-area-inset-bottom, 0px)); z-index: 3; }
		}
	}
</style>
