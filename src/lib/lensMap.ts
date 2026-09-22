/**
 * Displacement map for the mode-switch glass lens.
 *
 * Coordinates are normalised to the lens box: u = 0 at the centre, u = 1 at the
 * rim. Every pixel stores a radial source-shift vector in its red/green
 * channels (128 = no shift) for an SVG feDisplacementMap.
 *
 *  - rim band (1 - LENS_BEZEL .. 1): convex-glass refraction. The depth of the
 *    glass follows a squircle bevel and the shift is the Snell's-law deviation
 *    of a ray that enters that bevel, so the shift peaks just inside the rim and
 *    fades smoothly toward the interior. The shift points inward (the lens
 *    magnifies what is behind its rim).
 *  - whole lens: a convex bulge (shift grows with the square of the radius),
 *    so the lens magnifies everything behind it like a real glass lens.
 *  - interior (RIPPLE_END .. 1 - LENS_BEZEL): damped ripple rings trailing the rim.
 */

export const LENS_BEZEL = 0.24;

const MAP_SIZE = 512;
const GLASS_INDEX = 1.5;
const BASE_THICKNESS = 0.3;
const BULGE = 0.5;
const RIPPLE_END = 0.28;
const RIPPLE_WAVELENGTH = 0.12;
const RIPPLE_AMPLITUDE = 0.1;
const RIPPLE_DECAY = 0.22;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Raw refraction strength at x (0 = rim, 1 = inner edge of the bevel). */
const bevelShift = (x: number) => {
  const inner = 1 - x;
  const height = (1 - inner ** 4) ** 0.25;
  const slope = inner ** 3 / Math.max(1e-9, (1 - inner ** 4) ** 0.75);
  const tilt = Math.atan(slope);
  const bent = Math.asin(Math.sin(tilt) / GLASS_INDEX);
  return (height + BASE_THICKNESS) * Math.tan(tilt - bent);
};

const BEVEL_PEAK = (() => {
  let peak = 0;
  for (let i = 0; i <= 200; i++) peak = Math.max(peak, bevelShift(i / 200));
  return peak;
})();

/** Signed radial shift for radius u: -1 = strongest inward, 0 = none. */
export const lensProfile = (u: number) => {
  if (u >= 1) return 0;
  const rimStart = 1 - LENS_BEZEL;
  const rimTaper = smoothstep(1, 0.93, u);
  const bulge = -BULGE * u * u * rimTaper;
  if (u >= rimStart)
    return (
      bulge -
      (1 - BULGE) * (bevelShift((1 - u) / LENS_BEZEL) / BEVEL_PEAK) * rimTaper
    );
  const behind = rimStart - u;
  return (
    bulge +
    RIPPLE_AMPLITUDE *
      Math.sin((2 * Math.PI * behind) / RIPPLE_WAVELENGTH) *
      Math.exp(-behind / RIPPLE_DECAY) *
      smoothstep(RIPPLE_END, RIPPLE_END + 0.12, u)
  );
};

let cached = "";

/** Browser only. Builds the PNG once and reuses it. */
export const createLensMapUrl = () => {
  if (cached) return cached;
  const canvas = document.createElement("canvas");
  canvas.width = MAP_SIZE;
  canvas.height = MAP_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return "";
  const image = context.createImageData(MAP_SIZE, MAP_SIZE);
  for (let j = 0; j < MAP_SIZE; j++) {
    for (let i = 0; i < MAP_SIZE; i++) {
      const nx = ((i + 0.5) / MAP_SIZE) * 2 - 1;
      const ny = ((j + 0.5) / MAP_SIZE) * 2 - 1;
      const u = Math.hypot(nx, ny);
      const shift = u > 0 ? lensProfile(u) : 0;
      const dx = u > 0 ? (nx / u) * shift : 0;
      const dy = u > 0 ? (ny / u) * shift : 0;
      const k = (j * MAP_SIZE + i) * 4;
      image.data[k] = Math.round(128 + 127 * dx);
      image.data[k + 1] = Math.round(128 + 127 * dy);
      image.data[k + 2] = 128;
      image.data[k + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  cached = canvas.toDataURL("image/png");
  return cached;
};
