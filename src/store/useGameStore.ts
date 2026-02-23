import { create } from 'zustand';
import { Device, Connection, Tile } from '../types/network';
import { db } from '../utils/db';

interface GameState {
  money: number;
  reputation: number;
  time: number; // Ticks representing hours
  day: number;
  currentView: 'dashboard' | 'map' | 'grid';
  devices: Device[];
  connections: Connection[];
  tiles: Tile[];
  selectedDevice: string | null; // ID of the device selected in the UI

  // Actions
  addMoney: (amount: number) => void;
  removeMoney: (amount: number) => void;
  advanceTime: () => void;
  setDevices: (devices: Device[]) => void;
  setTiles: (tiles: Tile[]) => void;
  addDevice: (device: Device) => void;
  removeDevice: (id: string) => void;
  addConnection: (connection: Connection) => void;
  removeConnection: (id: string) => void;
  selectDevice: (id: string | null) => void;
  setView: (view: 'dashboard' | 'map' | 'grid') => void;
  saveGame: () => Promise<void>;
  loadGame: () => Promise<void>;
}

export const useGameStore = create<GameState>((set, get) => ({
  money: 5000000, // IDR 5,000,000 start
  reputation: 10,
  time: 0,
  day: 1,
  currentView: 'map', // Start at map view (Sumedang)
  devices: [],
  connections: [],
  tiles: [],
  selectedDevice: null,

  addMoney: (amount) => set((state) => ({ money: state.money + amount })),
  removeMoney: (amount) => set((state) => ({ money: Math.max(0, state.money - amount) })),
  advanceTime: () => set((state) => {
    const newTime = state.time + 1;
    const newDay = Math.floor(newTime / 24) + 1;
    return { time: newTime, day: newDay };
  }),
  setDevices: (devices) => set({ devices }),
  setTiles: (tiles) => set({ tiles }),
  addDevice: (device) => set((state) => ({ devices: [...state.devices, device] })),
  removeDevice: (id) => set((state) => ({ devices: state.devices.filter((d) => d.id !== id) })),
  addConnection: (conn) => set((state) => ({ connections: [...state.connections, conn] })),
  removeConnection: (id) => set((state) => ({ connections: state.connections.filter((c) => c.id !== id) })),
  selectDevice: (id) => set({ selectedDevice: id }),
  setView: (view) => set({ currentView: view }),
  saveGame: async () => {
    const state = get();
    const save = {
      money: state.money,
      reputation: state.reputation,
      time: state.time,
      day: state.day,
      devices: state.devices,
      connections: state.connections,
      tiles: state.tiles,
      lastPlayed: new Date(),
    };
    try {
      await db.saves.clear();
      await db.saves.add(save as any); // Type assertion for ID auto-inc
      console.log('Game Saved');
    } catch (error) {
      console.error('Failed to save game:', error);
    }
  },
  loadGame: async () => {
    try {
      const save = await db.saves.orderBy('lastPlayed').last();
      if (save) {
        set({
          money: save.money,
          reputation: save.reputation,
          time: save.time,
          day: save.day,
          devices: save.devices,
          connections: save.connections,
          tiles: save.tiles || [],
        });
        console.log('Game Loaded');
      }
    } catch (error) {
      console.error('Failed to load game:', error);
    }
  },
}));
