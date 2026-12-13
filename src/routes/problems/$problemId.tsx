import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { chapters, getAdjacentProblems, getProblem } from '#/problems'
import { datasets } from '#/problems/datasets'
import type { Problem } from '#/problems/types'
import type { JudgeOutcome, QueryResult, TableInfo } from '#/lib/types'
import { loadDraft, markSolved, useSaveDraft, useSolved } from '#/lib/progress'
import { ResultTable } from '#/components/ResultTable'
import { SqlEditor } from '#/components/SqlEditor'
import { ProgressGrid } from '#/components/ProgressGrid'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  Keys,
  buttonPrimary,
  buttonQuiet,
  buttonSecondary,
  useModKey,
} from '#/components/ui'
import { chapterLabel, chapterNumber, problemNumber } from '#/lib/numbering'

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
  const solvedIds = useSolved()
  const solved = solvedIds.includes(problem.id)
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

  const mod = useModKey()

  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-6 py-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12">
      {/* 左: 問題とテーブル */}
      <div className="min-w-0 space-y-8">
        <div>
          <div className="flex items-center justify-between gap-4">
            <Link
              to="/"
              className="-ml-2 inline-flex h-8 items-center gap-2 rounded-lg px-2 text-sm text-fg-2 transition-colors duration-150 ease-out hover:bg-raised hover:text-fg"
            >
              <ArrowLeftIcon />
              問題一覧
            </Link>
            <ProgressGrid solved={solvedIds} currentId={problem.id} size="sm" />
          </div>
          <p className="mt-6 text-sm text-fg-3">
            <span className="mr-2 font-mono">{chapterNumber(problem.chapterId)}</span>
            {chapter && chapterLabel(chapter.title)}
          </p>
          <h1 className="mt-1 text-2xl leading-snug font-bold">
            <span className="mr-3 font-mono text-xl font-normal text-fg-3">
              {problemNumber(problem)}
            </span>
            {problem.title}
          </h1>
          {solved && (
            <p className="mt-2 flex items-center gap-1 text-sm text-accent">
              <CheckIcon />
              正解済み
            </p>
          )}
          <p className="mt-4 leading-relaxed whitespace-pre-wrap">{problem.description}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            {problem.hint && (
              <button type="button" onClick={() => setShowHint((v) => !v)} className={buttonQuiet}>
                {showHint ? 'ヒントを隠す' : 'ヒントを見る'}
              </button>
            )}
            <button type="button" onClick={() => setShowAnswer((v) => !v)} className={buttonQuiet}>
              {showAnswer ? '解答例を隠す' : '解答例を見る'}
            </button>
          </div>
          {(showHint || showAnswer) && (
            <div className="mt-3 space-y-3">
              {showHint && problem.hint && (
                <div className="rounded-xl border border-line bg-card p-4">
                  <p className="text-xs text-fg-3">ヒント</p>
                  <p className="mt-1 text-sm">{problem.hint}</p>
                </div>
              )}
              {showAnswer && (
                <div className="rounded-xl border border-line bg-card p-4">
                  <p className="text-xs text-fg-3">解答例</p>
                  <pre className="mt-1 overflow-auto font-mono text-sm whitespace-pre-wrap">
                    {problem.answerSql}
                  </pre>
                  <div className="mt-3 border-t border-line pt-3">
                    <Explanation text={problem.explanation} />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <section>
          <h2 className="flex items-baseline gap-2 text-sm font-medium">
            テーブル
            <span className="font-normal text-fg-3">{dataset.name}</span>
          </h2>
          {engineError && (
            <p className="mt-3 text-sm text-danger">データベースの起動に失敗しました: {engineError}</p>
          )}
          {!tables && !engineError && (
            <p className="mt-3 text-sm text-fg-3">データベースを準備しています…</p>
          )}
          <div className="mt-3 space-y-3">
            {tables?.map((t) => (
              <div key={t.name} className="rounded-xl border border-line bg-card">
                <div className="flex items-center justify-between py-1 pr-1 pl-4">
                  <span className="font-mono text-sm font-medium">{t.name}</span>
                  <button
                    type="button"
                    onClick={() => run(`SELECT * FROM ${t.name};`, `${t.name} の中身`)}
                    className={buttonQuiet}
                  >
                    中身を見る
                  </button>
                </div>
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 border-t border-line px-4 py-3 font-mono text-[13px]">
                  {t.columns.map((c) => (
                    <div key={c.name} className="contents">
                      <dt>{c.name}</dt>
                      <dd className="text-fg-3">{c.type}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 右: エディタと結果 */}
      <div className="min-w-0 space-y-4">
        <SqlEditor
          value={sql}
          onChange={onChange}
          onRun={() => run(sql)}
          onSubmit={submit}
          schema={schema}
        />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => run(sql)} className={buttonSecondary}>
            実行
            <Keys keys={[mod, '↵']} />
          </button>
          <button type="button" onClick={submit} className={buttonPrimary}>
            答え合わせ
            <Keys keys={['⇧', mod, '↵']} />
          </button>
        </div>

        <ResultPanel panel={panel} next={next} mod={mod} explanation={problem.explanation} />

        <nav className="flex justify-between gap-4 border-t border-line pt-4 text-sm">
          {prev ? (
            <Link
              to="/problems/$problemId"
              params={{ problemId: prev.id }}
              className="flex items-center gap-2 text-fg-2 transition-colors duration-150 ease-out hover:text-fg"
            >
              <ArrowLeftIcon />
              <span className="font-mono text-fg-3">{problemNumber(prev)}</span>
              {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              to="/problems/$problemId"
              params={{ problemId: next.id }}
              className="flex items-center gap-2 text-right text-fg-2 transition-colors duration-150 ease-out hover:text-fg"
            >
              <span className="font-mono text-fg-3">{problemNumber(next)}</span>
              {next.title}
              <ArrowRightIcon />
            </Link>
          )}
        </nav>
      </div>
    </main>
  )
}

/** 結果欄。どの状態でも同じ枠の中に出す */
function Frame({ label, meta, children }: { label: ReactNode; meta?: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-card">
      <div className="flex h-10 items-center justify-between border-b border-line px-4 text-sm">
        <span className="flex items-center gap-2 font-medium">{label}</span>
        {meta && <span className="font-mono text-xs text-fg-3 tabular-nums">{meta}</span>}
      </div>
      <div className="p-1">{children}</div>
    </div>
  )
}

function Dot({ className }: { className: string }) {
  return <span className={`h-2 w-2 rounded-full ${className}`} aria-hidden="true" />
}

function ErrorBox({ message }: { message: string }) {
  return (
    <Frame
      label={
        <>
          <Dot className="bg-danger" />
          エラー
        </>
      }
    >
      <p className="px-3 py-2 font-mono text-[13px] whitespace-pre-wrap text-fg-2">{message}</p>
    </Frame>
  )
}

function Explanation({ text }: { text: string }) {
  return (
    <div>
      <p className="text-xs text-fg-3">解説</p>
      <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap">{text}</p>
    </div>
  )
}

function ResultPanel({
  panel,
  next,
  mod,
  explanation,
}: {
  panel: Panel
  next?: Problem
  mod: string
  explanation: string
}) {
  switch (panel.kind) {
    case 'idle':
      return (
        <Frame label="結果">
          <p className="flex flex-wrap items-center gap-2 px-3 py-8 text-sm text-fg-3">
            SQL を書いて実行すると、ここに結果の表が出ます
            <Keys keys={[mod, '↵']} />
          </p>
        </Frame>
      )
    case 'running':
      return (
        <Frame label="結果">
          <p className="px-3 py-8 text-sm text-fg-3">実行中…</p>
        </Frame>
      )
    case 'error':
      return <ErrorBox message={panel.error} />
    case 'result':
      return (
        <Frame label={panel.label ?? '結果'} meta={`${panel.elapsedMs.toFixed(0)} ms`}>
          <ResultTable result={panel.result} />
        </Frame>
      )
    case 'judge': {
      const o = panel.outcome
      if (o.status === 'error') return <ErrorBox message={o.error} />
      if (o.status === 'correct') {
        return (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-accent/40 bg-accent-soft py-3 pr-3 pl-4">
              <p className="flex items-center gap-2 font-medium text-accent">
                <CheckIcon />
                正解
              </p>
              {next ? (
                <Link to="/problems/$problemId" params={{ problemId: next.id }} className={buttonPrimary}>
                  次の問題へ
                  <ArrowRightIcon />
                </Link>
              ) : (
                <Link to="/" className={buttonPrimary}>
                  一覧へ戻る
                </Link>
              )}
            </div>
            <div className="rounded-xl border border-line bg-card p-4">
              <Explanation text={explanation} />
            </div>
            <Frame label="あなたの結果">
              <ResultTable result={o.user} />
            </Frame>
          </div>
        )
      }
      return (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-card px-4 py-3">
            <p className="flex items-center gap-2 font-medium">
              <Dot className="bg-caution" />
              不正解
            </p>
            <p className="mt-1 text-sm text-fg-2">{o.reason}</p>
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            <Frame label="あなたの結果">
              <ResultTable result={o.user} maxRows={50} />
            </Frame>
            <Frame label="期待される結果">
              <ResultTable result={o.expected} maxRows={50} />
            </Frame>
          </div>
        </div>
      )
    }
  }
}
