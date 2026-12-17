<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import Input from '#lib/common/ui/components/Input/Input.svelte';
  import Select from '#lib/common/ui/components/Select/Select.svelte';
  interface Props {
    label: string;
    value: string;
    placeholder?: string;
  }

  let { label, value = $bindable(''), placeholder = 'YYYY-MM-DD' }: Props = $props();

  type Era = 'CE' | 'BCE';

  interface DateParts {
    era: Era;
    year: string;
    month: string;
    day: string;
  }

  function parseIso(iso: string): DateParts {
    const empty: DateParts = { era: 'CE', year: '', month: '', day: '' };
    if (!iso || !iso.trim()) return empty;

    const m = iso.trim().match(/^(-?)(\d{4,})-(\d{2})-(\d{2})(?:T.*)?$/);
    if (!m) return empty;

    return {
      era: m[1] === '-' ? 'BCE' : 'CE',
      year: String(Number(m[2])),
      month: m[3] ?? '',
      day: m[4] ?? '',
    };
  }

  function pad2(n: string): string {
    return n.padStart(2, '0');
  }

  function padYear(n: string): string {
    return n.padStart(4, '0');
  }

  function compose(era: Era, year: string, month: string, day: string): string {
    if (!year || !month || !day) return '';
    const y = padYear(year.replace(/\D/g, ''));
    const mo = pad2(month.replace(/\D/g, ''));
    const d = pad2(day.replace(/\D/g, ''));
    const sign = era === 'BCE' ? '-' : '';
    return `${sign}${y}-${mo}-${d}T00:00:00`;
  }

  let parts = $state<DateParts>(parseIso(value));
  let lastValue = value;

  $effect(() => {
    // Sync when external value changes (e.g. load/reset), but not from our own compose.
    if (value !== lastValue) {
      parts = parseIso(value);
      lastValue = value;
    }
  });

  function update(field: keyof DateParts, next: string): void {
    parts = { ...parts, [field]: next };
    const nextIso = compose(parts.era, parts.year, parts.month, parts.day);
    lastValue = nextIso;
    value = nextIso;
  }

  function clear(): void {
    parts = { era: 'CE', year: '', month: '', day: '' };
    lastValue = '';
    value = '';
  }
</script>

<div class="date-time-field">
  <div class="date-time-field__label-row">
    <span class="date-time-field__label">{label}</span>
    <Button size="sm" variant="ghost" onclick={clear}>Clear</Button>
  </div>

  <div class="date-time-field__grid">
    <label class="date-time-field__part">
      <span>Era</span>
      <Select
        value={parts.era}
        options={[
          { value: 'CE', label: 'CE' },
          { value: 'BCE', label: 'BCE' },
        ]}
        ariaLabel="Era"
        onValueChange={(v) => update('era', v)}
      />
    </label>

    <label class="date-time-field__part date-time-field__part--year">
      <span>Year</span>
      <Input
        type="number"
        min="0"
        inputmode="numeric"
        value={parts.year}
        oninput={(e) => update('year', (e.currentTarget as HTMLInputElement).value)}
        placeholder="1969"
      />
    </label>

    <label class="date-time-field__part">
      <span>Month</span>
      <Input
        type="number"
        min="1"
        max="12"
        inputmode="numeric"
        value={parts.month}
        oninput={(e) => update('month', (e.currentTarget as HTMLInputElement).value)}
        placeholder="07"
      />
    </label>

    <label class="date-time-field__part">
      <span>Day</span>
      <Input
        type="number"
        min="1"
        max="31"
        inputmode="numeric"
        value={parts.day}
        oninput={(e) => update('day', (e.currentTarget as HTMLInputElement).value)}
        placeholder="20"
      />
    </label>
  </div>

  <p class="date-time-field__preview">
    <span class="date-time-field__preview-label">ISO:</span>
    <code>{value || `${placeholder}T00:00:00`}</code>
  </p>
</div>

<style lang="scss">
  @layer components {
    .date-time-field {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
    }

    .date-time-field__label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-1-5);
    }

    .date-time-field__label {
      font-size: var(--text-md);
      color: var(--text-muted);
    }

    .date-time-field__grid {
      display: grid;
      grid-template-columns: 96px minmax(100px, 1.2fr) repeat(2, minmax(84px, 0.7fr));
      gap: var(--space-1);
    }

    .date-time-field__part {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .date-time-field__part :global(.ui-input),
    .date-time-field__part :global(.ui-select__trigger) {
      width: 100%;
    }

    .date-time-field__preview {
      margin: 0;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .date-time-field__preview code {
      color: var(--text);
    }

    @media (max-width: 800px) {
      .date-time-field__grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }
  }
</style>
