import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Lock, MapPin } from 'lucide-react';
import clsx from 'clsx';

interface Region {
  id: string;
  name: string;
  status: 'active' | 'unlocked' | 'locked';
  population: number;
  cost: number; // To unlock
  reputationReq: number;
}

const REGIONS: Region[] = [
  { id: 'sumedang_utara', name: 'Sumedang Utara', status: 'active', population: 50000, cost: 0, reputationReq: 0 },
  { id: 'sumedang_selatan', name: 'Sumedang Selatan', status: 'unlocked', population: 80000, cost: 10000000, reputationReq: 50 },
  { id: 'jatinangor', name: 'Jatinangor', status: 'locked', population: 150000, cost: 50000000, reputationReq: 200 },
  { id: 'tanjungsari', name: 'Tanjungsari', status: 'locked', population: 60000, cost: 20000000, reputationReq: 100 },
];

export function MacroMap() {
  const { setView, money, reputation, removeMoney, addMoney } = useGameStore();

  const handleRegionClick = (region: Region) => {
    if (region.status === 'active') {
      setView('grid');
    } else if (region.status === 'unlocked') {
      if (money >= region.cost) {
        if (confirm(`Unlock ${region.name} for IDR ${region.cost.toLocaleString()}?`)) {
          removeMoney(region.cost);
          // Ideally update region status in store, but for now we rely on local constant (which won't update without store persistence)
          // We need to move regions to store if we want persistence.
          // For now, let's just alert.
          alert('Region unlocked! (This state is not persisted in this MVP yet)');
          setView('grid');
        }
      } else {
        alert('Not enough money!');
      }
    } else {
      alert(`Locked! Requires Reputation ${region.reputationReq}`);
    }
  };

  return (
    <div className="flex flex-col h-full bg-blue-50 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('/map-pattern.png')] bg-repeat" />

      <div className="flex-1 p-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 overflow-auto z-10">
        {REGIONS.map((region) => (
          <div
            key={region.id}
            onClick={() => handleRegionClick(region)}
            className={clsx(
              "relative aspect-video rounded-xl shadow-lg transition-transform hover:-translate-y-1 cursor-pointer border-2 flex flex-col items-center justify-center p-4",
              region.status === 'active' ? "bg-white border-blue-500" :
              region.status === 'unlocked' ? "bg-gray-100 border-gray-300 hover:border-green-400" :
              "bg-gray-200 border-gray-400 opacity-70"
            )}
          >
            <h3 className="text-xl font-bold text-gray-800 mb-1">{region.name}</h3>
            <p className="text-sm text-gray-500 mb-4">Pop: {region.population.toLocaleString()}</p>

            {region.status === 'active' ? (
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                <MapPin size={12} /> Active Network
              </span>
            ) : region.status === 'unlocked' ? (
              <div className="text-center">
                <p className="text-xs text-gray-500 mb-1">Unlock Cost</p>
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">
                  IDR {region.cost.toLocaleString()}
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center text-gray-500">
                <Lock size={24} className="mb-1" />
                <span className="text-xs">Requires Rep {region.reputationReq}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
