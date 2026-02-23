import { Device, Connection, ClientConfig, RouterConfig, PppoeSecret, InterfaceConfig } from '../types/network';
import { isIpInSubnet } from './ipUtils';

export interface ConnectivityResult {
  hasInternet: boolean;
  reason: string;
  routerId?: string;
  interfaceName?: string;
}

/**
 * Traces the connection from a client to a router upstream.
 */
export function traceToRouter(
  client: Device,
  devices: Device[],
  connections: Connection[]
): { router: Device; interfaceConfig: InterfaceConfig } | null {

  let currentDevice = client;
  let visited = new Set<string>();

  // Basic DFS/BFS to find the first upstream router.
  // In a real network, we'd follow specific uplink ports, but for simplicity,
  // we'll flood fill until we hit a router.

  const queue: { device: Device; incomingPortName: string }[] = [{ device: client, incomingPortName: '' }];
  visited.add(client.id);

  while (queue.length > 0) {
    const { device } = queue.shift()!;

    // If we found a router (and it's not the client itself starting out)
    if (device.type === 'router' && device.id !== client.id) {
      // Which interface is connected to the path we came from?
      // We need to find the connection that links this router to the previous node in the path.
      // This is tricky with a simple BFS.
      // Let's look at all connections to this router.
      const routerConnections = connections.filter(
        c => c.sourceDeviceId === device.id || c.targetDeviceId === device.id
      );

      // Find the interface that points BACK towards the client.
      // Since we don't have a directed graph, we'll assume the interface used is the one
      // involved in the connection we just traversed.
      // But we lost the edge information in the queue. Let's fix the queue.
      // Actually, let's just use the `connections` to find the neighbor relation.

      // Re-find the connection that brought us here.
      // Ideally, the queue should store the `connectionId` used to arrive.
      // Let's refactor the search slightly.
      return findRouterInterfaceForClient(client, device, devices, connections);
    }

    // Find neighbors
    const deviceConnections = connections.filter(
      (c) => c.sourceDeviceId === device.id || c.targetDeviceId === device.id
    );

    for (const conn of deviceConnections) {
      const neighborId = conn.sourceDeviceId === device.id ? conn.targetDeviceId : conn.sourceDeviceId;
      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        const neighbor = devices.find(d => d.id === neighborId);
        if (neighbor) {
          queue.push({ device: neighbor, incomingPortName: '' });
        }
      }
    }
  }

  return null;
}

/**
 * Helper: Given a Client and a Router, find which interface on the Router faces the Client.
 * This does a reverse search or a path check.
 */
function findRouterInterfaceForClient(
  client: Device,
  router: Device,
  devices: Device[],
  connections: Connection[]
): { router: Device; interfaceConfig: InterfaceConfig } | null {

  if (!router.routerConfig) return null;

  // Check each interface of the router
  for (const iface of router.routerConfig.interfaces) {
    // If we trace FROM this interface, do we hit the client?
    if (canReachDevice(router, iface.name, client, devices, connections)) {
      return { router, interfaceConfig: iface };
    }
  }
  return null;
}

/**
 * Checks if a specific device is reachable from a starting device/port.
 */
