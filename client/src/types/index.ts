export type TransactionType = 'INCOME' | 'EXPENSE';
export type RecurringFreq = 'DAILY' | 'WEEKLY' | 'MONTHLY';

export interface User {
  id: string;
  email: string;
  name: string;
  emailAlerts: boolean;
  currency: string;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  isSystem: boolean;
  userId: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  notes?: string;
  date: string;
  categoryId: string;
  category: Category;
  userId: string;
  createdAt: string;
}

export interface TransactionListResponse {
  items: Transaction[];
  total: number;
  page: number;
  limit: number;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  category: Category;
  amount: number;
  month: number;
  year: number;
  spent: number;
}

export interface RecurringRule {
  id: string;
  userId: string;
  categoryId: string;
  category: Category;
  type: TransactionType;
  amount: number;
  description: string;
  notes?: string;
  frequency: RecurringFreq;
  startDate: string;
  endDate?: string;
  lastRunAt?: string;
  isActive: boolean;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalIncome: number;
  totalExpenses: number;
  net: number;
  savingsRate: number;
}

export interface SpendingTrendItem {
  month: string;
  year: number;
  income: number;
  expense: number;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  name: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
}

export interface BudgetStatusItem extends Budget {
  percentage: number;
  isOverBudget: boolean;
}
