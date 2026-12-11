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
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onNavigateForm();
          }}
          className="font-display text-base sm:text-lg font-semibold tracking-tight text-stone-900 whitespace-nowrap shrink-0 truncate max-w-[230px] sm:max-w-none"
        >
          SMP Muhammadiyah 1 Probolinggo
        </a>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
        >
          <button
            type="button"
            onClick={() => onNavigateForm()}
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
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
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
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
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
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
            className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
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
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Keluar Admin</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onNavigateAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#14532d] hover:bg-[#0f3f22] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-4 h-4 shrink-0" />
              <span>Login Admin</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile secondary navigation */}
      <div className="md:hidden border-t border-stone-100 px-4 py-2 flex items-center gap-4 overflow-x-auto text-xs font-medium text-stone-600">
        <button
          type="button"
          onClick={() => onNavigateForm('admin')}
          className={`py-1 whitespace-nowrap shrink-0 ${
            activeView === 'form' && activeTab === 'admin' ? 'text-[#14532d] font-semibold' : ''
          }`}
        >
          Pelayanan TU
        </button>
        <button
          type="button"
          onClick={() => onNavigateForm('kbm')}
          className={`py-1 whitespace-nowrap shrink-0 ${
            activeView === 'form' && activeTab === 'kbm' ? 'text-[#14532d] font-semibold' : ''
          }`}
        >
          Proses KBM
        </button>
        <button
          type="button"
          onClick={onNavigateAdmin}
          className={`py-1 whitespace-nowrap shrink-0 ${
            activeView === 'admin' ? 'text-[#14532d] font-semibold' : ''
          }`}
        >
          Panel Admin
        </button>
      </div>
    </header>
  );
};
