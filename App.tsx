
import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { SummaryCards } from './components/SummaryCards';
import { SpendingChart } from './components/SpendingChart';
import { SpendingTrendsChart } from './components/SpendingTrendsChart';
import { BudgetDashboard } from './components/BudgetDashboard';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { AdvicePanel } from './components/AdvicePanel';
import { BillCalendar } from './components/BillCalendar';
import { FinancialGoals } from './components/FinancialGoals';
import { Transaction, BudgetConfig, Currency, CURRENCIES, BillReminder, FinancialGoal } from './types';

const INITIAL_DATA: Transaction[] = [
  { id: '1', amount: 12000, category: 'Housing', type: 'need', date: '2025-01-01', description: 'Rent' },
  { id: '2', amount: 3500, category: 'Groceries', type: 'need', date: '2025-01-03', description: 'Weekly groceries' },
  { id: '3', amount: 600, category: 'Subscriptions', type: 'want', date: '2025-01-05', description: 'Netflix & Spotify' },
  { id: '4', amount: 850, category: 'Dining Out', type: 'want', date: '2025-01-07', description: 'Friday dinner' },
  { id: '5', amount: 450, category: 'Utilities', type: 'need', date: '2025-01-02', description: 'Water bill' },
  { id: '6', amount: 1200, category: 'Transportation', type: 'need', date: '2025-01-10', description: 'Gas refill' },
  { id: '7', amount: 2000, category: 'Shopping', type: 'want', date: '2025-01-12', description: 'New sneakers' },
];

const DEFAULT_BUDGET: BudgetConfig = {
  totalMonthly: 50000,
  categoryBudgets: {
    "Groceries": 8000,
    "Dining Out": 4000,
    "Entertainment": 2000,
    "Shopping": 5000,
  }
};

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 11) + Date.now().toString(36);
};

const App: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('wealthwise_transactions');
    return saved ? JSON.parse(saved) : INITIAL_DATA;
  });

  const [budget, setBudget] = useState<BudgetConfig>(() => {
    const saved = localStorage.getItem('wealthwise_budget');
    return saved ? JSON.parse(saved) : DEFAULT_BUDGET;
  });

  const [currency, setCurrency] = useState<Currency>(() => {
    const saved = localStorage.getItem('wealthwise_currency');
    return saved ? JSON.parse(saved) : CURRENCIES[0];
  });

  const [reminders, setReminders] = useState<BillReminder[]>(() => {
    const saved = localStorage.getItem('wealthwise_reminders');
    return saved ? JSON.parse(saved) : [];
  });

  const [goals, setGoals] = useState<FinancialGoal[]>(() => {
    const saved = localStorage.getItem('wealthwise_goals');
    return saved ? JSON.parse(saved) : [];
  });

  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  useEffect(() => {
    localStorage.setItem('wealthwise_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('wealthwise_budget', JSON.stringify(budget));
  }, [budget]);

  useEffect(() => {
    localStorage.setItem('wealthwise_currency', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('wealthwise_reminders', JSON.stringify(reminders));
  }, [reminders]);

  useEffect(() => {
    localStorage.setItem('wealthwise_goals', JSON.stringify(goals));
  }, [goals]);

  const handleAddTransaction = (newTx: Omit<Transaction, 'id'>) => {
    const transaction: Transaction = {
      ...newTx,
      id: generateId(),
    };
    setTransactions(prev => [transaction, ...prev]);
  };

  const handleUpdateTransaction = (updatedTx: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedTx.id ? updatedTx : t));
    setEditingTransaction(null);
  };

  const handleDeleteTransaction = (id: string) => {
    if (editingTransaction?.id === id) {
      setEditingTransaction(null);
    }
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleEditTransaction = (tx: Transaction) => {
    setEditingTransaction(tx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingTransaction(null);
  };

  const handleAddReminder = (newReminder: Omit<BillReminder, 'id'>) => {
    const reminder: BillReminder = {
      ...newReminder,
      id: generateId(),
    };
    setReminders(prev => [...prev, reminder]);
  };

  const handleDeleteReminder = (id: string) => {
    setReminders(prev => prev.filter(r => r.id !== id));
  };

  const handleTogglePaid = (id: string) => {
    setReminders(prev => prev.map(r => {
      if (r.id === id) {
        return { ...r, isPaid: !r.isPaid };
      }
      return r;
    }));
  };

  const handleAddGoal = (newGoal: Omit<FinancialGoal, 'id'>) => {
    const goal: FinancialGoal = {
      ...newGoal,
      id: generateId(),
    };
    setGoals(prev => [...prev, goal]);
  };

  const handleUpdateGoal = (updatedGoal: FinancialGoal) => {
    setGoals(prev => prev.map(g => g.id === updatedGoal.id ? updatedGoal : g));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  return (
    <Layout selectedCurrency={currency} onCurrencyChange={setCurrency}>
      <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
        <SummaryCards transactions={transactions} budget={budget} currency={currency} />
        
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 space-y-8">
            <FinancialGoals 
              goals={goals} 
              onAddGoal={handleAddGoal} 
              onUpdateGoal={handleUpdateGoal} 
              onDeleteGoal={handleDeleteGoal}
              currency={currency}
            />

            <BudgetDashboard 
              transactions={transactions} 
              budget={budget} 
              onUpdateBudget={setBudget} 
              currency={currency}
            />

            <BillCalendar 
              reminders={reminders}
              onAddReminder={handleAddReminder}
              onDeleteReminder={handleDeleteReminder}
              onTogglePaid={handleTogglePaid}
              currency={currency}
            />
            
            <TransactionForm 
              onAdd={handleAddTransaction} 
              onUpdate={handleUpdateTransaction}
              editingTransaction={editingTransaction}
              onCancel={handleCancelEdit}
              currency={currency}
            />
            
            <SpendingChart transactions={transactions} currency={currency} />
            <SpendingTrendsChart transactions={transactions} currency={currency} />
            
            <div id="transaction-history">
              <TransactionList 
                transactions={transactions} 
                onDelete={handleDeleteTransaction}
                onEdit={handleEditTransaction}
                onUpdate={handleUpdateTransaction}
                currency={currency}
              />
            </div>
          </div>
          
          <div className="xl:col-span-1">
            <div className="sticky top-8 space-y-8">
              <div className="bg-emerald-700 rounded-2xl p-6 text-white shadow-xl shadow-emerald-100">
                <h4 className="text-lg font-bold mb-2">Learning Goal</h4>
                <p className="text-emerald-50 text-sm leading-relaxed mb-4">
                  Financial literacy is about making informed choices. Categorizing expenses into <span className="font-bold text-white italic">Needs</span> (survival) and <span className="font-bold text-white italic">Wants</span> (pleasure) is the first step to wealth.
                </p>
                <div className="bg-emerald-600/30 rounded-lg p-3 text-xs font-medium border border-emerald-500/20">
                  💡 Tip: Aim for the 50/30/20 rule. 50% Needs, 30% Wants, 20% Savings.
                </div>
              </div>
              <AdvicePanel transactions={transactions} currency={currency} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default App;
