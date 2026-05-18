import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface WishlistItem {
  id: string;
  title: string;
  handle: string;
  price: number;
  image?: string;
}

interface WishlistState {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (id: string) => void;
  isInWishlist: (id: string) => boolean;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: item => {
        set(state => {
          if (state.items.find(i => i.id === item.id)) {
            return state;
          }
          return {items: [...state.items, item]};
        });
      },

      removeItem: id => {
        set(state => ({
          items: state.items.filter(i => i.id !== id),
        }));
      },

      isInWishlist: id => {
        return get().items.some(i => i.id === id);
      },

      clearWishlist: () => set({items: []}),
    }),
    {
      name: 'zarr-wishlist-storage',
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
