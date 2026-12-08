import type { Dataset } from './types'

export const shopDataset: Dataset = {
  id: 'shop',
  name: 'ネットショップ',
  setupSql: `
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  prefecture TEXT NOT NULL,
  registered_at DATE NOT NULL
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  ordered_at DATE NOT NULL
);

CREATE TABLE order_items (
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL,
  PRIMARY KEY (order_id, product_id)
);

INSERT INTO customers VALUES
  (1, '佐藤 花子', '東京都', '2025-01-15'),
  (2, '鈴木 一郎', '大阪府', '2025-02-03'),
  (3, '高橋 美咲', '東京都', '2025-03-21'),
  (4, '田中 健太', '福岡県', '2025-04-10'),
  (5, '伊藤 さくら', '北海道', '2025-05-05'),
  (6, '渡辺 翔', '東京都', '2025-06-18'),
  (7, '山本 結衣', '愛知県', '2025-07-01'),
  (8, '中村 大輔', '大阪府', '2025-08-22');

INSERT INTO products VALUES
  (1, 'A5ノート', '文房具', 280),
  (2, 'ボールペン 3本セット', '文房具', 450),
  (3, 'はじめてのSQL', '書籍', 2480),
  (4, 'データベース設計入門', '書籍', 3200),
  (5, 'マグカップ', '雑貨', 1200),
  (6, 'リングノート', '文房具', 380),
  (7, 'ワイヤレスマウス', '家電', 2980),
  (8, 'USBメモリ 64GB', '家電', 1580),
  (9, '小説 夜明けの街', '書籍', 1650),
  (10, 'トートバッグ', '雑貨', 1980);

INSERT INTO orders VALUES
  (1, 1, '2025-09-01'),
  (2, 2, '2025-09-03'),
  (3, 1, '2025-09-10'),
  (4, 3, '2025-09-12'),
  (5, 4, '2025-09-15'),
  (6, 2, '2025-10-02'),
  (7, 6, '2025-10-05'),
  (8, 3, '2025-10-20'),
  (9, 7, '2025-11-01'),
  (10, 1, '2025-11-11');

INSERT INTO order_items VALUES
  (1, 1, 3), (1, 3, 1),
  (2, 7, 1),
  (3, 5, 2), (3, 2, 1),
  (4, 4, 1), (4, 9, 1),
  (5, 8, 2),
  (6, 6, 5), (6, 1, 2),
  (7, 10, 1), (7, 5, 1),
  (8, 3, 1),
  (9, 2, 2), (9, 8, 1),
  (10, 7, 1), (10, 4, 1);
`,
}

export const datasets: Record<string, Dataset> = {
  [shopDataset.id]: shopDataset,
}
