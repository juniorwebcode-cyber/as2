import React, { useState, useEffect } from 'react';
import { Logo } from './Logo';
import { Download, X, Share, PlusSquare, Sparkles, Smartphone, CheckCircle2, ShieldCheck, Zap } from 'lucide-react';

interface PWAInstallBannerProps {
  forceOpen?: boolean;
  onCloseForceOpen?: () => void;
}

export const PWAInstallBanner: React.FC<PWAInstallBannerProps> = ({
  forceOpen = false,
  onCloseForceOpen
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Check if running in standalone mode (already installed)
    const isStandalone = 
      window.matchMedia('(display-mode: standalone)').matches || 
      (window.navigator as any).standalone ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      setIsInstalled(true);
      return;
    }

    // Check device type
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    const isAndroidDevice = /android/.test(userAgent);
    const isMobileViewport = window.innerWidth < 768;
    const isAnyMobile = isIosDevice || isAndroidDevice || isMobileViewport;

    setIsIOS(isIosDevice);
    setIsMobile(isAnyMobile);

    // Listen for Chrome/Android beforeinstallprompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Listen for successful install
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowBanner(false);
      setDeferredPrompt(null);
    });

    // Auto-show prompt on mobile devices after a gentle 1.2s delay
    if (isAnyMobile) {
      const dismissedTime = localStorage.getItem('vivai_pwa_dismissed_time');
      const shouldShow = !dismissedTime || (Date.now() - parseInt(dismissedTime, 10)) > 1000 * 60 * 60 * 24; // Show again after 24h
      if (shouldShow) {
        const timer = setTimeout(() => {
          setShowBanner(true);
        }, 1200);
        return () => clearTimeout(timer);
      }
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  useEffect(() => {
    if (forceOpen) {
      setShowGuideModal(true);
    }
  }, [forceOpen]);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowBanner(false);
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowGuideModal(true);
    }
  };

  const handleDismiss = () => {
    setShowBanner(false);
    localStorage.setItem('vivai_pwa_dismissed_time', Date.now().toString());
  };

  const handleCloseModal = () => {
    setShowGuideModal(false);
    if (onCloseForceOpen) onCloseForceOpen();
  };

  if (isInstalled && !forceOpen) return null;

  return (
    <>
      {/* High-Converting Mobile App Install Notification Banner */}
      {showBanner && !isInstalled && (
        <div 
          id="mobile-pwa-install-notification"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-slate-900/98 backdrop-blur-xl text-white p-3.5 sm:p-4 rounded-3xl shadow-2xl border border-slate-700/80 animate-in slide-in-from-bottom-5 duration-300 ring-1 ring-[#D4A017]/30"
        >
          <div className="flex items-start justify-between gap-3">
            
            {/* App Icon & Details */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-white p-1 shrink-0 flex items-center justify-center shadow-lg border border-white/20">
                  <Logo variant="icon" className="w-9 h-9" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-[#25D366] w-4 h-4 rounded-full border-2 border-slate-900 flex items-center justify-center">
                  <Zap className="w-2.5 h-2.5 text-white fill-current" />
                </div>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full bg-[#D4A017] text-white">
                    App Oficial
                  </span>
                  <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Tempo Real
                  </span>
                </div>
                
                <h4 className="text-sm font-black text-white leading-tight mt-0.5">
                  Instalar VIVAÍ no Celular
                </h4>
                
                <p className="text-[11px] text-slate-300 line-clamp-1 mt-0.5">
                  Acesso rápido e direto da tela inicial
                </p>
              </div>
            </div>

            {/* Dismiss Button */}
            <button
              id="close-pwa-banner-btn"
              onClick={handleDismiss}
              className="text-slate-400 hover:text-white p-1 rounded-full hover:bg-slate-800 transition-colors"
              aria-label="Dispensar notificação de instalação"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Action Button Row */}
          <div className="mt-3 pt-3 border-t border-slate-800 flex items-center gap-2">
            <button
              id="btn-install-pwa-now"
              onClick={handleInstallClick}
              className="flex-1 py-2.5 px-4 rounded-2xl bg-[#D4A017] hover:bg-[#C9A227] active:scale-98 text-slate-950 text-xs font-black shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Smartphone className="w-4 h-4" />
              <span>Instalar Aplicativo Grátis</span>
            </button>
            <button
              onClick={handleDismiss}
              className="py-2.5 px-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
            >
              Agora não
            </button>
          </div>
        </div>
      )}

      {/* Complete Step-by-Step Installation Modal Guide (iOS / Android / Desktop) */}
      {showGuideModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl border border-slate-100 text-center space-y-4 relative">
            
            <button
              onClick={handleCloseModal}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-3xl bg-slate-900 p-2 text-white flex items-center justify-center mx-auto shadow-xl">
              <Logo variant="icon" className="w-10 h-10" />
            </div>

            <div>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#D4A017] bg-[#D4A017]/10 px-3 py-1 rounded-full">
                Aplicativo Oficial VIVAÍ
              </span>
              <h3 className="text-lg font-black text-slate-900 mt-2">
                Instale no seu Celular
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Tenha todas as cachoeiras, chácaras e refúgios a 1 toque de distância com dados 100% em tempo real.
              </p>
            </div>

            {/* Instruction Steps */}
            {isIOS ? (
              <div className="space-y-3 text-xs text-slate-700 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div className="flex items-start gap-3">
                  <span className="font-black text-slate-900 bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    No Safari do iPhone, toque no botão <strong>Compartilhar</strong> (ícone <Share className="w-3.5 h-3.5 inline text-[#00B4D8] mx-0.5" /> na barra inferior).
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-black text-slate-900 bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    Role para baixo e selecione <strong>Adicionar à Tela de Início</strong> (<PlusSquare className="w-3.5 h-3.5 inline text-slate-700 mx-0.5" />).
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-black text-slate-900 bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <span>
                    Toque em <strong>Adicionar</strong> no canto superior direito para concluir!
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-xs text-slate-700 text-left bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                <div className="flex items-start gap-3">
                  <span className="font-black bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    1
                  </span>
                  <span>
                    No navegador do seu celular (Chrome/Samsung), toque nos <strong>três pontinhos (⋮)</strong> no canto superior.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-black bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    2
                  </span>
                  <span>
                    Selecione a opção <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong>.
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="font-black bg-[#D4A017] text-white w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-[11px]">
                    3
                  </span>
                  <span>
                    Confirme a instalação e o ícone do VIVAÍ aparecerá junto aos seus apps!
                  </span>
                </div>
              </div>
            )}

            <button
              onClick={handleCloseModal}
              className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all"
            >
              Entendido, vou instalar!
            </button>
          </div>
        </div>
      )}
    </>
  );
};

