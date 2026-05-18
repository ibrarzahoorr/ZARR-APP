import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {getCustomer} from '../api/services/customerService';
import type {Customer, Order, CustomerAddress} from '../api/types';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  orders: Order[];
  addresses: CustomerAddress[];
  login: (user: User, accessToken: string) => void;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  setLoading: (loading: boolean) => void;
  setOrders: (orders: Order[]) => void;
  setAddresses: (addresses: CustomerAddress[]) => void;
  initialize: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,
      orders: [],
      addresses: [],

      login: (user, accessToken) => {
        set({user, accessToken, isAuthenticated: true});
      },

      logout: () => {
        set({user: null, accessToken: null, isAuthenticated: false, orders: [], addresses: []});
      },

      updateUser: updatedFields => {
        const currentUser = get().user;
        if (currentUser) {
          set({user: {...currentUser, ...updatedFields}});
        }
      },

      setLoading: (loading: boolean) => {
        set({isLoading: loading});
      },

      setOrders: (orders: Order[]) => {
        set({orders});
      },

      setAddresses: (addresses: CustomerAddress[]) => {
        set({addresses});
      },

      initialize: async () => {
        const {accessToken} = get();
        if (!accessToken) return;

        set({isLoading: true});
        try {
          const customer = await getCustomer(accessToken);
          if (customer) {
            const user: User = {
              id: customer.id,
              email: customer.email,
              firstName: customer.firstName,
              lastName: customer.lastName,
              phone: customer.phone || undefined,
            };
            const orders = customer.orders?.edges?.map(e => e.node) || [];
            const addresses = customer.addresses?.edges?.map(e => e.node) || [];
            set({user, isAuthenticated: true, orders, addresses});
          } else {
            // Token expired or invalid
            set({user: null, accessToken: null, isAuthenticated: false, orders: [], addresses: []});
          }
        } catch {
          set({user: null, accessToken: null, isAuthenticated: false, orders: [], addresses: []});
        } finally {
          set({isLoading: false});
        }
      },
    }),
    {
      name: 'zarr-auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
