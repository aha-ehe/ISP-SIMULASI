import { Device, DeviceType, InterfaceConfig, GridPosition } from '../types/network';

export function createDevice(
  type: DeviceType,
  name: string,
  position: GridPosition
): Device {
  const id = Math.random().toString(36).substr(2, 9);

  const device: Device = {
    id,
    name,
    type,
    position,
    status: 'online', // Default to online
  };

  // Initialize specific configs
  if (type === 'router') {
    device.routerConfig = {
      interfaces: [
        { id: 'ether1', name: 'ether1', type: 'ethernet', ip: '192.168.88.1', subnetMask: 24, mac: generateMac() },
        { id: 'ether2', name: 'ether2', type: 'ethernet', ip: '0.0.0.0', subnetMask: 0, mac: generateMac() },
        { id: 'ether3', name: 'ether3', type: 'ethernet', ip: '0.0.0.0', subnetMask: 0, mac: generateMac() },
        { id: 'ether4', name: 'ether4', type: 'ethernet', ip: '0.0.0.0', subnetMask: 0, mac: generateMac() },
        { id: 'ether5', name: 'ether5', type: 'ethernet', ip: '0.0.0.0', subnetMask: 0, mac: generateMac() },
      ],
      dhcpServers: [],
      pppoeServers: [],
      queues: [],
      secrets: [],
      dnsServers: ['8.8.8.8', '8.8.4.4'],
    };
  } else if (type === 'client_cpe') {
    device.clientConfig = {
      wanMode: 'pppoe', // Default to PPPoE
      connected: false,
    };
  } else if (type === 'olt') {
    device.oltConfig = {
      ponPorts: 4,
      uplinkPorts: 2,
    };
  }

  return device;
}

function generateMac(): string {
  return 'XX:XX:XX:XX:XX:XX'.replace(/X/g, function() {
    return '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16));
  });
}
