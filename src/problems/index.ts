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
    explanation:
      'SELECT 列 FROM テーブル が SQL の基本の形です。* は「すべての列」を表します。\n手早く中身を見るには便利ですが、実務のコードでは必要な列だけを書くのが普通です。テーブルに列が増えたとき、* だと結果の形が勝手に変わってしまうからです。',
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
    explanation:
      'SELECT の後ろに書いた順番で、結果の列が並びます。SELECT price, name と書けば price が先に来ます。\nこのアプリの判定は列名を比べず、列の順番と中身を比べます。そのため列の順番が逆だと不正解になります。',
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
    explanation:
      'WHERE は「行を残す条件」です。条件が真になる行だけが結果に残ります。\n比較演算子は = <> < <= > >= です。「以上」は >=、「より大きい」は > なので、境界の 2000 円ちょうどを含むかどうかに注意しましょう。',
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
    explanation:
      "SQL では文字列をシングルクォート ' で囲みます。ダブルクォート \" は列名やテーブル名を囲む記号なので、\"東京都\" と書くと「東京都という名前の列」として扱われ、エラーになります。\n= での比較は完全一致です。「東京」では「東京都」に一致しません。",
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
    explanation:
      'SQL は ORDER BY で並べ替えてから LIMIT で先頭の行を取ります。ORDER BY を書かないと行の順番は保証されないので、LIMIT だけでは「上位」になりません。\nDESC は降順、ASC (省略時の既定) は昇順です。同じ価格の商品が境目にあると、どちらが残るかは決まらないことにも注意しましょう。',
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
    explanation:
      "IN ('文房具', '雑貨') は category = '文房具' OR category = '雑貨' と同じ意味です。\nOR で書くときは括弧が必要です。AND は OR より先に結びつくので、category = '文房具' OR category = '雑貨' AND price < 1000 と書くと「文房具すべて」または「1000 円未満の雑貨」になってしまいます。IN を使うとこの落とし穴を避けられます。",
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
    explanation:
      "LIKE では % が「0文字以上の何か」、_ が「ちょうど1文字」を表します。'ノート%' なら前方一致、'%ノート' なら後方一致です。\nWHERE で絞り込んだあとに ORDER BY で並べるので、句は SELECT → FROM → WHERE → ORDER BY の順に書きます。ORDER BY price は昇順 (ASC) が既定です。",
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
    explanation:
      'GROUP BY category は、category の値が同じ行を1つのグループにまとめます。結果はグループごとに1行になります。\nこのとき SELECT に書けるのは、GROUP BY に書いた列と、COUNT・SUM などの集計関数だけです。SELECT category, name と書くと、グループ内のどの name を出すか決まらないのでエラーになります。\nCOUNT(*) は行数を数えます。COUNT(列) は、その列が NULL でない行だけを数えます。',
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
    explanation:
      'SQL は FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY の順に処理されます。\nWHERE はグループを作る前の「1行ずつ」に対する条件なので、まだ計算されていない AVG(price) は使えません。グループを作ったあとの条件は HAVING に書きます。\nSELECT はさらに後で処理されるため、HAVING の中では SELECT で付けた別名を使わず、AVG(price) をもう一度書いています。',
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
    explanation:
      'JOIN (INNER JOIN) は ON の条件に合う行どうしをつなげます。ここでは orders.customer_id が customers.id と一致する組み合わせを作っています。\norders o のように付けた短い名前 (別名) で、o.id・c.name と書けます。id や name は両方のテーブルにあるので、どちらの列かを必ず書き分けます。\nON を書き忘れると、すべての組み合わせ (注文数 × 顧客数) の行ができてしまいます。',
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
    explanation:
      '金額を出すには、顧客 → 注文 → 注文明細 → 商品 と4つのテーブルをたどる必要があります。JOIN を重ねると「注文明細1行につき1行」の表ができ、各行に顧客名と価格が付きます。そこで GROUP BY すると、SUM(p.price * oi.quantity) が顧客ごとの合計になります。\nGROUP BY に c.name だけでなく c.id も入れているのは、同じ名前の別人を1人にまとめてしまわないためです。\nSELECT で付けた別名 total は、SELECT より後に処理される ORDER BY では使えます。',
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
    explanation:
      'LEFT JOIN は左側 (customers) の行をすべて残します。対応する注文がない顧客にも1行でき、orders 側の列はすべて NULL になります。その行だけを WHERE o.id IS NULL で取り出しています。\nNULL は = では比べられません。o.id = NULL は真にならないので、必ず IS NULL と書きます。\n同じことは NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id) でも書けます。',
  },
]

export function getProblem(id: string) {
  return problems.find((p) => p.id === id)
}

export function getAdjacentProblems(id: string) {
  const i = problems.findIndex((p) => p.id === id)
  return { prev: problems[i - 1], next: problems[i + 1] }
}

/** 問題の中心になるテーブル。正解SQLで最初に FROM に書かれたもの */
export function mainTableName(problem: Problem) {
  return problem.answerSql.match(/\bFROM\s+(\w+)/i)?.[1] ?? null
}
