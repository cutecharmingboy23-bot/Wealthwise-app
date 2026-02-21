
import React, { useState } from 'react';
import { Transaction, Currency } from '../types';
import { getFinancialAdvice } from '../services/geminiService';

interface AdvicePanelProps {
  transactions: Transaction[];
  currency: Currency;
}

export const AdvicePanel: React.FC<AdvicePanelProps> = ({ transactions, currency }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isFolded, setIsFolded] = useState(false);

  const handleGetAdvice = async () => {
    if (transactions.length === 0) {
      alert("Please add some transactions first!");
      return;
    }
    setLoading(true);
    const result = await getFinancialAdvice(transactions, currency);
    setAdvice(result);
    setLoading(false);
  };

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 mb-8 overflow-hidden transition-colors">
      <div 
        className="flex justify-between items-center cursor-pointer"
        onClick={() => setIsFolded(!isFolded)}
      >
        <div className="flex items-center space-x-3">
          <h3 className="text-xl font-bold text-slate-800 flex items-center">
            <svg className="w-5 h-5 mr-2 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            AI Financial Coach
          </h3>
          <svg className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${isFolded ? '-rotate-90' : 'rotate-0'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {!isFolded && (
        <div className="mt-6 animate-in fade-in duration-300">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <p className="text-slate-500 text-sm">Get personalized tips in {currency.code}.</p>
            <button
              onClick={handleGetAdvice}
              disabled={loading}
              className={`px-6 py-2.5 rounded-xl font-bold transition flex items-center justify-center ${loading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-emerald-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing...
                </>
              ) : 'Get Personal Advice'}
            </button>
          </div>

          {advice ? (
            <div className="prose prose-slate max-w-none">
              <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 animate-in fade-in duration-500 transition-colors">
                {advice.split('\n').map((line, i) => (
                  <p key={i} className="mb-2 text-slate-700 last:mb-0">
                    {line.startsWith('#') ? (
                      <span className="font-bold text-slate-900 block mt-4 first:mt-0">{line.replace(/#/g, '')}</span>
                    ) : line.startsWith('-') || line.startsWith('*') ? (
                      <span className="flex items-start">
                        <span className="text-emerald-500 mr-2">•</span>
                        {line.substring(1).trim()}
                      </span>
                    ) : (
                      line
                    )}
                  </p>
                ))}
              </div>
            </div>
          ) : !loading && (
            <div className="py-12 text-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors">
                <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <p className="text-slate-400">Click the button above to receive AI-powered spending analysis and literacy tips.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
