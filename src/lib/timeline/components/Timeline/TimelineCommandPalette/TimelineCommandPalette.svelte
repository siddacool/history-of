<script lang="ts">
  import CommandPalette, {
    type CommandPaletteItem,
  } from '#lib/common/ui/components/CommandPalette/CommandPalette.svelte';

  interface PaletteItem {
    kind: 'point' | 'era';
    id: string;
    label: string;
    meta: string;
  }

  interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: PaletteItem[];
    onSelect: (item: PaletteItem) => void;
    placeholder?: string;
    ariaLabel?: string;
    emptyText?: string;
  }

  let {
    open,
    onOpenChange,
    items,
    onSelect,
    placeholder = 'Search events and eras...',
    ariaLabel = 'Search timeline',
    emptyText = 'No matching events or eras.',
  }: Props = $props();

  const paletteItems = $derived<CommandPaletteItem[]>(
    items.map((i) => ({ ...i, group: i.kind === 'era' ? 'Eras' : 'Events' })),
  );

  function handleSelect(item: CommandPaletteItem) {
    const original = items.find((i) => i.kind === item.kind && i.id === item.id);
    if (original) onSelect(original);
  }
</script>

<CommandPalette
  {open}
  {onOpenChange}
  items={paletteItems}
  onSelect={handleSelect}
  {placeholder}
  {ariaLabel}
  {emptyText}
/>
