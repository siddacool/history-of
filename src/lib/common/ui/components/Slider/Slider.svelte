<script lang="ts">
  import { Slider as BitsSlider } from 'bits-ui';
  interface Props {
    value: number;
    min?: number;
    max?: number;
    step?: number;
    label: string;
    onValueChange?: (value: number) => void;
    class?: string;
  }
  let {
    value,
    min = 0,
    max = 100,
    step = 1,
    label,
    onValueChange,
    class: className = '',
  }: Props = $props();
</script>

<BitsSlider.Root
  type="single"
  {min}
  {max}
  {step}
  {value}
  onValueChange={(v) => onValueChange?.(v)}
  class={`ui-slider ${className}`.trim()}
>
  <span class="ui-slider__track">
    <BitsSlider.Range class="ui-slider__range" />
  </span>
  <BitsSlider.Thumb index={0} class="ui-slider__thumb" aria-label={label} />
</BitsSlider.Root>

<style lang="scss">
  @layer components {
    :global(.ui-slider) {
      position: relative;
      display: flex;
      align-items: center;
      width: 100%;
      height: 20px;
      touch-action: none;
    }
    .ui-slider__track {
      position: relative;
      flex: 1;
      height: 6px;
      border-radius: 999px;
      background: var(--border-strong);
      overflow: hidden;
    }
    :global(.ui-slider__range) {
      position: absolute;
      height: 100%;
      background: var(--accent);
      border-radius: 999px;
    }
    :global(.ui-slider__thumb) {
      display: block;
      width: 16px;
      height: 16px;
      border-radius: 999px;
      background: var(--accent);
      border: 2px solid var(--bg-elevated);
      box-shadow: 0 1px 4px var(--shadow-color);
    }
  }
</style>
