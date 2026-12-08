import { Link, createFileRoute } from '@tanstack/react-router'
import { chapters, problems } from '#/problems'
import { resetProgress, useSolved } from '#/lib/progress'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const solved = useSolved()
  const solvedCount = problems.filter((p) => solved.includes(p.id)).length
  const percent = Math.round((solvedCount / problems.length) * 100)
  const nextProblem = problems.find((p) => !solved.includes(p.id))

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <section className="mb-10">
        <h1 className="text-3xl font-bold">SQL を手を動かして覚える</h1>
        <p className="mt-3 text-slate-300">
          問題を読んで SQL を書き、実行して結果を確かめましょう。答え合わせでは、正解の SQL
          と結果の表が同じかどうかを判定します。
        </p>
        <div className="mt-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-slate-400">進み具合</span>
            <span className="text-sm">
              <strong className="text-xl">{solvedCount}</strong> / {problems.length} 問
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div className="h-full bg-emerald-500 transition-all" style={{ width: `${percent}%` }} />
          </div>
          <div className="mt-4 flex items-center gap-4">
            {nextProblem && (
              <Link
                to="/problems/$problemId"
                params={{ problemId: nextProblem.id }}
                className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500"
              >
                {solvedCount === 0 ? 'はじめる' : '続きから解く'}
              </Link>
            )}
            {solvedCount > 0 && (
              <button
                type="button"
                onClick={resetProgress}
                className="text-xs text-slate-500 underline hover:text-slate-300"
              >
                進み具合をリセット
              </button>
            )}
          </div>
        </div>
      </section>

      {chapters.map((chapter) => (
        <section key={chapter.id} className="mb-8">
          <h2 className="text-xl font-semibold">{chapter.title}</h2>
          <p className="mb-3 text-sm text-slate-400">{chapter.description}</p>
          <ul className="divide-y divide-slate-800 overflow-hidden rounded-xl border border-slate-800">
            {problems
              .filter((p) => p.chapterId === chapter.id)
              .map((p) => {
                const done = solved.includes(p.id)
                return (
                  <li key={p.id}>
                    <Link
                      to="/problems/$problemId"
                      params={{ problemId: p.id }}
                      className="flex items-center gap-3 bg-slate-900 px-4 py-3 hover:bg-slate-800"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                          done ? 'bg-emerald-600 text-white' : 'border border-slate-600 text-slate-500'
                        }`}
                        aria-label={done ? '正解済み' : '未回答'}
                      >
                        {done ? '✓' : ''}
                      </span>
                      <span>{p.title}</span>
                    </Link>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </main>
  )
}
