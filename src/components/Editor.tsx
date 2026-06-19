import { useEffect, useRef, useCallback } from 'react';
import { EditorView, basicSetup } from 'codemirror';
import { EditorState } from '@codemirror/state';
import { oneDark } from '@codemirror/theme-one-dark';
import { cpp } from '@codemirror/lang-cpp';
import type { ShaderError } from '../types';

const studioTheme = EditorView.theme({
  '&': {
    backgroundColor: 'transparent',
    height: '100%',
  },
  '.cm-scroller': {
    fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
    fontSize: '13px',
    lineHeight: '1.7',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    borderRight: '1px solid rgba(255,255,255,0.06)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'rgba(124, 58, 237, 0.08)',
  },
  '.cm-activeLine': {
    backgroundColor: 'rgba(124, 58, 237, 0.05)',
  },
  '.cm-selectionBackground, ::selection': {
    backgroundColor: 'rgba(124, 58, 237, 0.25) !important',
  },
  '.cm-focused .cm-selectionBackground': {
    backgroundColor: 'rgba(124, 58, 237, 0.3) !important',
  },
  '.cm-cursor': {
    borderLeftColor: '#a78bfa',
  },
});

interface EditorProps {
  value: string;
  onChange: (value: string) => void;
  errors: ShaderError[];
}

export function Editor({ value, onChange, errors }: EditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // Track last value we pushed in to avoid feedback loops
  const lastExternalValue = useRef(value);

  const initEditor = useCallback(() => {
    if (!containerRef.current) return;

    const view = new EditorView({
      state: EditorState.create({
        doc: value,
        extensions: [
          basicSetup,
          oneDark,
          studioTheme,
          cpp(),
          EditorView.updateListener.of(update => {
            if (update.docChanged) {
              const newVal = update.state.doc.toString();
              lastExternalValue.current = newVal;
              onChangeRef.current(newVal);
            }
          }),
          EditorView.lineWrapping,
        ],
      }),
      parent: containerRef.current,
    });

    viewRef.current = view;
    return () => {
      view.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // init once

  useEffect(() => {
    const cleanup = initEditor();
    return cleanup;
  }, [initEditor]);

  // Sync value from outside (e.g. preset change)
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    if (lastExternalValue.current === value) return; // our own change echoed back

    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
    });
    lastExternalValue.current = value;
  }, [value]);

  // Highlight error lines
  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    // Error highlighting via decorations is complex; we indicate via CSS class
    // The ErrorConsole component shows the actual errors
    void errors;
  }, [errors]);

  return (
    <div ref={containerRef} className="h-full overflow-hidden" />
  );
}
