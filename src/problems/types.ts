export type Dataset = {
  id: string
  name: string
  /** テーブル作成とデータ投入のSQL */
  setupSql: string
}

export type Problem = {
  id: string
  chapterId: string
  title: string
  /** 問題文 (改行可) */
  description: string
  datasetId: string
  /** 正解SQLの一例。判定はこのSQLの結果と比べる */
  answerSql: string
  /** true のとき、行の並び順も一致する必要がある */
  orderMatters: boolean
  hint?: string
  /** 正解のSQLがなぜそうなるかの解説 (改行可)。正解後と解答例を開いたときに表示する */
  explanation: string
}

export type Chapter = {
  id: string
  title: string
  description: string
}
