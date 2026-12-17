<script module lang="ts">
  export interface AdminSettingsModalProps {
    open: boolean;
  }
</script>

<script lang="ts">
  import Modal from '#lib/common/ui/components/Modal/Modal.svelte';
  import ThemeControl from '#lib/common/components/ThemeControl/ThemeControl.svelte';
  import MotionControl from '#lib/common/components/MotionControl/MotionControl.svelte';

  let { open = $bindable(false) }: AdminSettingsModalProps = $props();
</script>

<Modal bind:open title="Settings">
  <div class="admin-settings">
    <div class="admin-settings__section">
      <h3 class="admin-settings__title">Theme</h3>
      <p class="admin-settings__text">Choose system, light, or dark appearance.</p>
      <ThemeControl />
    </div>
    <div class="admin-settings__section">
      <h3 class="admin-settings__title">Motion</h3>
      <p class="admin-settings__text">Reduce motion if animations feel uncomfortable.</p>
      <MotionControl />
    </div>
  </div>
</Modal>

<style lang="scss">
  @layer components {
    .admin-settings {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .admin-settings__section {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .admin-settings__title {
      margin: 0;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--text-muted);
    }
    .admin-settings__text {
      margin: 0;
      font-size: 13px;
      color: var(--text-muted);
    }
  }
</style>
