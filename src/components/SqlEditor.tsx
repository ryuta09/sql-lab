import CodeMirror from '@uiw/react-codemirror'
import { PostgreSQL, sql } from '@codemirror/lang-sql'
import { keymap } from '@codemirror/view'
import { Prec } from '@codemirror/state'
import { useMemo, useRef } from 'react'

type Props = {
  value: string
  onChange: (value: string) => void
  onRun: () => void
  onSubmit: () => void
  schema?: Record<string, string[]>
}

export function SqlEditor({ value, onChange, onRun, onSubmit, schema }: Props) {
  // キー操作のハンドラは最新の関数を呼ぶ
  const handlers = useRef({ onRun, onSubmit })
  handlers.current = { onRun, onSubmit }

  const extensions = useMemo(
    () => [
      sql({ dialect: PostgreSQL, schema, upperCaseKeywords: true }),
      Prec.highest(
        keymap.of([
          { key: 'Mod-Enter', run: () => (handlers.current.onRun(), true) },
          { key: 'Shift-Mod-Enter', run: () => (handlers.current.onSubmit(), true) },
        ]),
      ),
    ],
    [schema],
  )

  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={extensions}
      height="220px"
      theme="dark"
      autoFocus
      basicSetup={{ lineNumbers: true, foldGutter: false }}
      className="overflow-hidden rounded-lg border border-slate-700 text-sm"
    />
  )
}
