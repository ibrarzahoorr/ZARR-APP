export {shopifyClient} from './client';
export * from './types';

// Queries
export {
  PRODUCT_CARD_FRAGMENT,
  GET_PRODUCTS,
  GET_PRODUCT_BY_HANDLE,
  GET_PRODUCT_RECOMMENDATIONS,
} from './queries/products';

export {GET_COLLECTIONS, GET_COLLECTION_BY_HANDLE} from './queries/collections';

export {PREDICTIVE_SEARCH, SEARCH_PRODUCTS} from './queries/search';

// Mutations
export {
  CREATE_CART,
  ADD_TO_CART,
  UPDATE_CART_LINES,
  REMOVE_FROM_CART,
  APPLY_DISCOUNT_CODE,
} from './mutations/cart';

export {
  CUSTOMER_LOGIN,
  CUSTOMER_REGISTER,
  CUSTOMER_RECOVER,
  GET_CUSTOMER,
  CUSTOMER_UPDATE,
  CUSTOMER_ADDRESS_CREATE,
  CUSTOMER_ADDRESS_UPDATE,
  CUSTOMER_ADDRESS_DELETE,
} from './mutations/customer';

// Services
export * from './services/productService';
export * from './services/collectionService';
export * from './services/cartService';
export * from './services/customerService';
export * from './services/searchService';
