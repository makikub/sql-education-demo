/**
 * サンプルデータセット
 * 1. 従業員管理システム (employees, departments, projects)
 * 2. ECサイト (products, customers, orders, order_items)
 */

// ======================
// 1. 従業員管理システム
// ======================

export const EMPLOYEE_SCHEMA = `
-- 部署テーブル
CREATE TABLE IF NOT EXISTS departments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  location TEXT NOT NULL
);

-- 従業員テーブル
CREATE TABLE IF NOT EXISTS employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  department_id INTEGER,
  salary INTEGER NOT NULL,
  hire_date TEXT NOT NULL,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- プロジェクトテーブル
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  department_id INTEGER,
  budget INTEGER NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- 従業員プロジェクト割り当てテーブル
CREATE TABLE IF NOT EXISTS employee_projects (
  employee_id INTEGER,
  project_id INTEGER,
  role TEXT NOT NULL,
  PRIMARY KEY (employee_id, project_id),
  FOREIGN KEY (employee_id) REFERENCES employees(id),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);
`;

export const EMPLOYEE_DATA = `
-- 部署データ
INSERT OR IGNORE INTO departments (name, location) VALUES
  ('開発部', '東京'),
  ('営業部', '大阪'),
  ('人事部', '東京'),
  ('マーケティング部', '福岡');

-- 従業員データ
INSERT OR IGNORE INTO employees (name, email, department_id, salary, hire_date) VALUES
  ('山田太郎', 'yamada.taro@example.com', 1, 6000000, '2020-04-01'),
  ('鈴木花子', 'suzuki.hanako@example.com', 1, 5500000, '2021-07-15'),
  ('佐藤健', 'sato.ken@example.com', 2, 5800000, '2019-10-01'),
  ('田中美咲', 'tanaka.misaki@example.com', 2, 5200000, '2022-01-10'),
  ('伊藤誠', 'ito.makoto@example.com', 3, 5000000, '2020-08-20'),
  ('渡辺愛', 'watanabe.ai@example.com', 1, 6500000, '2018-05-15'),
  ('高橋翔', 'takahashi.sho@example.com', 4, 5400000, '2021-03-01'),
  ('小林由美', 'kobayashi.yumi@example.com', 3, 4800000, '2022-06-01'),
  ('加藤大輔', 'kato.daisuke@example.com', 2, 6200000, '2017-11-10'),
  ('吉田麻衣', 'yoshida.mai@example.com', 4, 5600000, '2020-09-05');

-- プロジェクトデータ
INSERT OR IGNORE INTO projects (name, department_id, budget, start_date, end_date) VALUES
  ('新ECサイト開発', 1, 50000000, '2024-01-10', '2024-12-31'),
  ('顧客管理システム刷新', 1, 30000000, '2024-03-01', '2024-09-30'),
  ('春季営業キャンペーン', 2, 15000000, '2024-02-01', '2024-05-31'),
  ('採用システム導入', 3, 8000000, '2024-04-01', NULL),
  ('ブランドリニューアル', 4, 20000000, '2024-01-15', '2024-08-31');

-- 従業員プロジェクト割り当て
INSERT OR IGNORE INTO employee_projects (employee_id, project_id, role) VALUES
  (1, 1, 'プロジェクトマネージャー'),
  (2, 1, 'バックエンドエンジニア'),
  (6, 1, 'テックリード'),
  (6, 2, 'プロジェクトマネージャー'),
  (2, 2, 'バックエンドエンジニア'),
  (3, 3, 'リーダー'),
  (4, 3, 'メンバー'),
  (9, 3, 'メンバー'),
  (5, 4, 'プロジェクトマネージャー'),
  (8, 4, 'メンバー'),
  (7, 5, 'リーダー'),
  (10, 5, 'メンバー');
`;

// ======================
// 2. ECサイト
// ======================

export const ECOMMERCE_SCHEMA = `
-- 商品テーブル
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL,
  description TEXT
);

-- 顧客テーブル
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  address TEXT,
  registration_date TEXT NOT NULL
);

-- 注文テーブル
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL,
  order_date TEXT NOT NULL,
  status TEXT NOT NULL,
  total_amount INTEGER NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

-- 注文詳細テーブル
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  price INTEGER NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`;

