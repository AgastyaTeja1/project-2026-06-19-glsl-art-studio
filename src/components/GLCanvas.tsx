import { useEffect, useRef, useCallback } from 'react';
import { ShaderRenderer } from '../lib/renderer';
import type { CustomUniform } from '../types';

interface GLCanvasProps {
  fragmentSource: string;
  isPaused: boolean;
  customUniforms: CustomUniform[];
  onCompileResult: (errors: { line: number; column: number; message: string; raw: string }[]) => void;
  onFPS: (fps: number) => void;
  rendererRef: React.MutableRefObject<ShaderRenderer | null>;
}

export function GLCanvas({
  fragmentSource,
  isPaused,
  customUniforms,
  onCompileResult,
  onFPS,
  rendererRef,
}: GLCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const compileTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize renderer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: ShaderRenderer;
    try {
      renderer = new ShaderRenderer(canvas);
      rendererRef.current = renderer;
      renderer.setFPSCallback(onFPS);
      renderer.start();
    } catch (err) {
      console.error('WebGL init error:', err);
      return;
    }

    return () => {
      renderer.destroy();
      rendererRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compile shader on source change (debounced 400ms)
  const compile = useCallback(
    (src: string) => {
      const renderer = rendererRef.current;
      if (!renderer) return;
      const result = renderer.compile(src);
      onCompileResult(result.errors);
    },
    [rendererRef, onCompileResult]
  );

  useEffect(() => {
    if (compileTimeoutRef.current) clearTimeout(compileTimeoutRef.current);
    compileTimeoutRef.current = setTimeout(() => compile(fragmentSource), 400);
    return () => {
      if (compileTimeoutRef.current) clearTimeout(compileTimeoutRef.current);
    };
  }, [fragmentSource, compile]);

  // Pause / resume
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    if (isPaused) renderer.pause();
    else renderer.resume();
  }, [isPaused, rendererRef]);

  // Apply custom uniforms
  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    renderer.applyCustomUniforms(customUniforms);
  }, [customUniforms, rendererRef]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      aria-label="GLSL shader output"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}
