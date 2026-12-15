<script lang="ts">
  /* eslint-disable @typescript-eslint/no-unused-vars, @typescript-eslint/no-unused-expressions */
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import ButtonGroup from '#lib/common/ui/components/ButtonGroup/ButtonGroup.svelte';
  import ThemeToggleButton from '#lib/ui/components/ThemeControl/ThemeToggleButton.svelte';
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
    onSelectSuggestion?: (item: {
      kind: 'point' | 'era';
      id: string;
      label: string;
      meta: string;
    }) => void;
  }

  let {
    search = $bindable(''),
    searchInput = $bindable(null),
    onSettings,
    onFit,
    onZoomIn: _onZoomIn = undefined as unknown as () => void,
    onZoomOut: _onZoomOut = undefined as unknown as () => void,
    onZoomStart,
    onZoomStop,
    onZoomClick,
    onJumpDate: _onJumpDate = undefined as unknown as () => void,
    suggestions = [],
    onSelectSuggestion,
  }: Props = $props();

  let activeIndex = $state(-1);
  $effect(() => {
    search;
    activeIndex = suggestions.length > 0 ? 0 : -1;
  });
  function onSearchKeydown(e: KeyboardEvent) {
    if (!search.trim()) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIndex = Math.min(activeIndex + 1, suggestions.length - 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
    } else if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
      e.preventDefault();
      onSelectSuggestion?.(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      (e.currentTarget as HTMLInputElement).blur();
    }
  }
</script>

