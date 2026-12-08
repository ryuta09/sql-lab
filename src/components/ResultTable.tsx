import { formatValue } from '#/lib/format'
import type { QueryResult } from '#/lib/types'

export function ResultTable({ result, maxRows = 200 }: { result: QueryResult; maxRows?: number }) {
  if (result.columns.length === 0) {
    return (
      <p className="text-sm text-slate-400">
        {result.command ?? '実行'} が完了しました
        {result.affectedRows !== undefined ? ` (${result.affectedRows} 行に影響)` : ''}。
        練習用のため、変更は自動で元に戻ります。
      </p>
    )
  }
  const rows = result.rows.slice(0, maxRows)
  return (
    <div className="overflow-auto rounded-lg border border-slate-700">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-slate-800 text-slate-300">
          <tr>
            {result.columns.map((c, i) => (
              <th key={i} className="border-b border-slate-700 px-3 py-2 font-medium">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="odd:bg-slate-900 even:bg-slate-900/60">
              {row.map((v, j) => (
                <td
                  key={j}
                  className={`border-b border-slate-800 px-3 py-1.5 font-mono ${v === null ? 'text-slate-500 italic' : ''}`}
                >
                  {formatValue(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="bg-slate-800/60 px-3 py-1 text-xs text-slate-400">
        {result.rows.length} 行{result.rows.length > maxRows ? ` (先頭 ${maxRows} 行を表示)` : ''}
      </p>
    </div>
  )
}