export const ECOMMERCE_DATA = `
-- 商品データ
INSERT OR IGNORE INTO products (name, category, price, stock, description) VALUES
  ('ノートパソコン ProBook 15', '電子機器', 128000, 25, '15インチ、Core i7、16GB RAM、512GB SSD'),
  ('ワイヤレスマウス', '電子機器', 2800, 150, 'Bluetooth対応、静音設計'),
  ('USB-Cハブ', '電子機器', 4500, 80, '7ポート、4K対応'),
  ('デスクチェア エルゴ Pro', '家具', 35000, 15, '腰痛対策、高さ調整機能付き'),
  ('スタンディングデスク', '家具', 52000, 8, '電動昇降、メモリ機能付き'),
  ('コーヒーメーカー DX', '家電', 18000, 30, 'ドリップ式、保温機能付き'),
  ('ステンレスタンブラー', '雑貨', 2200, 200, '真空二重構造、500ml'),
  ('プログラミング入門書', '書籍', 3200, 50, '初心者向け、JavaScript/TypeScript'),
  ('機械学習実践ガイド', '書籍', 4800, 35, 'Python、実践例豊富'),
  ('ノイズキャンセリングイヤホン', '電子機器', 24000, 45, 'ANC機能、30時間再生');

-- 顧客データ
INSERT OR IGNORE INTO customers (name, email, phone, address, registration_date) VALUES
  ('山田太郎', 'yamada@example.com', '090-1234-5678', '東京都渋谷区1-2-3', '2023-01-15'),
  ('鈴木花子', 'suzuki@example.com', '080-2345-6789', '大阪府大阪市北区4-5-6', '2023-03-22'),
  ('佐藤健', 'sato@example.com', '090-3456-7890', '神奈川県横浜市西区7-8-9', '2023-05-10'),
  ('田中美咲', 'tanaka@example.com', '080-4567-8901', '愛知県名古屋市中区10-11-12', '2023-07-08'),
  ('伊藤誠', 'ito@example.com', '090-5678-9012', '福岡県福岡市博多区13-14-15', '2023-09-18'),
  ('渡辺愛', 'watanabe@example.com', '080-6789-0123', '東京都新宿区16-17-18', '2023-11-25'),
  ('高橋翔', 'takahashi@example.com', '090-7890-1234', '北海道札幌市中央区19-20-21', '2024-01-12'),
  ('小林由美', 'kobayashi@example.com', '080-8901-2345', '京都府京都市下京区22-23-24', '2024-02-28');

-- 注文データ
INSERT OR IGNORE INTO orders (customer_id, order_date, status, total_amount) VALUES
  (1, '2024-10-15', '配送済み', 130800),
  (1, '2024-11-20', '配送中', 6700),
  (2, '2024-10-22', '配送済み', 87000),
  (3, '2024-11-01', '配送済み', 24000),
  (4, '2024-11-05', '配送済み', 8000),
  (5, '2024-11-10', '配送中', 52000),
  (6, '2024-11-15', '配送済み', 20200),
  (7, '2024-11-18', '処理中', 159000),
  (8, '2024-11-22', '配送中', 54200),
  (2, '2024-11-25', '処理中', 3200);

-- 注文詳細データ
INSERT OR IGNORE INTO order_items (order_id, product_id, quantity, price) VALUES
  -- 注文1: 山田太郎
  (1, 1, 1, 128000),
  (1, 2, 1, 2800),
  -- 注文2: 山田太郎
  (2, 3, 1, 4500),
  (2, 7, 1, 2200),
  -- 注文3: 鈴木花子
  (3, 5, 1, 52000),
  (3, 4, 1, 35000),
  -- 注文4: 佐藤健
  (4, 10, 1, 24000),
  -- 注文5: 田中美咲
  (5, 8, 1, 3200),
  (5, 9, 1, 4800),
  -- 注文6: 伊藤誠
  (6, 5, 1, 52000),
  -- 注文7: 渡辺愛
  (7, 6, 1, 18000),
  (7, 7, 1, 2200),
  -- 注文8: 高橋翔
  (8, 1, 1, 128000),
  (8, 3, 1, 4500),
  (8, 2, 1, 2800),
  (8, 10, 1, 24000),
  -- 注文9: 小林由美
  (9, 5, 1, 52000),
  (9, 7, 1, 2200),
  -- 注文10: 鈴木花子
  (10, 8, 1, 3200);
`;

// ======================
// データセット定義
// ======================

export interface DatasetDefinition {
  id: string;
  name: string;
  description: string;
  schema: string;
  data: string;
  tables: string[];
}

export const DATASETS: DatasetDefinition[] = [
  {
    id: 'employee',
    name: '従業員管理システム',
    description: '部署、従業員、プロジェクトの管理データ',
    schema: EMPLOYEE_SCHEMA,
    data: EMPLOYEE_DATA,
    tables: ['departments', 'employees', 'projects', 'employee_projects'],
  },
  {
    id: 'ecommerce',
    name: 'ECサイト',
    description: '商品、顧客、注文の管理データ',
    schema: ECOMMERCE_SCHEMA,
    data: ECOMMERCE_DATA,
    tables: ['products', 'customers', 'orders', 'order_items'],
  },
];

/**
 * すべてのデータセットを初期化するSQL
 */
export function getAllDatasetSQL(): string {
  return DATASETS.map((dataset) => dataset.schema + '\n' + dataset.data).join(
    '\n\n'
  );
}

/**
 * 特定のデータセットを初期化するSQL
 */
export function getDatasetSQL(datasetId: string): string {
  const dataset = DATASETS.find((d) => d.id === datasetId);
  if (!dataset) {
    throw new Error(`Dataset not found: ${datasetId}`);
  }
  return dataset.schema + '\n' + dataset.data;
}
