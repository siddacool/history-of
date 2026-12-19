<script lang="ts">
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  interface Props {
    appBase: string;
    activeSection: 'events' | 'eras' | 'settings';
    eventsCount?: number;
    erasCount?: number;
    mobileOpen: boolean;
    onCloseMobile: () => void;
  }

  let {
    appBase,
    activeSection,
    eventsCount = 0,
    erasCount = 0,
    mobileOpen,
    onCloseMobile,
  }: Props = $props();
</script>

<aside
  class="admin-sidebar"
  class:is-open={mobileOpen}
  id="admin-sidebar"
  aria-label="Admin sections"
>
  <div class="admin-sidebar__inner">
    <div class="admin-sidebar__brand">
      <div class="admin-sidebar__brand-mark" aria-hidden="true">
        <Icon name="calendar" size={16} />
      </div>
      <div class="admin-sidebar__brand-text">
        <span class="admin-sidebar__brand-name">Timeline Admin</span>
      </div>
    </div>

    <p class="admin-sidebar__label">Workspace</p>
    <nav class="admin-sidebar__nav">
      <!-- eslint-disable svelte/no-navigation-without-resolve -->
      <a
        class="admin-sidebar__link"
        class:is-active={activeSection === 'events'}
        href="{appBase}/admin/events"
        aria-current={activeSection === 'events' ? 'page' : undefined}
        onclick={onCloseMobile}
      >
        <span class="admin-sidebar__link-main">
          <Icon name="calendar" size={16} />
          <span>Events</span>
        </span>
        <span class="admin-sidebar__count">{eventsCount}</span>
      </a>
      <a
        class="admin-sidebar__link"
        class:is-active={activeSection === 'eras'}
        href="{appBase}/admin/eras"
        aria-current={activeSection === 'eras' ? 'page' : undefined}
        onclick={onCloseMobile}
      >
        <span class="admin-sidebar__link-main">
          <Icon name="layers" size={16} />
          <span>Eras</span>
        </span>
        <span class="admin-sidebar__count">{erasCount}</span>
      </a>
      <a
        class="admin-sidebar__link"
        class:is-active={activeSection === 'settings'}
        href="{appBase}/admin/settings"
        aria-current={activeSection === 'settings' ? 'page' : undefined}
        onclick={onCloseMobile}
      >
        <span class="admin-sidebar__link-main">
          <Icon name="settings" size={16} />
          <span>Settings</span>
        </span>
      </a>
      <!-- eslint-enable svelte/no-navigation-without-resolve -->
    </nav>
  </div>
</aside>
{#if mobileOpen}
  <button class="admin-sidebar__backdrop" aria-label="Close menu" onclick={onCloseMobile}></button>
{/if}

<style lang="scss">
  @layer components {
    .admin-sidebar {
      width: 232px;
      flex: 0 0 232px;
      background: var(--bg-sidebar);
      border-right: 1px solid var(--border);
      min-width: 0;
    }
    .admin-sidebar__inner {
      padding: 20px 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      position: sticky;
      top: 0;
    }
    .admin-sidebar__brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 6px 8px 14px;
      margin-bottom: 4px;
      border-bottom: 1px solid var(--border);
    }
    .admin-sidebar__brand-mark {
      width: 32px;
      height: 32px;
      border-radius: 10px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--color-primary-soft-bg);
      color: var(--color-primary-text);
      flex: 0 0 auto;
    }
    .admin-sidebar__brand-name {
      font-size: var(--text-md);
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.01em;
    }
    .admin-sidebar__label {
      margin: 10px 10px 2px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--text-faint);
    }
    .admin-sidebar__nav {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .admin-sidebar__link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      width: 100%;
      padding: 9px 10px;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      font-size: var(--text-sm);
      text-decoration: none;
      cursor: pointer;
    }
    .admin-sidebar__link-main {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .admin-sidebar__count {
      font-size: 12px;
      color: var(--text-faint);
      font-variant-numeric: tabular-nums;
    }
    .admin-sidebar__link:hover {
      background: var(--bg-subtle);
      color: var(--text);
    }
    .admin-sidebar__link.is-active {
      background: var(--color-primary-soft-bg);
      color: var(--color-primary-soft-fg);
      font-weight: 600;
    }
    .admin-sidebar__link.is-active .admin-sidebar__count {
      color: inherit;
      opacity: 0.8;
    }
    .admin-sidebar__backdrop {
      display: none;
    }

    @media (max-width: 900px) {
      .admin-sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        width: min(280px, calc(100vw - 40px));
        z-index: calc(var(--z-sticky) + 2);
        transform: translateX(-105%);
        transition: transform 0.18s ease;
        box-shadow: none;
      }
      .admin-sidebar__inner {
        top: 0;
        padding-top: 16px;
      }
      .admin-sidebar.is-open {
        transform: translateX(0);
        box-shadow: var(--shadow-4);
      }
      .admin-sidebar__backdrop {
        display: block;
        position: fixed;
        inset: 0;
        z-index: calc(var(--z-sticky) + 1);
        border: 0;
        background: rgba(0, 0, 0, 0.25);
      }
    }
  }
</style>
