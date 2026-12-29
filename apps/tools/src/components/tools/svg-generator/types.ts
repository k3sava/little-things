export type GeneratorKey =
  | 'mesh' | 'blob' | 'wave' | 'blurry' | 'noise' | 'lowpoly'
  | 'pattern' | 'divider' | 'scatter' | 'squiggle' | 'torn' | 'peaks'
  | 'isometric' | 'watercolor' | 'freehand';

export type BlendMode =
  | 'normal' | 'multiply' | 'screen' | 'overlay' | 'darken' | 'lighten'
  | 'color-dodge' | 'color-burn' | 'soft-light' | 'hard-light'
  | 'difference' | 'exclusion';

export type AspectKey = '16:9' | '3:1' | '4:5' | '1:1' | '9:16' | 'free';

export type Palette = {
  id: string;
  name: string;
  stops: string[];          // 5 hex colors
  grain: string;            // grain tint
  bg?: string;              // optional background
  hint?: BlendMode[];       // suggested blend modes
};

export type Layer = {
  id: string;
  generatorId: GeneratorKey;
  params: Record<string, any>;
  locks: string[];          // param keys locked
  blend: BlendMode;
  opacity: number;          // 0..1
  visible: boolean;
};

export type Canvas = {
  width: number;
  height: number;
  aspect: AspectKey;
  dark: boolean;            // canvas dark-preview toggle
  customBg?: string;        // hex if 'custom' bg mode
  bgMode: 'light' | 'dark' | 'custom';
  animate: boolean;         // emit SMIL animations in motion-capable layers
  animSpeed: number;        // seconds per loop (e.g. 12 = 12s/cycle)
};

export type Composition = {
  canvas: Canvas;
  palette: Palette;
  layers: Layer[];
  selectedLayerId: string;
};

export type ControlKind = 'slider' | 'color' | 'toggle' | 'select' | 'multicolor';

export type Control =
  | { kind: 'slider'; key: string; label: string; min: number; max: number; step?: number; suffix?: string; hint?: string }
  | { kind: 'color'; key: string; label: string; hint?: string }
  | { kind: 'multicolor'; key: string; label: string; count: number; hint?: string }
  | { kind: 'toggle'; key: string; label: string; hint?: string }
  | { kind: 'select'; key: string; label: string; options: { value: string; label: string }[]; hint?: string };

export type RenderCtx = {
  width: number;
  height: number;
  palette: Palette;
  layerId: string;          // for unique <defs> ids
  animate?: boolean;        // when true, motion-capable generators emit SMIL
  animSpeed?: number;       // seconds per loop
};

export type Generator = {
  id: GeneratorKey;
  name: string;
  icon: string;             // path d for 24×24 line glyph
  /** One-line description shown at the top of the Layer tab when this layer is selected. Patched in by generators/meta.ts. */
  description?: string;
  /** When true, this generator's render() honors ctx.animate. Patched in by generators/meta.ts. */
  motionCapable?: boolean;
  defaultParams: () => Record<string, any>;
  controls: Control[];
  randomize: (palette: Palette, seed: number) => Record<string, any>;
  /** Return inner contents of a <g> wrapper. */
  render: (params: Record<string, any>, ctx: RenderCtx) => string;
};

export type ExportFormat = 'svg' | 'png' | 'css' | 'react' | 'tailwind' | 'clip';
