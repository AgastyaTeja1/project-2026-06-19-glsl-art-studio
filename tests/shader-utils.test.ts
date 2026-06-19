import { describe, it, expect } from 'vitest';
import {
  parseGLSLErrors,
  extractUniforms,
  injectStandardUniforms,
  countShaderLines,
  hasMainFunction,
  stripComments,
} from '../src/lib/shader-utils';

describe('parseGLSLErrors', () => {
  it('parses a standard WebGL error', () => {
    const log = "ERROR: 0:10: 'foo' : undeclared identifier";
    const errors = parseGLSLErrors(log);
    expect(errors).toHaveLength(1);
    expect(errors[0].line).toBe(10);
    expect(errors[0].message).toBe("'foo' : undeclared identifier");
  });

  it('parses multiple errors on separate lines', () => {
    const log = [
      "ERROR: 0:5: 'bar' : undeclared identifier",
      "ERROR: 0:12: 'baz' : syntax error",
    ].join('\n');
    const errors = parseGLSLErrors(log);
    expect(errors).toHaveLength(2);
    expect(errors[0].line).toBe(5);
    expect(errors[1].line).toBe(12);
  });

  it('returns empty array for empty log', () => {
    expect(parseGLSLErrors('')).toHaveLength(0);
  });

  it('returns empty array for whitespace-only log', () => {
    expect(parseGLSLErrors('   \n\t  ')).toHaveLength(0);
  });

  it('handles warning format', () => {
    const log = 'WARNING: 0:3: implicit cast from float to int';
    const errors = parseGLSLErrors(log);
    expect(errors).toHaveLength(1);
    expect(errors[0].line).toBe(3);
    expect(errors[0].message).toContain('Warning');
  });

  it('captures raw error text', () => {
    const log = "ERROR: 0:7: 'x' : undeclared identifier";
    const errors = parseGLSLErrors(log);
    expect(errors[0].raw).toBe("ERROR: 0:7: 'x' : undeclared identifier");
  });

  it('handles error with column 0 fallback', () => {
    const log = "ERROR: 0:1: missing semicolon";
    const errors = parseGLSLErrors(log);
    expect(errors[0].column).toBe(0);
  });
});

describe('extractUniforms', () => {
  it('extracts uniform names', () => {
    const src = `
      uniform float u_time;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
    `;
    const uniforms = extractUniforms(src);
    expect(uniforms).toContain('u_time');
    expect(uniforms).toContain('u_resolution');
    expect(uniforms).toContain('u_mouse');
  });

  it('returns empty array when no uniforms', () => {
    const src = `void main() { gl_FragColor = vec4(1.0); }`;
    expect(extractUniforms(src)).toHaveLength(0);
  });

  it('extracts custom uniform names', () => {
    const src = `uniform float u_speed; uniform float u_intensity;`;
    const uniforms = extractUniforms(src);
    expect(uniforms).toContain('u_speed');
    expect(uniforms).toContain('u_intensity');
  });
});

describe('injectStandardUniforms', () => {
  it('does not inject if all uniforms already present', () => {
    const src = `precision mediump float;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;
void main() {}`;
    const result = injectStandardUniforms(src);
    // Should not duplicate declarations
    const timeCount = (result.match(/uniform float u_time/g) ?? []).length;
    expect(timeCount).toBe(1);
  });

  it('injects missing uniforms', () => {
    const src = `void main() { gl_FragColor = vec4(1.0); }`;
    const result = injectStandardUniforms(src);
    expect(result).toContain('uniform float u_time');
    expect(result).toContain('uniform vec2 u_resolution');
    expect(result).toContain('uniform vec2 u_mouse');
  });
});

describe('countShaderLines', () => {
  it('counts lines correctly', () => {
    const src = 'line1\nline2\nline3';
    expect(countShaderLines(src)).toBe(3);
  });

  it('counts single line', () => {
    expect(countShaderLines('void main() {}')).toBe(1);
  });
});

describe('hasMainFunction', () => {
  it('returns true when main exists', () => {
    expect(hasMainFunction('void main() { gl_FragColor = vec4(1.0); }')).toBe(true);
  });

  it('returns false when main is missing', () => {
    expect(hasMainFunction('float hash(float x) { return fract(x); }')).toBe(false);
  });

  it('handles main with spaces', () => {
    expect(hasMainFunction('void  main  () {}')).toBe(true);
  });
});

describe('stripComments', () => {
  it('removes single-line comments', () => {
    const src = 'float x = 1.0; // this is a comment\nfloat y = 2.0;';
    const result = stripComments(src);
    expect(result).not.toContain('this is a comment');
    expect(result).toContain('float x = 1.0;');
    expect(result).toContain('float y = 2.0;');
  });

  it('removes block comments', () => {
    const src = 'float x = 1.0; /* block comment */ float y = 2.0;';
    const result = stripComments(src);
    expect(result).not.toContain('block comment');
    expect(result).toContain('float x = 1.0;');
    expect(result).toContain('float y = 2.0;');
  });

  it('handles empty input', () => {
    expect(stripComments('')).toBe('');
  });
});
