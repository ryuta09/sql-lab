/** 画面表示用の文字列 */
export function formatValue(v: unknown): string {
  if (v === null || v === undefined) return 'NULL'
  if (v instanceof Date) {
    const iso = v.toISOString()
    return iso.endsWith('T00:00:00.000Z') ? iso.slice(0, 10) : iso.replace('T', ' ').slice(0, 19)
  }
  if (typeof v === 'object') return JSON.stringify(v)
  return String(v)
}

