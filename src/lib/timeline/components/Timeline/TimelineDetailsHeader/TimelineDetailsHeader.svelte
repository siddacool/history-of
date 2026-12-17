<script lang="ts">
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Badge from '#lib/common/ui/components/Badge/Badge.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  interface Props {
    title: string;
    isEra: boolean;
    titleHidden: boolean;
    canPrev: boolean;
    canNext: boolean;
    onPrev?: () => void;
    onNext?: () => void;
    onClose: () => void;
  }

  let { title, isEra, titleHidden, canPrev, canNext, onPrev, onNext, onClose }: Props = $props();
</script>

<header class="timeline-details__header">
  <div class="timeline-details__header-left">
    {#if titleHidden}
      <span class={`timeline-details__dot ${isEra ? 'is-era' : 'is-event'}`} aria-hidden="true"
      ></span>
      <p class="timeline-details__header-title">{title}</p>
    {:else}
      <Badge intent={isEra ? 'success' : 'primary'} variant="soft" size="sm">
        {isEra ? 'Era' : 'Event'}
      </Badge>
    {/if}
  </div>
  <div class="timeline-details__nav">
    {#if onPrev}
      <IconButton label="Previous" variant="ghost" onclick={onPrev} disabled={!canPrev}>
        <Icon name="chevron-left" />
      </IconButton>
    {/if}
    {#if onNext}
      <IconButton label="Next" variant="ghost" onclick={onNext} disabled={!canNext}>
        <Icon name="chevron-right" />
      </IconButton>
    {/if}
    <IconButton label="Close details" variant="ghost" onclick={onClose}>
      <Icon role="close" />
    </IconButton>
  </div>
</header>

<style lang="scss">
  @layer components {
    .timeline-details__header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-1-5);
      padding: 10px var(--space-2);
      border-bottom: 1px solid var(--border-subtle);
      background: var(--bg);
      position: sticky;
      top: 0;
      z-index: 1;
    }
    .timeline-details__header-left {
      min-width: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .timeline-details__header-title {
      margin: 0;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .timeline-details__dot {
      width: 8px;
      height: 8px;
      border-radius: 999px;
      flex: none;
    }
    .timeline-details__dot.is-event {
      background: var(--color-primary);
    }
    .timeline-details__dot.is-era {
      background: #14b8a6;
    }
    .timeline-details__nav {
      display: flex;
      align-items: center;
      gap: 2px;
      flex: none;
    }
  }
</style>
