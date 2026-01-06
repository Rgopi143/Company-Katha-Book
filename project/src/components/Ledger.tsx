import { useMemo, useState } from 'react';
import { useRecords } from '../hooks/useRecords';
import { formatCurrency, formatDate } from '../utils/calculations';
import { BookOpenCheck, Download } from 'lucide-react';

export default function Ledger() {
  const { records, loading } = useRecords();
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState(new Date().getFullYear().toString());

  const sortedRecords = useMemo(() => {
    let filtered = [...records].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    if (filterMonth) {
      filtered = filtered.filter(r => {
        const date = new Date(r.date);
        return date.getMonth() + 1 === parseInt(filterMonth);
      });
    }

    if (filterYear) {
      filtered = filtered.filter(r => {
        const date = new Date(r.date);
        return date.getFullYear() === parseInt(filterYear);
      });
    }

    return filtered;
  }, [records, filterMonth, filterYear]);

  const ledgerData = useMemo(() => {
    let balance = 0;
    return sortedRecords.map(record => {
      const amount = Number(record.amount);
      if (record.type === 'income' || record.type === 'credit') {
        balance += amount;
      } else {
        balance -= amount;
      }
      return {
        ...record,
        runningBalance: balance,
      };
    });
  }, [sortedRecords]);

  const totalCredit = sortedRecords
    .filter(r => r.type === 'income' || r.type === 'credit')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const totalDebit = sortedRecords
    .filter(r => r.type === 'expense' || r.type === 'debit')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const finalBalance = totalCredit - totalDebit;

  const years = useMemo(() => {
    const yearSet = new Set(records.map(r => new Date(r.date).getFullYear()));
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [records]);

  const handleExport = () => {
    const csv = [
      ['Date', 'Description', 'Category', 'Type', 'Debit', 'Credit', 'Balance'].join(','),
      ...ledgerData.map(r => [
        formatDate(r.date),
        `"${r.description}"`,
        `"${r.category?.name || 'Uncategorized'}"`,
        r.type,
        r.type === 'expense' || r.type === 'debit' ? r.amount : '',
        r.type === 'income' || r.type === 'credit' ? r.amount : '',
        r.runningBalance.toFixed(2),
      ].join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledger-${filterYear || 'all'}${filterMonth ? `-${filterMonth}` : ''}.csv`;
    a.click();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Ledger Book</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Traditional kaatha view with running balance
          </p>
        </div>
        <button
          onClick={handleExport}
          disabled={ledgerData.length === 0}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          Export CSV
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Year
            </label>
            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Years</option>
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Month
            </label>
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">All Months</option>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(2000, i, 1).toLocaleDateString('en-US', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
          <p className="text-sm text-emerald-700 dark:text-emerald-400 mb-1">Total Credit</p>
          <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-300">
            {formatCurrency(totalCredit)}
          </p>
        </div>

        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
          <p className="text-sm text-red-700 dark:text-red-400 mb-1">Total Debit</p>
          <p className="text-2xl font-bold text-red-900 dark:text-red-300">
            {formatCurrency(totalDebit)}
          </p>
        </div>

        <div className={`rounded-xl p-6 border ${
          finalBalance >= 0
            ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
            : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
        }`}>
          <p className={`text-sm mb-1 ${
            finalBalance >= 0
              ? 'text-blue-700 dark:text-blue-400'
              : 'text-orange-700 dark:text-orange-400'
          }`}>
            Net Balance
          </p>
          <p className={`text-2xl font-bold ${
            finalBalance >= 0
              ? 'text-blue-900 dark:text-blue-300'
              : 'text-orange-900 dark:text-orange-300'
          }`}>
            {formatCurrency(finalBalance)}
          </p>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        {ledgerData.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpenCheck className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <p className="text-slate-500 dark:text-slate-400">
              No transactions for selected period
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Debit (-)
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Credit (+)
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Balance
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {ledgerData.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600 dark:text-slate-400">
                      {formatDate(record.date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-900 dark:text-white">
                      {record.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      {record.category && (
                        <span
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                          style={{
                            backgroundColor: `${record.category.color}20`,
                            color: record.category.color,
                          }}
                        >
                          {record.category.name}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-red-600 dark:text-red-400">
                      {record.type === 'expense' || record.type === 'debit'
                        ? formatCurrency(Number(record.amount))
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-emerald-600 dark:text-emerald-400">
                      {record.type === 'income' || record.type === 'credit'
                        ? formatCurrency(Number(record.amount))
                        : '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-bold text-slate-900 dark:text-white">
                      {formatCurrency(record.runningBalance)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 dark:bg-slate-700">
                <tr>
                  <td colSpan={3} className="px-6 py-4 text-sm font-bold text-slate-900 dark:text-white">
                    Total
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(totalDebit)}
                  </td>
                  <td className="px-6 py-4 text-sm text-right font-bold text-emerald-600 dark:text-emerald-400">
                    {formatCurrency(totalCredit)}
                  </td>
                  <td className={`px-6 py-4 text-sm text-right font-bold ${
                    finalBalance >= 0
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-orange-600 dark:text-orange-400'
                  }`}>
                    {formatCurrency(finalBalance)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
