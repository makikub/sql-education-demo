import { useState } from 'react';

interface SampleQueriesProps {
  onSelectQuery: (query: string) => void;
}

interface QuerySample {
  title: string;
  description: string;
  query: string;
}

interface QueryCategory {
  category: string;
  icon: string;
  samples: QuerySample[];
}

const SampleQueries: React.FC<SampleQueriesProps> = ({ onSelectQuery }) => {
  const [openCategory, setOpenCategory] = useState<number | null>(0);

  const queryCategories: QueryCategory[] = [
    {
      category: 'SELECT基礎',
      icon: '📋',
      samples: [
        {
          title: '全件取得',
          description: 'テーブルの全てのデータを取得',
          query: 'SELECT * FROM employees;'
        },
        {
          title: 'カラム指定',
          description: '特定のカラムのみを取得',
          query: 'SELECT name, email, salary FROM employees;'
        },
        {
          title: 'DISTINCT',
          description: '重複を除いたユニークな値を取得',
          query: 'SELECT DISTINCT category FROM products;'
        }
      ]
    },
    {
      category: 'WHERE句',
      icon: '🔍',
      samples: [
        {
          title: '比較演算子',
          description: '給与が600万円以上の従業員を取得',
          query: 'SELECT * FROM employees WHERE salary >= 6000000;'
        },
        {
          title: 'AND/OR',
          description: '複数条件を組み合わせて検索',
          query: `SELECT * FROM employees
WHERE salary >= 5500000
  AND department_id = 1;`
        },
        {
          title: 'LIKE',
          description: '名前に「田」を含む従業員を検索',
          query: `SELECT * FROM employees
WHERE name LIKE '%田%';`
        },
        {
          title: 'IN',
          description: '複数の部署IDに一致するデータを取得',
          query: `SELECT * FROM employees
WHERE department_id IN (1, 2);`
        },
        {
          title: 'BETWEEN',
          description: '給与が500万〜600万の従業員を取得',
          query: `SELECT * FROM employees
WHERE salary BETWEEN 5000000 AND 6000000;`
        }
      ]
    },
    {
      category: '並び替え',
      icon: '↕️',
      samples: [
        {
          title: 'ORDER BY 昇順',
          description: '給与の低い順にソート',
          query: 'SELECT * FROM employees ORDER BY salary ASC;'
        },
        {
          title: 'ORDER BY 降順',
          description: '給与の高い順にソート',
          query: 'SELECT * FROM employees ORDER BY salary DESC;'
        },
        {
          title: '複数カラム指定',
          description: '部署別、給与順にソート',
          query: `SELECT * FROM employees
ORDER BY department_id ASC, salary DESC;`
        }
      ]
    },
    {
      category: '集計関数',
      icon: '📊',
      samples: [
        {
          title: 'COUNT',
          description: '従業員数をカウント',
          query: 'SELECT COUNT(*) as total_employees FROM employees;'
        },
        {
          title: 'SUM',
          description: '給与の合計を計算',
          query: 'SELECT SUM(salary) as total_salary FROM employees;'
        },
        {
          title: 'AVG',
          description: '平均給与を計算',
          query: 'SELECT AVG(salary) as average_salary FROM employees;'
        },
        {
          title: 'MAX/MIN',
          description: '最高給与と最低給与を取得',
          query: `SELECT
  MAX(salary) as max_salary,
  MIN(salary) as min_salary
FROM employees;`
        }
      ]
    },
    {
      category: 'GROUP BY',
      icon: '📁',
      samples: [
        {
          title: 'グループ化',
          description: '部署ごとの人数をカウント',
          query: `SELECT department_id, COUNT(*) as count
FROM employees
GROUP BY department_id;`
        },
        {
          title: 'グループ化と集計',
          description: '部署ごとの平均給与を計算',
          query: `SELECT department_id, AVG(salary) as avg_salary
FROM employees
GROUP BY department_id;`
        },
        {
          title: 'HAVING句',
          description: '平均給与が550万以上の部署のみ表示',
          query: `SELECT department_id, AVG(salary) as avg_salary
FROM employees
GROUP BY department_id
HAVING AVG(salary) >= 5500000;`
        }
      ]
    },
    {
      category: 'JOIN',
      icon: '🔗',
      samples: [
        {
          title: 'INNER JOIN',
          description: '従業員と部署を結合してデータを取得',
          query: `SELECT
  e.name as employee_name,
  e.salary,
  d.name as department_name
FROM employees e
INNER JOIN departments d ON e.department_id = d.id;`
        },
        {
          title: 'LEFT JOIN',
          description: '全顧客と注文情報を結合（注文がない顧客も含む）',
          query: `SELECT
  c.name as customer_name,
  o.order_date,
  o.total_amount
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id;`
        },
        {
          title: '複数テーブル結合',
          description: '注文明細、商品、顧客を結合',
          query: `SELECT
  c.name as customer_name,
  p.name as product_name,
  oi.quantity,
  oi.price
FROM order_items oi
INNER JOIN orders o ON oi.order_id = o.id
INNER JOIN customers c ON o.customer_id = c.id
INNER JOIN products p ON oi.product_id = p.id;`
        }
      ]
    },
    {
      category: 'サブクエリ',
      icon: '🎯',
      samples: [
        {
          title: 'WHERE句内のサブクエリ',
          description: '平均給与以上の従業員を取得',
          query: `SELECT * FROM employees
WHERE salary >= (SELECT AVG(salary) FROM employees);`
        },
        {
          title: 'FROM句内のサブクエリ',
          description: '部署ごとの平均給与をサブクエリで計算',
          query: `SELECT dept_avg.department_id, dept_avg.avg_salary
FROM (
  SELECT department_id, AVG(salary) as avg_salary
  FROM employees
  GROUP BY department_id
) as dept_avg
WHERE dept_avg.avg_salary > 5500000;`
        },
        {
          title: 'IN句とサブクエリ',
          description: '注文履歴がある顧客のみ取得',
          query: `SELECT * FROM customers
WHERE id IN (SELECT DISTINCT customer_id FROM orders);`
        }
      ]
    }
  ];

  const toggleCategory = (index: number) => {
    setOpenCategory(openCategory === index ? null : index);
  };

  const handleQueryClick = (query: string) => {
    onSelectQuery(query);
  };

  return (
    <div className="space-y-2">
      {queryCategories.map((category, categoryIndex) => (
        <div
          key={categoryIndex}
          className="rounded-xl overflow-hidden border border-slate-700/50 bg-slate-800/30 backdrop-blur-sm"
        >
          <button
            onClick={() => toggleCategory(categoryIndex)}
            className="w-full px-4 py-3 flex justify-between items-center transition-all hover:bg-slate-700/30"
          >
            <span className="flex items-center gap-2 font-medium text-slate-200">
              <span className="text-lg">{category.icon}</span>
              <span>{category.category}</span>
              <span className="text-xs text-slate-500 ml-1">
                ({category.samples.length})
              </span>
            </span>
            <svg
              className={`w-5 h-5 text-slate-400 transition-transform duration-200 ${
                openCategory === categoryIndex ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          <div
            className={`overflow-hidden transition-all duration-300 ${
              openCategory === categoryIndex ? 'max-h-[1000px] opacity-100' : 'max-h-0 opacity-0'
            }`}
          >
            <div className="p-3 pt-0 space-y-2">
              {category.samples.map((sample, sampleIndex) => (
                <button
                  key={sampleIndex}
                  onClick={() => handleQueryClick(sample.query)}
                  className="w-full text-left p-3 rounded-lg border border-slate-700/50 bg-slate-900/50 hover:bg-cyan-900/20 hover:border-cyan-500/50 transition-all group"
                >
                  <div className="font-medium text-slate-200 mb-1 group-hover:text-cyan-400 transition-colors">
                    {sample.title}
                  </div>
                  <div className="text-sm text-slate-400 mb-2">
                    {sample.description}
                  </div>
                  <pre className="text-xs bg-slate-950/50 p-2 rounded-md overflow-x-auto text-cyan-300/80 font-mono border border-slate-700/30">
                    {sample.query}
                  </pre>
                </button>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SampleQueries;
