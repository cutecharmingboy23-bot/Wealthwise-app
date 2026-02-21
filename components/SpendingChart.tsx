import React, { useState } from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip, 
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { Transaction, Currency } from '../types';

interface SpendingChartProps {
  transactions: Transaction[];
  currency: Currency;
}

const COLORS = ['#10b981', '#059669', '#34d399', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6', '#06b6d4'];

export const SpendingChart: React.FC<SpendingChartProps> = ({ transactions, currency }) => {
  const [isFolded, setIsFolded] = useState(false);
  
  const categoryData = transactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);

  const pieData = Object.entries(categoryData).map(([name, value]) => ({ name, value }));

  const typeData = [
    { name: 'Need', value: transactions.filter(t => t.type === 'need').reduce((sum, t) => sum + t.amount, 0) },
    { name: 'Want', value: transactions.filter(t => t.type === 'want').reduce((sum, t) => sum + t.amount, 0) },
  ];

  const gridColor = '#f1f5f9';
  const textColor = '#64748b';

  return (
    <div className="mb-8 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-colors">
      <div 
        className="p-6 border-b border-slate-100 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setIsFolded(!isFolded)}
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-lg font-bold text-slate-800">Spending Analysis</h3>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {!isFolded && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 p-6 animate-in fade-in duration-300">
          <div>
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">By Category</h4>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: 'none', 
                      backgroundColor: '#fff',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      color: '#000'
                    }}
                    formatter={(value: number) => `${currency.symbol}${value.toLocaleString(currency.locale)}`} 
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36} 
                    wrapperStyle={{ paddingTop: '20px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Need vs. Want</h4>
            <div className="h-64 pt-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData} margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: textColor, fontSize: 12 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: textColor, fontSize: 12 }} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}} 
                    contentStyle={{ 
                      borderRadius: '12px', 
                      border: 'none', 
                      backgroundColor: '#fff',
                      boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                      color: '#000'
                    }}
                    formatter={(value: number) => [`${currency.symbol}${value.toLocaleString(currency.locale)}`, 'Total']} 
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === 'Need' ? '#10b981' : '#f59e0b'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};