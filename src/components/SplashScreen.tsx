import { useEffect } from 'react';
import { BloodDropLogo } from './BloodDropLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  useEffect(() => {
    const timer = window.setTimeout(onComplete, 1950);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      onClick={onComplete}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-white via-[#FDF8F8] to-[#F3EAEA] dark:from-[#0B0E14] dark:via-[#120D10] dark:to-[#1C0F12] px-6 cursor-pointer select-none"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onComplete();
      }}
      aria-label="Continue to login"
    >
      <div className="flex flex-col items-center text-center max-w-md">
        <div className="animate-kc-drop mb-6 p-5 rounded-3xl bg-white dark:bg-[#171B24] border border-red-100 dark:border-red-950/60 shadow-xl shadow-red-950/10">
          <BloodDropLogo size={76} />
        </div>

        <h1 className="animate-kc-fade-in text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          Kabir Chaura Blood Bank
        </h1>

        <p
          className="animate-kc-fade-in mt-2 text-sm sm:text-base font-medium text-red-800 dark:text-red-300"
          style={{ animationDelay: '120ms' }}
        >
          Blood Bank Management System
        </p>

        <div className="w-48 h-1 mt-8 rounded-full bg-red-100 dark:bg-red-950/70 overflow-hidden">
          <div className="animate-kc-progress w-full h-full rounded-full bg-red-700 dark:bg-red-500" />
        </div>

        <p className="mt-5 text-xs text-slate-500 dark:text-slate-400">
          Student / demo project · Offline-first clinical registry
        </p>
      </div>
    </div>
  );
}
