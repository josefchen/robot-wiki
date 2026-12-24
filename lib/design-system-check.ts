/**
 * The design-system check over source: spacing, color, radius, type size
 * and disclosures, as docs/design.md states them. It judges only what a
 * script can judge without doubt; composition and wording are for a reviewer.
 *
 * The figure checks cover what this one leaves out: lib/figure-system-check.ts
 * reads each exported figure, and scripts/check-motion-tokens.ts holds the
 * colors, durations and easings of figure source.
 */
import { BRAND_SPACING } from './design-tokens.ts';

export type DesignRule = 'spacing' | 'color' | 'radius' | 'type-size' | 'disclosure';
export type DesignViolation = { file: string; line: number; rule: DesignRule; found: string; fix: string };

/** Hairlines and optical nudges under a ladder step. */
const NUDGE_MAX_PX = 2;

/** The home page and the explainers are frozen as they shipped. */
const FROZEN = /^(?:components\/(?:explainers|home)\/|app\/how-robots-work\/)/;
/** A figure composes the inside of its own drawing. */
const SPACING_EXEMPT = /^components\/(?:interactive|motion|three|iso|model-viewer)\//;
/** The one component that writes a <summary>, and those that own a different control. */
const SUMMARY_OWNERS = new Set([
  'components/ui/fold.tsx',
  'components/motion/figure-frame.tsx',
  'components/article/article-toc.tsx',
  'components/article/author-list.tsx',
  'components/three/technical-names.tsx',
  'components/three/trajectory-panel.tsx',
]);
/** Materials for the WebGL renderer, which cannot read CSS. */
const COLOR_SOURCES = new Set(['components/motion/motion-tokens.css', 'components/three/stage-look.ts']);

