export type MotionPreference = 'system' | 'reduce' | 'full';
class MotionStore {
  preference = $state<MotionPreference>('system');
  setPreferenceState(preference: MotionPreference): void {
    this.preference = preference;
  }
}
export const motionStore = new MotionStore();
