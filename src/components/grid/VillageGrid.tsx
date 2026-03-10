import React, { useState, useRef, useEffect } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { Device, Connection, GridPosition, Tile, TileType } from '@/types/network';
import clsx from 'clsx';
import { createDevice } from '@/utils/deviceFactory';

// Constants
const TILE_SIZE = 40;
const GRID_WIDTH = 20;
const GRID_HEIGHT = 15;

export function VillageGrid() {
  const { devices, connections, addDevice, addConnection, selectDevice, selectedDevice, tiles, setTiles } = useGameStore();
  const [mode, setMode] = useState<'select' | 'pole' | 'cable' | 'odp' | 'client'>('select');
  const [cableStart, setCableStart] = useState<string | null>(null); // Device ID
  const svgRef = useRef<SVGSVGElement>(null);

  // Generate Map on Mount if empty
  useEffect(() => {
    if (tiles.length > 0) return;

    const newTiles: Tile[] = [];
    for (let y = 0; y < GRID_HEIGHT; y++) {
      for (let x = 0; x < GRID_WIDTH; x++) {
        // Simple procedural generation
        let type: TileType = 'grass';
        if (y === 7) type = 'road'; // Horizontal road
        if (x === 10) type = 'road'; // Vertical road
        if (y !== 7 && x !== 10 && Math.random() < 0.1) type = 'house';

        newTiles.push({ x, y, type });
      }
    }
    setTiles(newTiles);
  }, [tiles, setTiles]);

  const handleTileClick = (tile: Tile) => {
    if (mode === 'pole') {
      if (tile.type === 'grass') {
        const pole = createDevice('switch', `Pole-${tile.x}-${tile.y}`, { x: tile.x, y: tile.y });
        // We use 'switch' as a generic pole/junction for now, or maybe create a specific 'pole' type?
        // Let's use 'switch' but treat it visually as a pole.
        // Ideally we should add 'pole' to DeviceType.
        // For now, let's use 'odp' type as a placeholder for infrastructure points, or just add 'pole' to types.
        // I'll stick to 'odp' for now as "Distribution Point".
        const newDevice = createDevice('odp', `ODP-${tile.x}-${tile.y}`, { x: tile.x, y: tile.y });
        addDevice(newDevice);
      }
    } else if (mode === 'client') {
        if (tile.type === 'house') {
            // Check if house already has a client
            const existing = devices.find(d => d.position.x === tile.x && d.position.y === tile.y);
            if (!existing) {
                const client = createDevice('client_cpe', `Client-${tile.x}-${tile.y}`, { x: tile.x, y: tile.y });
                addDevice(client);
            }
        }
    }
  };

  const handleDeviceClick = (e: React.MouseEvent, device: Device) => {
    e.stopPropagation();

    if (mode === 'select') {
      selectDevice(device.id);
    } else if (mode === 'cable') {
      if (!cableStart) {
        setCableStart(device.id);
      } else {
        if (cableStart !== device.id) {
          // Create Connection
          const cableId = Math.random().toString(36).substr(2, 9);
          const newConnection: Connection = {
            id: cableId,
            sourceDeviceId: cableStart,
            targetDeviceId: device.id,
            sourcePortName: 'ether1', // Simplified
            targetPortName: 'ether1', // Simplified
            cable: { id: cableId, type: 'fiber', length: 100, loss: 0.5 }
          };
          addConnection(newConnection);
          setCableStart(null);
        }
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-2 p-2 bg-gray-800 border-b border-gray-700">
            <button
                onClick={() => setMode('select')}
                className={clsx("px-3 py-1 rounded", mode === 'select' ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600")}
            >Select</button>
            <button
                onClick={() => setMode('pole')}
                className={clsx("px-3 py-1 rounded", mode === 'pole' ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600")}
            >Build Pole/ODP</button>
            <button
                onClick={() => setMode('client')}
                className={clsx("px-3 py-1 rounded", mode === 'client' ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600")}
            >Add Client</button>
            <button
                onClick={() => { setMode('cable'); setCableStart(null); }}
                className={clsx("px-3 py-1 rounded", mode === 'cable' ? "bg-blue-600" : "bg-gray-700 hover:bg-gray-600")}
            >Lay Cable</button>

            <div className="ml-auto text-sm text-gray-400">
                {mode === 'cable' && cableStart ? "Select target device..." : mode.toUpperCase()}
            </div>
        </div>

        {/* Grid Area */}
        <div className="flex-1 overflow-auto flex items-center justify-center bg-gray-900 p-4">
            <div className="relative shadow-2xl rounded overflow-hidden bg-[#4ade80]" style={{ width: GRID_WIDTH * TILE_SIZE, height: GRID_HEIGHT * TILE_SIZE }}>
                <svg
                    ref={svgRef}
                    width={GRID_WIDTH * TILE_SIZE}
                    height={GRID_HEIGHT * TILE_SIZE}
                    className="block"
                >
                    {/* Tiles */}
                    {tiles.map((tile, i) => (
                        <rect
                            key={i}
                            x={tile.x * TILE_SIZE}
                            y={tile.y * TILE_SIZE}
                            width={TILE_SIZE}
                            height={TILE_SIZE}
                            fill={tile.type === 'road' ? '#374151' : tile.type === 'house' ? '#f87171' : '#4ade80'}
                            stroke="#00000010"
                            strokeWidth={1}
                            onClick={() => handleTileClick(tile)}
                            className="hover:opacity-80 transition-opacity cursor-pointer"
                        />
                    ))}

                    {/* Connections (Cables) */}
                    {connections.map((conn) => {
                        const source = devices.find(d => d.id === conn.sourceDeviceId);
                        const target = devices.find(d => d.id === conn.targetDeviceId);
                        if (!source || !target) return null;

                        const x1 = source.position.x * TILE_SIZE + TILE_SIZE / 2;
                        const y1 = source.position.y * TILE_SIZE + TILE_SIZE / 2;
                        const x2 = target.position.x * TILE_SIZE + TILE_SIZE / 2;
                        const y2 = target.position.y * TILE_SIZE + TILE_SIZE / 2;

                        return (
                            <line
                                key={conn.id}
                                x1={x1} y1={y1} x2={x2} y2={y2}
                                stroke="black"
                                strokeWidth={4}
                                strokeLinecap="round"
                            />
                        );
                    })}

                    {/* Devices */}
                    {devices.map((device) => (
                        <g
                            key={device.id}
                            transform={`translate(${device.position.x * TILE_SIZE + TILE_SIZE / 2}, ${device.position.y * TILE_SIZE + TILE_SIZE / 2})`}
                            onClick={(e) => handleDeviceClick(e, device)}
                            className="cursor-pointer hover:scale-110 transition-transform"
                        >
                            <circle
                                r={TILE_SIZE / 3}
                                fill={device.type === 'client_cpe' ? '#3b82f6' : device.type === 'odp' ? '#fbbf24' : '#ef4444'}
                                stroke={selectedDevice === device.id || cableStart === device.id ? "white" : "black"}
                                strokeWidth={selectedDevice === device.id ? 3 : 1}
                            />
                            {/* Icon or Label */}
                            <text
                                textAnchor="middle"
                                dy={4}
                                fontSize={10}
                                fill="white"
                                pointerEvents="none"
                            >
                                {device.type === 'client_cpe' ? 'C' : device.type === 'odp' ? 'O' : 'R'}
                            </text>
                        </g>
                    ))}
                </svg>
            </div>
        </div>
    </div>
  );
}
