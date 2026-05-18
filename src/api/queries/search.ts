import {gql} from '@apollo/client';
import {PRODUCT_CARD_FRAGMENT} from './products';

export const PREDICTIVE_SEARCH = gql`
  query PredictiveSearch(
    $query: String!
    $limit: Int
    $limitScope: PredictiveSearchLimitScope
    $types: [PredictiveSearchType!]
  ) {
    predictiveSearch(
      query: $query
      limit: $limit
      limitScope: $limitScope
      types: $types
    ) {
      products {
        ...ProductCard
      }
      collections {
        id
        title
        handle
        image {
          url
          altText
        }
      }
      pages {
        id
        title
        handle
      }
      queries {
        text
        styledText
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;

export const SEARCH_PRODUCTS = gql`
  query SearchProducts(
    $query: String!
    $first: Int!
    $after: String
    $sortKey: SearchSortKeys
    $reverse: Boolean
    $productFilters: [ProductFilter!]
  ) {
    search(
      query: $query
      first: $first
      after: $after
      sortKey: $sortKey
      reverse: $reverse
      productFilters: $productFilters
      types: [PRODUCT]
    ) {
      edges {
        node {
          ... on Product {
            ...ProductCard
          }
        }
      }
      totalCount
      pageInfo {
        hasNextPage
        endCursor
      }
      productFilters {
        id
        label
        type
        values {
          id
          label
          count
          input
        }
      }
    }
  }
  ${PRODUCT_CARD_FRAGMENT}
`;
