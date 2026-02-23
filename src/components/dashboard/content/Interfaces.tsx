import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Activity, XCircle, CheckCircle } from 'lucide-react';

export function Interfaces() {
  const { devices, selectedDevice } = useGameStore();
  const device = devices.find((d) => d.id === selectedDevice);

  if (!device || !device.routerConfig) {
    return <div className="p-4 text-red-500">No Router Selected or Device is not a Router</div>;
  }

  const interfaces = device.routerConfig.interfaces;

  return (
    <div className="flex flex-col h-full">
      <div className="overflow-auto flex-1">
        <table className="w-full text-sm text-left text-gray-700">
          <thead className="bg-gray-100 text-xs uppercase text-gray-600 font-semibold sticky top-0">
            <tr>
              <th className="px-4 py-2 border-b">St</th>
              <th className="px-4 py-2 border-b">Name</th>
              <th className="px-4 py-2 border-b">Type</th>
              <th className="px-4 py-2 border-b">MAC Address</th>
              <th className="px-4 py-2 border-b">IP Address</th>
              <th className="px-4 py-2 border-b">Subnet</th>
              <th className="px-4 py-2 border-b">Tx/Rx</th>
            </tr>
          </thead>
          <tbody>
            {interfaces.map((iface) => (
              <tr key={iface.id} className="hover:bg-blue-50 border-b last:border-0 cursor-pointer">
                <td className="px-4 py-2">
                  <span className="text-green-500" title="Running"><Activity size={14} /></span>
                </td>
                <td className="px-4 py-2 font-medium">{iface.name}</td>
                <td className="px-4 py-2 text-gray-500">{iface.type}</td>
                <td className="px-4 py-2 font-mono text-xs">{iface.mac}</td>
                <td className="px-4 py-2">{iface.ip}</td>
                <td className="px-4 py-2">/{iface.subnetMask}</td>
                <td className="px-4 py-2 text-xs text-gray-400">0 bps / 0 bps</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-2 bg-gray-100 border-t flex gap-2">
        <button className="px-3 py-1 text-xs bg-white border rounded shadow-sm hover:bg-gray-50">Enable</button>
        <button className="px-3 py-1 text-xs bg-white border rounded shadow-sm hover:bg-gray-50">Disable</button>
        <button className="px-3 py-1 text-xs bg-white border rounded shadow-sm hover:bg-gray-50">Comment</button>
      </div>
    </div>
  );
}
