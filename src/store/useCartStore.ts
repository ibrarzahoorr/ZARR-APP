import {create} from 'zustand';
import {persist, createJSONStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createCart,
  addToCart,
  updateCartLines,
  removeFromCart,
  applyDiscountCode,
  fetchCart,
} from '../api/services/cartService';
import type {Cart} from '../api/types';

// ── Cart line item stored locally ──
export interface CartLineItem {
  id: string; // Shopify cart line ID
  variantId: string; // Product variant ID
  title: string; // Product title
  variantTitle?: string; // Variant display title e.g. "Small / Red"
  price: number; // Unit price
  compareAtPrice?: number; // Compare-at unit price
  image?: string; // Thumbnail URL
  quantity: number;
  vendor?: string; // Brand / vendor
  selectedOptions?: Array<{name: string; value: string}>;
}

// ── Helpers ──
function mapCartToLineItems(cart: Cart): CartLineItem[] {
  return cart.lines.edges.map(edge => {
    const line = edge.node;
    const variant = line.merchandise;
    return {
      id: line.id,
      variantId: variant.id,
      title: variant.product.title,
      variantTitle: variant.title !== 'Default Title' ? variant.title : undefined,
      price: parseFloat(variant.price.amount),
      compareAtPrice: variant.compareAtPrice
        ? parseFloat(variant.compareAtPrice.amount)
        : undefined,
      image: variant.image?.url,
      quantity: line.quantity,
      vendor: variant.product.vendor,
      selectedOptions: variant.selectedOptions,
    };
  });
}

function getCartSubtotal(cart: Cart): number {
  return parseFloat(cart.cost.subtotalAmount.amount);
}

function getCartTotal(cart: Cart): number {
  return parseFloat(cart.cost.totalAmount.amount);
}

function getCartTax(cart: Cart): number {
  return cart.cost.totalTaxAmount
    ? parseFloat(cart.cost.totalTaxAmount.amount)
    : 0;
}

function getCartDiscountCodes(cart: Cart): string[] {
  return cart.discountCodes
    ?.filter(dc => dc.applicable)
    .map(dc => dc.code) ?? [];
}

// ── Store interface ──
interface CartState {
  cartId: string | null;
  checkoutUrl: string | null;
  items: CartLineItem[];
  subtotal: number;
  total: number;
  tax: number;
  discountCodes: string[];
  isLoading: boolean;

  // Getters
  getTotalItems: () => number;
  getTotalPrice: () => number;

  // Actions
  syncCart: () => Promise<void>;
  addItem: (item: Omit<CartLineItem, 'quantity'>) => Promise<void>;
  updateQuantity: (lineId: string, quantity: number) => Promise<void>;
  removeItem: (lineId: string) => Promise<void>;
  applyDiscount: (code: string) => Promise<void>;
  removeDiscount: () => Promise<void>;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cartId: null,
      checkoutUrl: null,
      items: [],
      subtotal: 0,
      total: 0,
      tax: 0,
      discountCodes: [],
      isLoading: false,

