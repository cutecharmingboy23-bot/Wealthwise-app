
import React from 'react';
import { Transaction, BudgetConfig, Currency } from '../types';

interface SummaryCardsProps {
  transactions: Transaction[];
  budget?: BudgetConfig;
  currency: Currency;
}

export const SummaryCards: React.FC<SummaryCardsProps> = ({ transactions, budget, currency }) => {
  const total = transactions.reduce((sum, t) => sum + t.amount, 0);
  const needs = transactions.filter(t => t.type === 'need').reduce((sum, t) => sum + t.amount, 0);
  const wants = transactions.filter(t => t.type === 'want').reduce((sum, t) => sum + t.amount, 0);

  const now = new Date();
  const currentMonthSpent = transactions
    .filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((sum, t) => sum + t.amount, 0);

  const needsPercentage = total > 0 ? ((needs / total) * 100).toFixed(1) : 0;
  const wantsPercentage = total > 0 ? ((wants / total) * 100).toFixed(1) : 0;

  const budgetRemaining = budget ? budget.totalMonthly - currentMonthSpent : null;

  const formatValue = (val: number) => {
    return val.toLocaleString(currency.locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center transition-colors">
        <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Total Spent</span>
        <span className="text-3xl font-bold text-slate-900">{currency.symbol}{formatValue(total)}</span>
      </div>

      {budget && (
        <div className={`p-6 rounded-2xl shadow-sm border flex flex-col justify-center transition-colors duration-300 ${budgetRemaining !== null && budgetRemaining < 0 ? 'bg-red-50 border-red-100' : 'bg-white border-slate-100'}`}>
          <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Budget Left</span>
          <span className={`text-3xl font-bold ${budgetRemaining !== null && budgetRemaining < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
            {currency.symbol}{formatValue(budgetRemaining || 0)}
          </span>
          <span className="text-xs font-medium text-slate-400 mt-1">This Month</span>
        </div>
      )}
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <svg className="w-16 h-16 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
        <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Needs</span>
        <span className="text-3xl font-bold text-emerald-600">{currency.symbol}{formatValue(needs)}</span>
        <span className="text-xs font-medium text-slate-400 mt-1">{needsPercentage}% of total</span>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-center relative overflow-hidden transition-colors">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <svg className="w-16 h-16 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
            <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3.005 3.005 0 013.75-2.906z" />
          </svg>
        </div>
        <span className="text-slate-500 text-sm font-semibold uppercase tracking-wider mb-1">Wants</span>
        <span className="text-3xl font-bold text-amber-600">{currency.symbol}{formatValue(wants)}</span>
        <span className="text-xs font-medium text-slate-400 mt-1">{wantsPercentage}% of total</span>
      </div>
    </div>
  );
};
