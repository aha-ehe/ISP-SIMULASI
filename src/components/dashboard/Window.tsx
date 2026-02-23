import React from 'react';
import { X, Minimize2, Maximize2 } from 'lucide-react';
import clsx from 'clsx';

interface WindowProps {
  title: string;
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

export function Window({ title, isOpen, onClose, children, className }: WindowProps) {
  if (!isOpen) return null;

  return (
    <div className={clsx(
      "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-0",
      "sm:relative sm:inset-auto sm:w-full sm:h-full sm:bg-transparent"
    )}>
      <div className={clsx(
        "bg-gray-100 border border-gray-400 shadow-xl rounded-sm w-full max-w-2xl sm:max-w-none flex flex-col max-h-[90vh] sm:h-full",
        className
      )}>
        {/* Title Bar */}
        <div className="bg-gradient-to-r from-blue-800 via-blue-700 to-blue-800 text-white px-2 py-1 flex items-center justify-between shrink-0">
          <span className="font-bold text-sm select-none truncate">{title}</span>
          <div className="flex items-center gap-1">
            <button className="hover:bg-blue-600 p-0.5 rounded" title="Minimize">
              <Minimize2 size={14} />
            </button>
            <button className="hover:bg-blue-600 p-0.5 rounded" title="Maximize">
              <Maximize2 size={14} />
            </button>
            <button
              onClick={onClose}
              className="hover:bg-red-600 p-0.5 rounded"
              title="Close"
            >
              <X size={14} />
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-auto bg-white p-2">
          {children}
        </div>

        {/* Status Bar (Winbox style) */}
        <div className="bg-gray-200 border-t border-gray-300 px-2 py-0.5 text-xs text-gray-600 shrink-0">
          Ready
        </div>
      </div>
    </div>
  );
}
