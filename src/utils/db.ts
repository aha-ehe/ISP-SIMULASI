import Dexie, { type Table } from 'dexie';
import { Device, Connection, Tile } from '../types/network';

export interface GameSave {
  id: number;
  money: number;
  reputation: number;
  time: number;
  day: number;
  devices: Device[];
  connections: Connection[];
  tiles: Tile[];
  lastPlayed: Date;
}

export class GameDatabase extends Dexie {
  saves!: Table<GameSave>;

  constructor() {
    super('ceoIspDb');
    this.version(1).stores({
      saves: '++id, lastPlayed'
    });
  }
}

export const db = new GameDatabase();
