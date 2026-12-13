import { Link } from '@tanstack/react-router'
import { chapters, problems } from '#/problems'
import { problemNumber } from '#/lib/numbering'

/**
 * 進み具合を方眼のマス目で表す。1マス = 1問、章ごとにまとまる。
 * 解けたマスはアクセント色、いま開いている問題は枠で示す。
 */
export function ProgressGrid({
  solved,
  currentId,
  size = 'lg',
}: {
  solved: string[]
  currentId?: string
  size?: 'sm' | 'lg'
}) {
  const cell = size === 'lg' ? 'h-5 w-5 rounded' : 'h-3 w-3 rounded-[2px]'
  return (
    <div className={`flex flex-wrap ${size === 'lg' ? 'gap-3' : 'gap-2'}`}>
      {chapters.map((chapter) => (
        <div key={chapter.id} className={`flex ${'gap-0.5'}`}>
          {problems
            .filter((p) => p.chapterId === chapter.id)
            .map((p) => {
              const done = solved.includes(p.id)
              const current = p.id === currentId
              return (
                <Link
                  key={p.id}
                  to="/problems/$problemId"
                  params={{ problemId: p.id }}
                  title={`${problemNumber(p)} ${p.title}${done ? '(正解済み)' : ''}`}
                  aria-label={`${problemNumber(p)} ${p.title}${done ? '(正解済み)' : ''}`}
                  className={`${cell} border transition-colors duration-150 ease-out ${
                    done
                      ? 'border-accent bg-accent hover:bg-accent/80'
                      : 'border-line-strong bg-card hover:bg-raised'
                  } ${current ? 'outline-1 outline-offset-1 outline-fg' : ''}`}
                />
              )
            })}
        </div>
      ))}
    </div>
  )
}
