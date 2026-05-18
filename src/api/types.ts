// ── Shopify Storefront API Types ──

export interface ShopifyImage {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface Money {
  amount: string;
  currencyCode: string;
}

export interface SelectedOption {
  name: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  title: string;
  price: Money;
  compareAtPrice: Money | null;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  image: ShopifyImage | null;
  quantityAvailable: number | null;
}

export interface ProductOption {
  id: string;
  name: string;
  values: string[];
}

export interface PriceRange {
  minVariantPrice: Money;
  maxVariantPrice: Money;
}

export interface Product {
  id: string;
  title: string;
  handle: string;
  description: string;
  descriptionHtml: string;
  vendor: string;
  productType: string;
  tags: string[];
  images: { edges: Array<{ node: ShopifyImage }> };
  variants: { edges: Array<{ node: ProductVariant }> };
  priceRange: PriceRange;
  compareAtPriceRange: PriceRange;
  availableForSale: boolean;
  options: ProductOption[];
}

export interface Collection {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: ShopifyImage | null;
  products: {
    edges: Array<{ node: Product }>;
    pageInfo: PageInfo;
  };
}

export interface CartLine {
  id: string;
  quantity: number;
  merchandise: ProductVariant & {
    product: { title: string; handle: string; vendor: string };
  };
  cost: {
    totalAmount: Money;
    compareAtAmountPerQuantity: Money | null;
  };
}

export interface Cart {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  lines: { edges: Array<{ node: CartLine }> };
  cost: {
    subtotalAmount: Money;
    totalAmount: Money;
    totalTaxAmount: Money | null;
  };
  discountCodes: Array<{ code: string; applicable: boolean }>;
}

export interface CustomerAddress {
  id: string;
  address1: string;
  address2: string | null;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone: string | null;
  firstName?: string;
  lastName?: string;
}

export interface OrderLineItem {
  title: string;
  quantity: number;
  variant: {
    image: ShopifyImage | null;
    price: Money;
    selectedOptions: SelectedOption[];
  } | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: Money;
  lineItems: { edges: Array<{ node: OrderLineItem }> };
  shippingAddress: CustomerAddress | null;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  addresses: { edges: Array<{ node: CustomerAddress }> };
  orders: { edges: Array<{ node: Order }> };
  defaultAddress: CustomerAddress | null;
}

export interface PageInfo {
  hasNextPage: boolean;
  hasPreviousPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
}

export interface SearchResult {
  products: Product[];
  collections: Array<{
    id: string;
    title: string;
    handle: string;
    image: ShopifyImage | null;
  }>;
  pages: Array<{
    id: string;
    title: string;
    handle: string;
  }>;
}

export interface FilterValue {
  id: string;
  label: string;
  count: number;
  input: string;
}

export interface Filter {
  id: string;
  label: string;
  type: string;
  values: FilterValue[];
}

// ── Service parameter types ──

export interface GetProductsParams {
  first?: number;
  after?: string | null;
  sortKey?: string;
  reverse?: boolean;
}

export interface GetCollectionByHandleParams {
  handle: string;
  first?: number;
  after?: string | null;
  sortKey?: string;
  reverse?: boolean;
  filters?: Array<Record<string, unknown>> | null;
}

export interface CartLineInput {
  merchandiseId: string;
  quantity: number;
}

export interface CartLineUpdateInput {
  id: string;
  quantity: number;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AddressInput {
  address1: string;
  address2?: string;
  city: string;
  province: string;
  country: string;
  zip: string;
  phone?: string;
  firstName?: string;
  lastName?: string;
}

export interface SearchParams {
  query: string;
  first?: number;
  after?: string | null;
  sortKey?: string;
  reverse?: boolean;
  productFilters?: Array<Record<string, unknown>> | null;
}

export interface PredictiveSearchParams {
  query: string;
  limit?: number;
  limitScope?: string;
  types?: string[];
}

// ── Apollo response wrapper types ──

export interface Edge<T> {
  node: T;
  cursor?: string;
}

export interface Connection<T> {
  edges: Edge<T>[];
  pageInfo: PageInfo;
  totalCount?: number;
}
