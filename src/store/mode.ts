import { create } from "zustand";

export type Mode = "build" | "being";

export type Origin = { x: number; y: number };

export const BEING_SECTION_IDS = new Set([
  "mindset",
  "fun-facts",
  "influences",
  "beyond-code",
  "books",
  "music",
  "movies",
  "harry-potter",
  "personality",
]);

function syncModeUrl(next: Mode) {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  if (next === "being") {
    url.searchParams.set("mode", "being");
  } else {
    url.searchParams.delete("mode");
  }
  window.history.replaceState(null, "", url.pathname + url.search + url.hash);
}

type ModeState = {
  mode: Mode;
  /** Set while the wipe overlay is covering the viewport. */
  transitioning: boolean;
  origin: Origin | null;
  /** Incremented on every requested switch — the transition layer listens to this. */
  requestId: number;
  requested: Mode | null;
  hydrateMode: (next: Mode) => void;
  requestSwitch: (next: Mode, origin: Origin) => void;
  commit: () => void;
  endTransition: () => void;
};

export const useModeStore = create<ModeState>((set, get) => ({
  mode: "build",
  transitioning: false,
  origin: null,
  requestId: 0,
  requested: null,
  hydrateMode: (next) => {
    set({ mode: next });
  },
  requestSwitch: (next, origin) => {
    if (get().transitioning || get().mode === next) return;
    set((s) => ({
      requested: next,
      origin,
      transitioning: true,
      requestId: s.requestId + 1,
    }));
  },
  commit: () => {
    const requested = get().requested;
    if (requested) {
      set({ mode: requested, requested: null });
      syncModeUrl(requested);
    }
  },
  endTransition: () => set({ transitioning: false, origin: null }),
}));

export const useMode = () => useModeStore((s) => s.mode);

export const otherMode = (m: Mode): Mode => (m === "build" ? "being" : "build");
