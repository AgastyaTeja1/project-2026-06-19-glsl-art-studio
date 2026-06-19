import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import type { ShaderError } from '../types';

interface ErrorConsoleProps {
  errors: ShaderError[];
  isCompiling: boolean;
}

export function ErrorConsole({ errors, isCompiling }: ErrorConsoleProps) {
  if (isCompiling) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 text-xs text-amber-400/80">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-3 h-3 border border-amber-400/40 border-t-amber-400 rounded-full"
        />
        Compiling shader…
      </div>
    );
  }

  if (errors.length === 0) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 text-xs text-emerald-400/80">
        <CheckCircle size={12} />
        Shader compiled successfully
      </div>
    );
  }

  return (
    <div className="overflow-y-auto max-h-full">
      <AnimatePresence initial={false}>
        {errors.map((err, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15, delay: i * 0.03 }}
            className="flex items-start gap-3 px-4 py-2 border-b border-white/5 hover:bg-red-500/5 transition-colors"
          >
            <div className="flex-shrink-0 mt-0.5">
              {err.message.toLowerCase().startsWith('warning') ? (
                <AlertTriangle size={12} className="text-amber-400" />
              ) : (
                <XCircle size={12} className="text-red-400" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                {err.line > 0 && (
                  <span className="text-xs font-mono text-slate-500">
                    Line {err.line}
                    {err.column > 0 ? `:${err.column}` : ''}
                  </span>
                )}
              </div>
              <p className="text-xs text-red-300 font-mono leading-relaxed break-words">
                {err.message}
              </p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
