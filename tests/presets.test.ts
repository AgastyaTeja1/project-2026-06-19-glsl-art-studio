import { describe, it, expect } from 'vitest';
import { PRESETS, getPresetById, DEFAULT_SOURCE } from '../src/lib/presets';

describe('PRESETS', () => {
  it('has at least 10 presets', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(10);
  });

  it('each preset has required fields', () => {
    for (const preset of PRESETS) {
      expect(preset.id, `${preset.id} missing id`).toBeTruthy();
      expect(preset.name, `${preset.id} missing name`).toBeTruthy();
      expect(preset.description, `${preset.id} missing description`).toBeTruthy();
      expect(preset.source, `${preset.id} missing source`).toBeTruthy();
      expect(preset.accentColor, `${preset.id} missing accentColor`).toBeTruthy();
    }
  });

  it('all preset IDs are unique', () => {
    const ids = PRESETS.map(p => p.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });

  it('each preset source has a main() function', () => {
    for (const preset of PRESETS) {
      expect(
        preset.source,
        `${preset.id} shader is missing void main()`
      ).toMatch(/void\s+main\s*\(/);
    }
  });

  it('each preset source references gl_FragColor', () => {
    for (const preset of PRESETS) {
      expect(
        preset.source,
        `${preset.id} shader does not set gl_FragColor`
      ).toContain('gl_FragColor');
    }
  });

  it('each preset source declares precision', () => {
    for (const preset of PRESETS) {
      expect(
        preset.source,
        `${preset.id} shader missing precision declaration`
      ).toMatch(/precision\s+\w+\s+float/);
    }
  });

  it('each preset declares u_time uniform', () => {
    for (const preset of PRESETS) {
      expect(
        preset.source,
        `${preset.id} missing u_time uniform`
      ).toContain('u_time');
    }
  });

  it('each preset declares u_resolution uniform', () => {
    for (const preset of PRESETS) {
      expect(
        preset.source,
        `${preset.id} missing u_resolution`
      ).toContain('u_resolution');
    }
  });

  it('categories are valid values', () => {
    const validCategories = new Set(['noise', 'math', 'procedural', 'raymarching', 'effect']);
    for (const preset of PRESETS) {
      expect(
        validCategories.has(preset.category),
        `${preset.id} has invalid category: ${preset.category}`
      ).toBe(true);
    }
  });
});

describe('getPresetById', () => {
  it('returns the correct preset', () => {
    const first = PRESETS[0];
    const found = getPresetById(first.id);
    expect(found).toBeDefined();
    expect(found?.name).toBe(first.name);
  });

  it('returns undefined for unknown id', () => {
    expect(getPresetById('does-not-exist')).toBeUndefined();
  });
});

describe('DEFAULT_SOURCE', () => {
  it('is a non-empty string', () => {
    expect(DEFAULT_SOURCE).toBeTruthy();
    expect(typeof DEFAULT_SOURCE).toBe('string');
  });

  it('contains a main function', () => {
    expect(DEFAULT_SOURCE).toMatch(/void\s+main\s*\(/);
  });
});
