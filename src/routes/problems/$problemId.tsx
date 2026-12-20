import { Link, createFileRoute, notFound } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { getAdjacentProblems, getProblem, mainTableName } from '#/problems'
import { datasets } from '#/problems/datasets'
import type { Problem } from '#/problems/types'
import type { JudgeOutcome, QueryResult, RunOutcome, TableInfo } from '#/lib/types'
import { loadDraft, markSolved, useSaveDraft, useSolved } from '#/lib/progress'
import { ResultTable } from '#/components/ResultTable'
import { SqlEditor } from '#/components/SqlEditor'
import { ProgressGrid } from '#/components/ProgressGrid'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  Keys,
  PlayIcon,
  buttonPrimary,
  buttonQuiet,
  useModKey,
} from '#/components/ui'
import { problemNumber } from '#/lib/numbering'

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
  | { kind: 'result'; result: QueryResult; elapsedMs: number }
  | { kind: 'error'; error: string }
  | { kind: 'judge'; outcome: JudgeOutcome }

type RightTab = 'tables' | 'result'

function ProblemWorkspace({ problem }: { problem: Problem }) {
  const dataset = datasets[problem.datasetId]
  const { prev, next } = getAdjacentProblems(problem.id)
  const solvedIds = useSolved()
  const solved = solvedIds.includes(problem.id)
  const saveDraft = useSaveDraft(problem.id)

  const [sql, setSql] = useState('')
  const [panel, setPanel] = useState<Panel>({ kind: 'idle' })
  const [tables, setTables] = useState<TableInfo[] | null>(null)
  const [engineError, setEngineError] = useState<string | null>(null)
  const [modal, setModal] = useState<'hint' | 'answer' | null>(null)
  const [rightTab, setRightTab] = useState<RightTab>('tables')
  const [activeTable, setActiveTable] = useState<string | null>(null)
  // テーブルの中身。開いたテーブルごとに一度だけ取る
  const [tableRows, setTableRows] = useState<Record<string, RunOutcome>>({})
  const busy = useRef(false)

  useEffect(() => {
    setSql(loadDraft(problem.id) ?? '')
    loadEngine()
      .then(async (engine) => {
        const info = await engine.describeTables(dataset)
        setTables(info)
        setActiveTable(mainTableName(problem))
      })
      .catch((e) => setEngineError(e instanceof Error ? e.message : String(e)))
  }, [problem, dataset])

  // 選んだテーブルの中身を、まだ取っていなければ取る
  useEffect(() => {
    if (!activeTable || tableRows[activeTable]) return
    loadEngine()
      .then((engine) => engine.runSql(dataset, `SELECT * FROM ${activeTable};`))
      .then((out) => setTableRows((rows) => ({ ...rows, [activeTable]: out })))
  }, [activeTable, tableRows, dataset])

  const onChange = useCallback(
    (value: string) => {
      setSql(value)
      saveDraft(value)
    },
    [saveDraft],
  )

  const run = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setRightTab('result')
    setPanel({ kind: 'running' })
    try {
      const engine = await loadEngine()
      const out = await engine.runSql(dataset, sql)
      setPanel(
        out.ok
          ? { kind: 'result', result: out.result, elapsedMs: out.elapsedMs }
          : { kind: 'error', error: out.error },
      )
    } finally {
      busy.current = false
    }
  }, [dataset, sql])

  const submit = useCallback(async () => {
    if (busy.current) return
    busy.current = true
    setRightTab('result')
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
  const activeRows = activeTable ? tableRows[activeTable] : undefined

  return (
    <main className="flex flex-col gap-3 px-6 py-4 lg:h-[calc(100dvh-3.5rem)]">
      {/* 上: 問題文 */}
      <div className="shrink-0">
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
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-lg font-bold">
            <span className="mr-2 font-mono font-normal text-fg-3">{problemNumber(problem)}</span>
            {problem.title}
          </h1>
          {solved && (
            <span className="flex items-center gap-1 text-sm text-accent">
              <CheckIcon />
              正解済み
            </span>
          )}
        </div>
        <p className="mt-1 leading-relaxed whitespace-pre-wrap">{problem.description}</p>
      </div>

      <Modal open={modal === 'hint'} title="ヒント" onClose={() => setModal(null)}>
        <p className="leading-relaxed whitespace-pre-wrap">{problem.hint}</p>
      </Modal>
      <Modal open={modal === 'answer'} title="解答例" onClose={() => setModal(null)}>
        <pre className="overflow-auto rounded-lg bg-sunken p-3 font-mono text-sm whitespace-pre-wrap">
          {problem.answerSql}
        </pre>
        <p className="mt-4 text-sm leading-relaxed whitespace-pre-wrap text-fg-2">{problem.explanation}</p>
      </Modal>

      {/* 中: 左にエディタ、右にテーブルと実行結果 */}
      <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-2">
        <Pane
          header={<h2 className="px-3 text-sm">エディタ</h2>}
          actions={
            <button
              type="button"
              onClick={run}
              className="inline-flex h-8 items-center gap-2 rounded-lg px-2.5 text-sm text-fg-2 transition-colors duration-150 ease-out hover:bg-raised hover:text-fg"
            >
              <PlayIcon />
              実行
              <Keys keys={[mod, '↵']} />
            </button>
          }
        >
          <SqlEditor value={sql} onChange={onChange} onRun={run} onSubmit={submit} schema={schema} fill />
        </Pane>

        <Pane
          header={
            <Tabs
              tabs={[
                ['tables', 'テーブル'],
                ['result', '実行結果'],
              ]}
              active={rightTab}
              onSelect={setRightTab}
            />
          }
        >
          {rightTab === 'tables' ? (
            <div className="flex h-full min-h-0 flex-col">
              {engineError && (
                <p className="p-4 text-sm text-danger">データベースの起動に失敗しました: {engineError}</p>
              )}
              {!tables && !engineError && <p className="p-4 text-sm text-fg-3">データベースを準備しています…</p>}
              {tables && (
                <div className="flex shrink-0 flex-wrap gap-1 border-b border-line p-2">
                  {tables.map((t) => (
                    <button
                      key={t.name}
                      type="button"
                      onClick={() => setActiveTable(t.name)}
                      className={`h-7 rounded-md px-2.5 font-mono text-[13px] transition-colors duration-150 ease-out ${
                        t.name === activeTable ? 'bg-raised text-fg' : 'text-fg-3 hover:text-fg'
                      }`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              )}
              <div className="min-h-0 flex-1">
                {activeTable && <Outcome outcome={activeRows ?? null} />}
              </div>
            </div>
          ) : (
            <ResultPanel panel={panel} next={next} explanation={problem.explanation} />
          )}
        </Pane>
      </div>

      {/* 下: 操作 */}
      <div className="flex shrink-0 flex-wrap items-center gap-3">
        <button type="button" onClick={submit} className={buttonPrimary}>
          答え合わせ
          <Keys keys={['⇧', mod, '↵']} />
        </button>
        {problem.hint && (
          <button type="button" onClick={() => setModal('hint')} className={buttonQuiet}>
            ヒント
          </button>
        )}
        <button type="button" onClick={() => setModal('answer')} className={buttonQuiet}>
          解答例
        </button>
        <nav className="ml-auto flex items-center gap-1 text-sm">
          {prev && (
            <Link
              to="/problems/$problemId"
              params={{ problemId: prev.id }}
              title={prev.title}
              className={`${buttonQuiet} gap-1`}
            >
              <ArrowLeftIcon />
              <span className="font-mono">{problemNumber(prev)}</span>
            </Link>
          )}
          {next && (
            <Link
              to="/problems/$problemId"
              params={{ problemId: next.id }}
              title={next.title}
              className={`${buttonQuiet} gap-1`}
            >
              <span className="font-mono">{problemNumber(next)}</span>
              <ArrowRightIcon />
            </Link>
          )}
        </nav>
      </div>
    </main>
  )
}

/**
 * ブラウザ標準の <dialog> を使ったモーダル。
 * Esc キー・背景のクリック・閉じるボタンで閉じる
 */
function Modal({
  open,
  title,
  onClose,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // 背景 (dialog 自身) をクリックしたときだけ閉じる。中身のクリックでは閉じない
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto w-[min(36rem,calc(100vw-2rem))] rounded-xl border border-line-strong bg-card p-0 text-fg backdrop:bg-black/60"
    >
      <div className="flex h-12 items-center justify-between border-b border-line pr-2 pl-5">
        <h2 className="font-medium">{title}</h2>
        <button type="button" onClick={onClose} className={buttonQuiet}>
          閉じる
        </button>
      </div>
      <div className="p-5">{children}</div>
    </dialog>
  )
}

/** 見出しの行が付いた枠。中身は枠の高さいっぱいに広がる */
function Pane({
  header,
  actions,
  children,
}: {
  /** 見出しの行の左端。文字かタブを置く */
  header: ReactNode
  /** 見出しの行の右端に置く操作 */
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="flex min-h-[360px] min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-card">
      <div className="flex min-h-10 shrink-0 items-center gap-1 border-b border-line px-2">
        {header}
        {actions && <div className="ml-auto">{actions}</div>}
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </section>
  )
}

function Tabs<T extends string>({
  tabs,
  active,
  onSelect,
}: {
  tabs: [T, string][]
  active: T
  onSelect: (tab: T) => void
}) {
  return (
    <div role="tablist" className="flex gap-1">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === active}
          onClick={() => onSelect(id)}
          className={`-mb-px h-10 border-b-2 px-3 text-sm transition-colors duration-150 ease-out ${
            id === active ? 'border-fg text-fg' : 'border-transparent text-fg-3 hover:text-fg'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** SQL を実行した結果を、表かエラーで出す */
function Outcome({ outcome }: { outcome: RunOutcome | null }) {
  if (!outcome) return <p className="p-4 text-sm text-fg-3">読み込んでいます…</p>
  if (!outcome.ok) return <ErrorText message={outcome.error} />
  return <ResultTable result={outcome.result} fill />
}

function ErrorText({ message }: { message: string }) {
  return (
    <div className="p-4">
      <p className="flex items-center gap-2 text-sm font-medium">
        <span className="h-2 w-2 rounded-full bg-danger" aria-hidden="true" />
        エラー
      </p>
      <p className="mt-2 font-mono text-[13px] whitespace-pre-wrap text-fg-2">{message}</p>
    </div>
  )
}

function ResultPanel({ panel, next, explanation }: { panel: Panel; next?: Problem; explanation: string }) {
  switch (panel.kind) {
    case 'idle':
      return <p className="p-4 text-sm text-fg-3">実行すると、ここに結果が出ます。</p>
    case 'running':
      return <p className="p-4 text-sm text-fg-3">実行中…</p>
    case 'error':
      return <ErrorText message={panel.error} />
    case 'result':
      return <ResultTable result={panel.result} fill />
    case 'judge': {
      const o = panel.outcome
      if (o.status === 'error') return <ErrorText message={o.error} />
      return (
        <div className="flex h-full min-h-0 flex-col">
          <div className="shrink-0 border-b border-line p-4">
            {o.status === 'correct' ? (
              <>
                <div className="flex items-center justify-between gap-4">
                  <p className="flex items-center gap-2 font-medium text-accent">
                    <CheckIcon />
                    正解
                  </p>
                  {next ? (
                    <Link to="/problems/$problemId" params={{ problemId: next.id }} className={buttonPrimary}>
                      次の問題へ
                    </Link>
                  ) : (
                    <Link to="/" className={buttonPrimary}>
                      一覧へ戻る
                    </Link>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-fg-2">{explanation}</p>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full bg-caution" aria-hidden="true" />
                  不正解
                </p>
                <p className="mt-1 text-sm text-fg-2">
                  {o.reason}「正解の結果」と同じ表になるように SQL を直しましょう。
                </p>
              </>
            )}
          </div>
          {o.status === 'correct' ? (
            <div className="min-h-0 flex-1">
              <ResultTable result={o.user} fill />
            </div>
          ) : (
            // エディタを見ながら直せるように、正解の結果もこの枠の中に並べる
            <div className="flex min-h-0 flex-1 flex-col">
              <LabeledResult
                label="あなたの結果"
                dotClass="bg-caution"
                result={o.user}
                className="shrink-0 lg:max-h-1/2"
              />
              <LabeledResult label="正解の結果" dotClass="bg-accent" result={o.expected} />
            </div>
          )}
        </div>
      )
    }
  }
}

/** 見出し付きの表。高さは行数に合わせ、入りきらないときだけ表の中でスクロールする */
function LabeledResult({
  label,
  dotClass,
  result,
  className = '',
}: {
  label: string
  /** 見出しの丸の色 */
  dotClass: string
  result: QueryResult
  className?: string
}) {
  return (
    <section className={`flex min-h-0 flex-col pb-2 ${className}`}>
      <h3 className="flex shrink-0 items-center gap-2 bg-raised px-3 py-2 text-sm font-medium">
        <span className={`h-2 w-2 rounded-full ${dotClass}`} aria-hidden="true" />
        {label}
      </h3>
      <div className="flex min-h-0 flex-col">
        <ResultTable result={result} fill />
      </div>
    </section>
  )
}
