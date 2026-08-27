import React, { useState, useEffect, useRef } from 'react';
import { Zap, ShieldCheck } from 'lucide-react';
import { Establishment } from '../types';

interface SplashScreenProps {
  establishments: Establishment[];
  onComplete: () => void;
}

const LOGO_URL = 'https://i.postimg.cc/5tWXMNrC/Chat-GPT-Image-27-de-ago-de-2026-19-09-13.png';

export const SplashScreen: React.FC<SplashScreenProps> = ({ establishments, onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('Iniciando VIVAÍ Reservas...');
  const [isExiting, setIsExiting] = useState(false);
  
  // Keep callback and data refs completely stable across parent re-renders
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const establishmentsRef = useRef(establishments);
  establishmentsRef.current = establishments;

  const isFinishedRef = useRef(false);

  // 1. Non-blocking image preloader runs ONCE
  useEffect(() => {
    try {
      const urls: string[] = [LOGO_URL];
      const list = establishmentsRef.current || [];
      list.forEach(est => {
        if (est.coverImage && !urls.includes(est.coverImage)) urls.push(est.coverImage);
        if (est.images && Array.isArray(est.images)) {
          est.images.forEach(img => {
            if (img && !urls.includes(img)) urls.push(img);
          });
        }
      });

      urls.forEach(url => {
        const img = new Image();
        img.src = url;
      });
    } catch {
      // Safe non-blocking execution
    }
  }, []);

  // 2. Exactly 6-second timer - runs ONCE on mount without ever resetting
  useEffect(() => {
    const startTime = Date.now();
    const duration = 6000; // 6 seconds exact

    const finish = () => {
      if (isFinishedRef.current) return;
      isFinishedRef.current = true;
      setIsExiting(true);
      setTimeout(() => {
        onCompleteRef.current();
      }, 400);
    };

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct < 25) {
        setCurrentStep('Iniciando arquitetura do aplicativo...');
      } else if (pct < 55) {
        setCurrentStep('Sincronizando cachoeiras, ranchos e chácaras...');
      } else if (pct < 85) {
        setCurrentStep('Pré-carregando fotos e galerias em alta resolução...');
      } else {
        setCurrentStep('Experiência pronta! Acessando VIVAÍ...');
      }

      if (elapsed >= duration) {
        clearInterval(interval);
        finish();
      }
    }, 30);

    // Hard fallback safety timeout
    const hardTimeout = setTimeout(() => {
      clearInterval(interval);
      finish();
    }, 6200);

    return () => {
      clearInterval(interval);
      clearTimeout(hardTimeout);
    };
  }, []); // Run ONCE on mount

  const handleSkip = () => {
    if (isFinishedRef.current) return;
    isFinishedRef.current = true;
    setIsExiting(true);
    setTimeout(() => {
      onCompleteRef.current();
    }, 200);
  };

  return (
    <div
      id="app-splash-screen"
      className={`fixed inset-0 z-[99999] bg-slate-950 flex flex-col items-center justify-between p-6 sm:p-10 select-none overflow-hidden transition-all duration-500 ease-out ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100 pointer-events-auto'
      }`}
    >
      {/* Background Animated Ambient Lights */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] sm:w-[650px] h-[450px] sm:h-[650px] rounded-full bg-gradient-to-tr from-[#D4A017]/30 via-[#2D6A4F]/25 to-[#00B4D8]/20 blur-3xl animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />
      </div>

      {/* Top Header Tag */}
      <div className="relative z-10 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 backdrop-blur-md text-[11px] font-bold text-slate-300 shadow-sm">
        <span className="w-2 h-2 rounded-full bg-[#D4A017] animate-ping" />
        <span>VIVAÍ • Aplicativo Oficial</span>
      </div>

      {/* Center Hero: Logo with Cinematic Effects */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center my-auto">
        {/* Glowing Pulsing Ring Container */}
        <div className="relative mb-6 flex items-center justify-center">
          {/* External golden rotating glow aura */}
          <div className="absolute -inset-6 rounded-full bg-gradient-to-r from-[#D4A017]/40 via-emerald-500/20 to-[#D4A017]/40 blur-xl opacity-75 animate-spin [animation-duration:10s]" />

          {/* Concentric pulsing rings */}
          <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-3xl bg-slate-900/90 border border-[#D4A017]/40 shadow-2xl p-4 flex items-center justify-center backdrop-blur-xl relative">
            {/* Logo image with transparent background */}
            <img
              src={LOGO_URL}
              alt="VIVAÍ Reservas"
              className="w-full h-full object-contain filter drop-shadow-[0_8px_20px_rgba(212,160,23,0.35)]"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Floating Security Badge */}
          <div className="absolute -bottom-2 -right-2 bg-[#2D6A4F] text-white p-2 rounded-xl shadow-lg border border-emerald-400/40 flex items-center justify-center">
            <ShieldCheck className="w-4 h-4 text-[#F4C430]" />
          </div>
        </div>

        {/* Brand Name Typography */}
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider flex items-center justify-center gap-2">
            <span>VIVAÍ</span>
            <span className="text-[#D4A017] font-serif font-normal italic tracking-normal">RESERVAS</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 font-medium tracking-wide">
            Descubra. Reserve. Viva.
          </p>
        </div>
      </div>

      {/* Bottom Loading Progress Section */}
      <div className="relative z-10 w-full max-w-sm flex flex-col items-center gap-3.5">
        {/* Step Indicator and Percentage */}
        <div className="w-full flex items-center justify-between text-xs">
          <span className="text-slate-400 font-medium truncate max-w-[240px]">
            {currentStep}
          </span>
          <span className="text-[#D4A017] font-mono font-bold tracking-tight">
            {progress}%
          </span>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800 p-[1px] relative shadow-inner">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#2D6A4F] via-[#D4A017] to-[#F4C430] relative transition-all duration-75 ease-linear"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer light bar */}
            <div className="absolute inset-0 bg-white/30 animate-[shimmer_1.5s_infinite] -skew-x-12" />
          </div>
        </div>

        {/* Subtle Bottom Badges & Skip Option */}
        <div className="w-full flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#D4A017]" />
            <span>Cache de Alta Velocidade</span>
          </span>

          <button
            id="splash-skip-button"
            onClick={handleSkip}
            className="text-slate-400 hover:text-slate-200 transition-colors underline underline-offset-2 font-medium"
          >
            Pular entrada
          </button>
        </div>
      </div>
    </div>
  );
};
