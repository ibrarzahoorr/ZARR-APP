import {shopifyClient} from '../client';
import {
  CREATE_CART,
  ADD_TO_CART,
  UPDATE_CART_LINES,
  REMOVE_FROM_CART,
  APPLY_DISCOUNT_CODE,
} from '../mutations/cart';
import {FETCH_CART} from '../queries/cart';
import type {Cart, CartLineInput, CartLineUpdateInput} from '../types';

interface CartQueryResponse {
  cart: Cart | null;
}

interface CartMutationResponse {
  cartCreate?: {cart: Cart; userErrors: Array<{field: string[]; message: string}>};
  cartLinesAdd?: {cart: Cart; userErrors: Array<{field: string[]; message: string}>};
  cartLinesUpdate?: {cart: Cart; userErrors: Array<{field: string[]; message: string}>};
  cartLinesRemove?: {cart: Cart; userErrors: Array<{field: string[]; message: string}>};
  cartDiscountCodesUpdate?: {cart: Cart; userErrors: Array<{field: string[]; message: string}>};
}

function checkErrors(result: CartMutationResponse, operation: string): Cart {
  const key = Object.keys(result)[0] as keyof CartMutationResponse;
  const payload = result[key];
  if (!payload) {
    throw new Error(`[${operation}] No response data`);
  }
  const userErrors = (payload as {userErrors?: Array<{message: string}>}).userErrors;
  if (userErrors && userErrors.length > 0) {
    throw new Error(
      `[${operation}] ${userErrors.map(e => e.message).join(', ')}`,
    );
  }
  return (payload as {cart: Cart}).cart;
}

export async function fetchCart(cartId: string): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.query<CartQueryResponse>({
      query: FETCH_CART,
      variables: {id: cartId},
      fetchPolicy: 'network-only',
    });
    return data?.cart ?? null;
  } catch (error) {
    console.error('[cartService] fetchCart failed:', error);
    return null;
  }
}

export async function createCart(
  lines?: CartLineInput[],
): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.mutate<CartMutationResponse>({
      mutation: CREATE_CART,
      variables: {lines: lines ?? undefined},
    });
    if (!data) return null;
    return checkErrors(data, 'createCart');
  } catch (error) {
    console.error('[cartService] createCart failed:', error);
    return null;
  }
}

export async function addToCart(
  cartId: string,
  lines: CartLineInput[],
): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.mutate<CartMutationResponse>({
      mutation: ADD_TO_CART,
      variables: {cartId, lines},
    });
    if (!data) return null;
    return checkErrors(data, 'addToCart');
  } catch (error) {
    console.error('[cartService] addToCart failed:', error);
    return null;
  }
}

export async function updateCartLines(
  cartId: string,
  lines: CartLineUpdateInput[],
): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.mutate<CartMutationResponse>({
      mutation: UPDATE_CART_LINES,
      variables: {cartId, lines},
    });
    if (!data) return null;
    return checkErrors(data, 'updateCartLines');
  } catch (error) {
    console.error('[cartService] updateCartLines failed:', error);
    return null;
  }
}

export async function removeFromCart(
  cartId: string,
  lineIds: string[],
): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.mutate<CartMutationResponse>({
      mutation: REMOVE_FROM_CART,
      variables: {cartId, lineIds},
    });
    if (!data) return null;
    return checkErrors(data, 'removeFromCart');
  } catch (error) {
    console.error('[cartService] removeFromCart failed:', error);
    return null;
  }
}

export async function applyDiscountCode(
  cartId: string,
  discountCodes: string[],
): Promise<Cart | null> {
  try {
    const {data} = await shopifyClient.mutate<CartMutationResponse>({
      mutation: APPLY_DISCOUNT_CODE,
      variables: {cartId, discountCodes},
    });
    if (!data) return null;
    return checkErrors(data, 'applyDiscountCode');
  } catch (error) {
    console.error('[cartService] applyDiscountCode failed:', error);
    return null;
  }
}
