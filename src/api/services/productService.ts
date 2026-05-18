import {shopifyClient} from '../client';
import {GET_PRODUCTS, GET_PRODUCT_BY_HANDLE, GET_PRODUCT_RECOMMENDATIONS} from '../queries/products';
import type {Product, PageInfo, GetProductsParams} from '../types';

interface ProductsResponse {
  products: {
    edges: Array<{node: Product}>;
    pageInfo: PageInfo;
  };
}

interface ProductResponse {
  productByHandle: Product;
}

interface RecommendationsResponse {
  productRecommendations: Product[];
}

export async function getProducts(
  params: GetProductsParams = {},
): Promise<{products: Product[]; pageInfo: PageInfo} | null> {
  try {
    const {first = 20, after = null, sortKey, reverse} = params;
    const {data} = await shopifyClient.query<ProductsResponse>({
      query: GET_PRODUCTS,
      variables: {first, after, sortKey: sortKey ?? null, reverse: reverse ?? false},
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    return {
      products: data.products.edges.map(e => e.node),
      pageInfo: data.products.pageInfo,
    };
  } catch (error) {
    console.error('[productService] getProducts failed:', error);
    return null;
  }
}

export async function getProductByHandle(
  handle: string,
): Promise<Product | null> {
  try {
    const {data} = await shopifyClient.query<ProductResponse>({
      query: GET_PRODUCT_BY_HANDLE,
      variables: {handle},
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    return data.productByHandle;
  } catch (error) {
    console.error('[productService] getProductByHandle failed:', error);
    return null;
  }
}

export async function getProductRecommendations(
  productId: string,
): Promise<Product[]> {
  try {
    const {data} = await shopifyClient.query<RecommendationsResponse>({
      query: GET_PRODUCT_RECOMMENDATIONS,
      variables: {productId},
      fetchPolicy: 'network-only',
    });
    if (!data) return [];
    return data.productRecommendations ?? [];
  } catch (error) {
    console.error('[productService] getProductRecommendations failed:', error);
    return [];
  }
}
