import { describe, expect, it } from 'vitest'
import { describeTables, judge, runSql } from './sql-engine'
import { mainTableName, problems } from '#/problems'
import { datasets } from '#/problems/datasets'

describe('problems', () => {
  for (const p of problems) {
    it(`${p.id}: 正解SQLが正解と判定され、結果が空でない`, async () => {
      const r = await judge(datasets[p.datasetId], p, p.answerSql)
      expect(r.status).toBe('correct')
      if (r.status === 'correct') expect(r.expected.rows.length).toBeGreaterThan(0)
    })
  }
  it('最初に開くテーブルが、どの問題でも実在する', async () => {
    for (const p of problems) {
      const tables = await describeTables(datasets[p.datasetId])
      expect(tables.map((t) => t.name), p.id).toContain(mainTableName(p))
    }
  })
  it('問題IDが重複しない', () => {
    expect(new Set(problems.map((p) => p.id)).size).toBe(problems.length)
  })
})

describe('judge', () => {
  const ds = datasets.shop
  const byId = (id: string) => problems.find((p) => p.id === id)!

  it('列の別名や型の違いは許容する', async () => {
    const r = await judge(ds, byId('group-having'), `
      SELECT category AS c, ROUND(AVG(price))::int AS avg_price
      FROM products GROUP BY category HAVING AVG(price) >= 1500`)
    expect(r.status).toBe('correct')
  })

  it('並び順を問わない問題では順番が違っても正解', async () => {
    const r = await judge(ds, byId('select-columns'), 'SELECT name, price FROM products ORDER BY price')
    expect(r.status).toBe('correct')
  })

  it('並び順を問う問題では順番違いを不正解にする', async () => {
    const r = await judge(ds, byId('where-like'), "SELECT name, price FROM products WHERE name LIKE '%ノート%' ORDER BY price DESC")
    expect(r.status).toBe('wrong')
    if (r.status === 'wrong') expect(r.reason).toContain('並び順')
  })

  it('行数の違いを伝える', async () => {
    const r = await judge(ds, byId('where-number'), 'SELECT name, price FROM products WHERE price > 1000')
    expect(r.status).toBe('wrong')
    if (r.status === 'wrong') expect(r.reason).toContain('行の数')
  })

  it('文法エラーはエラーとして返す', async () => {
    const r = await judge(ds, byId('select-all'), 'SELEC * FROM products')
    expect(r.status).toBe('error')
  })

  it('DELETE してもデータは元に戻る', async () => {
    const del = await runSql(ds, 'DELETE FROM order_items')
    expect(del.ok).toBe(true)
    const r = await runSql(ds, 'SELECT COUNT(*) FROM order_items')
    expect(r.ok && r.result.rows[0][0]).toBe(17)
  })

  it('トランザクション制御文は拒否する', async () => {
    const r = await runSql(ds, 'BEGIN; DELETE FROM products; COMMIT;')
    expect(r.ok).toBe(false)
  })

  it("文字列中の 'commit' は拒否しない", async () => {
    const r = await runSql(ds, "SELECT 'commit' AS word")
    expect(r.ok).toBe(true)
  })
})
