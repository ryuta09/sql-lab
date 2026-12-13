import { Link, createFileRoute } from '@tanstack/react-router'
import { chapters, problems } from '#/problems'
import { resetProgress, useSolved } from '#/lib/progress'
import { chapterLabel, problemNumber } from '#/lib/numbering'
import { ProgressGrid } from '#/components/ProgressGrid'
import { CheckIcon, buttonPrimary } from '#/components/ui'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const solved = useSolved()
  const solvedCount = problems.filter((p) => solved.includes(p.id)).length
  const nextProblem = problems.find((p) => !solved.includes(p.id))

  return (
    <main className="mx-auto grid max-w-6xl gap-12 px-6 py-12 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-16">
      {/* 左: 説明と進み具合 */}
      <section className="lg:sticky lg:top-12 lg:self-start">
        <h1 className="text-[28px] leading-tight font-bold">SQL を手を動かして覚える</h1>
        <p className="mt-4 text-sm text-fg-2">
          問題を読んで SQL を書き、実行して結果を確かめます。答え合わせでは、正解の SQL
          と結果の表が同じかどうかを判定します。
        </p>

        <div className="mt-8 rounded-xl border border-line bg-card p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-fg-2">進み具合</span>
            <span className="font-mono text-sm text-fg-2 tabular-nums">
              <span className="text-2xl font-medium text-fg">{solvedCount}</span> / {problems.length}
            </span>
          </div>
          <div className="mt-4">
            <ProgressGrid solved={solved} />
          </div>

          {nextProblem ? (
            <div className="mt-6 border-t border-line pt-5">
              <p className="text-xs text-fg-3">{solvedCount === 0 ? '最初の問題' : '次の問題'}</p>
              <p className="mt-1 text-sm">
                <span className="mr-2 font-mono text-fg-3">{problemNumber(nextProblem)}</span>
                {nextProblem.title}
              </p>
              <Link
                to="/problems/$problemId"
                params={{ problemId: nextProblem.id }}
                className={`${buttonPrimary} mt-4`}
              >
                {solvedCount === 0 ? 'はじめる' : '続きから解く'}
              </Link>
            </div>
          ) : (
            <p className="mt-6 border-t border-line pt-5 text-sm text-fg-2">
              全 {problems.length} 問に正解しました。
            </p>
          )}
        </div>

        {solvedCount > 0 && (
          <button
            type="button"
            onClick={resetProgress}
            className="mt-3 text-xs text-fg-3 underline-offset-4 hover:text-fg-2 hover:underline"
          >
            進み具合をリセット
          </button>
        )}
      </section>

      {/* 右: 章ごとの問題 */}
      <div className="space-y-10">
        {chapters.map((chapter, ci) => {
          const items = problems.filter((p) => p.chapterId === chapter.id)
          const done = items.filter((p) => solved.includes(p.id)).length
          return (
            <section key={chapter.id}>
              <div className="flex items-baseline gap-3 border-b border-line pb-3">
                <span className="w-8 shrink-0 font-mono text-sm text-fg-3">{ci + 1}</span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-lg font-bold">{chapterLabel(chapter.title)}</h2>
                  <p className="text-xs text-fg-3">{chapter.description}</p>
                </div>
                <span className="font-mono text-xs text-fg-3 tabular-nums">
                  {done}/{items.length}
                </span>
              </div>
              <ul>
                {items.map((p) => {
                  const isDone = solved.includes(p.id)
                  return (
                    <li key={p.id} className="border-b border-line">
                      <Link
                        to="/problems/$problemId"
                        params={{ problemId: p.id }}
                        className="-mx-3 flex h-11 items-center gap-3 rounded-lg px-3 transition-colors duration-150 ease-out hover:bg-raised"
                      >
                        <span className="w-8 shrink-0 font-mono text-sm text-fg-3">
                          {problemNumber(p)}
                        </span>
                        <span className={`flex-1 truncate ${isDone ? 'text-fg-2' : ''}`}>
                          {p.title}
                        </span>
                        {isDone && (
                          <span className="flex items-center gap-1 text-xs text-accent">
                            <CheckIcon />
                            正解済み
                          </span>
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </main>
  )
}
