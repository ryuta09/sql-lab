import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { chapters, getAdjacentProblems, getProblem } from '#/problems'
import { datasets } from '#/problems/datasets'
import type { Problem } from '#/problems/types'
import type { JudgeOutcome, QueryResult, TableInfo } from '#/lib/types'
import { loadDraft, markSolved, useSaveDraft, useSolved } from '#/lib/progress'
import { ResultTable } from '#/components/ResultTable'
import { SqlEditor } from '#/components/SqlEditor'

export const Route = createFileRoute('/problems/$problemId')({
  loader: ({ params }) => {
    const problem = getProblem(params.problemId)
    if (!problem) throw notFound()
    return { problem }
  },
  head: ({ loaderData }) => ({
    meta: [{ title: loaderData ? `${loaderData.problem.title} | SQL ドリル` : 'SQL ドリル' }],
  }),
  component: ProblemPage,
})

function ProblemPage() {
  const { problem } = Route.useLoaderData()
  // 問題が変わったら画面の状態をすべて作り直す
  return <ProblemWorkspace key={problem.id} problem={problem} />
}

type Engine = typeof import('#/lib/sql-engine')

let enginePromise: Promise<Engine> | null = null
function loadEngine() {
  enginePromise ??= import('#/lib/sql-engine')
  return enginePromise
}

type Panel =
  | { kind: 'idle' }
  | { kind: 'running' }
  | { kind: 'result'; result: QueryResult; elapsedMs: number; label?: string }
  | { kind: 'error'; error: string }
  | { kind: 'judge'; outcome: JudgeOutcome }

