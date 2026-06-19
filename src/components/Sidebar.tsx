import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Trash2, Clock } from 'lucide-react';
import { PRESETS } from '../lib/presets';
import type { SavedShader } from '../types';

interface SidebarProps {
  show: boolean;
  activePresetId: string | null;
  savedShaders: SavedShader[];
  onSelectPreset: (id: string) => void;
  onSelectSaved: (shader: SavedShader) => void;
  onDeleteSaved: (id: string) => void;
  onSaveCurrent: () => void;
  onClose: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  effect: 'text-pink-400',
  math: 'text-violet-400',
  procedural: 'text-emerald-400',
  raymarching: 'text-amber-400',
  noise: 'text-cyan-400',
};

function PresetCard({
  preset,
  active,
  onClick,
}: {
  preset: (typeof PRESETS)[0];
  active: boolean;
  onClick: () => void;
}) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className={`preset-card w-full text-left p-3 ${active ? 'active' : ''}`}
      aria-label={`Load ${preset.name} preset`}
    >
      {/* Color swatch */}
      <div
        className="h-20 rounded-lg mb-2 relative overflow-hidden"
        style={{
          background: `radial-gradient(ellipse at center, ${preset.accentColor}40 0%, ${preset.accentColor}08 70%, transparent 100%)`,
          border: `1px solid ${preset.accentColor}30`,
        }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center opacity-40"
          style={{ color: preset.accentColor, fontSize: '2rem', fontWeight: 'bold', fontFamily: 'monospace' }}
        >
          {'{}'}
        </div>
        {active && (
          <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-violet-400 shadow-lg shadow-violet-400/60" />
        )}
      </div>

      <div className="space-y-0.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-200">{preset.name}</span>
          <span className={`text-xs capitalize ${CATEGORY_COLORS[preset.category] ?? 'text-slate-400'}`}>
            {preset.category}
          </span>
        </div>
        <p className="text-xs text-slate-500 leading-snug line-clamp-2">{preset.description}</p>
      </div>
    </motion.button>
  );
}

export function Sidebar({
  show,
  activePresetId,
  savedShaders,
  onSelectPreset,
  onSelectSaved,
  onDeleteSaved,
  onSaveCurrent,
  onClose,
}: SidebarProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.aside
          initial={{ x: -300, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -300, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="absolute left-0 top-0 bottom-0 w-72 z-20 glass-panel border-r border-white/10
                     flex flex-col overflow-hidden shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/8 flex-shrink-0">
            <h2 className="text-sm font-semibold text-slate-200">Shader Gallery</h2>
            <button
              onClick={onClose}
              className="btn-ghost p-1"
              aria-label="Close gallery"
            >
              <X size={14} />
            </button>
          </div>

          {/* Preset grid */}
          <div className="flex-1 overflow-y-auto p-3">
            <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
              Built-in Presets
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {PRESETS.map(preset => (
                <PresetCard
                  key={preset.id}
                  preset={preset}
                  active={activePresetId === preset.id}
                  onClick={() => onSelectPreset(preset.id)}
                />
              ))}
            </div>

            {/* Saved shaders */}
            {savedShaders.length > 0 && (
              <div className="mt-6">
                <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
                  My Shaders
                </h3>
                <div className="space-y-2">
                  {savedShaders.map(shader => (
                    <motion.div
                      key={shader.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex items-center gap-2 p-2 rounded-lg border border-white/8
                                 hover:border-violet-500/40 hover:bg-white/3 transition-all group"
                    >
                      <button
                        onClick={() => onSelectSaved(shader)}
                        className="flex-1 text-left min-w-0"
                        aria-label={`Load ${shader.name}`}
                      >
                        <p className="text-xs font-medium text-slate-200 truncate">{shader.name}</p>
                        <div className="flex items-center gap-1 mt-0.5 text-slate-600">
                          <Clock size={9} />
                          <span className="text-xs">
                            {new Date(shader.updatedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </button>
                      <button
                        onClick={() => onDeleteSaved(shader.id)}
                        className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all"
                        aria-label={`Delete ${shader.name}`}
                      >
                        <Trash2 size={12} />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Save current */}
          <div className="flex-shrink-0 p-3 border-t border-white/8">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={onSaveCurrent}
              className="w-full btn-primary flex items-center justify-center gap-2 py-2.5"
            >
              <Save size={13} />
              Save Current Shader
            </motion.button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
