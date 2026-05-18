import React from 'react';
import {createDrawerNavigator} from '@react-navigation/drawer';
import {createStackNavigator} from '@react-navigation/stack';
import BottomTabNavigator from './BottomTabNavigator';
import DrawerMenu from '../components/navigation/DrawerMenu';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import CollectionScreen from '../screens/CollectionScreen';
import SearchResultsScreen from '../screens/SearchResultsScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import AddressFormScreen from '../screens/AddressFormScreen';
import SizeGuideScreen from '../screens/SizeGuideScreen';
import QuickViewScreen from '../screens/QuickViewScreen';
import FAQScreen from '../screens/FAQScreen';
import AboutScreen from '../screens/AboutScreen';
import ContactScreen from '../screens/ContactScreen';
import PoliciesScreen from '../screens/PoliciesScreen';
import TrackOrderScreen from '../screens/TrackOrderScreen';
import type {RootStackParamList, DrawerParamList} from './types';

// ── Stack Navigator ──
const Stack = createStackNavigator<RootStackParamList>();

const MainStack: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen
        name="MainTabs"
        component={BottomTabNavigator}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Collection"
        component={CollectionScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="SearchResults"
        component={SearchResultsScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPasswordScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="AddressForm"
        component={AddressFormScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="SizeGuide"
        component={SizeGuideScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="QuickView"
        component={QuickViewScreen}
        options={{
          headerShown: false,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="FAQ"
        component={FAQScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="About"
        component={AboutScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Contact"
        component={ContactScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="Policies"
        component={PoliciesScreen}
        options={{headerShown: false}}
      />
      <Stack.Screen
        name="TrackOrder"
        component={TrackOrderScreen}
        options={{headerShown: false}}
      />
    </Stack.Navigator>
  );
};

// ── Drawer Navigator ──
const Drawer = createDrawerNavigator<DrawerParamList>();

const AppNavigator: React.FC = () => {
  return (
    <Drawer.Navigator
      drawerContent={props => <DrawerMenu {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerStyle: {
          width: '100%',
        },
        overlayColor: 'rgba(0,0,0,0.5)',
      }}>
      <Drawer.Screen
        name="MainStack"
        component={MainStack}
      />
    </Drawer.Navigator>
  );
};

export default AppNavigator;