      // ── Getters ──
      getTotalItems: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },

      getTotalPrice: () => {
        return get().subtotal;
      },

      // ── Sync cart from Shopify ──
      syncCart: async () => {
        const {cartId} = get();
        set({isLoading: true});
        try {
          if (cartId) {
            const cart = await fetchCart(cartId);
            if (cart) {
              set({
                items: mapCartToLineItems(cart),
                checkoutUrl: cart.checkoutUrl,
                subtotal: getCartSubtotal(cart),
                total: getCartTotal(cart),
                tax: getCartTax(cart),
                discountCodes: getCartDiscountCodes(cart),
              });
              return;
            }
            // Cart no longer exists on Shopify — reset
            set({cartId: null, checkoutUrl: null});
          }

          // No cartId or cart expired — create fresh if items exist locally
          const {items} = get();
          if (items.length > 0) {
            const lines = items.map(i => ({
              merchandiseId: i.variantId,
              quantity: i.quantity,
            }));
            const cart = await createCart(lines);
            if (cart) {
              set({
                cartId: cart.id,
                checkoutUrl: cart.checkoutUrl,
                items: mapCartToLineItems(cart),
                subtotal: getCartSubtotal(cart),
                total: getCartTotal(cart),
                tax: getCartTax(cart),
                discountCodes: getCartDiscountCodes(cart),
              });
            }
          }
        } catch (error) {
          console.error('[useCartStore] syncCart error:', error);
        } finally {
          set({isLoading: false});
        }
      },

      // ── Add item ──
      addItem: async (item: Omit<CartLineItem, 'quantity'>) => {
        set({isLoading: true});
        try {
          const {cartId} = get();
          let cart: Cart | null = null;

          if (cartId) {
            cart = await addToCart(cartId, [
              {merchandiseId: item.variantId, quantity: 1},
            ]);
          } else {
            cart = await createCart([
              {merchandiseId: item.variantId, quantity: 1},
            ]);
          }

          if (cart) {
            set({
              cartId: cart.id,
              checkoutUrl: cart.checkoutUrl,
              items: mapCartToLineItems(cart),
              subtotal: getCartSubtotal(cart),
              total: getCartTotal(cart),
              tax: getCartTax(cart),
              discountCodes: getCartDiscountCodes(cart),
            });
          } else {
            // API failed — optimistically add locally
            set(state => {
              const existingIdx = state.items.findIndex(
                i => i.variantId === item.variantId,
              );
              if (existingIdx >= 0) {
                const updated = [...state.items];
                updated[existingIdx] = {
                  ...updated[existingIdx],
                  quantity: updated[existingIdx].quantity + 1,
                };
                return {items: updated};
              }
              return {items: [...state.items, {...item, quantity: 1}]};
            });
          }
        } catch (error) {
          console.error('[useCartStore] addItem error:', error);
          // Fallback to local
          set(state => {
            const existingIdx = state.items.findIndex(
              i => i.variantId === item.variantId,
            );
            if (existingIdx >= 0) {
              const updated = [...state.items];
              updated[existingIdx] = {
                ...updated[existingIdx],
                quantity: updated[existingIdx].quantity + 1,
              };
              return {items: updated};
            }
            return {items: [...state.items, {...item, quantity: 1}]};
          });
        } finally {
          set({isLoading: false});
        }
      },

      // ── Update quantity ──
      updateQuantity: async (lineId: string, quantity: number) => {
        if (quantity <= 0) {
          get().removeItem(lineId);
          return;
        }

        // Optimistic update
        set(state => ({
          items: state.items.map(i =>
            i.id === lineId ? {...i, quantity} : i,
          ),
        }));

        const {cartId} = get();
        if (!cartId) return;

        try {
          const cart = await updateCartLines(cartId, [{id: lineId, quantity}]);
          if (cart) {
            set({
              items: mapCartToLineItems(cart),
              subtotal: getCartSubtotal(cart),
              total: getCartTotal(cart),
              tax: getCartTax(cart),
              discountCodes: getCartDiscountCodes(cart),
            });
          }
        } catch (error) {
          console.error('[useCartStore] updateQuantity error:', error);
        }
      },

      // ── Remove item ──
      removeItem: async (lineId: string) => {
        // Optimistic
        set(state => ({
          items: state.items.filter(i => i.id !== lineId),
        }));

        const {cartId} = get();
        if (!cartId) return;

        try {
          const cart = await removeFromCart(cartId, [lineId]);
          if (cart) {
            set({
              items: mapCartToLineItems(cart),
              subtotal: getCartSubtotal(cart),
              total: getCartTotal(cart),
              tax: getCartTax(cart),
              discountCodes: getCartDiscountCodes(cart),
              checkoutUrl: cart.checkoutUrl,
            });
          }
        } catch (error) {
          console.error('[useCartStore] removeItem error:', error);
        }
      },

      // ── Apply discount code ──
      applyDiscount: async (code: string) => {
        const {cartId} = get();
        if (!cartId) return;

        set({isLoading: true});
        try {
          const cart = await applyDiscountCode(cartId, [code]);
          if (cart) {
            set({
              items: mapCartToLineItems(cart),
              subtotal: getCartSubtotal(cart),
              total: getCartTotal(cart),
              tax: getCartTax(cart),
              discountCodes: getCartDiscountCodes(cart),
              checkoutUrl: cart.checkoutUrl,
            });
          }
        } catch (error) {
          console.error('[useCartStore] applyDiscount error:', error);
          throw error;
        } finally {
          set({isLoading: false});
        }
      },

      // ── Remove discount code ──
      removeDiscount: async () => {
        const {cartId} = get();
        if (!cartId) return;

        set({isLoading: true});
        try {
          const cart = await applyDiscountCode(cartId, []);
          if (cart) {
            set({
              items: mapCartToLineItems(cart),
              subtotal: getCartSubtotal(cart),
              total: getCartTotal(cart),
              tax: getCartTax(cart),
              discountCodes: getCartDiscountCodes(cart),
              checkoutUrl: cart.checkoutUrl,
            });
          }
        } catch (error) {
          console.error('[useCartStore] removeDiscount error:', error);
        } finally {
          set({isLoading: false});
        }
      },

      // ── Clear cart ──
      clearCart: () =>
        set({
          cartId: null,
          checkoutUrl: null,
          items: [],
          subtotal: 0,
          total: 0,
          tax: 0,
          discountCodes: [],
        }),
    }),
    {
      name: 'zarr-cart-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: state => ({
        cartId: state.cartId,
        checkoutUrl: state.checkoutUrl,
        items: state.items,
        subtotal: state.subtotal,
        total: state.total,
        tax: state.tax,
        discountCodes: state.discountCodes,
      }),
    },
  ),
);
