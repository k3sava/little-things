import type { GeneratorKey } from '../types';

/**
 * One-line generator descriptions + per-control hints.
 * Patched onto the generator modules in {@link patchMeta} so we don't have to
 * scatter copy across 15 files.
 */
export const GENERATOR_META: Record<GeneratorKey, { description: string; motionCapable?: boolean; hints?: Record<string, string> }> = {
  mesh: {
    description: 'Soft, blurry blobs that bleed into each other. The look behind 2026 hero sections (Stripe, Linear, OpenAI).',
    motionCapable: true,
    hints: {
      blobCount: 'How many color blobs are layered.',
      blur: 'Higher blur = softer transitions.',
      grain: 'Adds film-noise texture on top.',
      skew: 'Tilts the blob field for asymmetry.',
      bg: 'Color behind the blobs — bleeds through gaps.',
    },
  },
  blob: {
    description: 'A single organic shape with controllable smoothness. Great for image masks, hero clip-paths, or decorative accents.',
    motionCapable: true,
    hints: {
      complexity: 'Number of control points — higher = more lobed.',
      smoothness: 'Curve tension between points. 0 = jagged, 1 = soft.',
      scale: 'Blob size as a fraction of the canvas.',
      fill: 'Single fill color.',
    },
  },
  wave: {
    description: 'Layered sine waves filling the bottom or top of the canvas. The classic "section divider that breathes."',
    motionCapable: true,
    hints: {
      layers: 'Stacked waves; higher = more depth.',
      amplitude: 'Wave height.',
      frequency: 'How many cycles fit across.',
      phase: 'Horizontal shift of the wave.',
      side: 'Anchor the waves to top or bottom.',
      interpolation: 'Curve style between crests.',
      fillTop: 'Color behind the waves.',
    },
  },
  blurry: {
    description: 'Two-color gradient softened into a dreamy backdrop. Perfect under glassy product mockups.',
    hints: {
      colorA: 'Top-left color (default direction).',
      colorB: 'Bottom-right color.',
      direction: 'Angle of the gradient.',
      blur: 'Softens the boundary.',
      grain: 'Subtle film noise.',
    },
  },
  noise: {
    description: 'Pure SVG film-grain via feTurbulence. Stacks beautifully on top of any other layer with a blend mode.',
    hints: {
      frequency: 'Higher = finer grain.',
      octaves: 'More octaves = richer, more detailed noise.',
      intensity: 'Strength of the tint.',
      tint: 'Color the noise is mapped to.',
    },
  },
  lowpoly: {
    description: 'Triangulated mesh of jittered points, each face colored by the active palette. Crumpled-paper aesthetic.',
    hints: {
      density: 'Grid density (cells across).',
      jitter: 'How far interior vertices wander from the grid.',
      direction: 'Angle of the color gradient across the field.',
    },
  },
  pattern: {
    description: 'Tileable geometric patterns (dots, grids, scales, chevrons, hexagons). Cropped CSS-pattern style.',
    hints: {
      pattern: 'The pattern primitive.',
      scale: 'Pattern tile size.',
      stroke: 'Line weight inside the tile.',
      fg: 'Pattern color.',
      bg: 'Background behind the pattern.',
    },
  },
  divider: {
    description: 'A single shape that splits the canvas into two colored regions. Drop in to mask a section transition.',
    hints: {
      variant: 'Shape of the dividing line.',
      height: 'How tall the curved region is.',
      side: 'Top or bottom of the canvas.',
      flipH: 'Mirror the shape horizontally.',
      bgTop: 'Color of the upper region.',
      bgBottom: 'Color of the lower region.',
    },
  },
  scatter: {
    description: 'Randomly placed shapes (circles, triangles, stars…) at variable size. Good for confetti, snow, particles.',
    motionCapable: true,
    hints: {
      primitive: 'Shape type to scatter.',
      count: 'How many shapes.',
      sizeMin: 'Smallest shape size.',
      sizeMax: 'Largest shape size.',
      opacity: 'Max per-shape opacity (with random falloff).',
      bg: 'Solid background color.',
    },
  },
  squiggle: {
    description: 'Hand-drawn-feel curvy lines crossing the canvas. Tasteful "Notion marketing page" energy.',
    motionCapable: true,
    hints: {
      count: 'How many squiggly lines.',
      stroke: 'Line thickness.',
      jitter: 'How much each line wanders from a straight path.',
      curvature: 'Tension of the curves.',
      bg: 'Paper-like background.',
    },
  },
  torn: {
    description: 'A ragged paper-tear edge between two colors. Editorial websites use this for section transitions.',
    hints: {
      roughness: 'Edge irregularity.',
      side: 'Which side of the canvas the tear runs along.',
      colorTop: 'Color on one side of the tear.',
      colorBottom: 'Color on the other.',
    },
  },
  peaks: {
    description: 'Stacked mountain silhouettes with variable height. Skyline-style background for cards or footers.',
    motionCapable: true,
    hints: {
      layers: 'Stacked peak rows; higher = more depth.',
      steps: 'Number of peaks per row.',
      height: 'Tallest peak height.',
      side: 'Anchor to top or bottom.',
      style: 'Stepped (sharp) or smooth (curved).',
      bgTop: 'Background color.',
    },
  },
  isometric: {
    description: 'Isometric cube grid with random face fills. Architectural / blueprint vibe; pairs with a noise layer.',
    hints: {
      cellSize: 'Size of each cube cell.',
      stroke: 'Line weight of the wireframe.',
      fillVariation: 'Chance any given cube is filled with palette colors.',
      showFills: 'Disable to get pure outlines.',
      fg: 'Wireframe stroke color.',
      bg: 'Background fill.',
    },
  },
  watercolor: {
    description: 'Soft washes with bleeding edges and paper grain. Each wash uses Gaussian blur + displacement-mapped roughness.',
    hints: {
      washCount: 'Number of color washes layered.',
      edgeRoughness: 'How irregular each wash edge is.',
      bleed: 'Gaussian-blur radius — higher = softer.',
      grain: 'Paper-fiber noise overlay.',
      opacity: 'Per-wash translucency.',
      bg: 'Paper color.',
    },
  },
  freehand: {
    description: 'Variable-pressure hand-drawn strokes. Each stroke is a Catmull-Rom path with per-segment thickness based on a pressure profile.',
    hints: {
      strokeCount: 'Number of strokes.',
      points: 'Detail per stroke (higher = smoother curves).',
      stroke: 'Base thickness.',
      pressure: 'Pressure variation along each stroke.',
      smoothness: 'Curve tension between points.',
      jitter: 'How wildly each stroke wanders.',
      bg: 'Paper background.',
    },
  },
};
