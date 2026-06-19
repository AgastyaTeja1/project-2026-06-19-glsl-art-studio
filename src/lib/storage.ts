import type { SavedShader, CustomUniform } from '../types';

const SAVED_SHADERS_KEY = 'glsl-studio:saved-shaders';
const CUSTOM_UNIFORMS_KEY = 'glsl-studio:custom-uniforms';

function safeGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage might be full or unavailable; silently fail
  }
}

export function loadSavedShaders(): SavedShader[] {
  return safeGet<SavedShader[]>(SAVED_SHADERS_KEY, []);
}

export function saveShader(shader: Omit<SavedShader, 'id' | 'createdAt' | 'updatedAt'>): SavedShader {
  const saved = loadSavedShaders();
  const newShader: SavedShader = {
    ...shader,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  safeSet(SAVED_SHADERS_KEY, [...saved, newShader]);
  return newShader;
}

export function updateShader(id: string, updates: Partial<Pick<SavedShader, 'name' | 'source'>>): void {
  const saved = loadSavedShaders();
  const updated = saved.map(s =>
    s.id === id ? { ...s, ...updates, updatedAt: Date.now() } : s
  );
  safeSet(SAVED_SHADERS_KEY, updated);
}

export function deleteShader(id: string): void {
  const saved = loadSavedShaders();
  safeSet(SAVED_SHADERS_KEY, saved.filter(s => s.id !== id));
}

export function loadCustomUniforms(): CustomUniform[] {
  return safeGet<CustomUniform[]>(CUSTOM_UNIFORMS_KEY, []);
}

export function saveCustomUniforms(uniforms: CustomUniform[]): void {
  safeSet(CUSTOM_UNIFORMS_KEY, uniforms);
}

export function serializeShaderToURL(source: string): string {
  try {
    const compressed = btoa(encodeURIComponent(source));
    const url = new URL(window.location.href);
    url.searchParams.set('shader', compressed);
    return url.toString();
  } catch {
    return window.location.href;
  }
}

export function deserializeShaderFromURL(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const compressed = params.get('shader');
    if (!compressed) return null;
    return decodeURIComponent(atob(compressed));
  } catch {
    return null;
  }
}
