import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-lg border shadow-lg text-sm ${
            toast.type === 'success'
              ? 'bg-[#FFFFFF] dark:bg-[#111412] border-[#C5D8CB] dark:border-[#24402E] text-[#143622] dark:text-[#D5F0DF]'
              : toast.type === 'error'
              ? 'bg-[#FFFFFF] dark:bg-[#171012] border-[#E4C2C6] dark:border-[#4A2228] text-[#6B1A23] dark:text-[#F6CFD4]'
              : 'bg-[#FFFFFF] dark:bg-[#121217] border-[#DFDCD3] dark:border-[#2B2B34] text-[#111114] dark:text-[#F4F3EF]'
          }`}
        >
          {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />}
          {toast.type === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />}
          {toast.type === 'info' && <Info className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
};
