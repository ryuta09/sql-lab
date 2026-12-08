export type QueryResult = {
  columns: string[]
  rows: unknown[][]
  command?: string
  affectedRows?: number
}

export type RunOutcome =
  | { ok: true; result: QueryResult; elapsedMs: number }
  | { ok: false; error: string }

export type JudgeOutcome =
  | { status: 'correct'; user: QueryResult; expected: QueryResult }
  | { status: 'wrong'; reason: string; user: QueryResult; expected: QueryResult }
  | { status: 'error'; error: string }

export type TableInfo = { name: string; columns: { name: string; type: string }[] }
