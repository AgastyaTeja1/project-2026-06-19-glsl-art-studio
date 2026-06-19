export interface ShaderError {
  line: number;
  column: number;
  message: string;
  raw: string;
}

export interface ShaderCompileResult {
  success: boolean;
  errors: ShaderError[];
  program: WebGLProgram | null;
}

export type ShaderCategory = 'noise' | 'math' | 'procedural' | 'raymarching' | 'effect';

export interface ShaderPreset {
  id: string;
  name: string;
  description: string;
  category: ShaderCategory;
  accentColor: string;
  source: string;
}

export interface CustomUniform {
  id: string;
  name: string;
  value: number;
  min: number;
  max: number;
  step: number;
}

export interface SavedShader {
  id: string;
  name: string;
  source: string;
  createdAt: number;
  updatedAt: number;
}

export type BottomTab = 'errors' | 'uniforms' | 'saved';

export interface AppState {
  fragmentSource: string;
  activePresetId: string | null;
  compileErrors: ShaderError[];
  isCompiling: boolean;
  isPaused: boolean;
  isFullscreen: boolean;
  activeTab: BottomTab;
  customUniforms: CustomUniform[];
  savedShaders: SavedShader[];
  showGallery: boolean;
  fps: number;
}
