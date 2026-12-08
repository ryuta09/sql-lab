import { PGlite } from '@electric-sql/pglite'
import type { Dataset, Problem } from '#/problems/types'
import type { JudgeOutcome, QueryResult, RunOutcome, TableInfo } from './types'

export * from './types'

const dbCache = new Map<string, Promise<PGlite>>()

/** データセットごとに PGlite を1つ作り、初期データを投入して使い回す */
function getDb(dataset: Dataset): Promise<PGlite> {
  let db = dbCache.get(dataset.id)
  if (!db) {
    db = (async () => {
      const pg = new PGlite()
      await pg.exec(dataset.setupSql)
      return pg
    })()
    dbCache.set(dataset.id, db)
  }
  return db
}

/** 先読み用。画面表示時に呼んでおくと、最初の実行が速くなる */
export function warmUp(dataset: Dataset) {
  return getDb(dataset).then(() => undefined)
}

const TX_CONTROL = /\b(BEGIN|COMMIT|ROLLBACK|START\s+TRANSACTION|SAVEPOINT|END)\s*(;|$|\s)/i

class Rollback extends Error {}

/**
 * SQL を実行し、最後の文の結果を返す。
 * 毎回トランザクション内で実行してロールバックするため、
 * INSERT や DELETE を試してもデータは元に戻る。
 */
export async function runSql(dataset: Dataset, sql: string): Promise<RunOutcome> {
  if (!sql.trim()) return { ok: false, error: 'SQL を入力してください。' }
  if (TX_CONTROL.test(stripLiterals(sql))) {
    return {
      ok: false,
      error: 'BEGIN / COMMIT / ROLLBACK などのトランザクション制御文は使えません。',
    }
  }
  const db = await getDb(dataset)
  const started = performance.now()
  let results: Awaited<ReturnType<PGlite['exec']>> = []
  try {
    await db.transaction(async (tx) => {
      results = await tx.exec(sql, { rowMode: 'array' })
      throw new Rollback()
    })
  } catch (e) {
    if (!(e instanceof Rollback)) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) }
    }
  }
  const elapsedMs = performance.now() - started
  const last = results[results.length - 1]
  if (!last) return { ok: false, error: '実行できる文がありませんでした。' }
  return {
    ok: true,
    elapsedMs,
    result: {
      columns: last.fields.map((f) => f.name),
      rows: last.rows as unknown as unknown[][],
      command: (last as { command?: string }).command,
      affectedRows: last.affectedRows,
    },
  }
}

/** 文字列リテラルとコメントを取り除く (トランザクション制御文の検出用) */
function stripLiterals(sql: string) {
  return sql
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/--[^\n]*/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

export async function judge(
  dataset: Dataset,
  problem: Problem,
  userSql: string,
): Promise<JudgeOutcome> {
  const expectedRun = await runSql(dataset, problem.answerSql)
  if (!expectedRun.ok) {
    return { status: 'error', error: `正解SQLの実行に失敗しました: ${expectedRun.error}` }
  }
  const userRun = await runSql(dataset, userSql)
  if (!userRun.ok) return { status: 'error', error: userRun.error }

  const expected = expectedRun.result
  const user = userRun.result
  const reason = compareResults(expected, user, problem.orderMatters)
  if (reason) return { status: 'wrong', reason, user, expected }
  return { status: 'correct', user, expected }
}

/** 結果が一致すれば null、違えば理由を返す。列名 (別名) は比べない */
export function compareResults(
  expected: QueryResult,
  actual: QueryResult,
  orderMatters: boolean,
): string | null {
  if (expected.columns.length !== actual.columns.length) {
    return `列の数が違います (期待: ${expected.columns.length} 列 / あなたの結果: ${actual.columns.length} 列)。`
  }
  if (expected.rows.length !== actual.rows.length) {
    return `行の数が違います (期待: ${expected.rows.length} 行 / あなたの結果: ${actual.rows.length} 行)。`
  }
  const exp = expected.rows.map(rowKey)
  const act = actual.rows.map(rowKey)
  const sortedEqual = arraysEqual([...exp].sort(), [...act].sort())
  if (!sortedEqual) return '行の内容が違います。条件や列の順番を見直してみましょう。'
  if (orderMatters && !arraysEqual(exp, act)) {
    return '行の内容は合っていますが、並び順が違います。'
  }
  return null
}

function arraysEqual(a: string[], b: string[]) {
  return a.length === b.length && a.every((v, i) => v === b[i])
}

function rowKey(row: unknown[]) {
  return JSON.stringify(row.map(normalizeValue))
}

/** 型の違い (numeric と integer など) を吸収して比較用の文字列にする */
export function normalizeValue(v: unknown): string {
  if (v === null || v === undefined) return 'NULL'
  if (typeof v === 'number' || typeof v === 'bigint') return canonicalNumber(Number(v))
  if (typeof v === 'string') {
    return /^-?\d+(\.\d+)?$/.test(v) ? canonicalNumber(Number(v)) : `s:${v}`
  }
  if (typeof v === 'boolean') return v ? 'true' : 'false'
  if (v instanceof Date) return `d:${v.toISOString()}`
  return `j:${JSON.stringify(v)}`
}

function canonicalNumber(n: number) {
  return `n:${Number.isInteger(n) ? n : Number(n.toFixed(6))}`
}


/** データセットのテーブル定義を取得する */
export async function describeTables(dataset: Dataset): Promise<TableInfo[]> {
  const db = await getDb(dataset)
  const res = await db.query<{ table_name: string; column_name: string; data_type: string }>(
    `SELECT c.table_name, c.column_name, c.data_type
     FROM information_schema.columns c
     JOIN information_schema.tables t
       ON t.table_name = c.table_name AND t.table_schema = c.table_schema
     WHERE c.table_schema = 'public' AND t.table_type = 'BASE TABLE'
     ORDER BY t.table_name, c.ordinal_position`,
  )
  const map = new Map<string, TableInfo>()
  for (const r of res.rows) {
    if (!map.has(r.table_name)) map.set(r.table_name, { name: r.table_name, columns: [] })
    map.get(r.table_name)!.columns.push({ name: r.column_name, type: r.data_type })
  }
  return [...map.values()]
}
