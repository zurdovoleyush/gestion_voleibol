import React, { useState, useEffect, useMemo } from 'react';
import { Modal } from './Modal';
import { Button } from './ui/Button';

interface TimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  duration: number; // in seconds
  title: string;
}

export const TimerModal = ({ isOpen, onClose, duration, title }: TimerModalProps) => {
  const [remainingTime, setRemainingTime] = useState(duration);

  useEffect(() => {
    if (isOpen) {
      setRemainingTime(duration); // Reset timer on open
    }
  }, [isOpen, duration]);

  useEffect(() => {
    if (!isOpen || remainingTime <= 0) return;

    const intervalId = setInterval(() => {
      setRemainingTime(prev => prev - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isOpen, remainingTime]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = useMemo(() => {
    if (duration <= 0) return 0;
    return (duration - remainingTime) / duration;
  }, [remainingTime, duration]);

  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="md">
      <div className="flex flex-col items-center justify-center p-8 space-y-6">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full" viewBox="0 0 120 120">
            <circle
              className="text-gray-200"
              strokeWidth="10"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="60"
              cy="60"
            />
            <circle
              className="text-blue-500"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r={radius}
              cx="60"
              cy="60"
              transform="rotate(-90 60 60)"
              style={{ transition: 'stroke-dashoffset 0.3s ease-linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            {remainingTime > 0 ? (
              <span className="text-5xl font-bold text-gray-800 tabular-nums">{formatTime(remainingTime)}</span>
            ) : (
              <div className="text-center animate-fade-in-fast">
                <i className="fas fa-check-circle text-green-500 text-4xl mb-2"></i>
                <p className="text-xl font-semibold text-gray-800">¡Tiempo Finalizado!</p>
              </div>
            )}
          </div>
        </div>
      </div>
       <div className="flex justify-center p-4 border-t bg-gray-50">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
       </div>
        <style>{`
            @keyframes fade-in-fast {
              from { opacity: 0; transform: scale(0.9); }
              to { opacity: 1; transform: scale(1); }
            }
           .animate-fade-in-fast { animation: fade-in-fast 0.3s ease-out forwards; }
        `}</style>
    </Modal>
  );
};
