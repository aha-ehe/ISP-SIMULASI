/**
 * Converts an IP address string (e.g., "192.168.1.1") to a 32-bit number.
 */
export function ipToLong(ip: string): number {
  const parts = ip.split('.');
  if (parts.length !== 4) return 0;
  return (
    ((parseInt(parts[0], 10) << 24) |
      (parseInt(parts[1], 10) << 16) |
      (parseInt(parts[2], 10) << 8) |
      parseInt(parts[3], 10)) >>>
    0
  );
}

/**
 * Converts a 32-bit number to an IP address string.
 */
export function longToIp(long: number): string {
  return (
    ((long >>> 24) & 0xff) +
    '.' +
    ((long >>> 16) & 0xff) +
    '.' +
    ((long >>> 8) & 0xff) +
    '.' +
    (long & 0xff)
  );
}

/**
 * checks if an IP is within a subnet.
 * @param ip The IP to check (e.g. "192.168.1.5")
 * @param network The network address (e.g. "192.168.1.0")
 * @param mask The subnet mask length (e.g. 24)
 */
export function isIpInSubnet(ip: string, network: string, mask: number): boolean {
  const ipLong = ipToLong(ip);
  const netLong = ipToLong(network);
  const maskLong = -1 << (32 - mask);

  return (ipLong & maskLong) === (netLong & maskLong);
}

/**
 * Validates if an IP string is valid.
 */
export function isValidIp(ip: string): boolean {
  const regex =
    /^(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.(25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  return regex.test(ip);
}
