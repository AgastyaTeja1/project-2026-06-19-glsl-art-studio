import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sliders, AlertCircle } from 'lucide-react';
import { Header } from './components/Header';
import { Editor } from './components/Editor';
import { GLCanvas } from './components/GLCanvas';
import { Sidebar } from './components/Sidebar';
import { ErrorConsole } from './components/ErrorConsole';
import { UniformPanel } from './components/UniformPanel';
import { PRESETS, DEFAULT_SOURCE, getPresetById } from './lib/presets';
import {
  loadSavedShaders,
  saveShader,
  deleteShader,
  loadCustomUniforms,
  saveCustomUniforms,
  serializeShaderToURL,
  deserializeShaderFromURL,
} from './lib/storage';
import type { ShaderError, CustomUniform, SavedShader, BottomTab } from './types';
import type { ShaderRenderer } from './lib/renderer';

const BOTTOM_BAR_HEIGHT = 160;

export default function App() {
  const urlShader = deserializeShaderFromURL();

  const [fragmentSource, setFragmentSource] = useState<string>(urlShader ?? DEFAULT_SOURCE);
  const [activePresetId, setActivePresetId] = useState<string | null>(urlShader ? null : PRESETS[0].id);
  const [compileErrors, setCompileErrors] = useState<ShaderError[]>([]);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [activeTab, setActiveTab] = useState<BottomTab>('errors');
  const [customUniforms, setCustomUniforms] = useState<CustomUniform[]>(loadCustomUniforms);
  const [savedShaders, setSavedShaders] = useState<SavedShader[]>(loadSavedShaders);
  const [fps, setFps] = useState(0);
  const [copied, setCopied] = useState(false);

  const rendererRef = useRef<ShaderRenderer | null>(null);
  const compileDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSourceChange = useCallback((src: string) => {
    setFragmentSource(src);
    setActivePresetId(null);
    setIsCompiling(true);
    if (compileDebounceRef.current) clearTimeout(compileDebounceRef.current);
    compileDebounceRef.current = setTimeout(() => setIsCompiling(false), 600);
  }, []);

  const handleCompileResult = useCallback((errors: ShaderError[]) => {
    setCompileErrors(errors);
    setIsCompiling(false);
    if (errors.length > 0) setActiveTab('errors');
  }, []);

  const handleSelectPreset = useCallback((id: string) => {
    const preset = getPresetById(id);
    if (!preset) return;
    setFragmentSource(preset.source);
    setActivePresetId(id);
    setCompileErrors([]);
    setIsCompiling(true);
  }, []);

  const handleSelectSaved = useCallback((shader: SavedShader) => {
    setFragmentSource(shader.source);
    setActivePresetId(null);
    setCompileErrors([]);
    setIsCompiling(true);
  }, []);

  const handleSaveCurrent = useCallback(() => {
    const name = prompt('Name for this shader:', `My Shader ${savedShaders.length + 1}`);
    if (!name) return;
    const saved = saveShader({ name, source: fragmentSource });
    setSavedShaders(prev => [...prev, saved]);
  }, [fragmentSource, savedShaders.length]);

  const handleDeleteSaved = useCallback((id: string) => {
    deleteShader(id);
    setSavedShaders(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleScreenshot = useCallback(() => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    const dataURL = renderer.screenshot();
    if (!dataURL) return;
    const a = document.createElement('a');
    a.href = dataURL;
    a.download = `glsl-art-studio-${Date.now()}.png`;
    a.click();
  }, []);

  const handleShare = useCallback(async () => {
    const url = serializeShaderToURL(fragmentSource);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: prompt
      prompt('Copy this URL:', url);
    }
  }, [fragmentSource]);

  const handleUniformsChange = useCallback((uniforms: CustomUniform[]) => {
    setCustomUniforms(uniforms);
    saveCustomUniforms(uniforms);
  }, []);

  // Keyboard shortcut: Space = pause/resume
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.target as HTMLElement).tagName !== 'INPUT' && (e.target as HTMLElement).tagName !== 'TEXTAREA') {
        e.preventDefault();
        setIsPaused(p => !p);
      }
      if (e.key === 'Escape') setShowGallery(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const hasErrors = compileErrors.length > 0;

  return (
    <div className="flex flex-col h-full bg-studio-bg text-slate-200 select-none">
      <Header
        isPaused={isPaused}
        fps={fps}
        hasErrors={hasErrors}
        isCompiling={isCompiling}
        onTogglePause={() => setIsPaused(p => !p)}
        onScreenshot={handleScreenshot}
        onToggleGallery={() => setShowGallery(v => !v)}
        onShare={handleShare}
        showGallery={showGallery}
      />

      {/* Share toast */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-14 right-4 z-50 px-4 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40
                       text-xs text-emerald-300 shadow-lg"
          >
            ✓ Share URL copied to clipboard
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar overlay */}
        <Sidebar
          show={showGallery}
          activePresetId={activePresetId}
          savedShaders={savedShaders}
          onSelectPreset={id => { handleSelectPreset(id); setShowGallery(false); }}
          onSelectSaved={s => { handleSelectSaved(s); setShowGallery(false); }}
          onDeleteSaved={handleDeleteSaved}
          onSaveCurrent={handleSaveCurrent}
          onClose={() => setShowGallery(false)}
        />

        {/* Editor pane */}
        <div
          className="flex flex-col border-r border-white/8"
          style={{ width: '42%', minWidth: 280 }}
        >
          {/* Editor label */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-white/6 bg-studio-surface/50 flex-shrink-0">
            <span className="text-xs text-slate-500 font-mono">fragment.glsl</span>
            {hasErrors && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 text-red-400 text-xs"
              >
                <AlertCircle size={11} />
                {compileErrors.length} {compileErrors.length === 1 ? 'error' : 'errors'}
              </motion.div>
            )}
          </div>

          {/* Code editor */}
          <div className="flex-1 overflow-hidden" style={{ height: `calc(100% - ${BOTTOM_BAR_HEIGHT}px - 33px)` }}>
            <Editor
              value={fragmentSource}
              onChange={handleSourceChange}
              errors={compileErrors}
            />
          </div>

          {/* Bottom panel */}
          <div
            className="border-t border-white/8 flex flex-col bg-studio-surface/30"
            style={{ height: BOTTOM_BAR_HEIGHT }}
          >
            {/* Tabs */}
            <div className="flex items-center border-b border-white/6 flex-shrink-0">
              {(['errors', 'uniforms'] as BottomTab[]).map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-xs font-medium transition-colors capitalize flex items-center gap-1.5
                    ${activeTab === tab
                      ? 'text-violet-300 border-b-2 border-violet-500 -mb-px'
                      : 'text-slate-500 hover:text-slate-300'
                    }`}
                >
                  {tab === 'errors' && (
                    <span className={`w-1.5 h-1.5 rounded-full ${hasErrors ? 'bg-red-400' : 'bg-emerald-400/60'}`} />
                  )}
                  {tab === 'uniforms' && <Sliders size={10} />}
                  {tab}
                  {tab === 'errors' && hasErrors && (
                    <span className="ml-0.5 px-1 py-0.5 rounded text-red-400 bg-red-500/15 text-xs leading-none">
                      {compileErrors.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto">
              {activeTab === 'errors' && (
                <ErrorConsole errors={compileErrors} isCompiling={isCompiling} />
              )}
              {activeTab === 'uniforms' && (
                <UniformPanel uniforms={customUniforms} onChange={handleUniformsChange} />
              )}
            </div>
          </div>
        </div>

        {/* Canvas pane */}
        <div className="flex-1 relative bg-black">
          <GLCanvas
            fragmentSource={fragmentSource}
            isPaused={isPaused}
            customUniforms={customUniforms}
            onCompileResult={handleCompileResult}
            onFPS={setFps}
            rendererRef={rendererRef}
          />

          {/* Pause overlay */}
          <AnimatePresence>
            {isPaused && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <div className="px-4 py-2 rounded-full bg-black/60 backdrop-blur-sm border border-white/10 text-xs text-slate-400">
                  ⏸ Paused — Press Space to resume
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Preset name badge */}
          {activePresetId && (
            <div className="absolute bottom-4 left-4 pointer-events-none">
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="px-3 py-1.5 rounded-full bg-black/50 backdrop-blur-sm border border-white/10 text-xs text-slate-300 font-mono"
              >
                {getPresetById(activePresetId)?.name}
              </motion.div>
            </div>
          )}

          {/* Controls hint */}
          <div className="absolute bottom-4 right-4 pointer-events-none">
            <p className="text-xs text-slate-600">
              Mouse: u_mouse · Space: pause
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
