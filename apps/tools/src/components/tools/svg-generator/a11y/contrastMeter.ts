// WCAG-style relative-luminance contrast for two colors.
// Inputs hex (#rgb / #rrggbb).
export function contrastRatio(fg: string, bg: string): number {
  const lfg = relLuma(fg);
  const lbg = relLuma(bg);
  const a = Math.max(lfg, lbg);
  const b = Math.min(lfg, lbg);
  return (a + 0.05) / (b + 0.05);
}

function relLuma(hex: string): number {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

export type ContrastBadge = { ratio: number; pass: 'fail' | 'aa' | 'aaa'; label: string };

export function badge(ratio: number): ContrastBadge {
  if (ratio >= 7) return { ratio, pass: 'aaa', label: `AAA ${ratio.toFixed(1)}` };
  if (ratio >= 4.5) return { ratio, pass: 'aa', label: `AA ${ratio.toFixed(1)}` };
  return { ratio, pass: 'fail', label: `FAIL ${ratio.toFixed(1)}` };
}

/** Average pixel color in a rect of a rendered SVG. Uses an offscreen canvas. */
export async function sampleAverageColor(svgString: string, rect: { x: number; y: number; w: number; h: number }, canvasW: number, canvasH: number): Promise<string> {
  const img = new Image();
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  const url = URL.createObjectURL(blob);
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = rej;
    img.src = url;
  });
  const c = document.createElement('canvas');
  c.width = canvasW; c.height = canvasH;
  const cx = c.getContext('2d')!;
  cx.drawImage(img, 0, 0, canvasW, canvasH);
  URL.revokeObjectURL(url);
  const data = cx.getImageData(rect.x, rect.y, Math.max(1, rect.w), Math.max(1, rect.h)).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) {
    r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
  }
  if (n === 0) return '#888888';
  return '#' + [r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, '0')).join('');
}
