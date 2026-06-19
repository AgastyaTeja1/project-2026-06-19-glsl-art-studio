import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Sliders } from 'lucide-react';
import type { CustomUniform } from '../types';

interface UniformPanelProps {
  uniforms: CustomUniform[];
  onChange: (uniforms: CustomUniform[]) => void;
}

export function UniformPanel({ uniforms, onChange }: UniformPanelProps) {
  const [newName, setNewName] = useState('');
  const [addError, setAddError] = useState('');

  const addUniform = () => {
    const name = newName.trim();
    if (!name) return;
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(name)) {
      setAddError('Invalid name: use letters, digits, underscores only');
      return;
    }
    if (uniforms.some(u => u.name === name)) {
      setAddError('Name already in use');
      return;
    }
    setAddError('');
    setNewName('');
    onChange([
      ...uniforms,
      { id: crypto.randomUUID(), name, value: 0.5, min: 0, max: 1, step: 0.01 },
    ]);
  };

  const updateUniform = (id: string, field: keyof CustomUniform, raw: string | number) => {
    onChange(
      uniforms.map(u => {
        if (u.id !== id) return u;
        const val = typeof raw === 'string' ? parseFloat(raw) : raw;
        return { ...u, [field]: isNaN(val) ? u[field] : val };
      })
    );
  };

  const removeUniform = (id: string) => {
    onChange(uniforms.filter(u => u.id !== id));
  };

  if (uniforms.length === 0) {
    return (
      <div className="p-4 space-y-3">
        <p className="text-xs text-slate-500 leading-relaxed">
          Add custom <code className="font-mono text-violet-400">uniform float</code> variables to your shader.
          They appear as interactive sliders.
        </p>
        <div className="flex gap-2">
          <input
            type="text"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addUniform()}
            placeholder="u_myParam"
            className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono
                       focus:outline-none focus:border-violet-500/60 text-slate-200 placeholder:text-slate-600"
          />
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={addUniform}
            className="btn-primary flex items-center gap-1 py-1.5 text-xs"
          >
            <Plus size={12} />
            Add
          </motion.button>
        </div>
        {addError && <p className="text-xs text-red-400">{addError}</p>}
        <div className="mt-3 p-3 rounded-lg bg-white/3 border border-white/6">
          <p className="text-xs text-slate-500 font-mono">
            <span className="text-violet-400">uniform float</span> u_myParam;
          </p>
          <p className="text-xs text-slate-600 mt-1">Add this to your shader then create the slider above.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 space-y-3">
      <div className="flex gap-2">
        <input
          type="text"
          value={newName}
          onChange={e => { setNewName(e.target.value); setAddError(''); }}
          onKeyDown={e => e.key === 'Enter' && addUniform()}
          placeholder="u_speed"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono
                     focus:outline-none focus:border-violet-500/60 text-slate-200 placeholder:text-slate-600"
        />
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={addUniform}
          className="btn-primary flex items-center gap-1 py-1.5 text-xs"
        >
          <Plus size={12} />
          Add
        </motion.button>
      </div>
      {addError && <p className="text-xs text-red-400">{addError}</p>}

      <AnimatePresence initial={false}>
        {uniforms.map(u => (
          <motion.div
            key={u.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="p-3 rounded-xl border border-white/8 bg-white/3 space-y-2"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders size={11} className="text-violet-400" />
                <code className="text-xs font-mono text-violet-300">{u.name}</code>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400 tabular-nums w-10 text-right">
                  {u.value.toFixed(2)}
                </span>
                <button
                  onClick={() => removeUniform(u.id)}
                  className="text-slate-600 hover:text-red-400 transition-colors"
                  aria-label={`Remove ${u.name}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>

            <input
              type="range"
              min={u.min}
              max={u.max}
              step={u.step}
              value={u.value}
              onChange={e => updateUniform(u.id, 'value', e.target.value)}
              className="w-full h-1.5 rounded-full appearance-none bg-white/10
                         [&::-webkit-slider-thumb]:appearance-none
                         [&::-webkit-slider-thumb]:w-3.5
                         [&::-webkit-slider-thumb]:h-3.5
                         [&::-webkit-slider-thumb]:rounded-full
                         [&::-webkit-slider-thumb]:bg-violet-500
                         [&::-webkit-slider-thumb]:cursor-pointer"
              aria-label={`${u.name} value`}
            />

            <div className="flex gap-2 text-xs text-slate-600">
              <label className="flex items-center gap-1">
                min
                <input
                  type="number"
                  value={u.min}
                  onChange={e => updateUniform(u.id, 'min', e.target.value)}
                  className="w-14 bg-white/5 rounded px-1.5 py-0.5 font-mono focus:outline-none focus:border-violet-500/40 border border-transparent"
                />
              </label>
              <label className="flex items-center gap-1">
                max
                <input
                  type="number"
                  value={u.max}
                  onChange={e => updateUniform(u.id, 'max', e.target.value)}
                  className="w-14 bg-white/5 rounded px-1.5 py-0.5 font-mono focus:outline-none focus:border-violet-500/40 border border-transparent"
                />
              </label>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
