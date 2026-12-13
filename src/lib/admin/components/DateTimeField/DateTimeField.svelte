<script lang="ts">
  interface Props {
    label: string;
    value: string;
    placeholder?: string;
  }

  let { label, value = $bindable(''), placeholder = 'YYYY-MM-DDTHH:mm:ss' }: Props = $props();

  type Era = 'CE' | 'BCE';

  function parseIso(iso: string): {
    era: Era;
    year: string;
    month: string;
    day: string;
    hour: string;
    minute: string;
    second: string;
  } {
    const empty = {
      era: 'CE' as Era,
      year: '',
      month: '',
      day: '',
      hour: '',
      minute: '',
      second: '',
    };
    if (!iso || !iso.trim()) return empty;

    const m = iso.trim().match(/^(-?)(\d{4,})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
    if (!m) return empty;

    const isBce = m[1] === '-' || Number(m[2]) === 0;
    // For BCE, display positive year number (ISO year -0001 => 1 BCE, -0332 => 332 BCE)
    const rawYear = Number(m[2]);
    const yearNum = m[1] === '-' ? rawYear : rawYear;
    return {
      era: m[1] === '-' ? 'BCE' : 'CE',
      year: String(yearNum),
      month: m[3] ?? '',
      day: m[4] ?? '',
      hour: m[5] ?? '',
      minute: m[6] ?? '',
      second: m[7] ?? '',
    };
  }

  function pad2(n: string): string {
    return n.padStart(2, '0');
  }

  function padYear(n: string): string {
    return n.padStart(4, '0');
  }

  function compose(
    era: Era,
    year: string,
    month: string,
    day: string,
    hour: string,
    minute: string,
    second: string,
  ): string {
    if (!year || !month || !day) return '';
    const y = padYear(year.replace(/\D/g, ''));
    const mo = pad2(month.replace(/\D/g, ''));
    const d = pad2(day.replace(/\D/g, ''));
    const h = pad2((hour || '0').replace(/\D/g, ''));
    const mi = pad2((minute || '0').replace(/\D/g, ''));
    const s = pad2((second || '0').replace(/\D/g, ''));
    const sign = era === 'BCE' ? '-' : '';
    return `${sign}${y}-${mo}-${d}T${h}:${mi}:${s}`;
  }

  let parts = $state(parseIso(value));
  let lastValue = value;

  $effect(() => {
    // Sync when external value changes (e.g. load/reset), but not from our own compose.
    if (value !== lastValue) {
      parts = parseIso(value);
      lastValue = value;
    }
  });

  function update(field: keyof typeof parts, next: string): void {
    parts = { ...parts, [field]: next };
    const nextIso = compose(
      parts.era,
      parts.year,
      parts.month,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    lastValue = nextIso;
    value = nextIso;
  }

  function clear(): void {
    parts = { era: 'CE', year: '', month: '', day: '', hour: '', minute: '', second: '' };
    lastValue = '';
    value = '';
  }
</script>

<div class="date-time-field">
  <div class="date-time-field__label-row">
    <span class="date-time-field__label">{label}</span>
    <button type="button" class="date-time-field__clear" onclick={clear}>Clear</button>
  </div>

  <div class="date-time-field__grid">
    <label class="date-time-field__part">
      <span>Era</span>
      <select value={parts.era} onchange={(e) => update('era', e.currentTarget.value as Era)}>
        <option value="CE">CE</option>
        <option value="BCE">BCE</option>
      </select>
    </label>

    <label class="date-time-field__part date-time-field__part--year">
      <span>Year</span>
      <input
        type="number"
        min="0"
        inputmode="numeric"
        value={parts.year}
        oninput={(e) => update('year', e.currentTarget.value)}
        placeholder="1969"
      />
    </label>

    <label class="date-time-field__part">
      <span>Month</span>
      <input
        type="number"
        min="1"
        max="12"
        inputmode="numeric"
        value={parts.month}
        oninput={(e) => update('month', e.currentTarget.value)}
        placeholder="07"
      />
    </label>

    <label class="date-time-field__part">
      <span>Day</span>
      <input
        type="number"
        min="1"
        max="31"
        inputmode="numeric"
        value={parts.day}
        oninput={(e) => update('day', e.currentTarget.value)}
        placeholder="20"
      />
    </label>

    <label class="date-time-field__part">
      <span>Hour</span>
      <input
        type="number"
        min="0"
        max="23"
        inputmode="numeric"
        value={parts.hour}
        oninput={(e) => update('hour', e.currentTarget.value)}
        placeholder="00"
      />
    </label>

    <label class="date-time-field__part">
      <span>Min</span>
      <input
        type="number"
        min="0"
        max="59"
        inputmode="numeric"
        value={parts.minute}
        oninput={(e) => update('minute', e.currentTarget.value)}
        placeholder="00"
      />
    </label>

    <label class="date-time-field__part">
      <span>Sec</span>
      <input
        type="number"
        min="0"
        max="59"
        inputmode="numeric"
        value={parts.second}
        oninput={(e) => update('second', e.currentTarget.value)}
        placeholder="00"
      />
    </label>
  </div>

  <p class="date-time-field__preview">
    <span class="date-time-field__preview-label">ISO:</span>
    <code>{value || placeholder}</code>
  </p>
</div>

<style lang="scss">
  @layer components {
    .date-time-field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .date-time-field__label-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .date-time-field__label {
      font-size: 14px;
      color: #4d453d;
    }

    .date-time-field__clear {
      padding: 4px 10px;
      border: 1px solid #cfc2ad;
      border-radius: 6px;
      background: #efe6d7;
      color: #3f372f;
      font: inherit;
      font-size: 12px;
      cursor: pointer;
    }

    .date-time-field__grid {
      display: grid;
      grid-template-columns: 84px minmax(90px, 1.2fr) repeat(5, minmax(64px, 0.7fr));
      gap: 8px;
    }

    .date-time-field__part {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 12px;
      color: #6b6258;
    }

    .date-time-field__part input,
    .date-time-field__part select {
      width: 100%;
      padding: 10px 8px;
      border: 1px solid #cfc2ad;
      border-radius: 8px;
      background: #fffdf9;
      color: #2f2a25;
      font: inherit;
      font-size: 14px;
    }

    .date-time-field__preview {
      margin: 0;
      font-size: 12px;
      color: #6b6258;
    }

    .date-time-field__preview code {
      color: #3f372f;
    }

    @media (max-width: 800px) {
      .date-time-field__grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }
  }
</style>
