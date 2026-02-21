import React, { useState, useMemo } from 'react';
import { Transaction, CATEGORIES, Currency, ExpenseType } from '../types';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
  onEdit: (transaction: Transaction) => void;
  onUpdate: (transaction: Transaction) => void;
  currency: Currency;
}

const getLocalMidnightTimestamp = (dateStr: string): number => {
  if (!dateStr) return 0;
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day).getTime();
};

export const TransactionList: React.FC<TransactionListProps> = ({ 
  transactions, 
  onDelete, 
  onEdit,
  onUpdate,
  currency 
}) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isFolded, setIsFolded] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; description: string } | null>(null);

  const filteredTransactions = useMemo(() => {
    const startTs = getLocalMidnightTimestamp(startDate);
    const endTs = getLocalMidnightTimestamp(endDate);

    return transactions.filter((t) => {
      const matchesCategory = categoryFilter === 'All' || t.category === categoryFilter;
      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      
      const transactionTs = getLocalMidnightTimestamp(t.date);
      const matchesStart = !startDate || transactionTs >= startTs;
      const matchesEnd = !endDate || transactionTs <= endTs;

      return matchesCategory && matchesType && matchesStart && matchesEnd;
    });
  }, [transactions, categoryFilter, typeFilter, startDate, endDate]);

  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredTransactions]);

  const clearFilters = () => {
    setCategoryFilter('All');
    setTypeFilter('All');
    setStartDate('');
    setEndDate('');
  };

  const exportToCSV = () => {
    if (sortedTransactions.length === 0) return;
    const headers = ['Date', 'Description', 'Category', 'Type', `Amount (${currency.code})` ];
    const rows = sortedTransactions.map(t => [
      t.date,
      `"${t.description.replace(/"/g, '""')}"`,
      t.category,
      t.type,
      t.amount
    ]);
    const csvContent = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `WealthWise_Simple_Export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleEditClick = (e: React.MouseEvent, t: Transaction) => {
    e.stopPropagation();
    onEdit(t);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string, description: string) => {
    e.stopPropagation();
    setItemToDelete({ id, description });
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      onDelete(itemToDelete.id);
      setItemToDelete(null);
    }
  };

  return (
    <>
      {/* Custom Confirmation Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-2">Delete Transaction?</h4>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-800">"{itemToDelete.description}"</span>? This action is permanent and cannot be undone.
            </p>
            <div className="flex space-x-3">
              <button 
                onClick={() => setItemToDelete(null)}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold rounded-xl transition-all active:scale-[0.98]"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 py-3 bg-red-500 hover:bg-red-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-100 active:scale-[0.98]"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden transition-colors mb-8">
        <div 
          className="p-6 border-b border-slate-100 transition-colors cursor-pointer flex justify-between items-center"
          onClick={() => setIsFolded(!isFolded)}
        >
          <div className="flex items-center space-x-3">
            <div>
              <h3 className="text-xl font-bold text-slate-800">Transaction history</h3>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 text-slate-500 rounded-full uppercase tracking-wider transition-colors">
                {filteredTransactions.length} Total Records
              </span>
            </div>
            <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          
          {!isFolded && (
            <div className="flex items-center space-x-4">
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); exportToCSV(); }}
                disabled={sortedTransactions.length === 0}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${sortedTransactions.length === 0 ? 'opacity-30 cursor-not-allowed border-slate-200 text-slate-400' : 'border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                <span>Export</span>
              </button>
              {(categoryFilter !== 'All' || typeFilter !== 'All' || startDate || endDate) && (
                <button 
                  type="button"
                  onClick={(e) => { e.stopPropagation(); clearFilters(); }}
                  className="text-xs font-bold text-emerald-600 hover:text-emerald-800 transition flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Reset View
                </button>
              )}
            </div>
          )}
        </div>

        {!isFolded && (
          <div className="animate-in fade-in duration-300">
            <div className="p-6 bg-slate-50/30 border-b border-slate-100">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">By Category</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="All">All Categories</option>
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">By Type</label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  >
                    <option value="All">All Types</option>
                    <option value="need">Needs</option>
                    <option value="want">Wants</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/50">
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Category</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Amount</th>
                    <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {sortedTransactions.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-24 text-center animate-in fade-in zoom-in-95 duration-500">
                        <div className="flex flex-col items-center max-w-sm mx-auto">
                          <div className="relative mb-8">
                             <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center animate-pulse">
                                <svg className="w-12 h-12 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                             </div>
                             <div className="absolute -bottom-1 -right-1 w-10 h-10 bg-white rounded-full shadow-lg border border-slate-100 flex items-center justify-center">
                                <svg className="w-6 h-6 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                             </div>
                          </div>
                          
                          <h4 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Your story is waiting!</h4>
                          <p className="text-slate-500 text-sm leading-relaxed mb-8">
                            We didn't find any records for this view. Every great financial journey begins with a single entry. Why not start yours today?
                          </p>
                          
                          <div className="grid grid-cols-1 gap-4 w-full">
                            <button 
                              onClick={() => {
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                                // Small timeout to ensure scroll finishes
                                setTimeout(() => {
                                  const form = document.querySelector('form');
                                  if (form) (form.querySelector('input') as HTMLInputElement)?.focus();
                                }, 500);
                              }}
                              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl transition-all shadow-xl shadow-indigo-100 active:scale-95 flex items-center justify-center space-x-2"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
                              </svg>
                              <span>Create First Entry</span>
                            </button>
                            
                            {(categoryFilter !== 'All' || typeFilter !== 'All' || startDate || endDate) && (
                              <button 
                                onClick={clearFilters}
                                className="w-full py-4 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl transition-all hover:bg-slate-50 active:scale-95"
                              >
                                Clear Active Filters
                              </button>
                            )}
                            
                            <div className="pt-4">
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Financial Tip</p>
                              <p className="text-[11px] text-slate-400 italic mt-1">"The best time to start tracking was yesterday; the second best time is now."</p>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    sortedTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="px-6 py-4 text-xs font-bold text-slate-500 whitespace-nowrap">
                          {new Date(t.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-slate-800">{t.description}</span>
                            <span className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${t.type === 'need' ? 'text-emerald-500' : 'text-amber-500'}`}>
                              {t.type}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-[10px] font-bold">
                            {t.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className={`text-sm font-black ${t.type === 'need' ? 'text-slate-900' : 'text-slate-800'}`}>
                            {currency.symbol}{t.amount.toLocaleString(currency.locale, { minimumFractionDigits: 0 })}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={(e) => handleEditClick(e, t)}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                              title="Edit"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                              </svg>
                            </button>
                            <button 
                              onClick={(e) => handleDeleteClick(e, t.id, t.description)}
                              className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Delete"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
};