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
    <div className="space-y-4">
      {/* ヘッダー */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="text-xl font-bold text-slate-200">
          テーブル構造
          <span className="ml-2 text-sm font-normal text-slate-400">
            ({tables.length} テーブル)
          </span>
        </h2>
        <div className="flex gap-2">
          <button
            onClick={expandAll}
            className="px-3 py-1.5 text-xs bg-cyan-500/20 text-cyan-300 rounded-lg hover:bg-cyan-500/30 transition-all border border-cyan-500/30"
          >
            すべて展開
          </button>
          <button
            onClick={collapseAll}
            className="px-3 py-1.5 text-xs bg-slate-700/50 text-slate-300 rounded-lg hover:bg-slate-700/70 transition-all border border-slate-600/30"
          >
            すべて折りたたむ
          </button>
        </div>
      </div>

      {/* リレーション図 */}
      {relations.length > 0 && (
        <div className="bg-gradient-to-r from-cyan-900/20 via-purple-900/20 to-cyan-900/20 rounded-xl p-4 border border-cyan-500/20">
          <h3 className="text-sm font-semibold text-slate-300 mb-3 flex items-center">
            <svg className="w-4 h-4 mr-2 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            テーブルリレーション
          </h3>
          <div className="grid gap-2">
            {relations.map((rel, idx) => (
              <div key={idx} className="flex items-center text-xs font-mono bg-slate-800/50 rounded-lg px-3 py-2">
                <span className="text-cyan-300 font-semibold min-w-[120px]">
                  {rel.from}
                </span>
                <span className="text-slate-500 mx-2">.</span>
                <span className="text-purple-300">{rel.column}</span>
                <svg className="w-4 h-4 mx-2 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
                <span className="text-purple-300 font-semibold">
                  {rel.to}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* テーブル一覧 */}
      <div className="space-y-2">
        {tables.map((table) => {
          const isExpanded = expandedTables.has(table.name);
          const primaryKeys = table.columns.filter((col) => col.primaryKey);
          const foreignKeys = table.columns.filter((col) => detectForeignKey(col.name, table.name));

          return (
            <div
              key={table.name}
              className="border border-slate-700/50 rounded-xl overflow-hidden bg-slate-800/30"
            >
              {/* テーブルヘッダー */}
              <button
                onClick={() => toggleTable(table.name)}
                className="w-full px-4 py-3 bg-slate-800/50 hover:bg-slate-700/50 flex items-center justify-between transition-all"
              >
                <div className="flex items-center gap-2">
                  <svg
                    className={`w-4 h-4 text-cyan-400 transition-transform flex-shrink-0 ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  <span className="font-semibold text-slate-200">{table.name}</span>
                  <span className="text-xs text-slate-500">
                    ({table.columns.length} カラム)
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {primaryKeys.length > 0 && (
                    <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] rounded font-medium border border-amber-500/30">
                      PK
                    </span>
                  )}
                  {foreignKeys.length > 0 && (
                    <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] rounded font-medium border border-purple-500/30">
                      FK:{foreignKeys.length}
                    </span>
                  )}
                </div>
              </button>

              {/* テーブル詳細 */}
              {isExpanded && (
                <div className="bg-slate-900/50 border-t border-slate-700/50">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-800/70">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs font-medium text-slate-400 uppercase w-1/3">
                            カラム名
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-slate-400 uppercase w-1/4">
                            データ型
                          </th>
                          <th className="px-4 py-2 text-left text-xs font-medium text-slate-400 uppercase">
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
                            <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-1.5">
                                  {column.primaryKey && (
                                    <svg className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                      <path d="M10 2a5 5 0 00-5 5v2a2 2 0 00-2 2v5a2 2 0 002 2h10a2 2 0 002-2v-5a2 2 0 00-2-2H7V7a3 3 0 015.905-.75 1 1 0 001.937-.5A5.002 5.002 0 0010 2z" />
                                    </svg>
                                  )}
                                  {fkReference && !column.primaryKey && (
                                    <svg className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                                    </svg>
                                  )}
                                  <span className="font-medium text-slate-200 font-mono text-xs">
                                    {column.name}
                                  </span>
                                </div>
                              </td>
                              <td className="px-4 py-2.5">
                                <span className="text-xs text-cyan-300 font-mono bg-slate-700/50 px-2 py-0.5 rounded border border-slate-600/30">
                                  {column.type || 'ANY'}
                                </span>
                              </td>
                              <td className="px-4 py-2.5">
                                <div className="flex flex-wrap gap-1">
                                  {column.primaryKey && (
                                    <span className="px-1.5 py-0.5 bg-amber-500/20 text-amber-300 text-[10px] rounded font-medium border border-amber-500/30">
                                      PK
                                    </span>
                                  )}
                                  {column.notNull && !column.primaryKey && (
                                    <span className="px-1.5 py-0.5 bg-red-500/20 text-red-300 text-[10px] rounded font-medium border border-red-500/30">
                                      NOT NULL
                                    </span>
                                  )}
                                  {targetTable && (
                                    <span className="px-1.5 py-0.5 bg-purple-500/20 text-purple-300 text-[10px] rounded font-medium border border-purple-500/30">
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
