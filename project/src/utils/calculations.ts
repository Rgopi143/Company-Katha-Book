import type { RecordWithCategory, DashboardStats, MonthlyData } from '../types';

export function calculateDashboardStats(records: RecordWithCategory[]): DashboardStats {
  const totalIncome = records
    .filter(r => r.type === 'income' || r.type === 'credit')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const totalExpenses = records
    .filter(r => r.type === 'expense' || r.type === 'debit')
    .reduce((sum, r) => sum + Number(r.amount), 0);

  const profit = totalIncome - totalExpenses;
  const balance = totalIncome - totalExpenses;

  return {
    totalIncome,
    totalExpenses,
    profit,
    balance,
  };
}

export function getMonthlyData(records: RecordWithCategory[]): MonthlyData[] {
  const monthlyMap = new Map<string, { income: number; expense: number }>();

  records.forEach(record => {
    const date = new Date(record.date);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

    if (!monthlyMap.has(monthKey)) {
      monthlyMap.set(monthKey, { income: 0, expense: 0 });
    }

    const data = monthlyMap.get(monthKey)!;
    const amount = Number(record.amount);

    if (record.type === 'income' || record.type === 'credit') {
      data.income += amount;
    } else if (record.type === 'expense' || record.type === 'debit') {
      data.expense += amount;
    }
  });

  const sortedData = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, data]) => ({
      month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      ...data,
    }));

  return sortedData;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}
