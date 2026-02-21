
import React, { useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Transaction, Currency } from '../types';

interface SpendingTrendsChartProps {
  transactions: Transaction[];
  currency: Currency;
}

export const SpendingTrendsChart: React.FC<SpendingTrendsChartProps> = ({ transactions, currency }) => {
  const [isFolded, setIsFolded] = useState(false);
  
  const monthlyData = transactions.reduce((acc, t) => {
    const date = new Date(t.date);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const label = date.toLocaleString('default', { month: 'short', year: '2-digit' });
    
    if (!acc[key]) {
      acc[key] = { key, label, amount: 0 };
    }
    acc[key].amount += t.amount;
    return acc;
  }, {} as Record<string, { key: string, label: string, amount: number }>);

  const chartData = (Object.values(monthlyData) as { key: string; label: string; amount: number }[])
    .sort((a, b) => a.key.localeCompare(b.key));

  if (chartData.length < 2) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mb-8 transition-colors">
        <h3 className="text-lg font-bold text-slate-800 mb-2">Monthly Spending Trend</h3>
        <p className="text-slate-400 text-sm">Add transactions across multiple months to see your spending trend.</p>
      </div>
    );
  }

  const gridColor = '#f1f5f9';
  const textColor = '#94a3b8';

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-8 transition-colors overflow-hidden">
      <div 
        className="p-6 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setIsFolded(!isFolded)}
      >
        <div className="flex items-center space-x-3">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Monthly Spending Trend</h3>
            <p className="text-slate-500 text-xs">A view of your total expenditure over the past months.</p>
          </div>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {!isFolded && (
        <div className="p-6 animate-in fade-in duration-300">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis 
                  dataKey="label" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: textColor }} 
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: textColor }} 
                  tickFormatter={(value) => `${currency.symbol}${value.toLocaleString(currency.locale)}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: 'none', 
                    backgroundColor: '#fff',
                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                    color: '#000'
                  }}
                  formatter={(value: number) => [`${currency.symbol}${value.toLocaleString(currency.locale)}`, 'Spent']}
                />
                <Area 
                  type="monotone" 
                  dataKey="amount" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorAmount)" 
                  animationDuration={1500}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
