import type { Database } from './database';

export type Category = Database['public']['Tables']['categories']['Row'];
export type Record = Database['public']['Tables']['records']['Row'];

export type RecordWithCategory = Record & {
  category?: Category | null;
};

export type TransactionType = 'income' | 'expense' | 'credit' | 'debit';
export type PaymentMode = 'cash' | 'card' | 'upi' | 'bank_transfer' | 'cheque';
export type CategoryType = 'income' | 'expense';

export interface DashboardStats {
  totalIncome: number;
  totalExpenses: number;
  profit: number;
  balance: number;
}

export interface MonthlyData {
  month: string;
  income: number;
  expense: number;
}
