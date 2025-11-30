# SQL Learning Demo

ブラウザ上で動作するインタラクティブなSQL学習プラットフォームです。サーバーやデータベースのインストールなしで、SQLクエリの練習ができます。

## 特徴

- **サーバーレス**: sql.js (SQLite WebAssembly) を使用し、すべての処理がブラウザ内で完結
- **サンプルデータセット**: 従業員管理システムとECサイトの2つのデータセットを用意
- **SQLエディタ**: CodeMirrorによるシンタックスハイライト対応のエディタ
- **サンプルクエリ**: SELECT基礎からJOIN、サブクエリまで30以上のサンプルクエリ
- **スキーマビューア**: テーブル構造、カラム型、主キー、外部キーの視覚的表示
- **結果エクスポート**: クエリ結果をCSV形式でダウンロード可能

## スクリーンショット

アプリケーションは以下の機能を提供します:

- SQLエディタ（Ctrl/Cmd + Enter で実行）
- 展開可能なサンプルクエリカテゴリ
- データベーススキーマブラウザ
- ページネーション付き結果テーブル

## 技術スタック

| カテゴリ | 技術 |
|---------|------|
| フレームワーク | React 18 + TypeScript |
| ビルドツール | Vite |
| スタイリング | Tailwind CSS |
| SQLエンジン | sql.js (SQLite WebAssembly) |
| コードエディタ | CodeMirror 6 |

## セットアップ

### 必要条件

- Node.js 18以上
- npm

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>
cd sql-demo

# 依存関係をインストール
npm install

# 開発サーバーを起動
npm run dev
```

ブラウザで http://localhost:5173 にアクセスしてください。

## 利用可能なスクリプト

| コマンド | 説明 |
|---------|------|
| `npm run dev` | 開発サーバーを起動（HMR対応） |
| `npm run build` | 本番用にビルド |
| `npm run preview` | ビルド結果をプレビュー |
| `npm run lint` | ESLintでコードをチェック |

## プロジェクト構成

```
sql-demo/
├── src/
│   ├── components/      # Reactコンポーネント
│   │   ├── SqlEditor.tsx       # SQLエディタ
│   │   ├── ResultTable.tsx     # 結果テーブル
│   │   ├── SampleQueries.tsx   # サンプルクエリ
│   │   └── TableSchema.tsx     # スキーマビューア
│   ├── hooks/           # カスタムフック
│   │   └── useDatabase.ts      # DB操作フック
│   ├── lib/             # ユーティリティ
│   │   ├── database.ts         # sql.jsラッパー
│   │   └── sampleData.ts       # サンプルデータ
│   ├── App.tsx          # メインコンポーネント
│   └── main.tsx         # エントリーポイント
├── public/
│   └── sql-wasm.wasm    # SQLite WASMバイナリ
└── index.html
```

## サンプルデータセット

### 従業員管理システム

| テーブル | 説明 |
|---------|------|
| departments | 部署マスタ（4件） |
| employees | 従業員情報（10件） |
| projects | プロジェクト情報（5件） |
| employee_projects | 従業員-プロジェクト紐付け（12件） |

### ECサイト

| テーブル | 説明 |
|---------|------|
| products | 商品マスタ（10件） |
| customers | 顧客情報（8件） |
| orders | 注文情報（10件） |
| order_items | 注文明細（20件） |

## サンプルクエリカテゴリ

1. **SELECT基礎** - 基本的なデータ取得
2. **WHERE句** - 条件指定
3. **並び替え** - ORDER BY
4. **集計関数** - COUNT, SUM, AVG, MAX, MIN
5. **GROUP BY** - グループ化とHAVING
6. **JOIN** - テーブル結合
7. **サブクエリ** - ネストしたクエリ

## ブラウザ対応

WebAssemblyをサポートするモダンブラウザで動作します:

- Chrome
- Firefox
- Safari
- Edge

## ライセンス

MIT
