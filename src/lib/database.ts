import type { Database, SqlJsStatic } from 'sql.js';

let SQL: SqlJsStatic | null = null;
let db: Database | null = null;

/**
 * sql.jsライブラリの初期化
 */
export async function initializeSQL(): Promise<SqlJsStatic> {
  if (SQL) {
    return SQL;
  }

  try {
    // 動的インポートでsql.jsを読み込む
    const sqlJsModule = await import('sql.js');
    // ESM/CJS互換性のため、default exportまたはモジュール自体を使用
    const initSqlJs = sqlJsModule.default || sqlJsModule;

    SQL = await initSqlJs({
      locateFile: (file: string) => {
        // WASMファイルのパスを指定
        if (file.endsWith('.wasm')) {
          return '/sql-wasm.wasm';
        }
        return file;
      },
    });
    return SQL;
  } catch (error) {
    console.error('Failed to initialize sql.js:', error);
    throw new Error('sql.jsの初期化に失敗しました');
  }
}

/**
 * データベースインスタンスの作成
 */
export async function createDatabase(): Promise<Database> {
  if (!SQL) {
    await initializeSQL();
  }

  if (!SQL) {
    throw new Error('sql.jsが初期化されていません');
  }

  // 新しいインメモリデータベースを作成
  db = new SQL.Database();
  return db;
}

/**
 * 現在のデータベースインスタンスを取得
 */
export function getDatabase(): Database | null {
  return db;
}

/**
 * データベースのクローズ
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

/**
 * SQLクエリの実行
 */
export interface QueryResult {
  columns: string[];
  values: unknown[][];
}

export function executeQuery(query: string): QueryResult[] {
  if (!db) {
    throw new Error('データベースが初期化されていません');
  }

  try {
    const results: QueryResult[] = [];
    const statements = db.exec(query);

    for (const statement of statements) {
      results.push({
        columns: statement.columns,
        values: statement.values,
      });
    }

    return results;
  } catch (error) {
    console.error('Query execution error:', error);
    throw error;
  }
}

/**
 * 単一行のクエリ実行（INSERT, UPDATE, DELETE用）
 */
export function executeStatement(statement: string): void {
  if (!db) {
    throw new Error('データベースが初期化されていません');
  }

  try {
    db.run(statement);
  } catch (error) {
    console.error('Statement execution error:', error);
    throw error;
  }
}

/**
 * トランザクション内で複数のステートメントを実行
 */
export function executeTransaction(statements: string[]): void {
  if (!db) {
    throw new Error('データベースが初期化されていません');
  }

  try {
    db.run('BEGIN TRANSACTION;');

    for (const statement of statements) {
      db.run(statement);
    }

    db.run('COMMIT;');
  } catch (error) {
    db.run('ROLLBACK;');
    console.error('Transaction error:', error);
    throw error;
  }
}

/**
 * データベースの内容をエクスポート（バイナリ配列として）
 */
export function exportDatabase(): Uint8Array | null {
  if (!db) {
    return null;
  }
  return db.export();
}

/**
 * バイナリ配列からデータベースをインポート
 */
export async function importDatabase(data: Uint8Array): Promise<Database> {
  if (!SQL) {
    await initializeSQL();
  }

  if (!SQL) {
    throw new Error('sql.jsが初期化されていません');
  }

  if (db) {
    db.close();
  }

  db = new SQL.Database(data);
  return db;
}
