import React, { useState, useEffect } from 'react';
import { FinancialGoal, Currency, CATEGORIES } from '../types';

interface FinancialGoalsProps {
  goals: FinancialGoal[];
  onAddGoal: (goal: Omit<FinancialGoal, 'id'>) => void;
  onUpdateGoal: (goal: FinancialGoal) => void;
  onDeleteGoal: (id: string) => void;
  currency: Currency;
}

export const FinancialGoals: React.FC<FinancialGoalsProps> = ({
  goals,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  currency
}) => {
  const [isFolded, setIsFolded] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);
  const [itemToDelete, setItemToDelete] = useState<{ id: string; title: string } | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [deadline, setDeadline] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);

  // Sync form when editing
  useEffect(() => {
    if (editingGoal) {
      setTitle(editingGoal.title);
      setTargetAmount(editingGoal.targetAmount.toString());
      setCurrentAmount(editingGoal.currentAmount.toString());
      setDeadline(editingGoal.deadline || '');
      setCategory(editingGoal.category);
      setShowForm(true);
      setIsFolded(false);
    }
  }, [editingGoal]);

  const resetForm = () => {
    setTitle('');
    setTargetAmount('');
    setCurrentAmount('');
    setDeadline('');
    setCategory(CATEGORIES[0]);
    setShowForm(false);
    setEditingGoal(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !targetAmount) return;

    const goalData = {
      title,
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      deadline,
      category
    };

    if (editingGoal) {
      onUpdateGoal({
        ...goalData,
        id: editingGoal.id
      });
    } else {
      onAddGoal(goalData);
    }

    resetForm();
  };

  const handleEdit = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (id: string, title: string) => {
    setItemToDelete({ id, title });
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      onDeleteGoal(itemToDelete.id);
      setItemToDelete(null);
    }
  };

  const handleAddFunds = (goal: FinancialGoal) => {
    const amount = window.prompt(`How much would you like to add to "${goal.title}"?`);
    if (amount && !isNaN(parseFloat(amount))) {
      onUpdateGoal({
        ...goal,
        currentAmount: goal.currentAmount + parseFloat(amount)
      });
    }
  };

  const formatVal = (val: number) => val.toLocaleString(currency.locale, { minimumFractionDigits: 0 });

  return (
    <>
      {/* Custom Confirmation Modal for Deletion */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in zoom-in-95 duration-200 border border-slate-100">
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center mb-6">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <h4 className="text-xl font-bold text-slate-900 mb-2">Delete Goal?</h4>
            <p className="text-slate-500 text-sm mb-8 leading-relaxed">
              Are you sure you want to delete <span className="font-bold text-slate-800">"{itemToDelete.title}"</span>? All progress tracking for this goal will be lost.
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

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden mb-8 transition-all duration-300">
        <div 
          className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 cursor-pointer"
          onClick={() => setIsFolded(!isFolded)}
        >
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">Financial Goals</h3>
              <p className="text-slate-500 text-sm">Visualize your path to big purchases</p>
            </div>
            <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          {!isFolded && (
            <div className="flex items-center space-x-3">
              {editingGoal && (
                <button 
                  onClick={(e) => { e.stopPropagation(); resetForm(); }}
                  className="text-xs font-bold text-slate-400 hover:text-slate-600 uppercase tracking-widest"
                >
                  Cancel Edit
                </button>
              )}
              <button 
                onClick={(e) => { e.stopPropagation(); if (editingGoal) resetForm(); else setShowForm(!showForm); }}
                className={`px-4 py-2 text-white text-sm font-bold rounded-xl transition shadow-lg flex items-center ${showForm ? 'bg-slate-400 hover:bg-slate-500 shadow-slate-100' : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100'}`}
              >
                {!showForm && (
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                  </svg>
                )}
                {showForm ? 'Close Form' : 'New Goal'}
              </button>
            </div>
          )}
        </div>

        {!isFolded && (
          <div className="p-6 animate-in fade-in duration-300">
            {showForm && (
              <form onSubmit={handleSubmit} className={`mb-8 p-6 rounded-2xl border transition-all duration-300 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in slide-in-from-top-4 ${editingGoal ? 'bg-indigo-50/30 border-indigo-100' : 'bg-slate-50 border-slate-100'}`}>
                <div className="col-span-full mb-2 flex justify-between items-center">
                  <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">
                    {editingGoal ? 'Edit Financial Goal' : 'Create New Goal'}
                  </h4>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Goal Name</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. New Car"
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Amount ({currency.symbol})</label>
                  <input 
                    type="number" 
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Already Saved ({currency.symbol})</label>
                  <input 
                    type="number" 
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none bg-white transition"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Target Date (Optional)</label>
                  <input 
                    type="date" 
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                  />
                </div>
                <div className="flex items-end">
                  <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-100">
                    {editingGoal ? 'Update Goal' : 'Save Goal'}
                  </button>
                </div>
              </form>
            )}

            {goals.length === 0 ? (
              <div className="py-12 text-center bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-slate-400 text-sm font-medium">No savings goals yet. Start small, dream big!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {goals.map(goal => {
                  const percent = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
                  const remaining = Math.max(goal.targetAmount - goal.currentAmount, 0);
                  
                  return (
                    <div key={goal.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{goal.category}</span>
                          <h4 className="text-lg font-bold text-slate-800">{goal.title}</h4>
                          {goal.deadline && (
                            <p className="text-xs text-slate-400 mt-0.5">Target: {new Date(goal.deadline).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}</p>
                          )}
                        </div>
                        <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                           <button 
                            onClick={() => handleAddFunds(goal)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                            title="Add Funds"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                          </button>
                          <button 
                            onClick={() => handleEdit(goal)}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                            title="Edit Goal"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          <button 
                            onClick={() => handleDeleteClick(goal.id, goal.title)}
                            className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                            title="Delete Goal"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-end text-xs font-bold">
                          <span className="text-slate-400">Progress</span>
                          <span className="text-slate-900">{percent.toFixed(1)}%</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full transition-all duration-1000 ease-out rounded-full ${percent >= 100 ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                        <div className="flex justify-between items-center pt-2">
                          <div className="text-center flex-1">
                            <p className="text-[10px] text-slate-400 uppercase font-black">Saved</p>
                            <p className="text-sm font-bold text-slate-900">{currency.symbol}{formatVal(goal.currentAmount)}</p>
                          </div>
                          <div className="h-6 w-px bg-slate-100 mx-4" />
                          <div className="text-center flex-1">
                            <p className="text-[10px] text-slate-400 uppercase font-black">Target</p>
                            <p className="text-sm font-bold text-slate-900">{currency.symbol}{formatVal(goal.targetAmount)}</p>
                          </div>
                          {remaining > 0 && (
                            <>
                              <div className="h-6 w-px bg-slate-100 mx-4" />
                              <div className="text-center flex-1">
                                <p className="text-[10px] text-slate-400 uppercase font-black">To Go</p>
                                <p className="text-sm font-bold text-emerald-600">{currency.symbol}{formatVal(remaining)}</p>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
};