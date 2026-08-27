import React from 'react';
import { Logo } from './Logo';
import { useVivaStore } from '../lib/store';
import { VIVAI_WHATSAPP_DISPLAY, VIVAI_WHATSAPP_NUMBER } from '../lib/utils';
import { ShieldCheck, Phone, Sparkles, MapPin, ExternalLink, Smartphone, Lock } from 'lucide-react';

interface FooterProps {
  onOpenAdmin: () => void;
  onSelectCategory: (category: any) => void;
  onOpenInstallApp?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenAdmin, onSelectCategory, onOpenInstallApp }) => {
  const { isAdmin } = useVivaStore();

  return (
    <footer className="bg-white border-t border-slate-100 text-slate-600 pt-10 sm:pt-12 pb-8 mt-auto w-full overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        
        {/* Main 4-Column Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pb-10 border-b border-slate-100">
          
          {/* Col 1: Brand Info */}
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <Logo variant="full" showSlogan={true} />
            <p className="text-xs text-slate-500 leading-relaxed pt-2">
              A plataforma oficial para descobrir, reservar e vivenciar os melhores refúgios, cachoeiras e chácaras com segurança e tranquilidade.
            </p>
            <div className="pt-1 flex items-center gap-1.5 text-xs font-bold text-[#D4A017]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Descubra. Reserve. Viva.</span>
            </div>
          </div>

          {/* Col 2: Popular Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Categorias Populares
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              {['Cachoeiras', 'Cabanas', 'Ranchos', 'Day Use', 'Camping', 'Chácaras'].map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#00B4D8] transition-colors text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Destinations */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Destinos em Destaque
            </h4>
            <ul className="space-y-2 text-xs text-slate-500">
              <li className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#00B4D8] shrink-0" />
                <span>Chapada dos Guimarães, MT</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#00B4D8] shrink-0" />
                <span>Nobres & Bom Jardim, MT</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#00B4D8] shrink-0" />
                <span>Lago do Manso, MT</span>
              </li>
              <li className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-[#00B4D8] shrink-0" />
                <span>Jaciara (Aventura), MT</span>
              </li>
            </ul>
          </div>

          {/* Col 4: Official Support & WhatsApp */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
              Atendimento Oficial
            </h4>
            <p className="text-xs text-slate-500">
              Precisa de ajuda com sua reserva ou deseja anunciar seu espaço?
            </p>
            <a
              href={`https://wa.me/${VIVAI_WHATSAPP_NUMBER.replace(/\D/g, '')}?text=${encodeURIComponent('Olá equipe VIVAÍ! Gostaria de mais informações sobre as reservas.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#D4A017] text-white text-xs font-bold transition-all shadow-sm max-w-full"
            >
              <Phone className="w-3.5 h-3.5 text-[#F4C430] shrink-0" />
              <span className="truncate">WhatsApp: {VIVAI_WHATSAPP_DISPLAY}</span>
              <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
            </a>
          </div>

        </div>

        {/* Bottom Bar with Admin Access and Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            © {new Date().getFullYear()} VIVAÍ Reservas. Todos os direitos reservados.
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            {/* Install App Link */}
            {onOpenInstallApp && (
              <button
                onClick={onOpenInstallApp}
                className="text-slate-500 hover:text-[#D4A017] transition-colors flex items-center gap-1.5 text-xs font-medium"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#D4A017]" />
                <span>Instalar Aplicativo</span>
              </button>
            )}

            {/* Admin Panel Access Button (Solely located in the footer as requested) */}
            <button
              id="footer-admin-login-link"
              onClick={onOpenAdmin}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all active:scale-95 ${
                isAdmin 
                  ? 'bg-emerald-50 text-[#2D6A4F] border border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isAdmin ? 'text-[#2D6A4F]' : 'text-slate-500'}`} />
              <span>{isAdmin ? 'Painel Admin (Ativo)' : 'Painel Admin'}</span>
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
