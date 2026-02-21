
import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  Legend
} from 'recharts';
import { Transaction, BudgetConfig, CATEGORIES, Currency } from '../types';

interface BudgetDashboardProps {
  transactions: Transaction[];
  budget: BudgetConfig;
  onUpdateBudget: (newBudget: BudgetConfig) => void;
  currency: Currency;
}

export const BudgetDashboard: React.FC<BudgetDashboardProps> = ({ transactions, budget, onUpdateBudget, currency }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  const [editBudget, setEditBudget] = useState<BudgetConfig>(budget);
  const [showTooltip, setShowTooltip] = useState(false);

  // Calculate current month's spending
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const currentMonthTransactions = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const totalSpentThisMonth = currentMonthTransactions.reduce((sum, t) => sum + t.amount, 0);
  const remainingBudget = budget.totalMonthly - totalSpentThisMonth;
  
  const categorySpent = currentMonthTransactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const getProgressColor = (percent: number) => {
    if (percent >= 100) return 'bg-red-500';
    if (percent >= 80) return 'bg-amber-500';
    return 'bg-emerald-600';
  };

  const handleSave = () => {
    onUpdateBudget(editBudget);
    setIsEditing(false);
  };

  const formatVal = (val: number) => val.toLocaleString(currency.locale);

  const totalPercent = budget.totalMonthly > 0 ? (totalSpentThisMonth / budget.totalMonthly) * 100 : 0;

  // Prepare data for the horizontal bar chart
  const budgetedCategories = (Object.entries(budget.categoryBudgets) as [string, number][])
    .filter(([_, limit]) => limit > 0)
    .map(([cat, limit]) => ({
      name: cat,
      spent: categorySpent[cat] || 0,
      limit: limit,
      remaining: Math.max(0, limit - (categorySpent[cat] || 0))
    }));

  const chartHeight = Math.max(250, budgetedCategories.length * 50);

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8 transition-colors">
      <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsFolded(!isFolded)}>
        <div className="flex items-center space-x-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Monthly Budget Tracking</h3>
            <p className="text-slate-500 text-sm">Monitoring spend for {now.toLocaleString('default', { month: 'long', year: 'numeric' })}</p>
          </div>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {!isFolded && (
          <button 
            onClick={(e) => { e.stopPropagation(); setIsEditing(!isEditing); }}
            className="px-4 py-2 text-sm font-bold text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37a1.724 1.724 0 002.572-1.065z" />
            </svg>
            {isEditing ? 'Cancel' : 'Manage Budget'}
          </button>
        )}
      </div>

      {!isFolded && (
        <div className="mt-8">
          {isEditing ? (
            <div className="space-y-6 animate-in slide-in-from-top-2 duration-300">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 transition-colors">
                <label className="block text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Overall Monthly Limit ({currency.symbol})</label>
                <input 
                  type="number"
                  value={editBudget.totalMonthly}
                  onChange={(e) => setEditBudget({...editBudget, totalMonthly: Number(e.target.value)})}
                  className="w-full text-2xl font-bold px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none transition bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-4 uppercase tracking-wider">Category Specific Limits</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {CATEGORIES.map(cat => (
                    <div key={cat} className="flex items-center space-x-3 p-3 bg-white border border-slate-100 rounded-xl transition-colors">
                      <span className="text-sm font-medium text-slate-600 flex-1">{cat}</span>
                      <div className="relative">
                        <span className="absolute left-3 top-2 text-slate-400 text-xs">{currency.symbol}</span>
                        <input 
                          type="number"
                          placeholder="0"
                          value={editBudget.categoryBudgets[cat] || ''}
                          onChange={(e) => setEditBudget({
                            ...editBudget, 
                            categoryBudgets: { ...editBudget.categoryBudgets, [cat]: Number(e.target.value) }
                          })}
                          className="w-32 pl-7 pr-3 py-2 text-sm rounded-lg border border-slate-200 focus:ring-2 focus:ring-emerald-500 outline-none bg-white transition-colors"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                onClick={handleSave}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl shadow-lg shadow-emerald-100 transition transform active:scale-[0.98]"
              >
                Save Budget Configuration
              </button>
            </div>
          ) : (
            <div className="space-y-12">
              {/* Main Budget Bar with Hover Tooltip */}
              <div className="relative">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Total Monthly Usage</span>
                  <span className="text-sm font-bold text-slate-900">
                    {currency.symbol}{formatVal(totalSpentThisMonth)} / {currency.symbol}{formatVal(budget.totalMonthly)}
                  </span>
                </div>
                
                <div 
                  className="relative h-4 bg-slate-100 rounded-full cursor-help transition-colors"
                  onMouseEnter={() => setShowTooltip(true)}
                  onMouseLeave={() => setShowTooltip(false)}
                >
                  <div 
                    className={`h-full transition-all duration-1000 ease-out rounded-full ${getProgressColor(totalPercent)}`}
                    style={{ width: `${Math.min(totalPercent, 100)}%` }}
                  />
                  
                  {/* Tooltip Popup */}
                  {showTooltip && (
                    <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-3 z-50 animate-in fade-in zoom-in duration-200">
                      <div className="bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl min-w-[200px] border border-slate-700/50">
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400 font-medium">Spent:</span>
                            <span className="font-bold">{currency.symbol}{formatVal(totalSpentThisMonth)}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400 font-medium">Monthly Goal:</span>
                            <span className="font-bold">{currency.symbol}{formatVal(budget.totalMonthly)}</span>
                          </div>
                          <div className="h-px bg-slate-700/50 my-1" />
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-400 font-medium">{remainingBudget >= 0 ? 'Remaining:' : 'Over Budget:'}</span>
                            <span className={`font-black ${remainingBudget >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              {currency.symbol}{formatVal(Math.abs(remainingBudget))}
                            </span>
                          </div>
                        </div>
                        {/* Arrow */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-900"></div>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="mt-2 flex justify-between">
                  <span className="text-xs font-medium text-slate-400">{totalPercent.toFixed(1)}% used</span>
                  {totalPercent >= 100 && (
                    <span className="text-xs font-bold text-red-500 flex items-center">
                      <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                      Budget Exceeded
                    </span>
                  )}
                </div>
              </div>

              {/* Horizontal Bar Chart Section */}
              {budgetedCategories.length > 0 && (
                <div className="animate-in fade-in duration-700">
                  <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Budget vs Actual Visualization</h4>
                  <div style={{ height: chartHeight }} className="w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        layout="vertical"
                        data={budgetedCategories}
                        margin={{ left: 40, right: 30, top: 20, bottom: 20 }}
                        barGap={8}
                      >
                        <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                        <XAxis 
                          type="number" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#94a3b8', fontSize: 11 }}
                          tickFormatter={(val) => `${currency.symbol}${val.toLocaleString(currency.locale, { notation: 'compact' })}`}
                        />
                        <YAxis 
                          dataKey="name" 
                          type="category" 
                          axisLine={false} 
                          tickLine={false} 
                          tick={{ fill: '#64748b', fontSize: 12, fontWeight: 'bold' }}
                          width={100}
                        />
                        <Tooltip
                          cursor={{ fill: '#f8fafc' }}
                          contentStyle={{ 
                            borderRadius: '12px', 
                            border: 'none', 
                            backgroundColor: '#fff',
                            boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                          }}
                          formatter={(value: number) => [`${currency.symbol}${value.toLocaleString(currency.locale)}`]}
                        />
                        <Legend verticalAlign="top" height={36}/>
                        <Bar 
                          dataKey="limit" 
                          name="Budget Limit" 
                          fill="#e2e8f0" 
                          radius={[0, 4, 4, 0]} 
                          barSize={14}
                        />
                        <Bar 
                          dataKey="spent" 
                          name="Actual Spent" 
                          radius={[0, 4, 4, 0]} 
                          barSize={14}
                        >
                          {budgetedCategories.map((entry, index) => {
                            const percent = (entry.spent / entry.limit) * 100;
                            let color = '#10b981'; // emerald-500
                            if (percent >= 100) color = '#ef4444'; // red-500
                            else if (percent >= 80) color = '#f59e0b'; // amber-500
                            return <Cell key={`cell-${index}`} fill={color} />;
                          })}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Category Budgets List (Compact View) */}
              <div>
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6">Budget Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                  {budgetedCategories.map((item) => {
                    const percent = (item.spent / item.limit) * 100;
                    return (
                      <div key={item.name} className="relative">
                        <div className="flex justify-between items-center mb-1.5">
                          <span className="text-sm font-bold text-slate-700">{item.name}</span>
                          <span className="text-xs font-bold text-slate-500">{currency.symbol}{formatVal(item.spent)} / {currency.symbol}{formatVal(item.limit)}</span>
                        </div>
                        <div className="h-2 bg-slate-100 rounded-full overflow-hidden transition-colors">
                          <div 
                            className={`h-full transition-all duration-1000 ease-out rounded-full ${getProgressColor(percent)}`}
                            style={{ width: `${Math.min(percent, 100)}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                  {budgetedCategories.length === 0 && (
                    <div className="col-span-2 py-4 text-center border-2 border-dashed border-slate-100 rounded-2xl transition-colors">
                      <p className="text-slate-400 text-sm">No category-specific budgets set. Click Manage Budget to start.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
