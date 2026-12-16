export function Swatch({ colors }: { colors?: string[] }) {
  if (!colors?.length) return null;
  const step = 100 / colors.length;
  const stops = colors.map((color, index) => `${color} ${index * step}% ${(index + 1) * step}%`).join(", ");
  return <span aria-hidden="true" className="swatch" style={{ background: `linear-gradient(90deg, ${stops})` }} />;
}
