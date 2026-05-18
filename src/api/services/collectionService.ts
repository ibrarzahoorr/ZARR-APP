import {shopifyClient} from '../client';
import {GET_COLLECTIONS, GET_COLLECTION_BY_HANDLE} from '../queries/collections';
import type {Collection, Product, PageInfo, Filter, GetCollectionByHandleParams} from '../types';

interface CollectionsResponse {
  collections: {
    edges: Array<{node: Omit<Collection, 'products'>}>;
  };
}

interface CollectionResponse {
  collectionByHandle: {
    id: string;
    title: string;
    handle: string;
    description: string;
    image: Collection['image'];
    products: {
      edges: Array<{node: Product}>;
      pageInfo: PageInfo;
      filters: Filter[];
    };
  };
}

export async function getCollections(
  first = 20,
): Promise<Omit<Collection, 'products'>[] | null> {
  try {
    const {data} = await shopifyClient.query<CollectionsResponse>({
      query: GET_COLLECTIONS,
      variables: {first},
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    return data.collections.edges.map(e => e.node);
  } catch (error) {
    console.error('[collectionService] getCollections failed:', error);
    return null;
  }
}

export async function getCollectionByHandle(
  params: GetCollectionByHandleParams,
): Promise<{
  collection: CollectionResponse['collectionByHandle'] | null;
  products: Product[];
  pageInfo: PageInfo;
  filters: Filter[];
} | null> {
  try {
    const {
      handle,
      first = 20,
      after = null,
      sortKey,
      reverse,
      filters,
    } = params;
    const {data} = await shopifyClient.query<CollectionResponse>({
      query: GET_COLLECTION_BY_HANDLE,
      variables: {
        handle,
        first,
        after,
        sortKey: sortKey ?? null,
        reverse: reverse ?? false,
        filters: filters ?? null,
      },
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    const col = data.collectionByHandle;
    return {
      collection: col,
      products: col.products.edges.map(e => e.node),
      pageInfo: col.products.pageInfo,
      filters: col.products.filters,
    };
  } catch (error) {
    console.error('[collectionService] getCollectionByHandle failed:', error);
    return null;
  }
}