<div class="hv-timeline-controls">
  <div class="hv-timeline-controls__left"></div>
  <div class="hv-timeline-controls__center">
    <div class="hv-timeline-controls__search-wrap">
      <label class="hv-timeline-controls__search" aria-label="Search timeline">
        <span class="hv-timeline-controls__search-icon"><Icon role="search" size={16} /></span>
        <input
          bind:this={searchInput}
          type="search"
          bind:value={search}
          placeholder="Search events and eras..."
          class="hv-timeline-controls__search-input"
          onkeydown={onSearchKeydown}
        />
        {#if search.trim()}
          <small class="hv-timeline-controls__count">{suggestions.length}</small>
          <IconButton
            label="Clear search"
            size="sm"
            variant="ghost"
            onclick={() => {
              search = '';
              searchInput?.focus();
            }}
          >
            <Icon role="clear" size={14} />
          </IconButton>
        {/if}
      </label>
      {#if search.trim()}
        <div class="hv-timeline-controls__suggestions" role="listbox" aria-label="Search results">
          {#if suggestions.length > 0}
            {#each suggestions as item, i (item.kind + ':' + item.id)}
              <button
                type="button"
                class="hv-timeline-controls__suggestion {i === activeIndex ? 'is-active' : ''}"
                role="option"
                aria-selected={i === activeIndex}
                onclick={() => onSelectSuggestion?.(item)}
                onmouseenter={() => (activeIndex = i)}
              >
                <span
                  class={`hv-timeline-controls__suggestion-mark ${item.kind === 'era' ? 'is-era' : ''}`}
                  aria-hidden="true"
                ></span>
                <span class="hv-timeline-controls__suggestion-main">
                  <span class="hv-timeline-controls__suggestion-label">{item.label}</span>
                  <span class="hv-timeline-controls__suggestion-meta">{item.meta}</span>
                </span>
                <span class="hv-timeline-controls__suggestion-kind">
                  {item.kind === 'era' ? 'Era' : 'Event'}
                </span>
              </button>
            {/each}
          {:else}
            <div class="hv-timeline-controls__empty">No matching events or eras</div>
          {/if}
        </div>
      {/if}
    </div>
    <span class="hv-timeline-controls__mobile-only">
      <ButtonGroup>
        <ThemeToggleButton variant="ghost" />
        {#if onSettings}
          <IconButton label="Settings" variant="ghost" onclick={onSettings}>
            <Icon role="settings" />
          </IconButton>
        {/if}
      </ButtonGroup>
    </span>
  </div>
  <div class="hv-timeline-controls__right">
    <span class="hv-timeline-controls__desktop-only">
      <IconButton
        label="Admin panel"
        variant="default"
        class="hv-timeline-controls__float-btn"
        href={`${appBase}/admin/events`}
        target="_blank"
        rel="noreferrer"
      >
        <Icon role="admin" />
      </IconButton>
    </span>
    <span class="hv-timeline-controls__desktop-only">
      <ButtonGroup>
        <IconButton
          label="Zoom out"
          variant="ghost"
          onclick={() => onZoomClick('out')}
          onpointerdown={() => onZoomStart('out')}
          onpointerup={onZoomStop}
          onpointerleave={onZoomStop}
          onpointercancel={onZoomStop}
        >
          <Icon role="zoomOut" />
        </IconButton>
        <IconButton
          label="Zoom in"
          variant="ghost"
          onclick={() => onZoomClick('in')}
          onpointerdown={() => onZoomStart('in')}
          onpointerup={onZoomStop}
          onpointerleave={onZoomStop}
          onpointercancel={onZoomStop}
        >
          <Icon role="zoomIn" />
        </IconButton>
        <IconButton label="Fit to view" variant="ghost" onclick={onFit}>
          <Icon role="fit" />
        </IconButton>
      </ButtonGroup>
    </span>
    <span class="hv-timeline-controls__desktop-only">
      <ButtonGroup>
        <ThemeToggleButton variant="ghost" />
        {#if onSettings}
          <IconButton label="Settings" variant="ghost" onclick={onSettings}>
            <Icon role="settings" />
          </IconButton>
        {/if}
      </ButtonGroup>
    </span>
  </div>
</div>

<button
  type="button"
  class="hv-timeline-controls__btn hv-timeline-controls__fit-float"
  onclick={onFit}
  aria-label="Fit to view"
  title="Fit to view"
>
  <Icon role="fit" />
</button>

<style lang="scss">
  @layer components {
    .hv-timeline-controls {
      position: absolute;
      top: 16px;
      left: 16px;
      right: 16px;
      display: grid;
      grid-template-columns: 1fr minmax(240px, 460px) 1fr;
      align-items: start;
      gap: 12px;
      z-index: 4;
      pointer-events: none;
    }
    .hv-timeline-controls__center,
    .hv-timeline-controls__right,
    .hv-timeline-controls__btn {
      pointer-events: auto;
    }
    .hv-timeline-controls__left {
      min-width: 0;
    }
    .hv-timeline-controls__center {
      display: flex;
      justify-content: center;
      align-items: start;
      gap: 8px;
      min-width: 0;
    }
    .hv-timeline-controls__right {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      min-width: 0;
    }
    .hv-timeline-controls__search-wrap {
      position: relative;
      width: 100%;
      min-width: 0;
    }
    .hv-timeline-controls__search {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-height: 42px;
      padding: 0 10px 0 12px;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      color: var(--text-muted);
      box-shadow: 0 2px 8px var(--shadow-color);
      width: 100%;
      min-width: 0;
    }
    .hv-timeline-controls__search:focus-within {
      border-color: var(--focus);
      outline: 2px solid color-mix(in srgb, var(--focus) 25%, transparent);
      outline-offset: 0;
    }
    .hv-timeline-controls__search-icon {
      flex: 0 0 auto;
      color: var(--text-faint);
      display: inline-flex;
    }
    .hv-timeline-controls__search-input {
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-size: 14px;
      min-width: 0;
      width: 100%;
      padding: 0;
    }
    .hv-timeline-controls__search-input::placeholder {
      color: var(--text-faint);
    }
    .hv-timeline-controls__search-input::-webkit-search-cancel-button {
      -webkit-appearance: none;
      appearance: none;
    }
    .hv-timeline-controls__count {
      font-size: 12px;
      color: var(--text-muted);
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .hv-timeline-controls__suggestions {
      position: absolute;
      top: calc(100% + 8px);
      left: 0;
      right: 0;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: 12px;
      box-shadow: 0 10px 28px var(--shadow-color);
      overflow: hidden;
      z-index: 20;
      padding: 6px;
      display: grid;
      gap: 2px;
      max-height: min(360px, 55vh);
      overflow-y: auto;
    }
    .hv-timeline-controls__suggestion {
      width: 100%;
      text-align: left;
      border: 0;
      background: transparent;
      padding: 9px 10px;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: center;
      gap: 10px;
      cursor: pointer;
      font: inherit;
      border-radius: 8px;
    }
    .hv-timeline-controls__suggestion:hover,
    .hv-timeline-controls__suggestion:focus-visible,
    .hv-timeline-controls__suggestion.is-active {
      background: var(--bg-muted);
      outline: none;
    }
    .hv-timeline-controls__suggestion-mark {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--timeline-event-color, #2ea043);
      flex: none;
    }
    .hv-timeline-controls__suggestion-mark.is-era {
      border-radius: 3px;
      background: #2ea043;
    }
    .hv-timeline-controls__suggestion-main {
      display: grid;
      gap: 2px;
      min-width: 0;
    }
    .hv-timeline-controls__suggestion-label {
      font-size: 13px;
      color: var(--text);
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .hv-timeline-controls__suggestion-meta {
      font-size: 11px;
      color: var(--text-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .hv-timeline-controls__suggestion-kind {
      font-size: 11px;
      color: var(--text-faint);
    }
    .hv-timeline-controls__empty {
      padding: 14px 10px;
      font-size: 13px;
      color: var(--text-muted);
    }
    .hv-timeline-controls__btn {
      width: var(--control-size, 42px);
      height: var(--control-size, 42px);
      padding: 0;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
      color: var(--text);
      font: inherit;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px var(--shadow-color);
      transition:
        background 120ms ease,
        border-color 120ms ease;
    }
    .hv-timeline-controls__btn:hover {
      background: var(--bg-muted);
    }
    .hv-timeline-controls__btn:active {
      background: var(--bg-ui-active);
    }
    :global(.hv-timeline-controls__float-btn) {
      box-shadow: 0 2px 8px var(--shadow-color);
      background: color-mix(in srgb, var(--bg-elevated) 96%, transparent);
    }
    :global(.hv-timeline-controls__float-btn:hover) {
      background: var(--bg-muted);
    }
    :global(.hv-timeline-controls__float-btn:active),
    :global(.hv-timeline-controls__float-btn[aria-pressed='true']) {
      background: var(--bg-ui-active);
    }
    .hv-timeline-controls__mobile-only {
      display: none;
    }
    .hv-timeline-controls__desktop-only {
      display: inline-flex;
    }
    .hv-timeline-controls__fit-float {
      display: none;
    }

    @container (max-width: 980px) {
      .hv-timeline-controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .hv-timeline-controls__left {
        display: none;
      }
      .hv-timeline-controls__center {
        order: 1;
        flex: 1 1 280px;
        min-width: 0;
      }
      .hv-timeline-controls__right {
        order: 2;
        flex: 0 0 auto;
        margin-inline-start: auto;
        flex-wrap: nowrap;
      }
    }

    @container (max-width: 700px) {
      .hv-timeline-controls {
        left: 12px;
        right: 12px;
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }
      .hv-timeline-controls__left {
        display: none;
      }
      .hv-timeline-controls__center {
        order: 1;
        width: 100%;
        flex: 0 0 100%;
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .hv-timeline-controls__search {
        flex: 1 1 auto;
      }
      .hv-timeline-controls__right {
        display: none;
      }
      .hv-timeline-controls__desktop-only {
        display: none;
      }
      .hv-timeline-controls__mobile-only {
        display: inline-flex;
      }
      .hv-timeline-controls__fit-float {
        display: inline-flex;
        position: absolute;
        right: 12px;
        bottom: calc(60px + env(safe-area-inset-bottom, 0px));
        z-index: 3;
      }
    }
  }
</style>
