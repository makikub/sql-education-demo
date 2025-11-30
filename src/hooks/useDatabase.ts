import { useState, useEffect, useCallback } from 'react';
import {
  initializeSQL,
  createDatabase,
  executeQuery,
  executeTransaction,
  getDatabase,
  closeDatabase,
  QueryResult,
} from '../lib/database';
import { getAllDatasetSQL } from '../lib/sampleData';

/**
 * クエリ実行結果の型定義
 */
export interface QueryExecutionResult {
  success: boolean;
  results: QueryResult[];
  error?: string;
  executionTime: number;
  rowCount: number;
}

/**
 * データベースの状態
 */
export interface DatabaseState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * データベース操作用カスタムフック
 */
export function useDatabase() {
  const [state, setState] = useState<DatabaseState>({
    isInitialized: false,
    isLoading: true,
    error: null,
  });

  /**
   * データベースとサンプルデータの初期化
   */
  const initializeDatabase = useCallback(async () => {
    // 既に初期化済みの場合はスキップ
    if (getDatabase()) {
      setState({ isInitialized: true, isLoading: false, error: null });
      return;
    }

    setState({ isInitialized: false, isLoading: true, error: null });

    try {
      // sql.jsの初期化
      await initializeSQL();

      // データベースの作成
      await createDatabase();

      // サンプルデータの投入
      const sql = getAllDatasetSQL();
      const statements = sql
        .split(';')
        .map((s) => s.trim())
        .filter((s) => s.length > 0)
        .map((s) => s + ';');

      executeTransaction(statements);

      setState({ isInitialized: true, isLoading: false, error: null });
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : '不明なエラーが発生しました';
      setState({ isInitialized: false, isLoading: false, error: errorMessage });
      console.error('Database initialization error:', error);
    }
  }, []);

  /**
   * SQLクエリの実行
   */
  const runQuery = useCallback(
    (query: string): QueryExecutionResult => {
      if (!state.isInitialized) {
        return {
          success: false,
          results: [],
          error: 'データベースが初期化されていません',
          executionTime: 0,
          rowCount: 0,
        };
      }

      const startTime = performance.now();

      try {
        const results = executeQuery(query);
        const endTime = performance.now();
        const executionTime = Math.round((endTime - startTime) * 100) / 100;

        // 結果の行数を計算
        const rowCount = results.reduce(
          (total, result) => total + result.values.length,
          0
        );

        return {
          success: true,
          results,
          executionTime,
          rowCount,
        };
      } catch (error) {
        const endTime = performance.now();
        const executionTime = Math.round((endTime - startTime) * 100) / 100;
        const errorMessage =
          error instanceof Error ? error.message : '不明なエラーが発生しました';

        return {
          success: false,
          results: [],
          error: errorMessage,
          executionTime,
          rowCount: 0,
        };
      }
    },
    [state.isInitialized]
  );

  /**
   * データベースのリセット
   */
  const resetDatabase = useCallback(async () => {
    try {
      closeDatabase();
      await initializeDatabase();
    } catch (error) {
      console.error('Database reset error:', error);
      throw error;
    }
  }, [initializeDatabase]);

  /**
   * テーブル一覧の取得
   */
  const getTables = useCallback((): string[] => {
    if (!state.isInitialized) {
      return [];
    }

    try {
      const result = executeQuery(
        "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
      );

      if (result.length > 0 && result[0].values.length > 0) {
        return result[0].values.map((row) => row[0] as string);
      }

      return [];
    } catch (error) {
      console.error('Error getting tables:', error);
      return [];
    }
  }, [state.isInitialized]);

  /**
   * テーブルのスキーマ情報を取得
   */
  const getTableSchema = useCallback(
    (tableName: string): QueryResult[] => {
      if (!state.isInitialized) {
        return [];
      }

      try {
        return executeQuery(`PRAGMA table_info(${tableName});`);
      } catch (error) {
        console.error('Error getting table schema:', error);
        return [];
      }
    },
    [state.isInitialized]
  );

  /**
   * テーブルのレコード数を取得
   */
  const getTableRowCount = useCallback(
    (tableName: string): number => {
      if (!state.isInitialized) {
        return 0;
      }

      try {
        const result = executeQuery(`SELECT COUNT(*) as count FROM ${tableName};`);
        if (result.length > 0 && result[0].values.length > 0) {
          return result[0].values[0][0] as number;
        }
        return 0;
      } catch (error) {
        console.error('Error getting row count:', error);
        return 0;
      }
    },
    [state.isInitialized]
  );

  /**
   * クエリのバリデーション（構文チェック）
   */
  const validateQuery = useCallback(
    (query: string): { valid: boolean; error?: string } => {
      if (!state.isInitialized) {
        return { valid: false, error: 'データベースが初期化されていません' };
      }

      // 空のクエリチェック
      if (!query.trim()) {
        return { valid: false, error: 'クエリが入力されていません' };
      }

      // 危険な操作の検出（DROP, DELETE, UPDATE, INSERT）
      const dangerousPatterns = /^\s*(DROP|DELETE|TRUNCATE)\s+/i;
      if (dangerousPatterns.test(query)) {
        return {
          valid: false,
          error: '破壊的な操作は許可されていません。SELECT文を使用してください。',
        };
      }

      // 基本的な構文チェック（実際に実行してみる）
      try {
        // EXPLAINを使って構文チェック
        executeQuery(`EXPLAIN ${query}`);
        return { valid: true };
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : '構文エラーがあります';
        return { valid: false, error: errorMessage };
      }
    },
    [state.isInitialized]
  );

  // コンポーネントマウント時にデータベースを初期化
  useEffect(() => {
    initializeDatabase();

    // クリーンアップ
    return () => {
      const db = getDatabase();
      if (db) {
        closeDatabase();
      }
    };
  }, [initializeDatabase]);

  return {
    // 状態
    isInitialized: state.isInitialized,
    isLoading: state.isLoading,
    error: state.error,

    // 操作
    runQuery,
    resetDatabase,
    getTables,
    getTableSchema,
    getTableRowCount,
    validateQuery,
  };
}

/**
 * クエリ履歴管理用カスタムフック
 */
export function useQueryHistory(maxHistorySize = 50) {
  const [history, setHistory] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);

  const addToHistory = useCallback(
    (query: string) => {
      const trimmedQuery = query.trim();
      if (!trimmedQuery) return;

      setHistory((prev) => {
        // 重複を避ける（直前のクエリと同じ場合は追加しない）
        if (prev.length > 0 && prev[prev.length - 1] === trimmedQuery) {
          return prev;
        }

        const newHistory = [...prev, trimmedQuery];

        // 最大サイズを超えた場合は古いものから削除
        if (newHistory.length > maxHistorySize) {
          return newHistory.slice(newHistory.length - maxHistorySize);
        }

        return newHistory;
      });

      setCurrentIndex(-1);
    },
    [maxHistorySize]
  );

  const getPreviousQuery = useCallback((): string | null => {
    if (history.length === 0) return null;

    const newIndex =
      currentIndex === -1 ? history.length - 1 : Math.max(0, currentIndex - 1);

    setCurrentIndex(newIndex);
    return history[newIndex];
  }, [history, currentIndex]);

  const getNextQuery = useCallback((): string | null => {
    if (history.length === 0 || currentIndex === -1) return null;

    const newIndex = Math.min(history.length - 1, currentIndex + 1);
    setCurrentIndex(newIndex);

    return history[newIndex];
  }, [history, currentIndex]);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setCurrentIndex(-1);
  }, []);

  return {
    history,
    addToHistory,
    getPreviousQuery,
    getNextQuery,
    clearHistory,
  };
}
