# SQL ドリル

ブラウザの中で PostgreSQL ([PGlite](https://pglite.dev/)) を動かして、SQL を練習する Web アプリです。
TanStack Start で作っています。

## 使い方

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # 正誤判定と全問題の正解SQLをテスト
pnpm build
```

## しくみ

- **SQL の実行**: `src/lib/sql-engine.ts`。データセットごとに PGlite を1つ起動し、毎回トランザクション内で実行してロールバックするので、`DELETE` などを試してもデータは元に戻ります。
- **正誤判定**: 正解SQLとあなたのSQLを同じデータで実行し、結果の表を比べます。列名(別名)と数値の型の違いは無視し、並び順は問題で `orderMatters: true` のときだけ比べます。
- **問題データ**: `src/problems/index.ts` (問題)、`src/problems/datasets.ts` (テーブルと初期データ)。
- **進み具合**: ブラウザの localStorage に保存します。書きかけの SQL も問題ごとに保存されます。

## 問題の追加

`src/problems/index.ts` の `problems` に1件追加し、`pnpm test` で正解SQLが通ることを確認します。
