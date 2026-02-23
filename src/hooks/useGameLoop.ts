import { useEffect, useRef } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { checkClientConnectivity } from '@/utils/networkManager';

const TICK_RATE = 1000; // 1 second per tick (1 game hour)
const BILLING_CYCLE_DAYS = 30;
const CLIENT_MONTHLY_FEE = 200000; // IDR

export function useGameLoop() {
  const {
    time,
    day,
    advanceTime,
    addMoney,
    devices,
    connections
  } = useGameStore();

  const lastBillingDay = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      advanceTime();
    }, TICK_RATE);

    return () => clearInterval(timer);
  }, [advanceTime]);

  // Billing Logic
  useEffect(() => {
    // Check if a billing cycle has passed
    if (day > 0 && day % BILLING_CYCLE_DAYS === 0 && day !== lastBillingDay.current) {
      lastBillingDay.current = day;
      collectPayments();
    }
  }, [day, devices, connections, addMoney]);

  const collectPayments = () => {
    let totalIncome = 0;
    let activeClients = 0;

    devices.forEach(device => {
      if (device.type === 'client_cpe') {
        // Verify connectivity before billing
        const status = checkClientConnectivity(device, devices, connections);
        if (status.hasInternet) {
          totalIncome += CLIENT_MONTHLY_FEE;
          activeClients++;
        }
      }
    });

    if (totalIncome > 0) {
      addMoney(totalIncome);
      console.log(`Billing Cycle: Collected IDR ${totalIncome.toLocaleString()} from ${activeClients} clients.`);
      // Ideally show a toast notification here
    }
  };
}
