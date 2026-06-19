import { motion } from 'framer-motion';
import {
  Play,
  Pause,
  Camera,
  BookOpen,
  Share2,
  Github,
} from 'lucide-react';

interface HeaderProps {
  isPaused: boolean;
  fps: number;
  hasErrors: boolean;
  isCompiling: boolean;
  onTogglePause: () => void;
  onScreenshot: () => void;
  onToggleGallery: () => void;
  onShare: () => void;
  showGallery: boolean;
}

export function Header({
  isPaused,
  fps,
  hasErrors,
  isCompiling,
  onTogglePause,
  onScreenshot,
  onToggleGallery,
  onShare,
  showGallery,
}: HeaderProps) {
  return (
    <header className="flex items-center h-12 px-4 border-b border-white/8 bg-studio-surface/80 backdrop-blur-sm flex-shrink-0 gap-3">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-2">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center">
          <span className="text-xs font-bold text-white">GL</span>
        </div>
        <span className="font-semibold text-sm gradient-text hidden sm:block">
          GLSL Art Studio
        </span>
      </div>

      {/* Status indicator */}
      <div className="flex items-center gap-2">
        {isCompiling ? (
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="flex items-center gap-1.5 text-xs text-amber-400"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            compiling
          </motion.div>
        ) : hasErrors ? (
          <div className="flex items-center gap-1.5 text-xs text-red-400">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
            error
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            live
          </div>
        )}

        {/* FPS */}
        {!hasErrors && (
          <span className="text-xs text-slate-500 font-mono">{fps} fps</span>
        )}
      </div>

      <div className="flex-1" />

      {/* Actions */}
      <div className="flex items-center gap-1">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onToggleGallery}
          className={`btn-ghost flex items-center gap-1.5 ${showGallery ? 'text-violet-400' : ''}`}
          aria-label="Toggle preset gallery"
        >
          <BookOpen size={14} />
          <span className="hidden sm:inline text-xs">Presets</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onTogglePause}
          className="btn-ghost flex items-center gap-1.5"
          aria-label={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? <Play size={14} /> : <Pause size={14} />}
          <span className="hidden sm:inline text-xs">{isPaused ? 'Resume' : 'Pause'}</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onScreenshot}
          className="btn-ghost flex items-center gap-1.5"
          aria-label="Save screenshot"
        >
          <Camera size={14} />
          <span className="hidden sm:inline text-xs">PNG</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onShare}
          className="btn-ghost flex items-center gap-1.5"
          aria-label="Share shader URL"
        >
          <Share2 size={14} />
          <span className="hidden sm:inline text-xs">Share</span>
        </motion.button>

        <a
          href="https://github.com/AgastyaTeja1"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost flex items-center gap-1.5"
          aria-label="View on GitHub"
        >
          <Github size={14} />
        </a>
      </div>
    </header>
  );
}
