import React, { useState } from 'react';
import { CATEGORIES, Transaction, ExpenseType, Currency } from '../types';

interface BulkEntryProps {
  onAddBatch: (transactions: Omit<Transaction, 'id'>[]) => void;
  currency: Currency;
}

export const BulkEntry: React.FC<BulkEntryProps> = ({ onAddBatch, currency }) => {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isFolded, setIsFolded] = useState(false);

  const handleProcess = () => {
    setError(null);
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    const newTransactions: Omit<Transaction, 'id'>[] = [];

    try {
      for (const line of lines) {
        // Expected format: Amount, Category, Description, Date (YYYY-MM-DD)
        const parts = line.split(',').map(p => p.trim());
        
        if (parts.length < 3) {
          throw new Error(`Invalid format in line: "${line}". Use: Amount, Category, Description, [Date]`);
        }

        const amount = parseFloat(parts[0]);
        if (isNaN(amount)) throw new Error(`Invalid amount in line: "${line}"`);

        const category = CATEGORIES.includes(parts[1]) ? parts[1] : 'Other';
        const description = parts[2];
        const date = parts[3] || new Date().toISOString().split('T')[0];

        // Basic classification logic
        const type: ExpenseType = ['Dining Out', 'Entertainment', 'Shopping', 'Subscriptions', 'Travel'].includes(category) 
          ? 'want' 
          : 'need';

        newTransactions.push({
          amount,
          category,
          description,
          date,
          type
        });
      }

      if (newTransactions.length > 0) {
        onAddBatch(newTransactions);
        setText('');
        alert(`Successfully added ${newTransactions.length} transactions!`);
      }
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 mb-8 overflow-hidden transition-all">
      <div 
        className="p-8 flex justify-between items-center cursor-pointer hover:bg-slate-50/50 transition-colors"
        onClick={() => setIsFolded(!isFolded)}
      >
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-800">Add Existing Data (Bulk)</h3>
            <p className="text-slate-500 text-sm">Paste multiple records to quickly populate your ledger.</p>
          </div>
        </div>
        <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {!isFolded && (
        <div className="p-8 pt-0 space-y-4 animate-in fade-in duration-300">
          <div className="bg-slate-50 p-4 rounded-xl border border-dashed border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Instructions</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              Enter one transaction per line in the format: <br/>
              <code className="text-indigo-600 font-bold bg-white px-1 rounded">Amount, Category, Description, YYYY-MM-DD</code>
            </p>
          </div>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`500, Groceries, Weekly market, 2025-01-15\n1200, Entertainment, Movie night, 2025-01-16`}
            className="w-full h-32 p-4 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition"
          />

          {error && <p className="text-xs font-bold text-red-500">{error}</p>}

          <button
            type="button"
            onClick={handleProcess}
            className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition shadow-lg shadow-slate-100"
          >
            Process & Add Transactions
          </button>
        </div>
      )}
    </div>
  );
};