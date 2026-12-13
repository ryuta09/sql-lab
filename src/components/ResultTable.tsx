import { formatValue } from '#/lib/format'
import type { QueryResult } from '#/lib/types'

const isNumeric = (v: unknown) => typeof v === 'number' || typeof v === 'bigint'

/**
 * psql の出力のような、罫線の少ない等幅の表。
 * fill を付けると親の高さいっぱいに広がり、はみ出た分は表の中でスクロールする
 */
export function ResultTable({
  result,
  maxRows = 200,
  fill = false,
}: {
  result: QueryResult
  maxRows?: number
  fill?: boolean
}) {
  if (result.columns.length === 0) {
    return (
      <p className="text-sm text-fg-2">
        {result.command ?? '実行'} が完了しました
        {result.affectedRows !== undefined ? ` (${result.affectedRows} 行に影響)` : ''}。
        練習用のため、変更は自動で元に戻ります。
      </p>
    )
  }
  const rows = result.rows.slice(0, maxRows)
  // 列ごとに、値がすべて数値なら右寄せにする
  const numericCols = result.columns.map((_, j) =>
    rows.length > 0 && rows.every((r) => r[j] === null || isNumeric(r[j])),
  )
  return (
    <div className={fill ? 'flex h-full min-h-0 flex-col' : ''}>
      <div className={fill ? 'min-h-0 flex-1 overflow-auto' : 'max-h-[480px] overflow-auto'}>
        <table className="w-full border-collapse font-mono text-[13px] tabular-nums">
          <thead className="sticky top-0 bg-card">
            <tr>
              {result.columns.map((c, j) => (
                <th
                  key={j}
                  className={`border-b border-line-strong px-3 py-2 font-medium whitespace-nowrap text-fg-2 ${
                    numericCols[j] ? 'text-right' : 'text-left'
                  }`}
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i} className="transition-colors duration-150 ease-out hover:bg-raised">
                {row.map((v, j) => (
                  <td
                    key={j}
                    className={`border-b border-line px-3 py-1.5 whitespace-nowrap ${
                      numericCols[j] ? 'text-right' : ''
                    } ${v === null ? 'text-fg-3' : ''}`}
                  >
                    {formatValue(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="px-3 pt-2 font-mono text-xs text-fg-3">
        ({result.rows.length} 行{result.rows.length > maxRows ? `、先頭 ${maxRows} 行を表示` : ''})
      </p>
    </div>
  )
}
