import type { ShaderError } from '../types';

/**
 * Parses the WebGL shader info log into structured error objects.
 * WebGL error format: "ERROR: 0:LINE: message"
 */
export function parseGLSLErrors(infoLog: string): ShaderError[] {
  if (!infoLog || infoLog.trim() === '') return [];

  const errors: ShaderError[] = [];
  const lines = infoLog.split('\n');

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (!trimmed) continue;

    // Standard WebGL error format: "ERROR: 0:10: 'x' : undeclared identifier"
    const match = trimmed.match(/^ERROR:\s*\d+:(\d+):\s*(.+)$/i);
    if (match) {
      errors.push({
        line: parseInt(match[1], 10),
        column: 0,
        message: match[2].trim(),
        raw: trimmed,
      });
      continue;
    }

    // WARNING format: "WARNING: 0:10: message"
    const warnMatch = trimmed.match(/^WARNING:\s*\d+:(\d+):\s*(.+)$/i);
    if (warnMatch) {
      errors.push({
        line: parseInt(warnMatch[1], 10),
        column: 0,
        message: `Warning: ${warnMatch[2].trim()}`,
        raw: trimmed,
      });
      continue;
    }

    // Fallback: include as line 0 error
    if (trimmed.toLowerCase().includes('error')) {
      errors.push({ line: 0, column: 0, message: trimmed, raw: trimmed });
    }
  }

  return errors;
}

/**
 * Extracts uniform declarations from GLSL source code.
 */
export function extractUniforms(source: string): string[] {
  const uniformRegex = /uniform\s+\w+\s+(\w+)\s*;/g;
  const uniforms: string[] = [];
  let match: RegExpExecArray | null;

  while ((match = uniformRegex.exec(source)) !== null) {
    uniforms.push(match[1]);
  }

  return uniforms;
}

/**
 * Injects the standard uniform declarations at the top of a shader if not present.
 */
export function injectStandardUniforms(source: string): string {
  const hasResolution = source.includes('u_resolution');
  const hasTime = source.includes('u_time');
  const hasMouse = source.includes('u_mouse');

  if (hasResolution && hasTime && hasMouse) return source;

  const header = [
    'precision mediump float;',
    !hasTime ? 'uniform float u_time;' : '',
    !hasResolution ? 'uniform vec2 u_resolution;' : '',
    !hasMouse ? 'uniform vec2 u_mouse;' : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `${header}\n${source}`;
}

/**
 * Counts the number of lines in a shader source.
 */
export function countShaderLines(source: string): number {
  return source.split('\n').length;
}

/**
 * Validates that a shader has a main() function.
 */
export function hasMainFunction(source: string): boolean {
  return /void\s+main\s*\(/.test(source);
}

/**
 * Strips comments from GLSL source (for analysis only, not for compilation).
 */
export function stripComments(source: string): string {
  return source
    .replace(/\/\/[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');
}
