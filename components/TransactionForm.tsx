
import React, { useState, useEffect } from 'react';
import { CATEGORIES, ExpenseType, Transaction, Currency } from '../types';

interface TransactionFormProps {
  onAdd: (transaction: Omit<Transaction, 'id'>) => void;
  onUpdate?: (transaction: Transaction) => void;
  editingTransaction?: Transaction | null;
  onCancel?: () => void;
  currency: Currency;
}

// Logic for automatic categorization
const determineExpenseType = (category: string, description: string): ExpenseType => {
  const desc = description.toLowerCase();
  const cat = category;

  // Explicit overrides based on keywords
  const wantKeywords = ['gift', 'luxury', 'party', 'cinema', 'game', 'hobby', 'vacation', 'treat', 'starbucks', 'zomato', 'swiggy'];
  const needKeywords = ['rent', 'bill', 'medicine', 'hospital', 'repair', 'emergency', 'basic', 'loan', 'tax', 'insurance', 'stock', 'mutual fund', 'sip'];

  if (wantKeywords.some(k => desc.includes(k))) return 'want';
  if (needKeywords.some(k => desc.includes(k))) return 'need';

  // Category defaults
  const categoryDefaults: Record<string, ExpenseType> = {
    "Housing": "need",
    "Groceries": "need",
    "Utilities": "need",
    "Transportation": "need",
    "Health": "need",
    "Education": "need",
    "Investment": "need",
    "Dining Out": "want",
    "Entertainment": "want",
    "Shopping": "want",
    "Subscriptions": "want",
    "Travel": "want",
    "Other": "want"
  };

  return categoryDefaults[cat] || 'want';
};

export const TransactionForm: React.FC<TransactionFormProps> = ({ 
  onAdd, 
  onUpdate, 
  editingTransaction, 
  onCancel,
  currency
}) => {
  const [amount, setAmount] = useState<string>('');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [type, setType] = useState<ExpenseType>('need');
  const [description, setDescription] = useState<string>('');
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [isFolded, setIsFolded] = useState(false);

  // Handle Editing State
  useEffect(() => {
    if (editingTransaction) {
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setDate(editingTransaction.date);
      setIsFolded(false); // Auto-expand when editing
    } else {
      resetForm();
    }
  }, [editingTransaction]);

  // Auto-update type based on category and description
  useEffect(() => {
    const newType = determineExpenseType(category, description);
    setType(newType);
  }, [category, description]);

  const resetForm = () => {
    setAmount('');
    setCategory(CATEGORIES[0]);
    setDescription('');
    setDate(new Date().toISOString().split('T')[0]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isNaN(Number(amount))) return;
    if (!description.trim()) return;

    const transactionData = {
      amount: parseFloat(amount),
      category,
      type,
      description: description.trim(),
      date,
    };

    if (editingTransaction && onUpdate) {
      onUpdate({
        ...transactionData,
        id: editingTransaction.id,
      });
    } else {
      onAdd(transactionData);
    }

    if (!editingTransaction) {
      resetForm();
    }
  };

  const isEditing = !!editingTransaction;

  return (
    <div className={`bg-white p-8 rounded-2xl shadow-sm border transition-all duration-300 mb-8 ${isEditing ? 'border-emerald-500 bg-emerald-50/10' : 'border-slate-100'}`}>
      <div className="flex justify-between items-center cursor-pointer" onClick={() => setIsFolded(!isFolded)}>
        <div className="flex items-center space-x-3">
          <h3 className="text-xl font-bold text-slate-800 flex items-center">
            <svg className={`w-5 h-5 mr-2 text-emerald-600`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isEditing ? "M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" : "M12 6v6m0 0v6m0-6h6m-6 0H6"} />
            </svg>
            {isEditing ? 'Edit Transaction' : 'New Transaction'}
          </h3>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {!isFolded && isEditing && (
          <button 
            onClick={(e) => { e.stopPropagation(); onCancel?.(); }}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest"
          >
            Cancel Edit
          </button>
        )}
      </div>
      
      {!isFolded && (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6 animate-in fade-in slide-in-from-top-2 duration-300">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Amount ({currency.symbol})</label>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition bg-white"
              placeholder="0.00"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition bg-white"
            >
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Smart Classification</label>
            <div className="flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-100 transition-colors">
              <div className={`w-3 h-3 rounded-full animate-pulse ${type === 'need' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
              <span className={`text-sm font-bold ${type === 'need' ? 'text-emerald-700' : 'text-amber-700'}`}>
                Automatically marked as: <span className="uppercase">{type}</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-400 mt-1 ml-1 italic">Based on your category and description.</p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Description <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition bg-white"
              placeholder="What was this for? (Required)"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition bg-white"
              required
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className={`w-full text-white font-bold py-2.5 rounded-xl transition shadow-lg ${isEditing ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'}`}
            >
              {isEditing ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
