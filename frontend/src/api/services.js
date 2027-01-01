import { apiRequest } from './client';
import {
  DEMO_USERS,
  DEMO_FACTORIES,
  INITIAL_ORDERS,
  INITIAL_MACHINES,
  ALLOCATION_SCENARIOS,
  extractSpecsFromOrder,
} from '../data/demoData';

const delay = (ms = 420) => new Promise((res) => setTimeout(res, ms));

export const authApi = {
  async login({ email, password, role }) {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (data?.access_token) localStorage.setItem('vexora_token', data.access_token);
      return { user: data.user, mode: 'live' };
    } catch {
      await delay(350);
      const selectedRole = role || (email?.includes('factory') ? 'factory' : 'business');
      const user = {
        ...DEMO_USERS[selectedRole],
        email: email || DEMO_USERS[selectedRole].email,
      };
      return { user, mode: 'demo' };
    }
  },

  async register(payload) {
    try {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      if (data?.access_token) localStorage.setItem('vexora_token', data.access_token);
      return { user: data.user, mode: 'live' };
    } catch {
      await delay(400);
      return {
        user: {
          id: `usr-${Date.now()}`,
          name: payload.name || 'Demo User',
          email: payload.email,
          role: payload.role,
          company: payload.company || 'VEXORA Partner',
          city: payload.city || 'Pune, India',
        },
        mode: 'demo',
      };
    }
  },
};

export const ordersApi = {
  async list() {
    try {
      const data = await apiRequest('/orders');
      return { data, mode: 'live' };
    } catch {
      await delay(250);
      return { data: INITIAL_ORDERS, mode: 'demo' };
    }
  },

  async extractSpecs(formDataOrInput) {
    try {
      const data = await apiRequest('/orders/extract', {
        method: 'POST',
        body:
          formDataOrInput instanceof FormData
            ? formDataOrInput
            : JSON.stringify(formDataOrInput),
      });
      return { data, mode: 'live' };
    } catch {
      await delay(650);
      return { data: extractSpecsFromOrder(formDataOrInput), mode: 'demo' };
    }
  },

  async create(orderPayload) {
    try {
      const data = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(orderPayload),
      });
      return { data, mode: 'live' };
    } catch {
      await delay(450);
      return {
        data: {
          id: `ORD-${Math.floor(5100 + Math.random() * 800)}`,
          ...orderPayload,
          status: 'Matching',
          progress: 20,
          matchedFactories: 3,
          createdAt: new Date().toISOString().slice(0, 10),
          milestones: [
            { label: 'Order & AI Specs', done: true, date: 'Day 1' },
            { label: 'Factory Allocation', done: false, date: 'Day 2' },
            { label: 'Batch Machining', done: false, date: 'Day 8' },
            { label: 'QA Inspection', done: false, date: 'Day 12' },
            { label: 'Final Dispatch', done: false, date: `Day ${orderPayload.deadlineDays || 15}` },
          ],
        },
        mode: 'demo',
      };
    }
  },
};

export const factoriesApi = {
  async listRecommended() {
    try {
      const data = await apiRequest('/factories/recommended');
      return { data, mode: 'live' };
    } catch {
      await delay(260);
      return { data: DEMO_FACTORIES, mode: 'demo' };
    }
  },
};

export const machinesApi = {
  async list() {
    try {
      const data = await apiRequest('/machines');
      return { data, mode: 'live' };
    } catch {
      await delay(250);
      return { data: INITIAL_MACHINES, mode: 'demo' };
    }
  },
};

export const productionApi = {
  async getAllocation(scenario = 'normal') {
    try {
      const data = await apiRequest(`/production/allocation?scenario=${scenario}`);
      return { data, mode: 'live' };
    } catch {
      await delay(300);
      return { data: ALLOCATION_SCENARIOS[scenario], mode: 'demo' };
    }
  },
};

