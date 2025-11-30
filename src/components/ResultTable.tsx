import { useState, useMemo } from 'react';

interface QueryResult {
  columns: string[];
  values: any[][];
  rowCount: number;
  executionTime: number;
}

interface ResultTableProps {
  result: QueryResult | null;
  error: string | null;
  isLoading: boolean;
}

const ResultTable: React.FC<ResultTableProps> = ({ result, error, isLoading }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 100;

  // ページネーション計算
  const paginatedData = useMemo(() => {
    if (!result?.values) return [];
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return result.values.slice(startIndex, endIndex);
  }, [result, currentPage]);

  const totalPages = useMemo(() => {
    if (!result?.values) return 0;
    return Math.ceil(result.values.length / itemsPerPage);
  }, [result]);

  // CSVエクスポート機能
  const exportToCSV = () => {
    if (!result) return;

    const csvContent = [
      result.columns.join(','),
      ...result.values.map(row =>
        row.map(cell => {
          // セルの値をCSV形式にエスケープ
          const value = cell === null ? '' : String(cell);
          return value.includes(',') || value.includes('"') || value.includes('\n')
            ? `"${value.replace(/"/g, '""')}"`
            : value;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `query_result_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ページ変更時に先頭にリセット
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // ローディング状態
  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8 bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
        <span className="ml-3 text-slate-300">クエリを実行中...</span>
      </div>
    );
  }

  // エラー表示
  if (error) {
    return (
      <div className="bg-red-950/50 backdrop-blur-sm border border-red-800 rounded-xl p-4">
        <div className="flex items-start">
          <svg className="h-5 w-5 text-red-400 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-300">クエリ実行エラー</h3>
            <div className="mt-2 text-sm text-red-200 font-mono whitespace-pre-wrap">{error}</div>
          </div>
        </div>
      </div>
    );
  }

  // 結果なし
  if (!result) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-8 text-center">
        <svg className="mx-auto h-12 w-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="mt-4 text-slate-300">クエリがまだ実行されていません。SQLクエリを入力して実行してください。</p>
      </div>
    );
  }

  // 空の結果
  if (result.rowCount === 0) {
    return (
      <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl">
        <div className="p-4 border-b border-slate-700 bg-slate-900/50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-300">
              <span className="font-medium text-cyan-400">0 行</span> を{' '}
              <span className="font-medium text-cyan-400">{result.executionTime.toFixed(2)}ms</span> で取得
            </div>
          </div>
        </div>
        <div className="p-8 text-center text-slate-400">
          <svg className="mx-auto h-12 w-12 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
          <p className="mt-4">クエリは正常に実行されましたが、結果が0件でした。</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl shadow-xl">
      {/* ヘッダー情報 */}
      <div className="p-4 border-b border-slate-700 bg-slate-900/50">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="text-sm text-slate-300">
            <span className="font-medium text-cyan-400">{result.rowCount.toLocaleString()}</span> 行を{' '}
            <span className="font-medium text-cyan-400">{result.executionTime.toFixed(2)}ms</span> で取得
          </div>
          <button
            onClick={exportToCSV}
            className="inline-flex items-center px-3 py-1.5 border border-cyan-500/50 shadow-sm text-sm font-medium rounded-md text-cyan-300 bg-cyan-950/50 hover:bg-cyan-900/50 hover:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 transition-all duration-200"
          >
            <svg className="h-4 w-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            CSVエクスポート
          </button>
        </div>
      </div>

      {/* テーブル（横スクロール対応） */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-700">
          <thead className="bg-slate-900/70">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider border-r border-slate-700 bg-slate-900">
                #
              </th>
              {result.columns.map((column, index) => (
                <th
                  key={index}
                  className="px-4 py-3 text-left text-xs font-medium text-cyan-300 uppercase tracking-wider"
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-slate-800/30 divide-y divide-slate-700">
            {paginatedData.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-cyan-950/30 transition-colors duration-150">
                <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-400 border-r border-slate-700 bg-slate-900/30 font-medium">
                  {(currentPage - 1) * itemsPerPage + rowIndex + 1}
                </td>
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className="px-4 py-3 text-sm text-slate-200"
                  >
                    {cell === null ? (
                      <span className="text-slate-500 italic">NULL</span>
                    ) : typeof cell === 'boolean' ? (
                      <span className={cell ? 'text-green-400' : 'text-red-400'}>
                        {cell.toString()}
                      </span>
                    ) : typeof cell === 'number' ? (
                      <span className="font-mono text-cyan-300">{cell}</span>
                    ) : (
                      <span className="break-words">{String(cell)}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ページネーション */}
      {totalPages > 1 && (
        <div className="px-4 py-3 border-t border-slate-700 bg-slate-900/50">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="text-sm text-slate-300">
              ページ {currentPage} / {totalPages}
              <span className="ml-2 text-slate-400">
                ({(currentPage - 1) * itemsPerPage + 1}-
                {Math.min(currentPage * itemsPerPage, result.rowCount)} / {result.rowCount.toLocaleString()} 行を表示)
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-slate-600 rounded-md bg-slate-800 text-slate-300 hover:bg-cyan-950/50 hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                最初
              </button>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1 text-sm border border-slate-600 rounded-md bg-slate-800 text-slate-300 hover:bg-cyan-950/50 hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                前へ
              </button>
              <span className="px-3 py-1 text-sm text-cyan-400 font-medium">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-slate-600 rounded-md bg-slate-800 text-slate-300 hover:bg-cyan-950/50 hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                次へ
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className="px-3 py-1 text-sm border border-slate-600 rounded-md bg-slate-800 text-slate-300 hover:bg-cyan-950/50 hover:border-cyan-500 hover:text-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                最後
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultTable;
