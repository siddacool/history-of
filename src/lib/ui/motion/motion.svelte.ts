export type MotionPreference = "system" | "reduce" | "full";

const STORAGE_KEY = "history-of.motion";

function isMotionPreference(value: string | null): value is MotionPreference {
  return value === "system" || value === "reduce" || value === "full";
}

class MotionStore {
  preference = $state<MotionPreference>("system");

  init(): void {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isMotionPreference(saved)) this.preference = saved;
    this.apply();
  }

  set(preference: MotionPreference): void {
    this.preference = preference;
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, preference);
    this.apply();
  }

  apply(): void {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.motion = this.preference;
  }
}

export const motionStore = new MotionStore();