/** Blanks comments and keeps every line where it was. */
export function withoutComments(source: string): string {
  const blank = (text: string) => text.replace(/[^\n]/g, ' ');
  return source.replace(/\/\*[\s\S]*?\*\//g, blank).replace(/(^|\s)\/\/[^\n]*/g, (text) => blank(text));
}

const onLadder = (px: number) => px <= NUDGE_MAX_PX || (BRAND_SPACING as readonly number[]).includes(px);
const toPx = (value: string, unit: string) => Number(value) * (unit === 'rem' ? 16 : 1);
const round = (px: number) => Math.round(px * 100) / 100;

function nearest(px: number): string {
  const steps = [...BRAND_SPACING].sort((a, b) => Math.abs(a - px) - Math.abs(b - px));
  return `${Math.min(steps[0], steps[1])} or ${Math.max(steps[0], steps[1])} px`;
}

const SPACING_UTILITY = /(?<![\w-])-?(?:[mp][xytblrse]?|gap(?:-[xy])?|space-[xy])-(?:(\d+(?:\.\d+)?)|\[(-?\d*\.?\d+)(px|rem)\])(?![\w.%/-])/g;
const SPACING_DECLARATION = /(?<![\w-])(?:margin|padding|gap|row-gap|column-gap)(?:-(?:top|right|bottom|left|block|inline)(?:-(?:start|end))?)?\s*:\s*([^;{}]+)/g;
const LENGTH = /(?<![\w.-])-?(\d*\.?\d+)(px|rem)\b/g;
const COLOR = /(?<![\w&/-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])|\b(?:rgba?|hsla?|oklch|oklab)\(\s*[\d.]/g;
const TYPE_UTILITY = /(?<![\w-])text-(?:\[(\d*\.?\d+)(px|rem)\]|(xs|sm|base|lg|xl|[2-9]xl))(?![\w-])/g;
const TYPE_DECLARATION = /(?<![\w-])font-size\s*:\s*(\d*\.?\d+)(px|rem)/g;
const NAMED_TYPE: Record<string, number> = {
  xs: 12, sm: 14, base: 16, lg: 18, xl: 20, '2xl': 24, '3xl': 30, '4xl': 36, '5xl': 48, '6xl': 60, '7xl': 72, '8xl': 96, '9xl': 128,
};

/** The quoted string around an index, for rules that read a whole class list. */
function classList(source: string, index: number): string {
  const start = Math.max(...['"', "'", '`'].map((quote) => source.lastIndexOf(quote, index)));
  const rest = source.slice(index).search(/["'`]/);
  return source.slice(start + 1, rest < 0 ? source.length : index + rest);
}

/** Every violation in one file. `path` is relative to the repository root. */
export function scanDesignSource(path: string, text: string, typeSizesPx: readonly number[]): DesignViolation[] {
  const source = withoutComments(text);
  const css = path.endsWith('.css');
  const found: DesignViolation[] = [];
  const report = (index: number, rule: DesignRule, value: string, fix: string) => {
    const line = source.slice(0, index).split('\n').length;
    found.push({ file: path, line, rule, found: value.trim().slice(0, 80), fix });
  };

  if (!FROZEN.test(path) && !SPACING_EXEMPT.test(path)) {
    if (css) {
      for (const declaration of source.matchAll(SPACING_DECLARATION)) {
        // A fluid or computed length is judged by eye, at the widths it lands on.
        if (/clamp\(|calc\(/.test(declaration[1])) continue;
        for (const length of declaration[1].matchAll(LENGTH)) {
          const px = round(toPx(length[1], length[2]));
          if (!onLadder(px)) report(declaration.index, 'spacing', declaration[0], `use ${nearest(px)}`);
        }
      }
    } else {
      for (const utility of source.matchAll(SPACING_UTILITY)) {
        const px = round(utility[1] ? Number(utility[1]) * 4 : Math.abs(toPx(utility[2], utility[3])));
        if (!onLadder(px)) report(utility.index, 'spacing', `${utility[0]} (${px} px)`, `use ${nearest(px)}`);
      }
    }
  }

  if (!COLOR_SOURCES.has(path)) {
    for (const color of source.matchAll(COLOR)) {
      const before = source.slice(0, color.index);
      // A custom property in the site stylesheet is where a color token is declared.
      if (path === 'app/globals.css' && /--[\w-]+\s*:\s*[^;{}]*$/.test(before)) continue;
      // Fragment links and url(#id) name an element, not a color.
      if (/(?:url\(|href=["'{`]*|["'`][\w/.-]*\/)$/.test(before)) continue;
      report(color.index, 'color', color[0], 'use a color token');
    }
  }

  if (FROZEN.test(path)) return found;

  if (css) {
    for (const radius of source.matchAll(/(?<![\w-])border(?:-[a-z]+){0,2}-radius\s*:\s*([^;{}]+)/g)) {
      const parts = radius[1].replace('!important', '').trim().split(/\s+(?![^(]*\))/);
      if (parts.every((part) => /^(?:0(?:px)?|50%|inherit|var\(--(?:code-radius|radius-[\w-]+)\))$/.test(part))) continue;
      report(radius.index, 'radius', radius[0], 'use 0, or var(--code-radius) on a code block');
    }
  } else {
    for (const radius of source.matchAll(/(?<![\w-])rounded(?:-[trblse]{1,2})?-(?:\[([^\]]+)\]|full|[234]xl)(?![\w-])/g)) {
      if (radius[1] === 'var(--code-radius)') continue;
      // A dot is a chart mark: a circle whose class list fixes both sides.
      const classes = classList(source, radius.index);
      if (radius[0] === 'rounded-full' && /(?:^|\s)size-\S+|(?:^|\s)h-\S+[\s\S]*\sw-\S+/.test(classes)) continue;
      report(radius.index, 'radius', radius[0], 'corners are square; only a dot is round');
    }
  }

  for (const size of source.matchAll(css ? TYPE_DECLARATION : TYPE_UTILITY)) {
    const px = round(!css && size[3] ? NAMED_TYPE[size[3]] : toPx(size[1], size[2]));
    if (!typeSizesPx.includes(px)) report(size.index, 'type-size', `${size[0]} (${px} px)`, `use one of ${typeSizesPx.join(', ')} px`);
  }

  if (!css && !SUMMARY_OWNERS.has(path)) {
    for (const summary of source.matchAll(/<summary\b/g)) {
      report(summary.index, 'disclosure', '<summary>', 'use Fold from components/ui/fold.tsx');
    }
  }

  return found;
}
