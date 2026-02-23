import React, { useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Plus, Minus, UserCheck } from 'lucide-react';
import clsx from 'clsx';

export function PPP() {
  const [activeTab, setActiveTab] = useState<'secrets' | 'servers' | 'active'>('secrets');
  const { devices, selectedDevice } = useGameStore();
  const device = devices.find((d) => d.id === selectedDevice);

  if (!device?.routerConfig) return null;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Tabs */}
      <div className="flex border-b bg-gray-100">
        <button
          onClick={() => setActiveTab('secrets')}
          className={clsx("px-4 py-1 text-sm border-r hover:bg-white", activeTab === 'secrets' ? "bg-white font-bold text-black border-b-2 border-b-white z-10 -mb-px" : "text-gray-600")}
        >
          Secrets
        </button>
        <button
          onClick={() => setActiveTab('servers')}
          className={clsx("px-4 py-1 text-sm border-r hover:bg-white", activeTab === 'servers' ? "bg-white font-bold text-black border-b-2 border-b-white z-10 -mb-px" : "text-gray-600")}
        >
          PPPoE Servers
        </button>
        <button
          onClick={() => setActiveTab('active')}
          className={clsx("px-4 py-1 text-sm border-r hover:bg-white", activeTab === 'active' ? "bg-white font-bold text-black border-b-2 border-b-white z-10 -mb-px" : "text-gray-600")}
        >
          Active Connections
        </button>
      </div>

      {/* Toolbar */}
      <div className="p-1 bg-gray-100 border-b flex gap-1">
        <button className="p-1 hover:bg-gray-300 rounded" title="Add">
          <Plus size={16} className="text-blue-600" />
        </button>
        <button className="p-1 hover:bg-gray-300 rounded" title="Remove">
          <Minus size={16} className="text-red-600" />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === 'secrets' && (
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-600 sticky top-0">
              <tr>
                <th className="px-2 py-1 border-b border-r w-8">#</th>
                <th className="px-2 py-1 border-b border-r">Name (User)</th>
                <th className="px-2 py-1 border-b border-r">Password</th>
                <th className="px-2 py-1 border-b border-r">Profile</th>
                <th className="px-2 py-1 border-b">Service</th>
              </tr>
            </thead>
            <tbody>
              {device.routerConfig.secrets.map((secret, index) => (
                <tr key={secret.id} className="hover:bg-blue-100 cursor-pointer text-gray-800 odd:bg-white even:bg-gray-50">
                  <td className="px-2 py-1 border-r text-gray-500 text-xs text-right">{index}</td>
                  <td className="px-2 py-1 border-r font-medium flex items-center gap-1">
                    <UserCheck size={12} className="text-blue-500" />
                    {secret.user}
                  </td>
                  <td className="px-2 py-1 border-r font-mono text-xs text-gray-500">******</td>
                  <td className="px-2 py-1 border-r">{secret.profile}</td>
                  <td className="px-2 py-1 text-gray-600">{secret.service}</td>
                </tr>
              ))}
              {device.routerConfig.secrets.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-400">No secrets found. Add one to start.</td>
                </tr>
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'servers' && (
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-gray-50 text-xs font-semibold text-gray-600 sticky top-0">
              <tr>
                <th className="px-2 py-1 border-b border-r w-8">#</th>
                <th className="px-2 py-1 border-b border-r">Service Name</th>
                <th className="px-2 py-1 border-b border-r">Interface</th>
                <th className="px-2 py-1 border-b">Authentication</th>
              </tr>
            </thead>
            <tbody>
              {device.routerConfig.pppoeServers.map((server, index) => (
                <tr key={index} className="hover:bg-blue-100 cursor-pointer text-gray-800 odd:bg-white even:bg-gray-50">
                  <td className="px-2 py-1 border-r text-gray-500 text-xs text-right">{index}</td>
                  <td className="px-2 py-1 border-r font-medium">{server.serviceName}</td>
                  <td className="px-2 py-1 border-r">{server.interfaceId}</td>
                  <td className="px-2 py-1 text-gray-500">chap, pap</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
