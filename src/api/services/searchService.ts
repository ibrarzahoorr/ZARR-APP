import {shopifyClient} from '../client';
import {PREDICTIVE_SEARCH, SEARCH_PRODUCTS} from '../queries/search';
import type {Product, PageInfo, Filter, SearchResult, SearchParams, PredictiveSearchParams} from '../types';

interface PredictiveSearchResponse {
  predictiveSearch: {
    products: Product[];
    collections: SearchResult['collections'];
    pages: SearchResult['pages'];
    queries: Array<{text: string; styledText: string}>;
  };
}

interface SearchProductsResponse {
  search: {
    edges: Array<{node: Product}>;
    totalCount: number;
    pageInfo: PageInfo;
    productFilters: Filter[];
  };
}

export async function predictiveSearch(
  params: PredictiveSearchParams,
): Promise<SearchResult & {queries: Array<{text: string; styledText: string}>} | null> {
  try {
    const {query, limit, limitScope, types} = params;
    const {data} = await shopifyClient.query<PredictiveSearchResponse>({
      query: PREDICTIVE_SEARCH,
      variables: {
        query,
        limit: limit ?? 10,
        limitScope: limitScope ?? null,
        types: types ?? null,
      },
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    const result = data.predictiveSearch;
    return {
      products: result.products ?? [],
      collections: result.collections ?? [],
      pages: result.pages ?? [],
      queries: result.queries ?? [],
    };
  } catch (error) {
    console.error('[searchService] predictiveSearch failed:', error);
    return null;
  }
}

export async function searchProducts(
  params: SearchParams,
): Promise<{
  products: Product[];
  totalCount: number;
  pageInfo: PageInfo;
  filters: Filter[];
} | null> {
  try {
    const {
      query,
      first = 20,
      after = null,
      sortKey,
      reverse,
      productFilters,
    } = params;
    const {data} = await shopifyClient.query<SearchProductsResponse>({
      query: SEARCH_PRODUCTS,
      variables: {
        query,
        first,
        after,
        sortKey: sortKey ?? null,
        reverse: reverse ?? false,
        productFilters: productFilters ?? null,
      },
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    return {
      products: data.search.edges.map(e => e.node),
      totalCount: data.search.totalCount,
      pageInfo: data.search.pageInfo,
      filters: data.search.productFilters,
    };
  } catch (error) {
    console.error('[searchService] searchProducts failed:', error);
    return null;
  }
}
