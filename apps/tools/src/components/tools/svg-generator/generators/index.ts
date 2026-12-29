import type { Generator, GeneratorKey } from '../types';
import { meshGenerator } from './mesh';
import { blobGenerator } from './blob';
import { waveGenerator } from './wave';
import { blurryGradientGenerator } from './blurry-gradient';
import { noiseGenerator } from './noise';
import { lowpolyGenerator } from './lowpoly';
import { patternGenerator } from './pattern';
import { dividerGenerator } from './divider';
import { scatterGenerator } from './scatter';
import { squiggleGenerator } from './squiggle';
import { tornGenerator } from './torn';
import { peaksGenerator } from './peaks';
import { isometricGenerator } from './isometric';
import { watercolorGenerator } from './watercolor';
import { freehandGenerator } from './freehand';
import { GENERATOR_META } from './meta';

/** Patch description + motionCapable + per-control hints onto each generator from the metadata file. */
function applyMeta<T extends Generator>(g: T): T {
  const m = GENERATOR_META[g.id];
  if (!m) return g;
  (g as any).description = m.description;
  if (m.motionCapable !== undefined) (g as any).motionCapable = m.motionCapable;
  if (m.hints) {
    g.controls = g.controls.map((c) => m.hints![c.key] ? ({ ...c, hint: m.hints![c.key] }) : c);
  }
  return g;
}

export const GENERATORS: Record<GeneratorKey, Generator> = {
  mesh: applyMeta(meshGenerator),
  blob: applyMeta(blobGenerator),
  wave: applyMeta(waveGenerator),
  blurry: applyMeta(blurryGradientGenerator),
  noise: applyMeta(noiseGenerator),
  lowpoly: applyMeta(lowpolyGenerator),
  pattern: applyMeta(patternGenerator),
  divider: applyMeta(dividerGenerator),
  scatter: applyMeta(scatterGenerator),
  squiggle: applyMeta(squiggleGenerator),
  torn: applyMeta(tornGenerator),
  peaks: applyMeta(peaksGenerator),
  isometric: applyMeta(isometricGenerator),
  watercolor: applyMeta(watercolorGenerator),
  freehand: applyMeta(freehandGenerator),
};

export const GENERATOR_LIST: Generator[] = Object.values(GENERATORS);

export const generatorById = (id: GeneratorKey): Generator => GENERATORS[id];
