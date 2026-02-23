import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Window } from './Window';
import { useGameStore } from '@/store/useGameStore';

// Content components
import { Interfaces } from './content/Interfaces';
import { IPAddressList } from './content/IPAddressList';
import { PPP } from './content/PPP';
import { Queues } from './content/Queues';

export function Dashboard() {
  const [activeView, setActiveView] = useState('interfaces');
  const [isWindowOpen, setIsWindowOpen] = useState(true);
  const { selectedDevice, selectDevice } = useGameStore();

  // If no device is selected, show a "Select Device" screen or return null
  if (!selectedDevice) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-200">
        <div className="bg-white p-6 rounded shadow-lg text-center">
          <h2 className="text-xl font-bold mb-2">No Device Selected</h2>
          <p className="text-gray-600 mb-4">Please select a device from the Map or Grid to configure.</p>
          <button
            onClick={() => selectDevice(null)} // This is redundant but maybe we want a "Back to Map" button
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Map
          </button>
        </div>
      </div>
    );
  }

  const handleSelectView = (view: string) => {
    if (view === 'dashboard') {
       // Close window or show dashboard summary
       setIsWindowOpen(false);
    } else {
       setActiveView(view);
       setIsWindowOpen(true);
    }
  };

  const renderContent = () => {
    switch (activeView) {
      case 'interfaces': return <Interfaces />;
      case 'ip_address': return <IPAddressList />;
      case 'ppp': return <PPP />;
      case 'queues': return <Queues />;
      default: return <div className="p-4 text-center text-gray-500">Select a tool</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
      <Sidebar activeView={activeView} onSelect={handleSelectView} />

      {/* Desktop Area */}
      <div className="flex-1 bg-[#2d5f8b] relative overflow-hidden">
        {/* We can put a background image or pattern here */}

        {/* Floating Window */}
        <div className="absolute top-4 left-4 right-4 bottom-4 pointer-events-none flex items-start justify-center sm:block sm:p-10">
           <div className="pointer-events-auto h-full sm:h-auto sm:inline-block shadow-2xl">
              <Window
                title={activeView.replace('_', ' ').toUpperCase()}
                isOpen={isWindowOpen}
                onClose={() => setIsWindowOpen(false)}
                className="h-full sm:h-[600px] sm:w-[800px]"
              >
                {renderContent()}
              </Window>
           </div>
        </div>
      </div>
    </div>
  );
}
