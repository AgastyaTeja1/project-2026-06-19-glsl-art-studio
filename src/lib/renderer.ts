import { parseGLSLErrors } from './shader-utils';
import type { ShaderCompileResult, ShaderError, CustomUniform } from '../types';

const VERTEX_SHADER_SRC = `
attribute vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const QUAD_VERTS = new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]);

export class ShaderRenderer {
  private gl: WebGLRenderingContext;
  private currentProgram: WebGLProgram | null = null;
  private pendingProgram: WebGLProgram | null = null;
  private quadBuffer: WebGLBuffer;
  private animFrameId: number | null = null;
  private startTime = performance.now();
  private pausedTime = 0;
  private lastPauseStart = 0;
  private mouse: [number, number] = [0.5, 0.5];
  private onFPS: (fps: number) => void = () => undefined;
  private frameCount = 0;
  private lastFPSTime = performance.now();

  constructor(private canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl', { antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL is not supported in this browser');
    this.gl = gl;

    const buf = gl.createBuffer();
    if (!buf) throw new Error('Failed to create WebGL buffer');
    this.quadBuffer = buf;
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, QUAD_VERTS, gl.STATIC_DRAW);

    canvas.addEventListener('mousemove', this.handleMouseMove);
  }

  private handleMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse = [
      (e.clientX - rect.left) / rect.width,
      1.0 - (e.clientY - rect.top) / rect.height,
    ];
  };

  setFPSCallback(cb: (fps: number) => void) {
    this.onFPS = cb;
  }

  private compileShader(type: number, src: string): WebGLShader | null {
    const { gl } = this;
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  compile(fragmentSrc: string, customUniforms: CustomUniform[] = []): ShaderCompileResult {
    const { gl } = this;

    const vert = this.compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    if (!vert) {
      return { success: false, errors: [{ line: 0, column: 0, message: 'Vertex shader failed', raw: '' }], program: null };
    }

    const frag = gl.createShader(gl.FRAGMENT_SHADER);
    if (!frag) return { success: false, errors: [], program: null };
    gl.shaderSource(frag, fragmentSrc);
    gl.compileShader(frag);

    if (!gl.getShaderParameter(frag, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(frag) ?? '';
      const errors = parseGLSLErrors(log);
      gl.deleteShader(frag);
      gl.deleteShader(vert);
      return { success: false, errors, program: null };
    }

    const program = gl.createProgram();
    if (!program) return { success: false, errors: [], program: null };
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    gl.deleteShader(vert);
    gl.deleteShader(frag);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program) ?? '';
      gl.deleteProgram(program);
      return {
        success: false,
        errors: [{ line: 0, column: 0, message: log, raw: log }],
        program: null,
      };
    }

    void customUniforms; // stored externally, applied at render time
    this.pendingProgram = program;
    return { success: true, errors: [], program };
  }

  private render = () => {
    const { gl, canvas } = this;

    if (this.pendingProgram) {
      if (this.currentProgram) gl.deleteProgram(this.currentProgram);
      this.currentProgram = this.pendingProgram;
      this.pendingProgram = null;
    }

    if (!this.currentProgram) {
      this.animFrameId = requestAnimationFrame(this.render);
      return;
    }

    // Resize if needed
    if (canvas.width !== canvas.clientWidth || canvas.height !== canvas.clientHeight) {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }

    gl.useProgram(this.currentProgram);

    const posLoc = gl.getAttribLocation(this.currentProgram, 'a_position');
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quadBuffer);
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const elapsed = (performance.now() - this.startTime - this.pausedTime) / 1000;
    const timeLoc = gl.getUniformLocation(this.currentProgram, 'u_time');
    const resLoc = gl.getUniformLocation(this.currentProgram, 'u_resolution');
    const mouseLoc = gl.getUniformLocation(this.currentProgram, 'u_mouse');

    if (timeLoc) gl.uniform1f(timeLoc, elapsed);
    if (resLoc) gl.uniform2f(resLoc, canvas.width, canvas.height);
    if (mouseLoc) gl.uniform2f(mouseLoc, this.mouse[0], this.mouse[1]);

    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // FPS counter
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFPSTime >= 1000) {
      this.onFPS(this.frameCount);
      this.frameCount = 0;
      this.lastFPSTime = now;
    }

    this.animFrameId = requestAnimationFrame(this.render);
  };

  start() {
    if (this.animFrameId !== null) return;
    this.animFrameId = requestAnimationFrame(this.render);
  }

  pause() {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
      this.lastPauseStart = performance.now();
    }
  }

  resume() {
    if (this.lastPauseStart > 0) {
      this.pausedTime += performance.now() - this.lastPauseStart;
      this.lastPauseStart = 0;
    }
    this.start();
  }

  screenshot(): string {
    // Force a render frame so pixels are present
    if (!this.currentProgram) return '';
    this.render();
    return this.canvas.toDataURL('image/png');
  }

  applyCustomUniforms(uniforms: CustomUniform[]) {
    if (!this.currentProgram) return;
    const { gl } = this;
    gl.useProgram(this.currentProgram);
    for (const u of uniforms) {
      const loc = gl.getUniformLocation(this.currentProgram, u.name);
      if (loc) gl.uniform1f(loc, u.value);
    }
  }

  getErrors(): ShaderError[] {
    return [];
  }

  destroy() {
    this.pause();
    if (this.currentProgram) this.gl.deleteProgram(this.currentProgram);
    if (this.pendingProgram) this.gl.deleteProgram(this.pendingProgram);
    this.gl.deleteBuffer(this.quadBuffer);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
  }
}
