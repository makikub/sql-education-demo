import React, { useEffect, useRef } from 'react';
import { EditorView, keymap, placeholder, lineNumbers } from '@codemirror/view';
import { EditorState } from '@codemirror/state';
import { sql } from '@codemirror/lang-sql';
import { oneDark } from '@codemirror/theme-one-dark';

interface SqlEditorProps {
  value: string;
  onChange: (value: string) => void;
  onExecute: () => void;
}

export const SqlEditor: React.FC<SqlEditorProps> = ({
  value,
  onChange,
  onExecute,
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);

  useEffect(() => {
    if (!editorRef.current) return;

    const customTheme = EditorView.theme({
      '&': {
        height: '100%',
        minHeight: '200px',
        fontSize: '14px',
        backgroundColor: 'transparent',
      },
      '.cm-scroller': {
        overflow: 'auto',
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
      },
      '.cm-content': {
        caretColor: '#22d3ee',
        padding: '12px 0',
      },
      '.cm-cursor': {
        borderLeftColor: '#22d3ee',
        borderLeftWidth: '2px',
      },
      '.cm-selectionBackground': {
        backgroundColor: 'rgba(34, 211, 238, 0.2) !important',
      },
      '&.cm-focused .cm-selectionBackground': {
        backgroundColor: 'rgba(34, 211, 238, 0.3) !important',
      },
      '.cm-activeLine': {
        backgroundColor: 'rgba(34, 211, 238, 0.05)',
      },
      '.cm-gutters': {
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        borderRight: '1px solid rgba(71, 85, 105, 0.5)',
        color: 'rgb(100, 116, 139)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: 'rgba(34, 211, 238, 0.1)',
        color: 'rgb(34, 211, 238)',
      },
      '.cm-lineNumbers .cm-gutterElement': {
        padding: '0 12px 0 8px',
        minWidth: '40px',
      },
      '.cm-placeholder': {
        color: 'rgb(100, 116, 139)',
        fontStyle: 'italic',
      },
    });

    const startState = EditorState.create({
      doc: value,
      extensions: [
        lineNumbers(),
        sql(),
        oneDark,
        customTheme,
        EditorView.lineWrapping,
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            const newValue = update.state.doc.toString();
            onChange(newValue);
          }
        }),
        keymap.of([
          {
            key: 'Mod-Enter',
            run: () => {
              onExecute();
              return true;
            },
          },
        ]),
        placeholder('SQLクエリを入力してください... (Ctrl/Cmd + Enter で実行)'),
      ],
    });

    const view = new EditorView({
      state: startState,
      parent: editorRef.current,
    });

    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (viewRef.current) {
      const currentValue = viewRef.current.state.doc.toString();
      if (value !== currentValue) {
        viewRef.current.dispatch({
          changes: {
            from: 0,
            to: currentValue.length,
            insert: value,
          },
        });
      }
    }
  }, [value]);

  return (
    <div
      ref={editorRef}
      className="w-full h-full min-h-[200px] rounded-xl overflow-hidden border border-slate-700/50 bg-slate-900/80 backdrop-blur-sm"
    />
  );
};
