import { useState, useCallback, useMemo } from 'react';
import { SqlEditor } from './components/SqlEditor';
import ResultTable from './components/ResultTable';
import SampleQueries from './components/SampleQueries';
import TableSchema from './components/TableSchema';
import { useDatabase } from './hooks/useDatabase';

type TabType = 'samples' | 'schema';

interface TableInfo {
  name: string;
  columns: Array<{
    name: string;
    type: string;
    notNull: boolean;
    primaryKey: boolean;
  }>;
}

function App() {
  const [query, setQuery] = useState('SELECT * FROM employees LIMIT 10;');
  const [result, setResult] = useState<{
    columns: string[];
    values: any[][];
    rowCount: number;
    executionTime: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('samples');

  const { isInitialized, isLoading, error: dbError, runQuery, getTables, getTableSchema } = useDatabase();

  // テーブル情報を取得
  const tableInfos = useMemo((): TableInfo[] => {
    if (!isInitialized) return [];

    const tableNames = getTables();
    return tableNames.map((tableName) => {
      const schemaResult = getTableSchema(tableName);
      if (schemaResult.length === 0) {
        return { name: tableName, columns: [] };
      }

      const columns = schemaResult[0].values.map((row) => ({
        name: row[1] as string,
        type: row[2] as string,
        notNull: row[3] === 1,
        primaryKey: row[5] === 1,
      }));

      return { name: tableName, columns };
    });
  }, [isInitialized, getTables, getTableSchema]);

  // クエリ実行
  const executeQuery = useCallback(() => {
    if (!query.trim()) {
      setError('クエリを入力してください');
      return;
    }

    setIsExecuting(true);
    setError(null);

    // 非同期的に実行して UI をブロックしない
    setTimeout(() => {
      const queryResult = runQuery(query);

      if (queryResult.success && queryResult.results.length > 0) {
        const firstResult = queryResult.results[0];
        setResult({
          columns: firstResult.columns,
          values: firstResult.values as any[][],
          rowCount: queryResult.rowCount,
          executionTime: queryResult.executionTime,
        });
        setError(null);
      } else if (queryResult.success) {
        // 結果が空の場合
        setResult({
          columns: [],
          values: [],
          rowCount: 0,
          executionTime: queryResult.executionTime,
        });
        setError(null);
      } else {
        setError(queryResult.error || 'クエリの実行に失敗しました');
        setResult(null);
      }

      setIsExecuting(false);
    }, 10);
  }, [query, runQuery]);

  // サンプルクエリ選択
  const handleSelectQuery = useCallback((selectedQuery: string) => {
    setQuery(selectedQuery);
    setError(null);
  }, []);

  // 初期化エラー
  if (dbError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="glass-card p-8 max-w-md text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-red-400 mb-2">初期化エラー</h2>
          <p className="text-slate-400">{dbError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-6 px-6 py-2 bg-cyan-500/20 text-cyan-300 rounded-lg border border-cyan-500/30 hover:bg-cyan-500/30 transition-colors"
          >
            再読み込み
          </button>
        </div>
      </div>
    );
  }

  // ローディング
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-20 h-20 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-4 border-slate-700"></div>
            <div className="absolute inset-0 rounded-full border-4 border-cyan-500 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-slate-400 text-lg">データベースを初期化中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* ヘッダー */}
      <header className="border-b border-slate-700/50 backdrop-blur-md bg-slate-900/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                </svg>
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  SQL学習デモ
                </h1>
                <p className="text-xs text-slate-500">ブラウザで学ぶSQL入門</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 text-xs rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                SQLite (WebAssembly)
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 左サイドバー: サンプルクエリ/テーブル構造 */}
          <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
            {/* タブ */}
            <div className="flex gap-1 p-1 rounded-xl bg-slate-800/50 backdrop-blur-sm border border-slate-700/50">
              <button
                onClick={() => setActiveTab('samples')}
                className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === 'samples'
                    ? 'bg-cyan-500/20 text-cyan-300 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                サンプルクエリ
              </button>
              <button
                onClick={() => setActiveTab('schema')}
                className={`flex-1 px-4 py-2 text-sm font-medium rounded-lg transition-all ${
                  activeTab === 'schema'
                    ? 'bg-cyan-500/20 text-cyan-300 shadow-lg shadow-cyan-500/10'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                テーブル構造
              </button>
            </div>

            {/* タブコンテンツ */}
            <div className="glass-card p-4 max-h-[calc(100vh-200px)] overflow-y-auto">
              {activeTab === 'samples' ? (
                <SampleQueries onSelectQuery={handleSelectQuery} />
              ) : (
                <TableSchema tables={tableInfos} isLoading={!isInitialized} />
              )}
            </div>
          </aside>

          {/* メインエリア */}
          <div className="lg:col-span-8 xl:col-span-9 space-y-4">
            {/* エディタセクション */}
            <div className="glass-card p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                  <svg className="w-5 h-5 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  SQLエディタ
                </h2>
                <span className="text-xs text-slate-500">
                  Ctrl/Cmd + Enter で実行
                </span>
              </div>

              {/* エディタ */}
              <div className="h-[200px]">
                <SqlEditor
                  value={query}
                  onChange={setQuery}
                  onExecute={executeQuery}
                />
              </div>

              {/* 実行ボタン */}
              <div className="flex items-center gap-3">
                <button
                  onClick={executeQuery}
                  disabled={isExecuting || !isInitialized}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 text-white font-medium rounded-xl shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:from-cyan-400 hover:to-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                >
                  {isExecuting ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      実行中...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      クエリを実行
                    </>
                  )}
                </button>
                <button
                  onClick={() => {
                    setQuery('');
                    setResult(null);
                    setError(null);
                  }}
                  className="px-4 py-2.5 text-slate-400 hover:text-slate-200 rounded-xl border border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/50 transition-all"
                >
                  クリア
                </button>
              </div>
            </div>

            {/* 結果セクション */}
            <div className="glass-card p-4">
              <h2 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                実行結果
              </h2>
              <ResultTable
                result={result}
                error={error}
                isLoading={isExecuting}
              />
            </div>
          </div>
        </div>
      </main>

      {/* フッター */}
      <footer className="border-t border-slate-700/50 mt-12 py-6 backdrop-blur-sm bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              SQL教育用デモサイト - ブラウザ内で完結するWebAssembly版SQLite
            </p>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                サーバーレス
              </span>
              <span>|</span>
              <span>データは端末内のみで処理</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
