import React from 'react';

interface LogoProps {
  variant?: 'full' | 'header' | 'icon' | 'badge';
  className?: string;
  showSlogan?: boolean;
}

export const VIVAI_LOGO_URL = 'https://i.postimg.cc/5tWXMNrC/Chat-GPT-Image-27-de-ago-de-2026-19-09-13.png';

export const Logo: React.FC<LogoProps> = ({ 
  variant = 'header', 
  className = '', 
  showSlogan = true 
}) => {
  if (variant === 'icon') {
    return (
      <div className={`w-11 h-11 flex items-center justify-center shrink-0 ${className}`}>
        <img 
          src={VIVAI_LOGO_URL} 
          alt="VIVAÍ" 
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 sm:gap-2.5 select-none cursor-pointer ${className}`}>
      {/* Brand Icon with Transparent Background */}
      <div className="w-9 h-9 sm:w-11 sm:h-11 flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
        <img 
          src={VIVAI_LOGO_URL} 
          alt="VIVAÍ Reservas" 
          className="w-full h-full object-contain"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col">
        <span className="text-base sm:text-2xl font-black tracking-tight text-slate-900 leading-tight sm:leading-none">
          VIVAÍ <span className="text-[#D4A017]">RESERVAS</span>
        </span>
        {showSlogan && (
          <span className="text-[8px] sm:text-[10px] uppercase tracking-wider text-slate-400 font-semibold mt-0.5">
            Descubra. Reserve. Viva.
          </span>
        )}
      </div>
    </div>
  );
};
