/** OKLCH as sRGB, not clamped: a channel outside 0 to 1 means that a screen cannot show the colour. */
function toRgb(lightness: number, chroma: number, hue: number) {
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((channel) => (channel <= 0.0031308 ? 12.92 * channel : 1.055 * channel ** (1 / 2.4) - 0.055));
}

/** The strongest colour a screen can show at this lightness and hue. The limit keeps red and violet from shouting. */
function strongest(lightness: number, hue: number) {
  let chroma = 0.19;
  while (toRgb(lightness, chroma, hue).some((channel) => channel < 0 || channel > 1)) chroma -= 0.001;
  return `#${toRgb(lightness, chroma, hue)
    .map((channel) => Math.round(channel * 255).toString(16).padStart(2, '0'))
    .join('')}`;
}

/** Brand colours for a turn away from the emerald, in degrees. The lightness stays, so the contrast does too. */
export function brandAt(turn: number) {
  // The tokens as they ship. The formula lands one step beside them.
  if (turn === 0) return { brand: '#007956', linkInDark: '#00bb7f' };
  return { brand: strongest(0.51, 165 + turn), linkInDark: strongest(0.7, 161.5 + turn) };
}
