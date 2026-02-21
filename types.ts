
export type ExpenseType = 'want' | 'need';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: ExpenseType;
  date: string;
  description: string;
}

export interface BillReminder {
  id: string;
  title: string;
  amount: number;
  dueDate: string;
  category: string;
  isPaid: boolean;
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  category: string;
}

export interface SpendingSummary {
  totalSpent: number;
  totalNeeds: number;
  totalWants: number;
  categoryBreakdown: Record<string, number>;
}

export interface BudgetConfig {
  totalMonthly: number;
  categoryBudgets: Record<string, number>;
}

export interface Currency {
  code: string;
  symbol: string;
  locale: string;
}

export const CURRENCIES: Currency[] = [
  { code: 'INR', symbol: '₹', locale: 'en-IN' },
  { code: 'USD', symbol: '$', locale: 'en-US' },
  { code: 'EUR', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', locale: 'en-GB' },
  { code: 'JPY', symbol: '¥', locale: 'ja-JP' },
];

export const CATEGORIES = [
  "Housing",
  "Groceries",
  "Utilities",
  "Transportation",
  "Dining Out",
  "Entertainment",
  "Health",
  "Shopping",
  "Subscriptions",
  "Education",
  "Investment",
  "Travel",
  "Other"
];
