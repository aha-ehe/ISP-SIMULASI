import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Plus, Minus, Check, X } from 'lucide-react';

export function IPAddressList() {
  const { devices, selectedDevice } = useGameStore();
  const device = devices.find((d) => d.id === selectedDevice);

  if (!device?.routerConfig) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="p-1 bg-gray-100 border-b flex gap-1">
        <button className="p-1 hover:bg-gray-300 rounded" title="Add">
          <Plus size={16} className="text-blue-600" />
        </button>
        <button className="p-1 hover:bg-gray-300 rounded" title="Remove">
          <Minus size={16} className="text-red-600" />
        </button>
        <div className="w-px bg-gray-300 mx-1" />
        <button className="p-1 hover:bg-gray-300 rounded" title="Enable">
          <Check size={16} className="text-green-600" />
        </button>
        <button className="p-1 hover:bg-gray-300 rounded" title="Disable">
          <X size={16} className="text-gray-500" />
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600 sticky top-0">
            <tr>
              <th className="px-2 py-1 border-b border-r w-8">#</th>
              <th className="px-2 py-1 border-b border-r">Address</th>
              <th className="px-2 py-1 border-b border-r">Network</th>
              <th className="px-2 py-1 border-b">Interface</th>
            </tr>
          </thead>
          <tbody>
            {device.routerConfig.interfaces.map((iface, index) => {
              // Calculate Network Address (Simple approximation for display)
              const networkParts = iface.ip.split('.');
              networkParts[3] = '0';
              const network = networkParts.join('.');

              return (
                <tr key={iface.id} className="hover:bg-blue-100 cursor-pointer text-gray-800 odd:bg-white even:bg-gray-50">
                  <td className="px-2 py-1 border-r text-gray-500 text-xs text-right">{index}</td>
                  <td className="px-2 py-1 border-r font-medium">{iface.ip}/{iface.subnetMask}</td>
                  <td className="px-2 py-1 border-r text-gray-600">{network}</td>
                  <td className="px-2 py-1 font-mono text-xs">{iface.name}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="p-1 bg-gray-100 border-t text-xs text-gray-500">
        {device.routerConfig.interfaces.length} items
      </div>
    </div>
  );
}
