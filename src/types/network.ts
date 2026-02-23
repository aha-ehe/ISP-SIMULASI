export type DeviceType = 'router' | 'switch' | 'olt' | 'odp' | 'ont' | 'ap' | 'client_cpe' | 'server_isp';

export interface GridPosition {
  x: number;
  y: number;
}

export type TileType = 'grass' | 'road' | 'house';

export interface Tile {
  x: number;
  y: number;
  type: TileType;
}

// --- Configuration Types ---

export interface InterfaceConfig {
  id: string; // e.g. "ether1"
  name: string;
  type: 'ethernet' | 'pon' | 'wireless';
  ip: string; // "192.168.1.1"
  subnetMask: number; // 24
  mac: string;
  connectedCableId?: string;
}

export interface DhcpServerConfig {
  interfaceId: string;
  poolStart: string; // "192.168.1.10"
  poolEnd: string; // "192.168.1.254"
  leaseTime: number;
  enabled: boolean;
}

export interface PppoeServerConfig {
  interfaceId: string;
  serviceName: string;
  enabled: boolean;
}

export interface SimpleQueue {
  id: string;
  target: string; // IP or subnet
  maxLimitUpload: number; // kbps
  maxLimitDownload: number; // kbps
  name: string;
}

export interface PppoeSecret {
  id: string;
  user: string;
  password: string;
  profile: string; // Reference to a profile (plan)
  service: 'pppoe';
}

// Router Configuration
export interface RouterConfig {
  interfaces: InterfaceConfig[];
  dhcpServers: DhcpServerConfig[];
  pppoeServers: PppoeServerConfig[];
  queues: SimpleQueue[];
  secrets: PppoeSecret[]; // User database
  dnsServers: string[];
}

// Client Configuration (CPE)
export interface ClientConfig {
  wanMode: 'pppoe' | 'static' | 'dhcp';
  // PPPoE settings
  pppoeUser?: string;
  pppoePassword?: string;
  // Static IP settings
  staticIp?: string;
  staticGateway?: string;
  staticDns?: string;
  // Status
  connected: boolean;
  ipAssigned?: string;
}

// OLT Configuration
export interface OltConfig {
  ponPorts: number;
  uplinkPorts: number;
}

// Generic Device Interface
export interface Device {
  id: string;
  name: string;
  type: DeviceType;
  position: GridPosition;
  status: 'online' | 'offline' | 'error';

  // Specific configurations based on type
  routerConfig?: RouterConfig;
  clientConfig?: ClientConfig;
  oltConfig?: OltConfig;
}

export interface Cable {
  id: string;
  type: 'fiber' | 'ethernet';
  length: number;
  loss: number; // dB loss per km
}

export interface Connection {
  id: string;
  sourceDeviceId: string;
  targetDeviceId: string;
  sourcePortName: string; // "ether1"
  targetPortName: string; // "ether1"
  cable: Cable;
}
