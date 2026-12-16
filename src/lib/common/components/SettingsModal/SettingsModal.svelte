<script lang="ts">
  import MotionControl from '#lib/common/components/MotionControl/MotionControl.svelte';
  import ThemeControl from '#lib/common/components/ThemeControl/ThemeControl.svelte';
  import Switch from '#lib/common/ui/components/Switch/Switch.svelte';
  import Modal from '#lib/common/ui/components/Modal/Modal.svelte';
  import { gridStore } from '#lib/common/store/grid/grid.store.svelte.ts';
  import { setGridVisible } from '#lib/common/logic/grid/grid.ts';

  interface Props {
    open?: boolean;
    sourceLabel: string;
    totalCount: number;
    pointCount: number;
    eraCount: number;
    filteredCount: number;
    hasFilter: boolean;
  }

  let {
    open = $bindable(false),
    sourceLabel,
    totalCount,
    pointCount,
    eraCount,
    filteredCount,
    hasFilter,
  }: Props = $props();
</script>

<Modal bind:open title="Settings">
  <div class="settings-modal">
    <section class="settings-modal__section">
      <h3 class="settings-modal__heading">Appearance</h3>
      <div class="settings-modal__row">
        <div>
          <div class="settings-modal__label">Theme</div>
          <p class="settings-modal__desc">Choose system, light, or dark appearance.</p>
        </div>
        <ThemeControl />
      </div>
      <div class="settings-modal__row">
        <div>
          <div class="settings-modal__label">Motion</div>
          <p class="settings-modal__desc">Reduce motion if animations feel uncomfortable.</p>
        </div>
        <MotionControl />
      </div>
    </section>

    <section class="settings-modal__section">
      <h3 class="settings-modal__heading">Timeline</h3>
      <div class="settings-modal__row">
        <div>
          <div class="settings-modal__label">Gridlines</div>
          <p class="settings-modal__desc">Show vertical lines at year ticks.</p>
        </div>
        <Switch
          label="Gridlines"
          checked={gridStore.visible}
          onCheckedChange={(v: boolean) => setGridVisible(v)}
        />
      </div>
    </section>

    <section class="settings-modal__section">
      <h3 class="settings-modal__heading">Shortcuts</h3>
      <dl class="settings-modal__shortcuts">
        <div class="settings-modal__shortcut">
          <dt>Zoom</dt>
          <dd><kbd>+</kbd> <kbd>-</kbd> or scroll / pinch</dd>
        </div>
        <div class="settings-modal__shortcut">
          <dt>Pan</dt>
          <dd>Drag</dd>
        </div>
        <div class="settings-modal__shortcut">
          <dt>Fit</dt>
          <dd><kbd>F</kbd> or <kbd>0</kbd></dd>
        </div>
        <div class="settings-modal__shortcut">
          <dt>Search</dt>
          <dd><kbd>/</kbd></dd>
        </div>
        <div class="settings-modal__shortcut">
          <dt>Close</dt>
          <dd><kbd>Esc</kbd></dd>
        </div>
      </dl>
    </section>

    <section class="settings-modal__section">
      <h3 class="settings-modal__heading">About</h3>
      <p class="settings-modal__desc settings-modal__desc--standalone">
        A visual timeline of historical events and eras.
      </p>
      <dl class="settings-modal__meta">
        <div>
          <dt>Source</dt>
          <dd>{sourceLabel}</dd>
        </div>
        <div>
          <dt>Items</dt>
          <dd>{totalCount} total ({pointCount} events, {eraCount} eras)</dd>
        </div>
        {#if hasFilter}<div>
            <dt>Filtered</dt>
            <dd>{filteredCount} visible</dd>
          </div>{/if}
      </dl>
      <div class="settings-modal__links">
        <a
          class="settings-modal__link"
          href="https://github.com/siddacool/history-of"
          target="_blank"
          rel="noreferrer"
        >
          View on GitHub
        </a>
        <span class="settings-modal__version">v{__APP_VERSION__}</span>
      </div>
    </section>
  </div>
</Modal>

<style lang="scss">
  @layer components {
    .settings-modal {
      display: grid;
    }
    .settings-modal__section {
      padding: 18px 0;
      border-top: 1px solid var(--border);
      display: grid;
      gap: 14px;
    }
    .settings-modal__section:first-child {
      padding-top: 0;
      border-top: 0;
    }
    .settings-modal__heading {
      margin: 0;
      font-size: 13px;
      font-weight: 700;
      color: var(--text-muted);
    }
    .settings-modal__row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .settings-modal__label {
      font-weight: 600;
      color: var(--text);
      font-size: 14px;
    }
    .settings-modal__desc {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--text-muted);
      line-height: 1.5;
    }
    .settings-modal__desc--standalone {
      margin-top: 0;
    }
    .settings-modal__shortcuts {
      margin: 0;
      display: grid;
      gap: 8px;
    }
    .settings-modal__shortcut {
      display: grid;
      grid-template-columns: 72px 1fr;
      gap: 12px;
      align-items: baseline;
    }
    .settings-modal__shortcut dt {
      font-size: 13px;
      color: var(--text-muted);
    }
    .settings-modal__shortcut dd {
      margin: 0;
      font-size: 13px;
      color: var(--text);
      display: flex;
      gap: 6px;
      align-items: center;
      flex-wrap: wrap;
    }
    .settings-modal__shortcut kbd {
      font: inherit;
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      padding: 1px 6px;
      border: 1px solid var(--border);
      border-bottom-width: 2px;
      border-radius: 5px;
      background: var(--bg-muted);
      color: var(--text);
      min-width: 20px;
      text-align: center;
    }
    .settings-modal__meta {
      margin: 0;
      display: grid;
      gap: 10px;
    }
    .settings-modal__meta div {
      display: grid;
      gap: 2px;
    }
    .settings-modal__meta dt {
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .settings-modal__meta dd {
      margin: 0;
      font-size: 14px;
      color: var(--text);
      overflow-wrap: anywhere;
    }
    .settings-modal__links {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .settings-modal__link {
      color: var(--accent-ink);
      font-size: 13px;
      font-weight: 500;
      text-decoration: none;
    }
    .settings-modal__link:hover {
      text-decoration: underline;
    }
    .settings-modal__version {
      font-size: 12px;
      color: var(--text-muted);
      font-variant-numeric: tabular-nums;
    }
    @media (max-width: 640px) {
      .settings-modal__row {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  }
</style>
