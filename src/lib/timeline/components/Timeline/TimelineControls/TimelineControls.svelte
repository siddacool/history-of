<script lang="ts">
  /* eslint-disable @typescript-eslint/no-unused-vars */
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import ButtonGroup from '#lib/common/ui/components/ButtonGroup/ButtonGroup.svelte';
  import ThemeToggleButton from '#lib/common/components/ThemeControl/ThemeToggleButton.svelte';
  const appBase = import.meta.env.BASE_URL.replace(/\/$/, '');
  interface Props {
    onOpenSearch: () => void;
    onSettings?: () => void;
    onFit: () => void;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onZoomStart: (direction: 'in' | 'out') => void;
    onZoomStop: () => void;
    onZoomClick: (direction: 'in' | 'out') => void;
  }

  let {
    onOpenSearch,
    onSettings,
    onFit,
    onZoomIn: _onZoomIn,
    onZoomOut: _onZoomOut,
    onZoomStart,
    onZoomStop,
    onZoomClick,
  }: Props = $props();
</script>

<div class="hv-timeline-controls">
  <div class="hv-timeline-controls__left"></div>
  <div class="hv-timeline-controls__center">
    <button
      type="button"
      class="hv-timeline-controls__search-trigger"
      onclick={onOpenSearch}
      aria-label="Search timeline (Ctrl+K)"
    >
      <span class="hv-timeline-controls__search-icon"><Icon role="search" size={16} /></span>
      <span class="hv-timeline-controls__search-placeholder">Search events and eras...</span>
      <kbd class="hv-timeline-controls__kbd">Ctrl K</kbd>
    </button>
    <span class="hv-timeline-controls__mobile-only">
      <IconButton
        label="Search"
        variant="default"
        onclick={onOpenSearch}
        class="hv-timeline-controls__mobile-search"
      >
        <Icon role="search" />
      </IconButton>
      <ButtonGroup>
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
    .hv-timeline-controls__right {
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
    }
    .hv-timeline-controls__search-trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      min-height: 42px;
      width: min(100%, 460px);
      padding: 0 12px;
      border: 1px solid var(--border-strong);
      border-radius: 10px;
      background: var(--bg-elevated);
      color: var(--text);
      font: inherit;
      cursor: pointer;
      box-shadow: 0 1px 2px var(--shadow-color);
    }
    .hv-timeline-controls__search-trigger:hover {
      border-color: var(--border-hover);
      background: var(--bg-ui-hover);
    }
    .hv-timeline-controls__search-trigger:focus-visible {
      outline: 2px solid var(--focus);
      outline-offset: 2px;
    }
    .hv-timeline-controls__search-icon {
      color: var(--text-muted);
      display: inline-flex;
      flex: none;
    }
    .hv-timeline-controls__search-placeholder {
      flex: 1;
      min-width: 0;
      text-align: left;
      font-size: 14px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .hv-timeline-controls__kbd {
      font: inherit;
      font-size: 11px;
      color: var(--text-muted);
      border: 1px solid var(--border);
      border-bottom-color: var(--border-strong);
      border-radius: 5px;
      padding: 1px 6px;
      background: var(--bg-ui);
      flex: none;
    }
    .hv-timeline-controls__right {
      display: flex;
      gap: 8px;
      justify-content: end;
      align-items: start;
      flex-wrap: wrap;
      min-width: 0;
    }
    :global(.hv-timeline-controls__float-btn) {
      box-shadow: 0 1px 2px var(--shadow-color);
    }
    .hv-timeline-controls__mobile-only {
      display: none;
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
        justify-content: flex-start;
      }
      .hv-timeline-controls__search-trigger {
        display: none;
      }
      .hv-timeline-controls__right {
        display: none;
      }
      .hv-timeline-controls__desktop-only {
        display: none;
      }
      .hv-timeline-controls__mobile-only {
        display: inline-flex;
        gap: 8px;
        flex: 0 0 auto;
      }
      :global(.hv-timeline-controls__mobile-search.ui-icon-btn) {
        width: 42px;
        min-width: 42px;
        height: 42px;
      }
    }
  }
</style>
