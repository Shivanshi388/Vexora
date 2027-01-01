import { createContext, useContext, useState } from 'react';
import {
  INITIAL_ORDERS,
  INITIAL_MACHINES,
  FACTORY_OPPORTUNITIES,
  DEMO_FACTORIES,
} from '../data/demoData';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [machines, setMachines] = useState(INITIAL_MACHINES);
  const [opportunities, setOpportunities] = useState(FACTORY_OPPORTUNITIES);
  const [factories] = useState(DEMO_FACTORIES);
  const [toast, setToast] = useState(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.message === message ? null : curr));
    }, 3400);
  };

  const addOrder = (order) => {
    setOrders((prev) => [order, ...prev]);
    showToast(`Order ${order.id} created with AI specifications.`);
  };

  const addMachine = (machine) => {
    setMachines((prev) => [machine, ...prev]);
    showToast(`Machine ${machine.name} registered.`);
  };

  const toggleMachineStatus = (id) => {
    setMachines((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m;
        const next =
          m.status === 'Online'
            ? 'Breakdown'
            : m.status === 'Breakdown'
            ? 'Idle Ready'
            : 'Online';
        return {
          ...m,
          status: next,
          utilisation: next === 'Breakdown' ? 0 : next === 'Idle Ready' ? 42 : 76,
        };
      })
    );
  };

  const updateOpportunityStatus = (id, status) => {
    setOpportunities((prev) =>
      prev.map((op) => (op.id === id ? { ...op, status } : op))
    );
    showToast(`Opportunity ${id} marked as ${status}.`);
  };

  return (
    <AppDataContext.Provider
      value={{
        orders,
        machines,
        opportunities,
        factories,
        toast,
        showToast,
        addOrder,
        addMachine,
        toggleMachineStatus,
        updateOpportunityStatus,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}

