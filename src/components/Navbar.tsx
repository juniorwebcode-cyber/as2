import React from 'react';
import { Logo } from './Logo';
import { 
  Search, 
  Ticket, 
  Smartphone,
  X
} from 'lucide-react';

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenMyReservations: () => void;
  onOpenAdmin?: () => void;
  onOpenInstallApp?: () => void;
  reservationsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  searchQuery,
  onSearchChange,
  onOpenMyReservations,
  onOpenInstallApp,
  reservationsCount = 0,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-100 shadow-xs transition-all w-full">
      <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-10">
        
        {/* Main Desktop/Mobile Top Row */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-4 h-16 sm:h-20 w-full min-w-0">
          
          {/* Left: Brand Logo */}
          <div 
            id="navbar-brand-logo"
            onClick={() => {
              onSearchChange('');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="cursor-pointer group shrink min-w-0"
          >
            <Logo variant="header" showSlogan={true} />
          </div>

          {/* Center: Sleek Smart Search Input (Desktop/Tablet) */}
          <div className="flex-1 max-w-md mx-4 lg:mx-8 hidden md:block">
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="w-4 h-4 text-slate-400 group-focus-within:text-[#00B4D8] transition-colors" />
              </div>
              <input
                id="navbar-smart-search-input"
                type="text"
                placeholder="Onde você quer ir? (Nobres, Chapada, Manso...)"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="block w-full pl-11 pr-9 py-2.5 bg-slate-50 border border-slate-200 rounded-full text-sm text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-[#00B4D8] focus:border-transparent transition-all shadow-inner outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                  aria-label="Limpar busca"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right: User Actions (Minhas Reservas & Install App) */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            
            {/* Install App Button */}
            {onOpenInstallApp && (
              <button
                id="nav-install-app-btn"
                onClick={onOpenInstallApp}
                className="flex items-center gap-1 px-2 sm:px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-slate-700 bg-slate-100 hover:bg-[#D4A017]/10 hover:text-[#D4A017] transition-all border border-slate-200/60 active:scale-95 whitespace-nowrap shrink-0"
                title="Instalar aplicativo no celular ou computador"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#D4A017] shrink-0" />
                <span className="hidden sm:inline">Instalar App</span>
                <span className="sm:hidden text-[11px]">App</span>
              </button>
            )}

            {/* Minhas Reservas Button */}
            <button
              id="nav-my-reservations-btn"
              onClick={onOpenMyReservations}
              className="text-xs sm:text-sm font-bold text-slate-700 hover:text-[#00B4D8] bg-slate-50 sm:bg-transparent transition-all flex items-center gap-1 sm:gap-1.5 py-1.5 sm:py-2 px-2 sm:px-3 rounded-full hover:bg-slate-100 border border-slate-200/60 sm:border-transparent active:scale-95 shrink-0 whitespace-nowrap"
              title="Consultar minhas reservas"
            >
              <Ticket className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-[#D4A017] sm:text-slate-500 shrink-0" />
              <span className="hidden sm:inline">Minhas Reservas</span>
              <span className="sm:hidden text-xs">Reservas</span>
              {reservationsCount > 0 && (
                <span className="min-w-[16px] sm:min-w-[18px] h-[16px] sm:h-[18px] px-1 rounded-full bg-[#D4A017] text-white text-[9px] sm:text-[10px] font-black flex items-center justify-center shadow-xs shrink-0">
                  {reservationsCount}
                </span>
              )}
            </button>

          </div>

        </div>

        {/* Mobile Search Bar (Integrated in normal document flow - No overlapping!) */}
        <div className="pb-3 pt-0.5 md:hidden w-full">
          <div className="relative w-full">
            <input
              id="mobile-search-input"
              type="text"
              placeholder="Onde você quer ir? (Chapada, Manso, Nobres...)"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="block w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-[#00B4D8] focus:bg-white outline-none shadow-inner transition-all"
            />
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                aria-label="Limpar busca"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

      </div>
    </header>
  );
};
