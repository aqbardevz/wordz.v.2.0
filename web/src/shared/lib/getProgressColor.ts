type Rgb = { r: number; g: number; b: number };

// Mirrors --color-red-600 / --color-amber-600 / --color-green-600 in
// _colors.css — hardcoded because CSS custom properties aren't readable
// from a Server Component to interpolate at request time.
const RED: Rgb = { r: 220, g: 38, b: 38 };
const AMBER: Rgb = { r: 217, g: 119, b: 6 };
const GREEN: Rgb = { r: 22, g: 163, b: 74 };

function mix(from: Rgb, to: Rgb, t: number): Rgb {
  return {
    r: Math.round(from.r + (to.r - from.r) * t),
    g: Math.round(from.g + (to.g - from.g) * t),
    b: Math.round(from.b + (to.b - from.b) * t),
  };
}

export function getProgressColor(percent: number): string {
  const clamped = Math.min(100, Math.max(0, percent));
  const { r, g, b } =
    clamped <= 50
      ? mix(RED, AMBER, clamped / 50)
      : mix(AMBER, GREEN, (clamped - 50) / 50);

  return `rgb(${r}, ${g}, ${b})`;
}
