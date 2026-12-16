<script lang="ts">
  import Segmented from '#lib/common/ui/components/Segmented/Segmented.svelte';
  import {
    motionStore,
    type MotionPreference,
  } from '#lib/common/store/motion/motion.store.svelte.ts';
  import { setMotionPreference } from '#lib/common/logic/motion/motion.ts';

  const options = [
    { value: 'system', label: 'System' },
    { value: 'reduce', label: 'Reduce' },
    { value: 'full', label: 'Full' },
  ];
</script>

<Segmented
  value={motionStore.preference}
  items={options}
  ariaLabel="Motion"
  onValueChange={(v) => setMotionPreference(v as MotionPreference)}
/>
