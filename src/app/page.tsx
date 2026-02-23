'use client';

import { useState, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { useGameLoop } from '@/hooks/useGameLoop';
import { MacroMap } from '@/components/map/MacroMap';
import { VillageGrid } from '@/components/grid/VillageGrid';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { GameGuide } from '@/components/guide/GameGuide';
import { Wifi, Map, Settings, Grid, HelpCircle, Save } from 'lucide-react';
import clsx from 'clsx';

export default function Game() {
  useGameLoop();
  const { currentView, setView, money, reputation, time, day, loadGame, saveGame } = useGameStore();
  const [isGuideOpen, setIsGuideOpen] = useState(false);

  useEffect(() => {
    loadGame();
  }, []);

  const renderView = () => {
    switch (currentView) {
      case 'map': return <MacroMap />;
      case 'grid': return <VillageGrid />;
      case 'dashboard': return <Dashboard />;
      default: return <div>Unknown View</div>;
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-900 text-white font-sans">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 h-14 shrink-0 z-50">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-1.5 rounded-lg shadow-lg shadow-blue-500/20">
            <Wifi className="text-white" size={20} />
          </div>
          <h1 className="font-bold text-lg hidden sm:block tracking-tight">CEO ISP <span className="text-blue-400 text-xs font-normal ml-1">v1.0</span></h1>
        </div>

        <div className="flex items-center gap-4 sm:gap-6 text-sm font-mono">
          <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-3 bg-gray-900/50 px-3 py-1 rounded border border-gray-700">
            <span className="text-green-400 font-bold drop-shadow-sm">Rp {money.toLocaleString()}</span>
            <div className="w-px h-4 bg-gray-700 hidden sm:block"></div>
            <span className="text-yellow-400 text-xs flex items-center gap-1">Rep: {reputation}</span>
          </div>

          <div className="hidden sm:block text-gray-400 text-xs text-right leading-tight">
            Day <span className="text-white font-bold">{day}</span> <br/>
            <span className="text-gray-500">{String(time % 24).padStart(2, '0')}:00</span>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => saveGame()} title="Save Game" className="p-1.5 rounded hover:bg-gray-700 text-gray-400 hover:text-green-400 transition-colors">
              <Save size={18} />
            </button>
            <button onClick={() => setIsGuideOpen(true)} title="Guide Book" className="p-1.5 rounded hover:bg-gray-700 text-gray-400 hover:text-blue-400 transition-colors">
              <HelpCircle size={18} />
            </button>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setView('map')}
            className={clsx(
              "p-2 rounded transition-colors relative group",
              currentView === 'map' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:bg-gray-700 text-gray-400"
            )}
            title="Region Map"
          >
            <Map size={20} />
            <span className="absolute top-full right-0 mt-2 px-2 py-1 bg-black text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Regions</span>
          </button>

          <button
            onClick={() => setView('grid')}
            className={clsx(
              "p-2 rounded transition-colors relative group",
              currentView === 'grid' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:bg-gray-700 text-gray-400"
            )}
            title="Village Grid"
          >
            <Grid size={20} />
            <span className="absolute top-full right-0 mt-2 px-2 py-1 bg-black text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Network</span>
          </button>

          <button
             onClick={() => setView('dashboard')}
             className={clsx(
              "p-2 rounded transition-colors relative group",
              currentView === 'dashboard' ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:bg-gray-700 text-gray-400"
             )}
             title="Dashboard"
          >
            <Settings size={20} />
            <span className="absolute top-full right-0 mt-2 px-2 py-1 bg-black text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">Config</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden relative bg-gray-900">
        {renderView()}
      </main>

      <GameGuide isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </div>
  );
}