function ProblemWorkspace({ problem }: { problem: Problem }) {
  const dataset = datasets[problem.datasetId]
  const chapter = chapters.find((c) => c.id === problem.chapterId)
  const { prev, next } = getAdjacentProblems(problem.id)
  const solved = useSolved().includes(problem.id)
  const saveDraft = useSaveDraft(problem.id)

  const [sql, setSql] = useState('')
  const [panel, setPanel] = useState<Panel>({ kind: 'idle' })
  const [tables, setTables] = useState<TableInfo[] | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [showAnswer, setShowAnswer] = useState(false)
  const busy = useRef(false)

  useEffect(() => {
    setSql(loadDraft(problem.id) ?? '')
    loadEngine()
      .then((engine) => engine.describeTables(dataset))
      .then(setTables)
      .catch((e) => setEngineError(e instanceof Error ? e.message : String(e)))
  }, [problem.id, dataset])

  const onChange = useCallback(
    (value: string) => {
      setSql(value)
      saveDraft(value)
    },
    [saveDraft],
  )

  const run = useCallback(
    async (query: string, label?: string) => {
      if (busy.current) return
      busy.current = true
      setPanel({ kind: 'running' })
      try {
        const engine = await loadEngine()
        const out = await engine.runSql(dataset, query)
        setPanel(
          out.ok
            ? { kind: 'result', result: out.result, elapsedMs: out.elapsedMs, label }
            : { kind: 'error', error: out.error },
        )
      } finally {
        busy.current = false
      }
    },
    [dataset],
  )

  const submit = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setPanel({ kind: 'running' })
    try {
      const engine = await loadEngine()
      const outcome = await engine.judge(dataset, problem, sql)
      if (outcome.status === 'correct') markSolved(problem.id)
      setPanel({ kind: 'judge', outcome })
    } finally {
      busy.current = false
    }
  }, [dataset, problem, sql])

  const schema = useMemo(
    () =>
      tables
        ? Object.fromEntries(tables.map((t) => [t.name, t.columns.map((c) => c.name)]))
        : undefined,
    [tables],
  )

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-6 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      {/* 左: 問題とテーブル */}
      <div className="space-y-6">
        <div>
          <Link to="/" className="text-sm text-slate-400 hover:text-slate-200">
            ← 問題一覧
          </Link>
          <p className="mt-3 text-xs text-slate-400">{chapter?.title}</p>
          <h1 className="mt-1 flex items-center gap-2 text-2xl font-bold">
            {problem.title}
            {solved && (
              <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-xs font-medium">
                正解済み
              </span>
            )}
          </h1>
          <p className="mt-4 leading-relaxed whitespace-pre-wrap text-slate-200">
            {problem.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm">
          {problem.hint && (
            <button
              type="button"
              onClick={() => setShowHint((v) => !v)}
              className="rounded-md border border-slate-700 px-3 py-1 hover:bg-slate-800"
            >
              {showHint ? 'ヒントを隠す' : 'ヒントを見る'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowAnswer((v) => !v)}
            className="rounded-md border border-slate-700 px-3 py-1 hover:bg-slate-800"
          >
            {showAnswer ? '解答例を隠す' : '解答例を見る'}
          </button>
        </div>
        {showHint && problem.hint && (
          <p className="rounded-lg bg-amber-950/40 p-3 text-sm text-amber-200">{problem.hint}</p>
        )}
        {showAnswer && (
          <pre className="overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-sm text-slate-200">
            {problem.answerSql}
          </pre>
        )}

        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate-300">
            テーブル ({dataset.name})
          </h2>
          {engineError && <p className="text-sm text-red-400">データベースの起動に失敗しました: {engineError}</p>}
          {!tables && !engineError && (
            <p className="text-sm text-slate-500">データベースを準備しています…</p>
          )}
          <div className="space-y-3">
            {tables?.map((t) => (
              <div key={t.name} className="rounded-lg border border-slate-800 bg-slate-900 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">{t.name}</span>
                  <button
                    type="button"
                    onClick={() => run(`SELECT * FROM ${t.name};`, `${t.name} の中身`)}
                    className="text-xs text-sky-400 hover:underline"
                  >
                    中身を見る
                  </button>
                </div>
                <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400">
                  {t.columns.map((c) => (
                    <li key={c.name}>
                      <span className="font-mono text-slate-200">{c.name}</span> {c.type}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 右: エディタと結果 */}
      <div className="space-y-4">
        <SqlEditor
          value={sql}
          onChange={onChange}
          onRun={() => run(sql)}
          onSubmit={submit}
          schema={schema}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => run(sql)}
            className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-medium hover:bg-slate-600"
          >
            実行 <kbd className="ml-1 text-xs text-slate-400">Ctrl+Enter</kbd>
          </button>
          <button
            type="button"
            onClick={submit}
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500"
          >
            答え合わせ <kbd className="ml-1 text-xs text-sky-200">Ctrl+Shift+Enter</kbd>
          </button>
        </div>

        <ResultPanel panel={panel} next={next} />

        <nav className="flex justify-between border-t border-slate-800 pt-4 text-sm">
          {prev ? (
            <Link to="/problems/$problemId" params={{ problemId: prev.id }} className="text-slate-400 hover:text-slate-200">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to="/problems/$problemId" params={{ problemId: next.id }} className="text-slate-400 hover:text-slate-200">
              {next.title} →
            </Link>
          )}
        </nav>
      </div>
    </main>
  )
}

function ResultPanel({ panel, next }: { panel: Panel; next?: Problem }) {
  switch (panel.kind) {
    case 'idle':
      return (
        <p className="text-sm text-slate-500">
          SQL を書いて「実行」すると、ここに結果が表示されます。
        </p>
      )
    case 'running':
      return <p className="text-sm text-slate-400">実行中…</p>
    case 'error':
      return (
        <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
          <p className="font-semibold">エラー</p>
          <p className="mt-1 font-mono whitespace-pre-wrap">{panel.error}</p>
        </div>
      )
    case 'result':
      return (
        <div className="space-y-2">
          <p className="text-xs text-slate-400">
            {panel.label ?? '実行結果'} ({panel.elapsedMs.toFixed(0)} ms)
          </p>
          <ResultTable result={panel.result} />
        </div>
      )
    case 'judge': {
      const o = panel.outcome
      if (o.status === 'error') {
        return (
          <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
            <p className="font-semibold">エラー</p>
            <p className="mt-1 font-mono whitespace-pre-wrap">{o.error}</p>
          </div>
        )
      }
      if (o.status === 'correct') {
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-lg border border-emerald-800 bg-emerald-950/50 p-4">
              <p className="text-lg font-bold text-emerald-300">正解です!</p>
              {next ? (
                <Link
                  to="/problems/$problemId"
                  params={{ problemId: next.id }}
                  className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium hover:bg-emerald-500"
                >
                  次の問題へ
                </Link>
              ) : (
                <Link to="/" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium hover:bg-emerald-500">
                  一覧へ戻る
                </Link>
              )}
            </div>
            <ResultTable result={o.user} />
          </div>
        )
      }
      return (
        <div className="space-y-3">
          <div className="rounded-lg border border-amber-800 bg-amber-950/40 p-4">
            <p className="font-bold text-amber-300">不正解</p>
            <p className="mt-1 text-sm text-amber-100">{o.reason}</p>
          </div>
          <div className="grid gap-3 xl:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-slate-400">あなたの結果</p>
              <ResultTable result={o.user} maxRows={50} />
            </div>
            <div>
              <p className="mb-1 text-xs text-slate-400">期待される結果</p>
              <ResultTable result={o.expected} maxRows={50} />
            </div>
          </div>
        </div>
      )
    }
  }
}
