<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Badge from '#lib/common/ui/components/Badge/Badge.svelte';
  import Alert from '#lib/common/ui/components/Alert/Alert.svelte';
  import Input from '#lib/common/ui/components/Input/Input.svelte';
  import Textarea from '#lib/common/ui/components/Textarea/Textarea.svelte';
  import Field from '#lib/common/ui/components/Field/Field.svelte';
  import Checkbox from '#lib/common/ui/components/Checkbox/Checkbox.svelte';
  import Switch from '#lib/common/ui/components/Switch/Switch.svelte';
  import Spinner from '#lib/common/ui/components/Spinner/Spinner.svelte';
  import Kbd from '#lib/common/ui/components/Kbd/Kbd.svelte';
  import Card from '#lib/common/ui/components/Card/Card.svelte';
  import Progress from '#lib/common/ui/components/Progress/Progress.svelte';
  import Meter from '#lib/common/ui/components/Meter/Meter.svelte';
  import EmptyState from '#lib/common/ui/components/EmptyState/EmptyState.svelte';
  import Table from '#lib/common/ui/components/Table/Table.svelte';
  import Select from '#lib/common/ui/components/Select/Select.svelte';
  import Combobox from '#lib/common/components/Combobox/Combobox.svelte';
  import Dialog from '#lib/common/ui/components/Dialog/Dialog.svelte';
  import Tabs from '#lib/common/ui/components/Tabs/Tabs.svelte';
  import DropdownMenu from '#lib/common/ui/components/DropdownMenu/DropdownMenu.svelte';
  import Tooltip from '#lib/common/ui/components/Tooltip/Tooltip.svelte';
  import Slider from '#lib/common/ui/components/Slider/Slider.svelte';
  import Separator from '#lib/common/ui/components/Separator/Separator.svelte';
  import Skeleton from '#lib/common/ui/components/Skeleton/Skeleton.svelte';
  import { pushToast } from '#lib/common/logic/toast/toast.ts';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';

  const intents = ['neutral', 'primary', 'danger', 'warning', 'success', 'info'] as const;
  const variants = ['solid', 'soft', 'surface', 'outline', 'ghost'] as const;
  const sizes = ['sm', 'md', 'lg', 'xl'] as const;
  const spaces = [
    '--space-05',
    '--space-1',
    '--space-1-5',
    '--space-2',
    '--space-3',
    '--space-4',
    '--space-5',
    '--space-6',
  ];
  let swOn = $state(true);
  let checked = $state(true);
  let selectValue = $state('tomato');
  let comboValue = $state('');
  let dialogOpen = $state(false);
  let tabValue = $state('one');
  let sliderValue = $state(40);
  const selectOptions = [
    { value: 'tomato', label: 'Tomato (primary)' },
    { value: 'indigo', label: 'Indigo' },
    { value: 'grass', label: 'Grass' },
  ];
  const comboItems = [
    { value: 'apollo-11', label: 'Apollo 11', description: '1969-07-20' },
    { value: 'printing-press', label: 'Printing Press', description: '1440' },
    { value: 'moon-landing', label: 'Moon Landing', description: '1969-07-20' },
  ];
  const tabItems = [
    { value: 'one', label: 'One' },
    { value: 'two', label: 'Two' },
    { value: 'three', label: 'Three' },
  ];
</script>

<svelte:head>
  <title>UI Showcase</title>
  <meta name="robots" content="noindex, nofollow" />
</svelte:head>

