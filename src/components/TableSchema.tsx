import { useState } from 'react';

interface TableInfo {
  name: string;
  columns: Array<{
    name: string;
    type: string;
    notNull: boolean;
    primaryKey: boolean;
  }>;
}

interface TableSchemaProps {
  tables: TableInfo[];
  isLoading: boolean;
}

const TableSchema: React.FC<TableSchemaProps> = ({ tables, isLoading }) => {
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());

  const toggleTable = (tableName: string) => {
    setExpandedTables((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(tableName)) {
        newSet.delete(tableName);
      } else {
        newSet.add(tableName);
      }
      return newSet;
    });
  };

  const expandAll = () => {
    setExpandedTables(new Set(tables.map((t) => t.name)));
  };

  const collapseAll = () => {
    setExpandedTables(new Set());
  };

  // 外部キーの検出（カラム名から推測）
  const detectForeignKey = (columnName: string, _tableName: string): string | null => {
    const fkPattern = /^(.+)_id$/i;
    const match = columnName.match(fkPattern);
    if (match) {
      const referencedTable = match[1];
      // 実際のテーブルが存在するか確認
      const tableExists = tables.some(
        (t) => t.name.toLowerCase() === referencedTable.toLowerCase() + 's' ||
               t.name.toLowerCase() === referencedTable.toLowerCase()
      );
      if (tableExists) {
        return referencedTable;
      }
    }
    return null;
  };

  // テーブル間のリレーション抽出
  const extractRelations = () => {
    const relations: Array<{ from: string; to: string; column: string }> = [];

    tables.forEach((table) => {
      table.columns.forEach((column) => {
        const fk = detectForeignKey(column.name, table.name);
        if (fk) {
          const targetTable = tables.find(
            (t) => t.name.toLowerCase() === fk.toLowerCase() + 's' ||
                   t.name.toLowerCase() === fk.toLowerCase()
          );
          if (targetTable) {
            relations.push({
              from: table.name,
              to: targetTable.name,
              column: column.name,
            });
          }
        }
      });
    });

    return relations;
  };

  const relations = extractRelations();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className="text-center p-8 text-slate-400">
        <p className="text-lg">テーブルが見つかりません</p>
        <p className="text-sm mt-2">データベースにテーブルを作成してください</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-200">
          テーブル構造
          <span className="ml-2 text-sm font-normal text-slate-400">
            ({tables.length} テーブル)
          </span>
        </h2>
        <div className="space-x-2">
          <button
            onClick={expandAll}
            className="px-3 py-1 text-sm bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 hover:text-cyan-200 transition-all backdrop-blur-sm border border-cyan-500/30"
          >
            すべて展開
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-1 text-sm bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-700/70 hover:text-slate-200 transition-all backdrop-blur-sm border border-slate-600/30"
          >
            すべて折りたたむ
          </button>
        </div>
      </div>

      {/* リレーション図 */}
      {relations.length > 0 && (
        <div className="bg-gradient-to-r from-cyan-900/30 via-purple-900/30 to-cyan-900/30 rounded-xl p-6 border border-cyan-500/30 backdrop-blur-sm shadow-lg shadow-cyan-500/10">
          <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            テーブルリレーション (ER図)
          </h3>
          <div className="space-y-2 font-mono text-sm">
            {relations.map((rel, idx) => (
              <div key={idx} className="flex items-center text-slate-300">
                <span className="bg-slate-800/80 backdrop-blur-sm px-3 py-1 rounded-lg border border-cyan-500/40 font-semibold text-cyan-300 shadow-sm">
                  {rel.from}
                </span>
                <span className="mx-3 text-purple-400 font-medium">
                  --[{rel.column}]--&gt;
                </span>
                <span className="bg-slate-800/80 backdrop-blur-sm px-3 py-1 rounded-lg border border-purple-500/40 font-semibold text-purple-300 shadow-sm">
                  {rel.to}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* テーブル一覧 */}
      <div className="space-y-3">
        {tables.map((table) => {
          const isExpanded = expandedTables.has(table.name);
          const primaryKeys = table.columns.filter((col) => col.primaryKey);
          const foreignKeys = table.columns.filter((col) => detectForeignKey(col.name, table.name));

          return (
            <div
              key={table.name}
              className="border border-slate-700/50 rounded-xl overflow-hidden shadow-lg hover:shadow-cyan-500/20 transition-all backdrop-blur-sm bg-slate-800/30"
            >
              {/* テーブルヘッダー */}
              <button
                onClick={() => toggleTable(table.name)}
                className="w-full px-6 py-4 bg-gradient-to-r from-slate-800/50 to-slate-900/50 hover:from-slate-800/70 hover:to-slate-900/70 flex items-center justify-between transition-all border-b border-slate-700/30"
              >
                <div className="flex items-center space-x-3">
                  <svg
                    className={`w-5 h-5 text-cyan-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span className="font-semibold text-lg text-slate-200">{table.name}</span>
                  <span className="text-sm text-slate-400">
                    ({table.columns.length} カラム)
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  {primaryKeys.length > 0 && (
                    <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-lg font-medium border border-amber-500/30">
                      PK: {primaryKeys.length}
                    </span>
                  )}
                  {foreignKeys.length > 0 && (
                    <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-lg font-medium border border-purple-500/30">
                      FK: {foreignKeys.length}
                    </span>
                  )}
                </div>
              </button>

              {/* テーブル詳細 */}
              {isExpanded && (
                <div className="bg-slate-900/50 backdrop-blur-sm">
                  <table className="w-full">
                    <thead className="bg-slate-800/50 border-t border-b border-slate-700/50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          カラム名
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          データ型
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">
                          制約
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                      {table.columns.map((column, idx) => {
                        const fkReference = detectForeignKey(column.name, table.name);
                        const targetTable = fkReference ? tables.find(
                          (t) => t.name.toLowerCase() === fkReference.toLowerCase() + 's' ||
                                 t.name.toLowerCase() === fkReference.toLowerCase()
                        ) : null;

                        return (
                          <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {column.primaryKey && (
                                  <svg
                                    className="w-4 h-4 mr-2 text-amber-400"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 015.905-.75 1 1 0 001.937-.5A5.002 5.002 0 0010 2z" />
                                  </svg>
                                )}
                                {fkReference && (
                                  <svg
                                    className="w-4 h-4 mr-2 text-purple-400"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                  </svg>
                                )}
                                <span className="text-sm font-medium text-slate-200">
                                  {column.name}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="text-sm text-slate-300 font-mono bg-slate-700/50 px-2 py-1 rounded-lg border border-slate-600/30">
                                {column.type}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-wrap gap-2">
                                {column.primaryKey && (
                                  <span className="px-2 py-1 bg-amber-500/20 text-amber-300 text-xs rounded-lg font-medium border border-amber-500/30">
                                    PRIMARY KEY
                                  </span>
                                )}
                                {column.notNull && (
                                  <span className="px-2 py-1 bg-red-500/20 text-red-300 text-xs rounded-lg font-medium border border-red-500/30">
                                    NOT NULL
                                  </span>
                                )}
                                {targetTable && (
                                  <span className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-lg font-medium border border-purple-500/30">
                                    FK → {targetTable.name}
                                  </span>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TableSchema;
