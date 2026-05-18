import {ApolloClient, InMemoryCache, createHttpLink} from '@apollo/client';

const SHOPIFY_STORE_DOMAIN = 'zarr-com-pk.myshopify.com';
const STOREFRONT_ACCESS_TOKEN = '04edf123e306082df23f5f444889e3a8';
const API_VERSION = '2024-01';

const httpLink = createHttpLink({
  uri: `https://${SHOPIFY_STORE_DOMAIN}/api/${API_VERSION}/graphql.json`,
  headers: {
    'X-Shopify-Storefront-Access-Token': STOREFRONT_ACCESS_TOKEN,
    'Content-Type': 'application/json',
  },
});

export const shopifyClient = new ApolloClient({
  link: httpLink,
  cache: new InMemoryCache(),
});
