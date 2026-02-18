
import React from 'react';
import { Shield } from 'lucide-react';
import { NAV_ITEMS } from '../constants';
import { AppSection } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeSection: AppSection;
  onSectionChange: (section: AppSection) => void;
  userName: string;
  themeColor: string;
}

const Layout: React.FC<LayoutProps> = ({ children, activeSection, onSectionChange, userName, themeColor }) => {
  return (
    <div className="flex flex-col md:flex-row min-h-[100dvh] bg-[#0A0A0A] text-white overflow-hidden">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-64 border-r border-zinc-800 bg-[#141414] p-4">
        <div className="flex items-center gap-3 mb-10 px-2 pt-4">
          <div 
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-lg shadow-current/20"
            style={{ backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000000' : '#FFFFFF' }}
          >
            <Shield className="w-6 h-6 fill-current" />
          </div>
          <h1 className="text-3xl font-black tracking-tighter italic">vODS</h1>
        </div>

        <nav className="flex-1 space-y-2">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              style={activeSection === item.id ? { backgroundColor: themeColor, color: themeColor === '#FFFFFF' ? '#000000' : '#FFFFFF' } : {}}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-2xl transition-all duration-300 font-bold text-sm ${
                activeSection === item.id 
                  ? 'shadow-lg shadow-current/10' 
                  : 'text-zinc-500 hover:bg-zinc-800/50 hover:text-white'
              }`}
            >
              {item.icon}
              <span className="tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto p-4 bg-zinc-900/40 rounded-[2rem] border border-zinc-800/50 flex items-center gap-3">
          <div className="w-11 h-11 rounded-full bg-zinc-800 overflow-hidden border-2 border-zinc-700 shadow-inner">
             <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${userName}`} alt="avatar" />
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-black truncate text-zinc-100">{userName}</p>
            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Membro Elite</p>
          </div>
        </div>
      </aside>

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#141414] border-t border-zinc-800 flex justify-around p-3 pb-safe-area-inset-bottom backdrop-blur-xl bg-opacity-90">
        {NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSectionChange(item.id)}
              style={isActive ? { color: themeColor } : { color: '#52525B' }}
              className={`flex flex-col items-center gap-1 transition-all active:scale-90 ${isActive ? 'scale-110' : ''}`}
            >
              {item.icon}
              <span className="text-[9px] font-black uppercase tracking-tighter whitespace-nowrap">
                {isActive ? (item.actionLabel || item.label) : item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-[100dvh] overflow-hidden">
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-[#0A0A0A] bg-opacity-80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-2 md:hidden">
            <Shield className="w-5 h-5" style={{ color: themeColor }} />
            <span className="font-black tracking-tighter text-xl italic">vODS</span>
          </div>
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">
            {NAV_ITEMS.find(i => i.id === activeSection)?.label}
          </h2>
          <div className="w-5 h-5 md:hidden" />
        </header>
        
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 pb-32 md:pb-8 no-scrollbar">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
