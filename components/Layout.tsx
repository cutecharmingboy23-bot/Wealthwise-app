import React from 'react';
import { Currency, CURRENCIES } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  selectedCurrency: Currency;
  onCurrencyChange: (currency: Currency) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, selectedCurrency, onCurrencyChange }) => {
  return (
    <div className="min-h-screen bg-[#fafbfc] transition-colors duration-300 relative overflow-hidden font-sans">
      {/* Premium Decorative Background Layer */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {/* Base Gradient Surface */}
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50/20 via-white to-emerald-50/20"></div>

        {/* Dynamic Mesh Glows */}
        <div className="absolute -top-[10%] -left-[5%] w-[60%] h-[60%] bg-indigo-400/[0.06] blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute top-[15%] -right-[10%] w-[50%] h-[50%] bg-emerald-400/[0.05] blur-[100px] rounded-full"></div>
        <div className="absolute bottom-[-20%] left-[10%] w-[70%] h-[70%] bg-indigo-600/[0.04] blur-[140px] rounded-full"></div>
        
        {/* Topographic Pattern Image (SVG) */}
        <div 
          className="absolute inset-0 opacity-[0.03] grayscale invert"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='1000' height='1000' viewBox='0 0 1000 1000' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 1000C200 800 400 900 600 700C800 500 1000 600 1000 400V0H0V1000Z' fill='none' stroke='%234F46E5' stroke-width='1' opacity='0.5'/%3E%3Cpath d='M0 900C250 750 450 850 650 650C850 450 1050 550 1050 350' fill='none' stroke='%2310B981' stroke-width='1' opacity='0.3'/%3E%3Cpath d='M-50 800C200 600 400 700 600 500C800 300 1000 400 1000 200' fill='none' stroke='%234F46E5' stroke-width='0.5' opacity='0.2'/%3E%3C/svg%3E")`,
            backgroundSize: '100% 100%'
          }}
        ></div>

        {/* Professional Grain Texture */}
        <div className="absolute inset-0 opacity-[0.15] mix-blend-overlay pointer-events-none" 
             style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
        </div>
        
        {/* Subtle Grid overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#e2e8f0_1px,transparent_1px),linear-gradient(to_bottom,#e2e8f0_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-[0.15]"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-10 flex flex-col md:flex-row justify-between items-center md:items-start gap-6">
          <div className="flex items-center space-x-3 group cursor-default">
            <div className="relative">
              <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200 transform group-hover:scale-110 transition-transform duration-300">
                <svg 
                  className="w-7 h-7 text-white" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth="2.5" 
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-teal-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm transform group-hover:rotate-12 transition-transform duration-300">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
            
            <div>
              <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight leading-none">
                Wealth<span className="text-indigo-600">Wise</span> - Simple
              </h1>
              <p className="text-slate-500 font-medium text-sm mt-1">Financial literacy & conscious spending.</p>
            </div>
          </div>

          <div className="flex flex-col-reverse md:flex-row items-center justify-center md:justify-end gap-4">
            {/* Currency Selector */}
            <div className="flex items-center bg-white/80 backdrop-blur-md border border-slate-200 rounded-xl px-3 py-2 shadow-sm">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Currency</span>
              <select 
                value={selectedCurrency.code}
                onChange={(e) => {
                  const curr = CURRENCIES.find(c => c.code === e.target.value);
                  if (curr) onCurrencyChange(curr);
                }}
                className="bg-transparent text-sm font-bold text-slate-700 outline-none cursor-pointer"
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>
                ))}
              </select>
            </div>
          </div>
        </header>
        
        <main>
          {children}
        </main>

        <footer className="mt-20 pt-12 border-t border-slate-200 text-center relative z-10">
          <div className="flex flex-col items-center justify-center space-y-8">
            
            {/* Moved Certified Official Badge here */}
            <div className="flex items-center bg-white/80 backdrop-blur-md border-2 border-emerald-50 px-6 py-4 rounded-3xl shadow-lg shadow-emerald-100/20 transition-all duration-300 cursor-default ring-1 ring-slate-100 hover:-translate-y-1">
              <div className="relative mr-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-tr from-emerald-600 to-emerald-400 p-0.5 shadow-lg shadow-emerald-100 transform rotate-[-5deg]">
                  <div className="w-full h-full rounded-full border-2 border-dashed border-white/30 flex flex-col items-center justify-center bg-emerald-600">
                    <svg className="w-6 h-6 text-white mb-0.5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 4.946-2.56 9.29-6.433 11.79a1 1 0 01-1.134 0C6.56 16.29 4 11.946 4 7c0-.68.056-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <span className="text-[7px] font-black text-white/90 uppercase tracking-widest leading-none">Verified</span>
                  </div>
                </div>
                <div className="absolute top-0 right-0 h-3.5 w-3.5 bg-teal-400 rounded-full border-2 border-white"></div>
              </div>
              <div className="flex flex-col text-left">
                <div className="flex items-center space-x-2">
                  <p className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.2em] leading-none">Certified Official</p>
                  <span className="flex h-1.5 w-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                </div>
                <p className="text-base font-extrabold text-slate-900 mt-1">Mr. Dhanraj C</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">App Creator & Visionary</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
               <div className="w-4 h-4 bg-indigo-600 rounded-sm flex items-center justify-center">
                 <span className="text-[8px] font-bold text-white">W</span>
               </div>
               <span className="font-bold text-slate-800">WealthWise - Simple</span>
            </div>
            
            <div className="max-w-xl">
              <div className="bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-slate-200 mb-4 shadow-sm">
                <p className="text-slate-500 text-xs leading-relaxed">
                  &copy; {new Date().getFullYear()} Mr. Dhanraj C. All rights reserved. 
                </p>
                <p className="font-black text-slate-900 text-sm mt-3 uppercase tracking-tighter">
                  This application, its source code, design, and logic are the exclusive intellectual property of Mr. Dhanraj C.
                </p>
                <div className="mt-4 flex items-center justify-center space-x-4 opacity-40">
                  <div className="h-px w-12 bg-slate-300"></div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Protected</span>
                  <div className="h-px w-12 bg-slate-300"></div>
                </div>
              </div>
            </div>

            <div className="flex space-x-4 text-slate-400 text-xs font-semibold">
              <span className="hover:text-indigo-600 cursor-pointer transition">Wealth Dashboard</span>
              <span>•</span>
              <span className="hover:text-indigo-600 cursor-pointer transition">Privacy & Data</span>
              <span>•</span>
              <span className="hover:text-indigo-600 cursor-pointer transition">Terms of Service</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};