import type {StackScreenProps} from '@react-navigation/stack';
import type {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import type {DrawerScreenProps} from '@react-navigation/drawer';

// ── Bottom Tab Param List ──
export type BottomTabParamList = {
  Home: undefined;
  Categories: undefined;
  Search: undefined;
  Account: undefined;
  Cart: undefined;
};

// ── Root Stack Param List ──
export type RootStackParamList = {
  MainTabs: undefined;
  ProductDetail: {handle: string};
  Collection: {handle: string; title?: string};
  SearchResults: {query: string};
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  OrderDetail: {orderId: string};
  AddressForm: {addressId?: string};
  SizeGuide: {productHandle: string};
  QuickView: {handle: string};
  FAQ: undefined;
  About: undefined;
  Contact: undefined;
  Policies: undefined;
  TrackOrder: undefined;
};

// ── Drawer Param List ──
export type DrawerParamList = {
  MainStack: undefined;
};

// ── Type aliases ──
export type BottomTabScreenName = keyof BottomTabParamList;
export type RootStackScreenName = keyof RootStackParamList;
export type DrawerScreenName = keyof DrawerParamList;

export type BottomTabProps<T extends BottomTabScreenName> = BottomTabScreenProps<
  BottomTabParamList,
  T
>;

export type RootStackProps<T extends RootStackScreenName> = StackScreenProps<
  RootStackParamList,
  T
>;

export type DrawerProps<T extends DrawerScreenName> = DrawerScreenProps<
  DrawerParamList,
  T
>;

// Keep backward-compatible aliases for existing screens
export type TabParamList = BottomTabParamList;
export type StackParamList = RootStackParamList;
export type TabScreenName = BottomTabScreenName;
export type StackScreenName = RootStackScreenName;
export type TabProps<T extends TabScreenName> = BottomTabProps<T>;
export type StackProps<T extends StackScreenName> = RootStackProps<T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
