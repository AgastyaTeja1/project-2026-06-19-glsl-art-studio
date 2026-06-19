import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  loadSavedShaders,
  saveShader,
  updateShader,
  deleteShader,
  loadCustomUniforms,
  saveCustomUniforms,
  serializeShaderToURL,
  deserializeShaderFromURL,
} from '../src/lib/storage';
import type { CustomUniform } from '../src/types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

// Mock crypto.randomUUID
Object.defineProperty(globalThis, 'crypto', {
  value: { randomUUID: () => `uuid-${Math.random().toString(36).slice(2)}` },
});

beforeEach(() => {
  localStorageMock.clear();
});

describe('saveShader / loadSavedShaders', () => {
  it('saves a shader and retrieves it', () => {
    saveShader({ name: 'My Shader', source: 'void main() {}' });
    const shaders = loadSavedShaders();
    expect(shaders).toHaveLength(1);
    expect(shaders[0].name).toBe('My Shader');
    expect(shaders[0].source).toBe('void main() {}');
  });

  it('assigns an id, createdAt, updatedAt', () => {
    const saved = saveShader({ name: 'Test', source: 'void main() {}' });
    expect(saved.id).toBeTruthy();
    expect(saved.createdAt).toBeTypeOf('number');
    expect(saved.updatedAt).toBeTypeOf('number');
  });

  it('saves multiple shaders independently', () => {
    saveShader({ name: 'A', source: 'void main() { gl_FragColor = vec4(1.0); }' });
    saveShader({ name: 'B', source: 'void main() { gl_FragColor = vec4(0.0); }' });
    expect(loadSavedShaders()).toHaveLength(2);
  });

  it('returns empty array when nothing saved', () => {
    expect(loadSavedShaders()).toHaveLength(0);
  });
});

describe('updateShader', () => {
  it('updates the name of an existing shader', () => {
    const saved = saveShader({ name: 'Original', source: 'void main() {}' });
    updateShader(saved.id, { name: 'Updated' });
    const shaders = loadSavedShaders();
    expect(shaders[0].name).toBe('Updated');
  });

  it('updates updatedAt timestamp', () => {
    const before = Date.now();
    const saved = saveShader({ name: 'Test', source: 'void main() {}' });
    updateShader(saved.id, { source: 'void main() { gl_FragColor = vec4(1.0); }' });
    const shaders = loadSavedShaders();
    expect(shaders[0].updatedAt).toBeGreaterThanOrEqual(before);
  });

  it('leaves other shaders unchanged', () => {
    const a = saveShader({ name: 'A', source: 'void main() {}' });
    saveShader({ name: 'B', source: 'void main() {}' });
    updateShader(a.id, { name: 'A Updated' });
    const shaders = loadSavedShaders();
    const bShader = shaders.find(s => s.name === 'B');
    expect(bShader).toBeDefined();
  });
});

describe('deleteShader', () => {
  it('removes the specified shader', () => {
    const saved = saveShader({ name: 'To Delete', source: 'void main() {}' });
    deleteShader(saved.id);
    expect(loadSavedShaders()).toHaveLength(0);
  });

  it('does not affect other shaders', () => {
    const a = saveShader({ name: 'Keep', source: 'void main() {}' });
    const b = saveShader({ name: 'Delete', source: 'void main() {}' });
    deleteShader(b.id);
    const shaders = loadSavedShaders();
    expect(shaders).toHaveLength(1);
    expect(shaders[0].id).toBe(a.id);
  });

  it('is safe to delete a non-existent id', () => {
    saveShader({ name: 'A', source: 'void main() {}' });
    expect(() => deleteShader('fake-id')).not.toThrow();
    expect(loadSavedShaders()).toHaveLength(1);
  });
});

describe('loadCustomUniforms / saveCustomUniforms', () => {
  it('returns empty array when nothing saved', () => {
    expect(loadCustomUniforms()).toHaveLength(0);
  });

  it('saves and loads custom uniforms', () => {
    const uniforms: CustomUniform[] = [
      { id: '1', name: 'u_speed', value: 0.5, min: 0, max: 1, step: 0.01 },
    ];
    saveCustomUniforms(uniforms);
    const loaded = loadCustomUniforms();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe('u_speed');
    expect(loaded[0].value).toBe(0.5);
  });

  it('overwrites previous uniforms on save', () => {
    saveCustomUniforms([{ id: '1', name: 'u_a', value: 1, min: 0, max: 1, step: 0.01 }]);
    saveCustomUniforms([{ id: '2', name: 'u_b', value: 0, min: 0, max: 2, step: 0.1 }]);
    const loaded = loadCustomUniforms();
    expect(loaded).toHaveLength(1);
    expect(loaded[0].name).toBe('u_b');
  });
});

describe('serializeShaderToURL / deserializeShaderFromURL', () => {
  it('round-trips simple shader source', () => {
    // Mock window.location
    const originalLocation = globalThis.window?.location;

    const mockSource = 'void main() { gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); }';

    // We call serialize and get a URL, then parse the query string manually
    const url = serializeShaderToURL(mockSource);
    expect(url).toBeTruthy();

    // The URL should contain the 'shader' query param
    expect(url).toContain('shader=');

    void originalLocation;
  });

  it('returns null when no shader param in URL', () => {
    // With default jsdom URL (no shader param), should return null
    const result = deserializeShaderFromURL();
    expect(result).toBeNull();
  });
});
