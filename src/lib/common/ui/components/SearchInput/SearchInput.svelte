<script lang="ts">
  import Icon from '../icons/Icon.svelte';
  import IconButton from '../IconButton/IconButton.svelte';

  interface Props {
    value?: string;
    placeholder?: string;
    label?: string;
    class?: string;
    inputEl?: HTMLInputElement | null;
    oninput?: (e: Event) => void;
  }
  let {
    value = $bindable(''),
    placeholder = 'Search...',
    label = 'Search',
    class: className = '',
    inputEl = $bindable(null),
    oninput,
  }: Props = $props();
</script>

<label class={`ui-search ${className}`.trim()} aria-label={label}>
  <span class="ui-search__icon"><Icon role="search" size={16} /></span>
  <input
    bind:this={inputEl}
    bind:value
    type="search"
    {placeholder}
    class="ui-search__input"
    {oninput}
  />
  {#if value}
    <IconButton
      label="Clear search"
      size="sm"
      variant="ghost"
      onclick={() => {
        value = '';
        inputEl?.focus();
      }}
    >
      <Icon role="clear" size={14} />
    </IconButton>
  {/if}
</label>

<style lang="scss">
  @layer components {
    .ui-search {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      min-height: var(--control-h-md);
      padding: 0 var(--space-1) 0 var(--control-px-md);
      border: var(--border-w) solid var(--border-strong);
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      color: var(--text);
      box-shadow: var(--shadow-1);
    }
    .ui-search:focus-within {
      border-color: var(--focus-ring-color);
      outline: var(--focus-ring-width) solid
        color-mix(in srgb, var(--focus-ring-color) 25%, transparent);
      outline-offset: 0;
    }
    .ui-search__icon {
      color: var(--text-muted);
      display: flex;
    }
    .ui-search__input {
      flex: 1;
      min-width: 0;
      border: 0;
      background: transparent;
      color: var(--text);
      font: inherit;
      font-size: var(--control-text-md);
      padding: var(--space-1) 0;
      outline: none;
    }
    /* hide native browser clear/cancel button */
    .ui-search__input::-webkit-search-cancel-button,
    .ui-search__input::-webkit-search-decoration {
      -webkit-appearance: none;
      appearance: none;
      display: none;
    }
    .ui-search__input::placeholder {
      color: var(--text-faint);
    }
  }
</style>
