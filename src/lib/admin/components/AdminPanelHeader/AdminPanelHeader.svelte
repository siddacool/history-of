<script lang="ts">
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  interface Props {
    drawerOpen: boolean;
    onToggleDrawer: () => void;
  }

  let { drawerOpen, onToggleDrawer }: Props = $props();
</script>

<header class="admin-topbar">
  <div class="admin-topbar__inner">
    <div class="admin-topbar__left">
      <div class="admin-topbar__menu">
        <IconButton
          label={drawerOpen ? 'Close menu' : 'Open menu'}
          size="sm"
          variant="ghost"
          onclick={onToggleDrawer}
        >
          <Icon name="list" size={18} />
        </IconButton>
      </div>
      <span class="admin-topbar__brand">Admin</span>
    </div>
    <div class="admin-topbar__right"></div>
  </div>
</header>

<style lang="scss">
  @layer components {
    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      height: 56px;
      display: none;
      align-items: center;
      background: var(--bg-sidebar);
      border-bottom: 1px solid var(--border);
    }
    .admin-topbar__inner {
      width: 100%;
      padding: 0 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }
    .admin-topbar__left {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-width: 0;
    }
    .admin-topbar__brand {
      font-size: var(--text-lg);
      font-weight: 700;
      color: var(--text);
      letter-spacing: 0.01em;
    }
    .admin-topbar__menu {
      display: none;
    }
    .admin-topbar__right {
      display: flex;
      align-items: center;
      gap: var(--space-1);
    }
    @media (max-width: 900px) {
      .admin-topbar {
        display: flex;
      }
      .admin-topbar__menu {
        display: inline-flex;
      }
    }
  }
</style>
