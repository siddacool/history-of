<script lang="ts">
  import { iconTokens, type IconRole } from './icon-tokens';

  type IconName =
    | 'search'
    | 'calendar'
    | 'layers'
    | 'settings'
    | 'close'
    | 'plus'
    | 'minus'
    | 'fit'
    | 'list'
    | 'download'
    | 'undo'
    | 'redo'
    | 'trash'
    | 'edit'
    | 'copy'
    | 'link'
    | 'check'
    | 'bookmark'
    | 'star'
    | 'chevron-down'
    | 'chevron-up'
    | 'chevron-left'
    | 'chevron-right'
    | 'sun'
    | 'moon'
    | 'monitor'
    | 'share'
    | 'crosshair';
  interface Props {
    name?: IconName;
    role?: IconRole;
    size?: number;
    class?: string;
  }
  let { name, role, size = 18, class: className = '' }: Props = $props();
  const resolved = $derived(name ?? (role ? iconTokens[role] : 'search'));
</script>

<svg
  viewBox="0 0 24 24"
  width={size}
  height={size}
  class={className}
  aria-hidden="true"
  fill="none"
  stroke="currentColor"
  stroke-width="1.75"
  stroke-linecap="round"
  stroke-linejoin="round"
>
  {#if resolved === 'search'}
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  {:else if resolved === 'calendar'}
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  {:else if resolved === 'layers'}
    <path d="m12 2 10 6-10 6L2 8Z" /><path d="m22 12-10 6L2 12" />
  {:else if resolved === 'settings'}
    <path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4" />
  {:else if resolved === 'close'}
    <path d="M18 6 6 18M6 6l12 12" />
  {:else if resolved === 'plus'}
    <path d="M5 12h14M12 5v14" />
  {:else if resolved === 'minus'}
    <path d="M5 12h14" />
  {:else if resolved === 'fit'}
    <path
      d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"
    />
  {:else if resolved === 'list'}
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  {:else if resolved === 'download'}
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
  {:else if resolved === 'undo'}
    <path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  {:else if resolved === 'redo'}
    <path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" />
  {:else if resolved === 'trash'}
    <path
      d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6"
    />
  {:else if resolved === 'edit'}
    <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path
      d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"
    />
  {:else if resolved === 'copy'}
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" /><path
      d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
    />
  {:else if resolved === 'share'}
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle
      cx="18"
      cy="19"
      r="3"
    /><path d="m8.59 13.51 6.83 3.98M15.41 6.51 8.59 10.49" />
  {:else if resolved === 'crosshair'}
    <circle cx="12" cy="12" r="7" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  {:else if resolved === 'link'}
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path
      d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
    />
  {:else if resolved === 'check'}
    <path d="M20 6 9 17l-5-5" />
  {:else if resolved === 'bookmark'}
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
  {:else if resolved === 'star'}
    <path
      d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
    />
  {:else if resolved === 'chevron-down'}
    <path d="m6 9 6 6 6-6" />
  {:else if resolved === 'chevron-up'}
    <path d="m18 15-6-6-6 6" />
  {:else if resolved === 'chevron-left'}
    <path d="m15 18-6-6 6-6" />
  {:else if resolved === 'chevron-right'}
    <path d="m9 18 6-6-6-6" />
  {:else if resolved === 'sun'}
    <circle cx="12" cy="12" r="4" /><path
      d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
    />
  {:else if resolved === 'moon'}
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  {:else if resolved === 'monitor'}
    <rect width="20" height="14" x="2" y="3" rx="2" /><path d="M8 21h8M12 17v4" />
  {/if}
</svg>
