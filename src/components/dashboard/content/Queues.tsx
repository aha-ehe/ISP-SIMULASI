import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Activity, Plus, Minus, Download, Upload } from 'lucide-react';

export function Queues() {
  const { devices, selectedDevice } = useGameStore();
  const device = devices.find((d) => d.id === selectedDevice);

  if (!device?.routerConfig) return null;

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Toolbar */}
      <div className="p-1 bg-gray-100 border-b flex gap-1">
        <button className="p-1 hover:bg-gray-300 rounded" title="Add">
          <Plus size={16} className="text-blue-600" />
        </button>
        <button className="p-1 hover:bg-gray-300 rounded" title="Remove">
          <Minus size={16} className="text-red-600" />
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-gray-50 text-xs font-semibold text-gray-600 sticky top-0">
            <tr>
              <th className="px-2 py-1 border-b border-r w-8">#</th>
              <th className="px-2 py-1 border-b border-r">Name</th>
              <th className="px-2 py-1 border-b border-r">Target</th>
              <th className="px-2 py-1 border-b border-r">Max Limit (Up/Down)</th>
              <th className="px-2 py-1 border-b">Status</th>
            </tr>
          </thead>
          <tbody>
            {device.routerConfig.queues.map((queue, index) => (
              <tr key={queue.id} className="hover:bg-blue-100 cursor-pointer text-gray-800 odd:bg-white even:bg-gray-50">
                <td className="px-2 py-1 border-r text-gray-500 text-xs text-right">{index}</td>
                <td className="px-2 py-1 border-r font-medium">{queue.name}</td>
                <td className="px-2 py-1 border-r text-gray-600">{queue.target}</td>
                <td className="px-2 py-1 border-r flex items-center gap-2">
                  <span className="flex items-center text-xs text-red-500"><Upload size={10} /> {queue.maxLimitUpload}k</span>
                  <span className="flex items-center text-xs text-blue-500"><Download size={10} /> {queue.maxLimitDownload}k</span>
                </td>
                <td className="px-2 py-1">
                  <span className="bg-green-100 text-green-800 text-xs px-1 rounded border border-green-200">Simple</span>
                </td>
              </tr>
            ))}
            {device.routerConfig.queues.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-4 text-center text-gray-400">No simple queues configured.</td>
                </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
