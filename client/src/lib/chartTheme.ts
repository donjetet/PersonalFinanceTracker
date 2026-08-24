/**
 * Chart tokens. Recharts needs literal values, so these mirror the Tailwind
 * palette in `tailwind.config.ts` — change both together.
 */
export const chart = {
  grid: '#eef0f4',
  axis: '#9aa2b1',
  axisLabel: '#6b7382',
  income: '#17945f',
  expense: '#cc4436',
  net: '#3f6dc9',
} as const;

/**
 * Categorical ramp for category charts. Muted, distinguishable, and ordered so
 * adjacent slices stay separable. Used when a category has no colour set.
 */
export const categoricalPalette = [
  '#3f6dc9',
  '#17945f',
  '#b8811a',
  '#8b5cb8',
  '#0f8a9b',
  '#cc4436',
  '#5b7a9e',
  '#a8763f',
  '#4f8a3d',
  '#9b4f72',
] as const;

export function paletteColor(index: number): string {
  return categoricalPalette[index % categoricalPalette.length];
}

/** Shared axis config so every chart reads the same way. */
export const axisProps = {
  stroke: chart.axis,
  tick: { fontSize: 11, fill: chart.axisLabel },
  tickLine: false,
  axisLine: false,
} as const;
