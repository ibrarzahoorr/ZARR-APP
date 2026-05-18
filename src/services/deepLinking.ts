import {LinkingOptions} from '@react-navigation/native';

export const linking: LinkingOptions<ReactNavigation.RootParamList> = {
  prefixes: ['zarr://', 'https://zarr.com.pk'],
  config: {
    screens: {
      MainTabs: {
        screens: {
          Home: 'home',
          Categories: 'categories',
          Search: 'search',
          Account: 'account',
          Cart: 'cart',
        },
      },
      ProductDetail: 'products/:handle',
      Collection: 'collections/:handle',
      OrderDetail: 'orders/:orderId',
    },
  },
};

// Parse notification data to navigation route
export function getNavigationFromNotification(
  data: Record<string, string>,
): {screen: string; params: any} | null {
  if (data.orderId) {
    return {screen: 'OrderDetail', params: {orderId: data.orderId}};
  }
  if (data.productHandle) {
    return {screen: 'ProductDetail', params: {handle: data.productHandle}};
  }
  if (data.collectionHandle) {
    return {screen: 'Collection', params: {handle: data.collectionHandle}};
  }
  return null;
}
