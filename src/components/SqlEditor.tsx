import CodeMirror from '@uiw/react-codemirror'
import { PostgreSQL, sql } from '@codemirror/lang-sql'
import { EditorView, keymap, placeholder } from '@codemirror/view'
import { Prec } from '@codemirror/state'
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language'
import { tags as t } from '@lezer/highlight'
import { useMemo, useRef } from 'react'

type Props = {
  value: string
  onChange: (value: string) => void
  onRun: () => void
  onSubmit: () => void
  schema?: Record<string, string[]>
  /** 親の高さいっぱいに広げ、枠線は親に任せる */
  fill?: boolean
}

/* 画面の色に合わせたエディタのテーマ。構文の色は控えめに、キーワードだけ少し立たせる */
const editorTheme = [
  EditorView.theme(
    {
      '&': { backgroundColor: 'var(--color-card)', color: 'var(--color-fg)', fontSize: '14px' },
      '.cm-content': { fontFamily: 'var(--font-mono)', padding: '12px 0', caretColor: 'var(--color-accent)' },
      '.cm-scroller': { fontFamily: 'var(--font-mono)', lineHeight: '1.6' },
      '.cm-gutters': {
        backgroundColor: 'var(--color-card)',
        color: 'var(--color-fg-3)',
        border: 'none',
      },
      '.cm-lineNumbers .cm-gutterElement': { padding: '0 12px 0 16px' },
      '.cm-activeLine': { backgroundColor: 'rgb(237 237 237 / 0.03)' },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: 'var(--color-fg-2)' },
      '.cm-cursor': { borderLeftColor: 'var(--color-accent)', borderLeftWidth: '2px' },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
        backgroundColor: 'rgb(87 185 138 / 0.25) !important',
      },
      '.cm-placeholder': { color: 'var(--color-fg-3)' },
      '.cm-tooltip': {
        backgroundColor: 'var(--color-raised)',
        border: '1px solid var(--color-line-strong)',
        borderRadius: '8px',
        overflow: 'hidden',
      },
      '.cm-tooltip-autocomplete ul li[aria-selected]': {
        backgroundColor: 'var(--color-accent-soft)',
        color: 'var(--color-fg)',
      },
      '&.cm-focused': { outline: 'none' },
    },
    { dark: true },
  ),
  syntaxHighlighting(
    HighlightStyle.define([
      { tag: t.keyword, color: '#7fcca6' },
      { tag: [t.string, t.special(t.string)], color: '#d9b77e' },
      { tag: [t.number, t.bool, t.null], color: '#c9a2e0' },
      { tag: t.comment, color: 'var(--color-fg-3)' },
      { tag: [t.operator, t.punctuation], color: 'var(--color-fg-2)' },
      { tag: [t.typeName, t.function(t.variableName)], color: '#8fb8e8' },
    ]),
  ),
]

export function SqlEditor({ value, onChange, onRun, onSubmit, schema, fill = false }: Props) {
  // キー操作のハンドラは最新の関数を呼ぶ
  const handlers = useRef({ onRun, onSubmit })
  handlers.current = { onRun, onSubmit }

  const extensions = useMemo(
    () => [
      sql({ dialect: PostgreSQL, schema, upperCaseKeywords: true }),
      placeholder('SELECT ... と書いて実行'),
      Prec.highest(
        keymap.of([
          { key: 'Mod-Enter', run: () => (handlers.current.onRun(), true) },
          { key: 'Shift-Mod-Enter', run: () => (handlers.current.onSubmit(), true) },
        ]),
      ),
      editorTheme,
    ],
    [schema],
  )

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      height={fill ? '100%' : '240px'}
      theme="none"
      autoFocus
      basicSetup={{ lineNumbers: true, foldGutter: false, highlightActiveLine: true }}
      className={
        fill
          ? 'h-full overflow-hidden'
          : 'overflow-hidden rounded-xl border border-line-strong focus-within:border-accent/60'
      }
    />
  )
}
