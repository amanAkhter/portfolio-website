// shared z-index scale so stacking order stays intentional across sections

export const Z_INDEX = {
  base: 0,
  content: 10,
  cursor: 20,
  header: 30,
  modeSwitch: 40,
  overlay: 50,
  modal: 60,
  toast: 70,
} as const;
