import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { beatSpans, posterTime } from '@/components/motion/timeline';
import { TACTILE_SLIP_METHOD_NOTE, TACTILE_SLIP_SCENE, tactileSlipFrame } from '@/components/motion/scenes/tactile-slip';
import { PROSE_LINT_EXCEPTIONS } from '@/data/prose-lint-exceptions';
import { findStructuralTells, structuralTellReport, STRUCTURAL_TELL_LIMIT } from '@/lib/prose-lint';

const root = process.cwd();
const articles = ['frontier', 'adjacent'].flatMap((domain) =>
  readdirSync(join(root, 'content', domain))
    .filter((name) => name.endsWith('.mdx'))
    .sort()
    .map((name) => `${domain}/${name}`));

describe('frontier and adjacent scene truth', () => {
  it('shows a toy slip and a distinct tactile correction, without a performance claim', () => {
    const spans = beatSpans(TACTILE_SLIP_SCENE.beats);
    expect(tactileSlipFrame(spans[0].end).slip).toBe(0);
    expect(tactileSlipFrame(spans[1].end).slip).toBeGreaterThan(0);
    expect(tactileSlipFrame(spans[2].end).correction).toBeGreaterThan(0);
    expect(spans[1].linear).toBe(true);
    expect(TACTILE_SLIP_METHOD_NOTE).toMatch(/schematic/i);
    expect(TACTILE_SLIP_METHOD_NOTE).toMatch(/3 mm travel is chosen for the drawing/);
    expect(TACTILE_SLIP_METHOD_NOTE).toMatch(/single recovery illustrates the control rule/);
    expect(TACTILE_SLIP_SCENE.beats.map((beat) => beat.caption).join(' ')).not.toMatch(/\d+\s*%|rate/i);
    // The poster still is the caught slip: lower than the start, sensors lit.
    const end = tactileSlipFrame(spans[3].end);
    expect(end.slip).toBe(1);
    expect(end.correction).toBe(1);
  });

  it('ends the tactile scene on a still recap with a standalone caption per beat', () => {
    expect(TACTILE_SLIP_SCENE.beats).toHaveLength(4);
    for (const beat of TACTILE_SLIP_SCENE.beats) expect(beat.caption).toMatch(/[.!?]$/);
    expect(posterTime(beatSpans(TACTILE_SLIP_SCENE.beats))).toBeGreaterThan(0);
  });
});

describe('frontier and adjacent prose continuity', () => {

  it('keeps every article at or below two structural tells per thousand words', () => {
    for (const file of articles) {
      const body = readFileSync(join(root, 'content', file), 'utf8');
      const report = structuralTellReport(body, PROSE_LINT_EXCEPTIONS);
      expect(report.measured, file).toBe(true);
      expect(report.tells, file).toBe(findStructuralTells(body, PROSE_LINT_EXCEPTIONS).length);
      expect(report.density, file).toBeLessThanOrEqual(STRUCTURAL_TELL_LIMIT);
    }
  });
});
