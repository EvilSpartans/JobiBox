export const FONT_SCALE_TICKS = [
  { value: 0.625, label: "2XS" },
  { value: 0.75, label: "XS" },
  { value: 0.875, label: "S" },
  { value: 1.0, label: "M" },
  { value: 1.125, label: "L" },
  { value: 1.25, label: "XL" },
  { value: 1.375, label: "2XL" },
];

const SCALE_EPS = 0.001;

export function indexOfFontScale(current) {
  const exact = FONT_SCALE_TICKS.findIndex(
    (t) => Math.abs(t.value - current) < SCALE_EPS,
  );
  if (exact >= 0) return exact;
  let best = 0;
  let bestDist = Math.abs(FONT_SCALE_TICKS[0].value - current);
  for (let i = 1; i < FONT_SCALE_TICKS.length; i++) {
    const d = Math.abs(FONT_SCALE_TICKS[i].value - current);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

export function fontScaleTickLabel(value) {
  return (
    FONT_SCALE_TICKS.find((t) => Math.abs(t.value - value) < SCALE_EPS)?.label ??
    "M"
  );
}

export function nextSmallerScale(current) {
  const i = indexOfFontScale(current);
  if (i <= 0) return null;
  return FONT_SCALE_TICKS[i - 1].value;
}

export function nextLargerScale(current) {
  const i = indexOfFontScale(current);
  if (i < 0 || i >= FONT_SCALE_TICKS.length - 1) return null;
  return FONT_SCALE_TICKS[i + 1].value;
}