<main class="showcase">
  <header class="showcase__header">
    <div>
      <p class="showcase__eyebrow">Internal</p>
      <h1>UI Showcase</h1>
      <p class="showcase__muted">
        Token-driven primitives (Radix-inspired axes, Bits UI wrappers). Light/dark follows app
        theme.
      </p>
    </div>
  </header>

  <section class="showcase__section">
    <h2>Intent colors (semantic)</h2>
    <div class="swatches">
      {#each intents as intent (intent)}
        <div class="swatch">
          <div
            class="swatch__chip"
            style={`background: var(--color-${intent}-solid); color: var(--color-${intent}-solid-fg);`}
          >
            solid
          </div>
          <div
            class="swatch__chip"
            style={`background: var(--color-${intent}-soft-bg); color: var(--color-${intent}-soft-fg);`}
          >
            soft
          </div>
          <div
            class="swatch__chip"
            style={`background: var(--color-${intent}-surface-bg); color: var(--color-${intent}-text); border: 1px solid var(--color-${intent}-surface-border);`}
          >
            surface
          </div>
          <div class="swatch__name">{intent}</div>
        </div>
      {/each}
    </div>
  </section>

  <section class="showcase__section">
    <h2>Spacing</h2>
    <div class="spacing">
      {#each spaces as s (s)}
        <div class="spacing__row">
          <code>{s}</code>
          <div class="spacing__bar" style={`width: var(${s});`}></div>
        </div>
      {/each}
    </div>
  </section>

  <section class="showcase__section">
    <h2>Buttons (intent Ã— variant)</h2>
    <div class="matrix">
      {#each intents as intent (intent)}
        <div class="matrix__row">
          <div class="matrix__label">{intent}</div>
          <div class="matrix__cells">
            {#each variants as variant (variant)}
              <Button {intent} {variant}>{variant}</Button>
            {/each}
            <Button {intent} variant="solid" disabled>disabled</Button>
            <Button {intent} variant="solid" loading>loading</Button>
          </div>
        </div>
      {/each}
    </div>
  </section>

  <section class="showcase__section">
    <h2>Button sizes</h2>
    <div class="row">
      {#each sizes as size (size)}
        <Button intent="primary" variant="solid" {size}>Size {size}</Button>
      {/each}
      <IconButton label="Settings" intent="neutral" variant="surface">
        <Icon name="settings" size={18} />
      </IconButton>
    </div>
  </section>

  <section class="showcase__section">
    <h2>Badges / Alerts</h2>
    <div class="row">
      {#each intents as intent (intent)}
        <Badge {intent} variant="soft">{intent}</Badge>
      {/each}
    </div>
    <div class="stack" style="max-width:560px; margin-top:12px;">
      <Alert intent="success" title="Saved">Token foundation is in place.</Alert>
      <Alert intent="warning" title="Note">Some primitives still pending migration.</Alert>
    </div>
  </section>

  <section class="showcase__section">
    <h2>Form controls</h2>
    <div class="form-grid">
      <Field label="Title" for="demo-title" required>
        <Input id="demo-title" placeholder="Event title" />
      </Field>
      <Field label="Notes" for="demo-notes" description="Tokenized textarea">
        <Textarea id="demo-notes" rows={3} placeholder="Description" />
      </Field>
      <div class="row">
        <Checkbox bind:checked label="Checked" />
        <label class="row">
          <Switch bind:checked={swOn} label="Switch" />
          <span class="showcase__muted">Switch {swOn ? 'on' : 'off'}</span>
        </label>
      </div>
    </div>
  </section>

  <section class="showcase__section">
    <h2>Table (basic)</h2>
    <Table>
      <thead>
        <tr><th>Title</th><th>Date</th><th>Status</th><th>Years ago</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>Apollo 11</td><td>1969-07-20</td><td>
            <Badge intent="success" variant="soft">verified</Badge>
          </td><td style="min-width:160px;">
            <Meter value={57} min={0} max={100} label="Years ago" intent="primary" />
          </td>
        </tr>
        <tr>
          <td>Printing press</td><td>1440</td><td>
            <Badge intent="neutral" variant="surface">draft</Badge>
          </td><td style="min-width:160px;">
            <Meter value={90} min={0} max={100} label="Years ago" intent="primary" />
          </td>
        </tr>
      </tbody>
    </Table>
  </section>

  <section class="showcase__section">
    <h2>Select / Combobox</h2>
    <div class="form-grid">
      <Field label="Select">
        <Select bind:value={selectValue} options={selectOptions} ariaLabel="Choose color" />
      </Field>
      <Field label="Combobox" description="Searchable select">
        <Combobox
          bind:value={comboValue}
          items={comboItems}
          placeholder="Search events..."
          ariaLabel="Search events"
        />
      </Field>
      {#if comboValue}<p class="showcase__muted">Selected: {comboValue}</p>{/if}
    </div>
  </section>

  <section class="showcase__section">
    <h2>Overlays / controls</h2>
    <div class="row" style="margin-bottom:12px;">
      <Button intent="primary" variant="solid" onclick={() => (dialogOpen = true)}>
        Open dialog
      </Button>
      <DropdownMenu
        items={[
          { value: 'edit', label: 'Edit' },
          { value: 'dup', label: 'Duplicate' },
          { value: 'del', label: 'Delete', danger: true },
        ]}
        onSelect={(v) => pushToast(`Selected: ${v}`)}
      >
        {#snippet trigger()}<Button variant="surface">Dropdown</Button>{/snippet}
      </DropdownMenu>
      <Tooltip text="Tooltip example"><Button variant="outline">Hover me</Button></Tooltip>
      <Button variant="soft" onclick={() => pushToast('Saved', 'success')}>Toast</Button>
    </div>
    <div style="max-width:320px; display:grid; gap:10px;">
      <Tabs bind:value={tabValue} items={tabItems} ariaLabel="Demo tabs" />
      <p class="showcase__muted">Tab: {tabValue}</p>
      <Slider
        value={sliderValue}
        min={0}
        max={100}
        label="Demo slider"
        onValueChange={(v) => (sliderValue = v)}
      />
      <p class="showcase__muted">Slider: {sliderValue}</p>
    </div>
    <Separator />
    <div style="display:grid; gap:8px; max-width:320px; margin-top:12px;">
      <Skeleton height="14px" width="70%" />
      <Skeleton height="14px" width="100%" />
      <Skeleton height="14px" width="85%" />
    </div>
    <Dialog bind:open={dialogOpen} title="Example dialog" description="Tokenized dialog wrapper.">
      <p style="margin:0; color:var(--text-muted);">This is a shared Dialog primitive.</p>
      {#snippet footer()}
        <Button variant="ghost" onclick={() => (dialogOpen = false)}>Close</Button>
        <Button
          intent="primary"
          variant="solid"
          onclick={() => {
            dialogOpen = false;
            pushToast('Confirmed', 'success');
          }}
        >
          Confirm
        </Button>
      {/snippet}
    </Dialog>
  </section>

  <section class="showcase__section">
    <h2>Feedback / misc</h2>
    <div class="row">
      <Spinner size="sm" />
      <Spinner />
      <Kbd>Ctrl</Kbd><Kbd>K</Kbd>
    </div>
    <div class="stack" style="max-width:320px; margin-top:12px;">
      <Progress value={62} label="Progress" />
      <Meter value={62} max={100} label="Meter" intent="primary" />
    </div>
    <div style="margin-top:12px; max-width:420px;">
      <Card>
        <EmptyState title="No items yet" description="Create your first item to get started." />
      </Card>
    </div>
  </section>
</main>

<style lang="scss">
  .showcase {
    padding: var(--space-4);
    max-width: 1400px;
    margin: 0 auto;
    color: var(--text);
    background: var(--bg);
    min-height: 100vh;
  }
  .showcase__header {
    margin-bottom: var(--space-4);
  }
  .showcase__eyebrow {
    margin: 0;
    font-size: var(--text-xs);
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: var(--weight-semibold);
  }
  h1 {
    margin: 4px 0;
    font-size: 32px;
    line-height: 1.1;
  }
  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--text-lg);
  }
  .showcase__muted {
    margin: 0;
    color: var(--text-muted);
    font-size: var(--text-sm);
  }
  .showcase__section {
    padding: var(--space-3) 0;
    border-top: var(--border-w) solid var(--border);
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: var(--space-2);
  }
  .swatch {
    display: grid;
    gap: 6px;
  }
  .swatch__chip {
    padding: 8px 10px;
    border-radius: var(--radius-sm);
    font-size: var(--text-xs);
    font-weight: var(--weight-medium);
  }
  .swatch__name {
    font-size: var(--text-xs);
    color: var(--text-muted);
    text-transform: capitalize;
  }
  .spacing {
    display: grid;
    gap: 8px;
  }
  .spacing__row {
    display: grid;
    grid-template-columns: 110px 1fr;
    gap: 12px;
    align-items: center;
  }
  .spacing__row code {
    font-size: var(--text-2xs);
    color: var(--text-muted);
  }
  .spacing__bar {
    height: 14px;
    background: var(--color-primary-soft-bg);
    border: 1px solid var(--color-primary-surface-border);
    border-radius: 3px;
  }
  .matrix {
    display: grid;
    gap: 10px;
  }
  .matrix__row {
    display: grid;
    grid-template-columns: 80px 1fr;
    gap: 10px;
    align-items: start;
  }
  .matrix__label {
    font-size: var(--text-xs);
    color: var(--text-muted);
    text-transform: capitalize;
    padding-top: 8px;
  }
  .matrix__cells {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    align-items: center;
  }
  .row {
    display: flex;
    gap: 10px;
    align-items: center;
    flex-wrap: wrap;
  }
  .stack {
    display: grid;
    gap: 10px;
  }
  .form-grid {
    display: grid;
    gap: 12px;
    max-width: 420px;
  }
</style>
