
import React, { useEffect } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | 'full';
}

export const Modal = ({ isOpen, onClose, title, children, footer, size = 'md' }: ModalProps): JSX.Element | null => {
  useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEsc);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleEsc);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    full: 'w-screen h-screen max-w-none max-h-none rounded-none',
  };

  const backdropBaseClasses = "fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-fade-in";
  // For 'full' size, backdrop does not need padding or flex centering.
  // Added min-h-screen to reinforce vertical centering capability.
  const backdropLayoutClasses = size === 'full' ? '' : "flex items-center justify-center p-4 sm:p-6 md:p-8 min-h-screen";

  return (
    <div 
      className={`${backdropBaseClasses} ${backdropLayoutClasses}`}
      onClick={size === 'full' ? undefined : onClose} 
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div 
        className={`
          bg-white shadow-2xl 
          ${sizeClasses[size]} 
          ${size !== 'full' ? 'rounded-lg max-h-[90vh]' : ''} 
          flex flex-col animate-slide-up overflow-hidden
        `}
        onClick={(e) => e.stopPropagation()} 
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-200 sticky top-0 bg-white z-10">
          <h3 id="modal-title" className="text-xl font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 transition-colors p-1 rounded-full hover:bg-gray-100"
            aria-label="Cerrar modal"
          >
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>
        <div className={`p-6 overflow-y-auto flex-grow ${size === 'full' ? '!p-2 sm:!p-4' : ''}`}>
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-end p-5 border-t border-gray-200 space-x-3 sticky bottom-0 bg-white z-10">
            {footer}
          </div>
        )}
      </div>
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slide-up {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        .animate-slide-up { animation: slide-up 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};
