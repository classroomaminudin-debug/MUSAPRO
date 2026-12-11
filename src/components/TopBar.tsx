import React from 'react';
import { Lock, LogOut } from 'lucide-react';

export type ActiveView = 'form' | 'admin';
export type FormTab = 'admin' | 'kbm';

interface TopBarProps {
  activeView: ActiveView;
  activeTab: FormTab;
  isAdminUnlocked: boolean;
  onNavigateForm: (tab?: FormTab) => void;
  onNavigateAdmin: () => void;
  onAdminLogout: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  activeTab,
  isAdminUnlocked,
  onNavigateForm,
  onNavigateAdmin,
  onAdminLogout,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-stone-200 print:hidden">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3 sm:gap-6 md:gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateForm();
          }}
          className="font-display text-sm sm:text-base lg:text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap truncate min-w-0"
        >
          SMP Muhammadiyah 1 Probolinggo
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => onNavigateForm()}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'form'
                ? 'text-[#14532d] border-[#14532d]'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            Formulir
          </button>
          <button
            type="button"
            onClick={() => onNavigateForm('admin')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'form' && activeTab === 'admin'
                ? 'text-[#14532d] border-[#14532d]'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            Pelayanan TU
          </button>
          <button
            type="button"
            onClick={() => onNavigateForm('kbm')}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'form' && activeTab === 'kbm'
                ? 'text-[#14532d] border-[#14532d]'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            Proses KBM
          </button>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className={`py-1.5 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
              activeView === 'admin'
                ? 'text-[#14532d] border-[#14532d]'
                : 'border-transparent hover:text-stone-900 hover:border-stone-300'
            }`}
          >
            Panel Admin
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          {isAdminUnlocked ? (
            <button
              type="button"
              onClick={onAdminLogout}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Keluar</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 min-h-[38px] sm:min-h-[40px] text-xs sm:text-sm font-medium text-white bg-[#14532d] hover:bg-[#0f3f22] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile secondary navigation */}
      <nav
        aria-label="Navigasi seluler"
        className="md:hidden border-t border-stone-100 px-3 grid grid-cols-3 gap-1 text-xs font-medium text-stone-600"
      >
        <button
          type="button"
          onClick={() => onNavigateForm('admin')}
          className={`min-h-[40px] px-1 flex items-center justify-center whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
            activeView === 'form' && activeTab === 'admin'
              ? 'text-[#14532d] font-semibold border-[#14532d]'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          1. Pelayanan TU
        </button>
        <button
          type="button"
          onClick={() => onNavigateForm('kbm')}
          className={`min-h-[40px] px-1 flex items-center justify-center whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
            activeView === 'form' && activeTab === 'kbm'
              ? 'text-[#14532d] font-semibold border-[#14532d]'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          2. Proses KBM
        </button>
        <button
          type="button"
          onClick={onNavigateAdmin}
          className={`min-h-[40px] px-1 flex items-center justify-center whitespace-nowrap border-b-2 transition-colors cursor-pointer ${
            activeView === 'admin'
              ? 'text-[#14532d] font-semibold border-[#14532d]'
              : 'border-transparent hover:text-stone-900'
          }`}
        >
          Panel Admin
        </button>
      </nav>
    </header>
  );
};
