import { useMemo } from 'react';
import { useRecords } from '../hooks/useRecords';
import { calculateDashboardStats, getMonthlyData, formatCurrency, formatDate } from '../utils/calculations';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

export default function Dashboard() {
  const { records, loading } = useRecords();

  const stats = useMemo(() => calculateDashboardStats(records), [records]);
  const monthlyData = useMemo(() => getMonthlyData(records), [records]);
  const recentRecords = useMemo(() => records.slice(0, 5), [records]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  const maxValue = Math.max(...monthlyData.flatMap(d => [d.income, d.expense]));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">Dashboard</h2>
        <p className="text-slate-600 dark:text-slate-400">
          Overview of your business finances
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Income</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(stats.totalIncome)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Total Expenses</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(stats.totalExpenses)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
              stats.profit >= 0
                ? 'bg-blue-100 dark:bg-blue-900/20'
                : 'bg-orange-100 dark:bg-orange-900/20'
            }`}>
              <PiggyBank className={`w-6 h-6 ${
                stats.profit >= 0
                  ? 'text-blue-600 dark:text-blue-400'
                  : 'text-orange-600 dark:text-orange-400'
              }`} />
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Profit / Loss</p>
          <p className={`text-2xl font-bold ${
            stats.profit >= 0
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-orange-600 dark:text-orange-400'
          }`}>
            {formatCurrency(stats.profit)}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Net Balance</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {formatCurrency(stats.balance)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
            Monthly Summary
          </h3>
          <div className="space-y-4">
            {monthlyData.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                No data available yet
              </p>
            ) : (
              monthlyData.map((data) => (
                <div key={data.month} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-600 dark:text-slate-400">{data.month}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                        {formatCurrency(data.income)}
                      </span>
                      <span className="text-red-600 dark:text-red-400 font-medium">
                        {formatCurrency(data.expense)}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1 h-2">
                    <div
                      className="bg-emerald-500 rounded-full"
                      style={{ width: `${(data.income / maxValue) * 100}%` }}
                    />
                    <div
                      className="bg-red-500 rounded-full"
                      style={{ width: `${(data.expense / maxValue) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">
            Recent Transactions
          </h3>
          <div className="space-y-3">
            {recentRecords.length === 0 ? (
              <p className="text-slate-500 dark:text-slate-400 text-center py-8">
                No transactions yet
              </p>
            ) : (
              recentRecords.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-700/50"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      record.type === 'income' || record.type === 'credit'
                        ? 'bg-emerald-100 dark:bg-emerald-900/20'
                        : 'bg-red-100 dark:bg-red-900/20'
                    }`}>
                      {record.type === 'income' || record.type === 'credit' ? (
                        <ArrowUpRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 dark:text-white">
                        {record.description}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {formatDate(record.date)} • {record.category?.name || 'Uncategorized'}
                      </p>
                    </div>
                  </div>
                  <p className={`font-bold ${
                    record.type === 'income' || record.type === 'credit'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}>
                    {record.type === 'income' || record.type === 'credit' ? '+' : '-'}
                    {formatCurrency(Number(record.amount))}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