function canReachDevice(
  startDevice: Device,
  portName: string,
  targetDevice: Device,
  devices: Device[],
  connections: Connection[]
): boolean {
  const visited = new Set<string>();
  const queue = [{ device: startDevice, port: portName }];
  visited.add(startDevice.id);

  while (queue.length > 0) {
    const current = queue.shift()!;

    // Find connection on this port
    const connection = connections.find(
      c => (c.sourceDeviceId === current.device.id && c.sourcePortName === current.port) ||
           (c.targetDeviceId === current.device.id && c.targetPortName === current.port)
    );

    if (connection) {
      const neighborId = connection.sourceDeviceId === current.device.id ? connection.targetDeviceId : connection.sourceDeviceId;
      const neighborPort = connection.sourceDeviceId === current.device.id ? connection.targetPortName : connection.sourcePortName;

      if (neighborId === targetDevice.id) return true;

      if (!visited.has(neighborId)) {
        visited.add(neighborId);
        const neighbor = devices.find(d => d.id === neighborId);
        if (neighbor) {
          // If neighbor is L2 (Switch/OLT/ODP), flood to all other ports.
          if (['switch', 'olt', 'odp'].includes(neighbor.type)) {
             // In a real switch, we'd flood.
             // Find all connections for this neighbor EXCEPT the one we came from.
             const neighborConns = connections.filter(
               c => (c.sourceDeviceId === neighborId || c.targetDeviceId === neighborId) && c.id !== connection.id
             );

             for (const nc of neighborConns) {
                // We add these to the queue to continue searching
                // The port doesn't matter much for L2 flood in this simple check,
                // but we need to know which port we are leaving from.
                const nextPort = nc.sourceDeviceId === neighborId ? nc.sourcePortName : nc.targetPortName;
                queue.push({ device: neighbor, port: nextPort });
             }
          }
        }
      }
    }
  }
  return false;
}

export function checkClientConnectivity(
  client: Device,
  devices: Device[],
  connections: Connection[]
): ConnectivityResult {
  if (client.type !== 'client_cpe') {
    return { hasInternet: false, reason: 'Not a client device' };
  }

  // 1. Trace to Router
  const path = traceToRouter(client, devices, connections);

  if (!path) {
    return { hasInternet: false, reason: 'No physical connection to a Router' };
  }

  const { router, interfaceConfig } = path;

  // 2. Check Logical Configuration
  const clientConfig = client.clientConfig;
  if (!clientConfig) return { hasInternet: false, reason: 'Client not configured' };

  // STATIC IP CHECK
  if (clientConfig.wanMode === 'static') {
    if (!clientConfig.staticIp || !clientConfig.staticGateway) {
      return { hasInternet: false, reason: 'Static IP configuration missing' };
    }

    // Gateway must match the router interface IP
    if (clientConfig.staticGateway !== interfaceConfig.ip) {
      return {
        hasInternet: false,
        reason: `Gateway Mismatch: Client uses ${clientConfig.staticGateway}, Router Interface has ${interfaceConfig.ip}`
      };
    }

    // Client IP must be in the subnet of the router interface
    if (!isIpInSubnet(clientConfig.staticIp, interfaceConfig.ip, interfaceConfig.subnetMask)) {
      return {
        hasInternet: false,
        reason: `Subnet Mismatch: Client IP ${clientConfig.staticIp} is not in ${interfaceConfig.ip}/${interfaceConfig.subnetMask}`
      };
    }

    return {
      hasInternet: true,
      reason: 'Connected via Static IP',
      routerId: router.id,
      interfaceName: interfaceConfig.name
    };
  }

  // PPPOE CHECK
  else if (clientConfig.wanMode === 'pppoe') {
    // Check if PPPoE server is enabled on the interface
    const pppoeServer = router.routerConfig?.pppoeServers.find(
      (s) => s.interfaceId === interfaceConfig.id && s.enabled
    );

    if (!pppoeServer) {
      return {
        hasInternet: false,
        reason: `PPPoE Server not enabled on interface ${interfaceConfig.name}`
      };
    }

    // Check credentials against Router Secrets
    const secret = router.routerConfig?.secrets.find(
      (s) => s.user === clientConfig.pppoeUser && s.password === clientConfig.pppoePassword
    );

    if (!secret) {
      return { hasInternet: false, reason: 'Invalid PPPoE username or password' };
    }

    return {
      hasInternet: true,
      reason: `Connected via PPPoE (${secret.profile})`,
      routerId: router.id,
      interfaceName: interfaceConfig.name
    };
  }

  return { hasInternet: false, reason: 'Unknown WAN mode' };
}
