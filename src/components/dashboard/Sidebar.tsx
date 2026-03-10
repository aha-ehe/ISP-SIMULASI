import React from 'react';
import {
  Network,
  Server,
  Router,
  Activity,
  Shield,
  Users,
  Cable,
  List
} from 'lucide-react';
import clsx from 'clsx';

interface SidebarProps {
  onSelect: (view: string) => void;
  activeView: string;
}

export function Sidebar({ onSelect, activeView }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'interfaces', label: 'Interfaces', icon: Network },
    { id: 'ip_address', label: 'IP Addresses', icon: Shield },
    { id: 'ppp', label: 'PPP', icon: Server },
    { id: 'queues', label: 'Queues', icon: List },
    { id: 'clients', label: 'Clients', icon: Users },
  ];

  return (
    <div className="w-64 bg-gray-100 border-r border-gray-300 flex flex-col h-full select-none">
      <div className="p-4 border-b border-gray-300 bg-gray-200">
        <div className="flex items-center gap-2">
          <Router className="text-blue-600" size={24} />
          <h2 className="font-bold text-gray-800">WinBox v6.48</h2>
        </div>
        <p className="text-xs text-gray-500 mt-1">admin@router</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={clsx(
              "w-full flex items-center gap-3 px-3 py-2 rounded text-sm font-medium transition-colors",
              activeView === item.id
                ? "bg-blue-100 text-blue-700 border border-blue-200"
                : "text-gray-700 hover:bg-gray-200 hover:text-gray-900 border border-transparent"
            )}
          >
            <item.icon size={18} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-2 border-t border-gray-300 text-xs text-center text-gray-500">
        Uptime: 1d 04:20:00
      </div>
    </div>
  );
}
