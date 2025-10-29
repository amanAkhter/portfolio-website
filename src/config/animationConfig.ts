// shared motion grammar so every section moves in the same register — see
// "professional" reads slower/cinematic (composure over energy),
// "personal" reads snappier/harder (energy over elegance). Section-level
// GSAP timelines should pull from here rather than
// hardcoding their own durations/eases.

export const DURATIONS = {
  professional: {
    short: 0.6,
    medium: 1.1,
    long: 1.8,
  },
  personal: {
    short: 0.25,
    medium: 0.5,
    long: 0.9,
  },
} as const;

export const EASES = {
  professional: {
    standard: "power2.out",
    entrance: "power3.out",
  },
  personal: {
    standard: "power4.out",
    entrance: "back.out(1.7)",
  },
} as const;
