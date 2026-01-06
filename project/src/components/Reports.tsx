import { useMemo, useState } from 'react';
import { useRecords } from '../hooks/useRecords';
import { useCategories } from '../hooks/useCategories';
import { formatCurrency } from '../utils/calculations';
import { BarChart3, Download, FileText, TrendingUp, TrendingDown } from 'lucide-react';

export default function Reports() {
  const { records, loading } = useRecords();
  const { categories } = useCategories();
  const [reportType, setReportType] = useState<'monthly' | 'yearly' | 'category'>('monthly');
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString());

  const years = useMemo(() => {
    const yearSet = new Set(records.map(r => new Date(r.date).getFullYear()));
    return Array.from(yearSet).sort((a, b) => b - a);
  }, [records]);

  const monthlyReport = useMemo(() => {
    const filtered = records.filter(r => {
      const date = new Date(r.date);
      return date.getFullYear() === parseInt(selectedYear) &&
             date.getMonth() + 1 === parseInt(selectedMonth);
    });

    const income = filtered
      .filter(r => r.type === 'income' || r.type === 'credit')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const expense = filtered
      .filter(r => r.type === 'expense' || r.type === 'debit')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    return {
      income,
      expense,
      profit: income - expense,
      transactions: filtered.length,
      records: filtered,
    };
  }, [records, selectedYear, selectedMonth]);

  const yearlyReport = useMemo(() => {
    const filtered = records.filter(r => {
      const date = new Date(r.date);
      return date.getFullYear() === parseInt(selectedYear);
    });

    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const monthRecords = filtered.filter(r => new Date(r.date).getMonth() === i);
      const income = monthRecords
        .filter(r => r.type === 'income' || r.type === 'credit')
        .reduce((sum, r) => sum + Number(r.amount), 0);
      const expense = monthRecords
        .filter(r => r.type === 'expense' || r.type === 'debit')
        .reduce((sum, r) => sum + Number(r.amount), 0);

      return {
        month: new Date(2000, i, 1).toLocaleDateString('en-US', { month: 'short' }),
        income,
        expense,
        profit: income - expense,
      };
    });

    const totalIncome = filtered
      .filter(r => r.type === 'income' || r.type === 'credit')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    const totalExpense = filtered
      .filter(r => r.type === 'expense' || r.type === 'debit')
      .reduce((sum, r) => sum + Number(r.amount), 0);

    return {
      totalIncome,
      totalExpense,
      totalProfit: totalIncome - totalExpense,
      transactions: filtered.length,
      monthlyData,
    };
  }, [records, selectedYear]);

  const categoryReport = useMemo(() => {
    const categoryMap = new Map<string, { name: string; color: string; income: number; expense: number }>();

    categories.forEach(cat => {
      categoryMap.set(cat.id, {
        name: cat.name,
        color: cat.color,
        income: 0,
        expense: 0,
      });
    });

    records.forEach(record => {
      if (record.category_id && categoryMap.has(record.category_id)) {
        const cat = categoryMap.get(record.category_id)!;
        const amount = Number(record.amount);
        if (record.type === 'income' || record.type === 'credit') {
          cat.income += amount;
        } else {
          cat.expense += amount;
        }
      }
    });

    return Array.from(categoryMap.values())
      .filter(cat => cat.income > 0 || cat.expense > 0)
      .sort((a, b) => (b.income + b.expense) - (a.income + a.expense));
  }, [records, categories]);

  const handleExportPDF = () => {
    alert('PDF export feature would be implemented with a library like jsPDF or similar');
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
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Reports</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Financial reports and analytics
          </p>
        </div>
        <button
          onClick={handleExportPDF}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors"
        >
          <Download className="w-5 h-5" />
          Export PDF
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
        <div className="flex gap-2">
          <button
            onClick={() => setReportType('monthly')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'monthly'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileText className="w-4 h-4" />
            Monthly Report
          </button>
          <button
            onClick={() => setReportType('yearly')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'yearly'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Yearly Report
          </button>
          <button
            onClick={() => setReportType('category')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              reportType === 'category'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Category Report
          </button>
        </div>
      </div>

      {reportType === 'monthly' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                  Year
                </label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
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
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  {Array.from({ length: 12 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {new Date(2000, i, 1).toLocaleDateString('en-US', { month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm text-emerald-700 dark:text-emerald-400">Income</p>
              </div>
              <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-300">
                {formatCurrency(monthlyReport.income)}
              </p>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
              <div className="flex items-center gap-3 mb-2">
                <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
                <p className="text-sm text-red-700 dark:text-red-400">Expense</p>
              </div>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                {formatCurrency(monthlyReport.expense)}
              </p>
            </div>

            <div className={`rounded-xl p-6 border ${
              monthlyReport.profit >= 0
                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            }`}>
              <p className={`text-sm mb-2 ${
                monthlyReport.profit >= 0
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-orange-700 dark:text-orange-400'
              }`}>
                Profit/Loss
              </p>
              <p className={`text-2xl font-bold ${
                monthlyReport.profit >= 0
                  ? 'text-blue-900 dark:text-blue-300'
                  : 'text-orange-900 dark:text-orange-300'
              }`}>
                {formatCurrency(monthlyReport.profit)}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-6 border border-slate-200 dark:border-slate-600">
              <p className="text-sm text-slate-700 dark:text-slate-400 mb-2">Transactions</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-300">
                {monthlyReport.transactions}
              </p>
            </div>
          </div>
        </div>
      )}

      {reportType === 'yearly' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full md:w-64 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-6 border border-emerald-200 dark:border-emerald-800">
              <p className="text-sm text-emerald-700 dark:text-emerald-400 mb-2">Total Income</p>
              <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-300">
                {formatCurrency(yearlyReport.totalIncome)}
              </p>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
              <p className="text-sm text-red-700 dark:text-red-400 mb-2">Total Expense</p>
              <p className="text-2xl font-bold text-red-900 dark:text-red-300">
                {formatCurrency(yearlyReport.totalExpense)}
              </p>
            </div>

            <div className={`rounded-xl p-6 border ${
              yearlyReport.totalProfit >= 0
                ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                : 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800'
            }`}>
              <p className={`text-sm mb-2 ${
                yearlyReport.totalProfit >= 0
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-orange-700 dark:text-orange-400'
              }`}>
                Net Profit/Loss
              </p>
              <p className={`text-2xl font-bold ${
                yearlyReport.totalProfit >= 0
                  ? 'text-blue-900 dark:text-blue-300'
                  : 'text-orange-900 dark:text-orange-300'
              }`}>
                {formatCurrency(yearlyReport.totalProfit)}
              </p>
            </div>

            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-6 border border-slate-200 dark:border-slate-600">
              <p className="text-sm text-slate-700 dark:text-slate-400 mb-2">Transactions</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-slate-300">
                {yearlyReport.transactions}
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Month-wise Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-slate-700/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Month
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Income
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Expense
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-400 uppercase">
                      Profit/Loss
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {yearlyReport.monthlyData.map((data, index) => (
                    <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-700/50">
                      <td className="px-6 py-4 text-sm text-slate-900 dark:text-white font-medium">
                        {data.month}
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(data.income)}
                      </td>
                      <td className="px-6 py-4 text-sm text-right text-red-600 dark:text-red-400">
                        {formatCurrency(data.expense)}
                      </td>
                      <td className={`px-6 py-4 text-sm text-right font-medium ${
                        data.profit >= 0
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-orange-600 dark:text-orange-400'
                      }`}>
                        {formatCurrency(data.profit)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {reportType === 'category' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-6">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Category-wise Summary</h3>
            {categoryReport.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                No category data available
              </p>
            ) : (
              <div className="space-y-4">
                {categoryReport.map((cat) => (
                  <div key={cat.name} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${cat.color}20` }}
                        >
                          <BarChart3 className="w-5 h-5" style={{ color: cat.color }} />
                        </div>
                        <span className="font-medium text-slate-900 dark:text-white">{cat.name}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          Total: {formatCurrency(cat.income + cat.expense)}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3 pl-13">
                      <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-3">
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mb-1">Income</p>
                        <p className="text-lg font-bold text-emerald-900 dark:text-emerald-300">
                          {formatCurrency(cat.income)}
                        </p>
                      </div>
                      <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-3">
                        <p className="text-xs text-red-700 dark:text-red-400 mb-1">Expense</p>
                        <p className="text-lg font-bold text-red-900 dark:text-red-300">
                          {formatCurrency(cat.expense)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
