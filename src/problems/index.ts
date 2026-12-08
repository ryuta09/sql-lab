import type { Chapter, Problem } from './types'

export const chapters: Chapter[] = [
  { id: 'select', title: '1. データを取り出す', description: 'SELECT と WHERE の基本' },
  { id: 'filter', title: '2. 並べ替えと絞り込み', description: 'ORDER BY・LIMIT・IN・LIKE' },
  { id: 'aggregate', title: '3. 集計する', description: 'COUNT・SUM・AVG と GROUP BY・HAVING' },
  { id: 'join', title: '4. テーブルを結合する', description: 'INNER JOIN と LEFT JOIN' },
]

export const problems: Problem[] = [
  {
    id: 'select-all',
    chapterId: 'select',
    title: 'すべての商品を表示する',
    description: 'products テーブルのすべての列・すべての行を取り出してください。',
    datasetId: 'shop',
    answerSql: 'SELECT * FROM products;',
    orderMatters: false,
    hint: 'すべての列は * で指定できます。',
  },
  {
    id: 'select-columns',
    chapterId: 'select',
    title: '列を選んで表示する',
    description: 'products テーブルから、商品名 (name) と価格 (price) の2列だけを取り出してください。',
    datasetId: 'shop',
    answerSql: 'SELECT name, price FROM products;',
    orderMatters: false,
    hint: 'SELECT の後ろに列名をカンマ区切りで並べます。',
  },
  {
    id: 'where-number',
    chapterId: 'select',
    title: '数値で絞り込む',
    description: '価格が 2000 円以上の商品について、商品名 (name) と価格 (price) を取り出してください。',
    datasetId: 'shop',
    answerSql: 'SELECT name, price FROM products WHERE price >= 2000;',
    orderMatters: false,
    hint: 'WHERE price >= 2000 のように条件を書きます。',
  },
  {
    id: 'where-text',
    chapterId: 'select',
    title: '文字列で絞り込む',
    description: '住んでいる都道府県 (prefecture) が「東京都」の顧客の名前 (name) を取り出してください。',
    datasetId: 'shop',
    answerSql: "SELECT name FROM customers WHERE prefecture = '東京都';",
    orderMatters: false,
    hint: "文字列はシングルクォートで囲みます。例: '東京都'",
  },
  {
    id: 'order-limit',
    chapterId: 'filter',
    title: '高い順に上位3件',
    description:
      '価格が高い順に並べたとき、上位 3 件の商品名 (name) と価格 (price) を取り出してください。\n※ この問題は並び順も判定します。',
    datasetId: 'shop',
    answerSql: 'SELECT name, price FROM products ORDER BY price DESC LIMIT 3;',
    orderMatters: true,
    hint: 'ORDER BY 列名 DESC で降順、LIMIT で件数を制限できます。',
  },
  {
    id: 'where-in',
    chapterId: 'filter',
    title: '複数の候補で絞り込む',
    description:
      'カテゴリ (category) が「文房具」または「雑貨」で、価格が 1000 円未満の商品の商品名 (name)・カテゴリ (category)・価格 (price) を取り出してください。',
    datasetId: 'shop',
    answerSql:
      "SELECT name, category, price FROM products WHERE category IN ('文房具', '雑貨') AND price < 1000;",
    orderMatters: false,
    hint: "IN ('A', 'B') を使うと、OR を重ねずに書けます。",
  },
  {
    id: 'where-like',
    chapterId: 'filter',
    title: '部分一致で探す',
    description: '商品名 (name) に「ノート」を含む商品の商品名と価格 (price) を、価格の安い順に取り出してください。\n※ この問題は並び順も判定します。',
    datasetId: 'shop',
    answerSql: "SELECT name, price FROM products WHERE name LIKE '%ノート%' ORDER BY price;",
    orderMatters: true,
    hint: "LIKE '%ノート%' で「ノート」を含む文字列にマッチします。",
  },
  {
    id: 'group-count',
    chapterId: 'aggregate',
    title: 'カテゴリごとの商品数',
    description: 'カテゴリ (category) ごとに、カテゴリ名と商品数を取り出してください。',
    datasetId: 'shop',
    answerSql: 'SELECT category, COUNT(*) FROM products GROUP BY category;',
    orderMatters: false,
    hint: 'GROUP BY category でグループを作り、COUNT(*) で数えます。',
  },
  {
    id: 'group-having',
    chapterId: 'aggregate',
    title: '条件に合うグループだけ残す',
    description:
      'カテゴリ (category) ごとの平均価格を求め、平均価格が 1500 円以上のカテゴリについて、カテゴリ名と平均価格を取り出してください。\n平均価格は ROUND で小数点以下を四捨五入してください。',
    datasetId: 'shop',
    answerSql:
      'SELECT category, ROUND(AVG(price)) FROM products GROUP BY category HAVING AVG(price) >= 1500;',
    orderMatters: false,
    hint: 'グループに対する条件は WHERE ではなく HAVING に書きます。',
  },
  {
    id: 'join-basic',
    chapterId: 'join',
    title: '注文に顧客名をつける',
    description:
      'orders と customers を結合して、注文ID (orders.id)・顧客名 (customers.name)・注文日 (ordered_at) を取り出してください。',
    datasetId: 'shop',
    answerSql:
      'SELECT o.id, c.name, o.ordered_at FROM orders o JOIN customers c ON c.id = o.customer_id;',
    orderMatters: false,
    hint: 'JOIN customers ON customers.id = orders.customer_id のように結合条件を書きます。',
  },
  {
    id: 'join-sum',
    chapterId: 'join',
    title: '顧客ごとの購入金額',
    description:
      '顧客ごとの購入金額の合計 (価格 × 数量 の合計) を求め、顧客名 (name) と合計金額を、合計金額の多い順に取り出してください。注文のない顧客は含めなくてかまいません。\n※ この問題は並び順も判定します。',
    datasetId: 'shop',
    answerSql: `SELECT c.name, SUM(p.price * oi.quantity) AS total
FROM customers c
JOIN orders o ON o.customer_id = c.id
JOIN order_items oi ON oi.order_id = o.id
JOIN products p ON p.id = oi.product_id
GROUP BY c.id, c.name
ORDER BY total DESC;`,
    orderMatters: true,
    hint: '4つのテーブルを順に JOIN してから、顧客ごとに GROUP BY します。',
  },
  {
    id: 'left-join',
    chapterId: 'join',
    title: '一度も注文していない顧客',
    description: 'まだ一度も注文していない顧客の名前 (name) を取り出してください。',
    datasetId: 'shop',
    answerSql:
      'SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;',
    orderMatters: false,
    hint: 'LEFT JOIN すると、対応する注文がない行は orders 側の列が NULL になります。',
  },
]

export function getProblem(id: string) {
  return problems.find((p) => p.id === id)
}

export function getAdjacentProblems(id: string) {
  const i = problems.findIndex((p) => p.id === id)
  return { prev: problems[i - 1], next: problems[i + 1] }
}
