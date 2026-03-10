import React, { useState } from 'react';
import { BookOpen, X, ChevronRight, ChevronLeft } from 'lucide-react';

interface GuideProps {
  isOpen: boolean;
  onClose: () => void;
}

const CHAPTERS = [
  {
    title: "Welcome, CEO!",
    content: (
      <div className="space-y-4">
        <p>Welcome to <strong>CEO ISP Simulator</strong>. Your mission is to build the largest Internet Service Provider in West Java, starting from a small RT/RW Net in Sumedang.</p>
        <p>You will manage infrastructure, configure routers (Mikrotik style), and handle customer complaints.</p>
        <div className="bg-yellow-100 p-3 rounded text-sm border border-yellow-300">
          <strong>Goal:</strong> Expand coverage, increase reputation, and make money!
        </div>
      </div>
    )
  },
  {
    title: "Network Basics",
    content: (
      <div className="space-y-4">
        <h3 className="font-bold text-lg">Topology</h3>
        <p>The network flow is simple:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>ISP Uplink:</strong> Source of internet (Global).</li>
          <li><strong>Core Router:</strong> Your main gateway. Handles NAT, PPPoE, Bandwidth.</li>
          <li><strong>OLT / Switch:</strong> Distributes signal via Fiber Optic.</li>
          <li><strong>ODP (Optical Distribution Point):</strong> Box on poles where clients connect.</li>
          <li><strong>CPE (Client):</strong> The modem in the customer's house.</li>
        </ul>
        <div className="p-2 bg-gray-100 font-mono text-xs rounded border">
          Internet -&gt; Router -&gt; OLT -&gt; ODP -&gt; Client
        </div>
      </div>
    )
  },
  {
    title: "Configuration Guide (Winbox)",
    content: (
      <div className="space-y-4">
        <h3 className="font-bold text-lg">1. Interfaces & IPs</h3>
        <p>Every router interface needs an IP address. For example, <code>192.168.1.1/24</code>.</p>

        <h3 className="font-bold text-lg">2. PPPoE Server</h3>
        <p>For automated billing and security, use PPPoE.</p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>Go to <strong>PPP</strong> menu.</li>
          <li>Create a <strong>PPPoE Server</strong> on the interface facing clients.</li>
          <li>Create <strong>Secrets</strong> (User/Pass) for each client.</li>
        </ol>

        <h3 className="font-bold text-lg">3. Bandwidth Management</h3>
        <p>Use <strong>Queues</strong> to limit speeds (e.g., 5Mbps for cheap plans) so one user doesn't hog all bandwidth.</p>
      </div>
    )
  },
  {
    title: "Controls",
    content: (
      <div className="space-y-4">
        <h3 className="font-bold text-lg">Village Grid</h3>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Select:</strong> Click devices to inspect or configure.</li>
          <li><strong>Build Pole:</strong> Place poles/ODPs on the map.</li>
          <li><strong>Lay Cable:</strong> Click source device -&gt; Click target device.</li>
          <li><strong>Add Client:</strong> Click a House tile to install a new customer.</li>
        </ul>
        <h3 className="font-bold text-lg">Dashboard</h3>
        <p>Click the <strong>Settings (Gear)</strong> icon to open the configuration dashboard for the selected device.</p>
      </div>
    )
  }
];

export function GameGuide({ isOpen, onClose }: GuideProps) {
  const [page, setPage] = useState(0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl h-[80vh] flex flex-col overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-blue-800 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <BookOpen size={24} />
            <h2 className="text-xl font-bold">ISP Operator Manual</h2>
          </div>
          <button onClick={onClose} className="hover:bg-blue-700 p-1 rounded">
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Sidebar Table of Contents (Hidden on small mobile?) */}
          <div className="w-1/3 bg-gray-50 border-r overflow-y-auto hidden sm:block">
            <div className="p-4">
              <h3 className="font-bold text-gray-500 text-xs uppercase mb-2">Chapters</h3>
              <ul className="space-y-1">
                {CHAPTERS.map((chapter, index) => (
                  <li key={index}>
                    <button
                      onClick={() => setPage(index)}
                      className={`w-full text-left px-3 py-2 rounded text-sm ${page === index ? 'bg-blue-100 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}
                    >
                      {chapter.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Page Content */}
          <div className="flex-1 overflow-y-auto p-6 bg-white relative">
            <h1 className="text-2xl font-bold text-gray-900 mb-6 border-b pb-2">{CHAPTERS[page].title}</h1>
            <div className="text-gray-700 leading-relaxed">
              {CHAPTERS[page].content}
            </div>

            {/* Mobile Nav */}
            <div className="flex justify-between mt-8 pt-4 border-t sm:hidden">
                <button
                  disabled={page === 0}
                  onClick={() => setPage(p => p - 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                  <ChevronLeft />
                </button>
                <span className="text-sm text-gray-500">Page {page + 1} of {CHAPTERS.length}</span>
                <button
                  disabled={page === CHAPTERS.length - 1}
                  onClick={() => setPage(p => p + 1)}
                  className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                >
                  <ChevronRight />
                </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
