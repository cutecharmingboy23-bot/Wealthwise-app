
import React, { useState, useMemo } from 'react';
import { BillReminder, Currency, CATEGORIES } from '../types';

interface BillCalendarProps {
  reminders: BillReminder[];
  onAddReminder: (reminder: Omit<BillReminder, 'id'>) => void;
  onDeleteReminder: (id: string) => void;
  onTogglePaid: (id: string) => void;
  currency: Currency;
}

export const BillCalendar: React.FC<BillCalendarProps> = ({ 
  reminders, 
  onAddReminder, 
  onDeleteReminder, 
  onTogglePaid,
  currency 
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [isFolded, setIsFolded] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Utilities');
  const [dueDate, setDueDate] = useState('');

  const daysInMonth = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(new Date(date));
      date.setDate(date.getDate() + 1);
    }
    return days;
  }, [currentMonth]);

  const firstDayIndex = daysInMonth[0].getDay();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount || !dueDate) return;

    onAddReminder({
      title,
      amount: parseFloat(amount),
      category,
      dueDate,
      isPaid: false
    });

    setTitle('');
    setAmount('');
    setDueDate('');
    setShowForm(false);
  };

  const getBillsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return reminders.filter(r => r.dueDate === dateStr);
  };

  const upcomingBills = useMemo(() => {
    return [...reminders]
      .filter(r => !r.isPaid)
      .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  }, [reminders]);

  const formatVal = (val: number) => val.toLocaleString(currency.locale, { minimumFractionDigits: 2 });

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden transition-all duration-300">
      <div 
        className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 cursor-pointer"
        onClick={() => setIsFolded(!isFolded)}
      >
        <div className="flex items-center space-x-3">
          <div>
            <h3 className="text-xl font-bold text-slate-800">Bill Planner</h3>
            <p className="text-slate-500 text-sm">Track upcoming utilities & payments</p>
          </div>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        {!isFolded && (
          <button 
            onClick={(e) => { e.stopPropagation(); setShowForm(!showForm); }}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold rounded-xl transition shadow-lg shadow-indigo-100 flex items-center"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
            </svg>
            {showForm ? 'Cancel' : 'Set Reminder'}
          </button>
        )}
      </div>

      {!isFolded && (
        <div className="grid grid-cols-1 lg:grid-cols-3 animate-in fade-in duration-300">
          {/* Calendar Main Grid */}
          <div className="lg:col-span-2 p-6 border-r border-slate-100">
            <div className="flex items-center justify-between mb-6">
              <h4 className="font-bold text-slate-700 uppercase tracking-widest text-xs">
                {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h4>
              <div className="flex space-x-2">
                <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-px bg-slate-100 rounded-xl overflow-hidden border border-slate-100">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="bg-slate-50 py-2 text-center text-[10px] font-bold text-slate-400 uppercase">
                  {day}
                </div>
              ))}
              
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`empty-${i}`} className="bg-white min-h-[80px] p-2 opacity-30"></div>
              ))}

              {daysInMonth.map(date => {
                const bills = getBillsForDate(date);
                const isToday = new Date().toDateString() === date.toDateString();
                
                return (
                  <div key={date.toString()} className={`bg-white min-h-[80px] p-1 border-t border-slate-50 hover:bg-slate-50/50 transition-colors relative ${isToday ? 'bg-indigo-50/30' : ''}`}>
                    <span className={`text-[11px] font-bold inline-block w-6 h-6 leading-6 text-center rounded-full mb-1 ${isToday ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>
                      {date.getDate()}
                    </span>
                    <div className="space-y-1">
                      {bills.slice(0, 2).map(bill => (
                        <div 
                          key={bill.id} 
                          className={`text-[9px] px-1.5 py-0.5 rounded border truncate font-bold uppercase tracking-tighter ${bill.isPaid ? 'bg-emerald-50 text-emerald-700 border-emerald-100 line-through opacity-60' : 'bg-amber-50 text-amber-700 border-amber-200'}`}
                          title={`${bill.title}: ${currency.symbol}${bill.amount}`}
                        >
                          {bill.title}
                        </div>
                      ))}
                      {bills.length > 2 && (
                        <div className="text-[8px] font-bold text-slate-400 text-center">
                          +{bills.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Sidebar: Add Form or Upcoming List */}
          <div className="bg-slate-50/30 p-6">
            {showForm ? (
              <form onSubmit={handleSubmit} className="space-y-4 animate-in slide-in-from-right-4 duration-300">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4">Set Reminder</h4>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Bill Name</label>
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Electricity"
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Amount ({currency.symbol})</label>
                  <input 
                    type="number" 
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Due Date</label>
                  <input 
                    type="date" 
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-sm p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none transition bg-white"
                    required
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
                <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-lg shadow-indigo-100">
                  Save Reminder
                </button>
              </form>
            ) : (
              <div className="h-full flex flex-col">
                <h4 className="text-sm font-bold text-slate-800 uppercase tracking-widest mb-4 flex items-center justify-between">
                  Upcoming Dues
                  <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full">
                    {upcomingBills.length} Pending
                  </span>
                </h4>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  {upcomingBills.length === 0 ? (
                    <div className="py-10 text-center">
                      <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <p className="text-slate-400 text-xs font-medium italic">No upcoming bills. Great job!</p>
                    </div>
                  ) : (
                    upcomingBills.map(bill => (
                      <div key={bill.id} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm group hover:border-indigo-200 transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-sm font-bold text-slate-900">{bill.title}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{bill.category}</p>
                          </div>
                          <button 
                            onClick={() => onDeleteReminder(bill.id)}
                            className="text-slate-300 hover:text-red-500 transition opacity-0 group-hover:opacity-100"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-black text-slate-800">{currency.symbol}{formatVal(bill.amount)}</span>
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-bold text-slate-400">Due: {new Date(bill.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                            <button 
                              onClick={() => onTogglePaid(bill.id)}
                              className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition shadow-sm"
                              title="Mark as Paid"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {reminders.some(r => r.isPaid) && (
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <h5 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Recently Paid</h5>
                    <div className="space-y-2">
                      {reminders.filter(r => r.isPaid).slice(0, 3).map(bill => (
                        <div key={bill.id} className="flex items-center justify-between text-xs opacity-50 grayscale hover:grayscale-0 transition cursor-default">
                          <span className="font-medium text-slate-600 line-through">{bill.title}</span>
                          <div className="flex items-center space-x-2">
                             <span className="font-bold text-slate-400">{currency.symbol}{formatVal(bill.amount)}</span>
                             <button onClick={() => onTogglePaid(bill.id)} className="text-emerald-600 hover:text-emerald-700 font-bold">Undo</button>
                             <button onClick={() => onDeleteReminder(bill.id)} className="text-red-400 hover:text-red-600 font-bold ml-1">×</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
